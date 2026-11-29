import React, { useState, useEffect, useCallback } from 'react';
import { getPendingEmployees, getEmployeeById, getApiErrorMessage } from './api';
import './index.css';
import EmployeeDetails from './EmployeeDetails';

function App() {
  const [pendingEmployees, setPendingEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPendingEmployees = useCallback(() => {
    setLoading(true);
    getPendingEmployees()
      .then(response => {
        setPendingEmployees(response.data);
        setError(null);
      })
      .catch(err => {
        console.error("Erro ao buscar funcionários pendentes:", err);
        setError(getApiErrorMessage(err, "Não foi possível carregar os dados dos funcionários. Verifique se a API está em execução."));
        setPendingEmployees([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchPendingEmployees();
  }, [fetchPendingEmployees]);

  const handleSelectEmployee = (employeeId) => {
    setLoading(true);
    getEmployeeById(employeeId)
      .then(response => {
        setSelectedEmployee(response.data);
        setError(null);
      })
      .catch(err => {
        console.error(`Erro ao buscar funcionário ${employeeId}:`, err);
        setError(getApiErrorMessage(err, "Não foi possível carregar os detalhes do funcionário."));
        setSelectedEmployee(null);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  
  const handleBackToList = () => {
      setSelectedEmployee(null);
      fetchPendingEmployees(); // Re-fetch list in case status changed
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 mb-8">Painel de Homologação</h1>
      {error && <p role="alert" className="text-red-500 bg-red-100 p-3 rounded-md whitespace-pre-line">{error}</p>}

      {selectedEmployee ? (
        <EmployeeDetails 
            employee={selectedEmployee} 
            onBack={handleBackToList}
            onRefresh={() => handleSelectEmployee(selectedEmployee.id)}
        />
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Funcionários com Revisão Pendente</h2>
          {loading && <p className="text-gray-500">Carregando...</p>}
          {!loading && (
            <ul className="divide-y divide-gray-200">
              {pendingEmployees.length > 0 ? (
                pendingEmployees.map(emp => (
                  <li key={emp.id} className="p-4 hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => handleSelectEmployee(emp.id)}>
                    <span className="font-semibold text-gray-800">{emp.name}</span> <span className="text-gray-600">(CPF: {emp.cpf})</span> - Status: <span className={`status-badge status-${emp.status}`}>{emp.status.replace('_', ' ')}</span>
                  </li>
                ))
              ) : (
                <p className="text-gray-500">Nenhum funcionário pendente encontrado.</p>
              )}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default App;