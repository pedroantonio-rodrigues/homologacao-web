import React, { useState } from 'react';
import { updateDocumentStatus, downloadDocument, updateEmployeeStatus } from './api';

function EmployeeDetails({ employee, onBack, onRefresh }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleDocumentStatusUpdate = (docId, newStatus) => {
        const observation = newStatus === 'INVALID' ? prompt('Por favor, insira o motivo da rejeição:') : 'Documento Aprovado';
        if (newStatus === 'INVALID' && !observation) {
            alert('A observação é obrigatória para rejeitar um documento.');
            return;
        }

        setLoading(true);
        setError(null);
        updateDocumentStatus(docId, newStatus, observation)
            .then(() => {
                alert(`Status do documento atualizado para ${newStatus}.`);
                onRefresh(); // Recarrega os dados do funcionário para ver as mudanças
            })
            .catch(err => {
                console.error("Erro ao atualizar status do documento:", err);
                setError(err.response?.data?.message || 'Não foi possível atualizar o status do documento.');
            })
            .finally(() => {
                setLoading(false);
            });
    };
    
    const handleActivateEmployee = () => {
        if (employee.status !== 'HOMOLOGATED') {
            alert('Apenas funcionários com status HOMOLOGADO podem ser ativados.');
            return;
        }
        const observation = "Funcionário ativado manualmente pelo painel.";
        setLoading(true);
        setError(null);
        updateEmployeeStatus(employee.id, 'ACTIVE', observation)
            .then(() => {
                alert('Funcionário ativado com sucesso!');
                onRefresh();
            })
            .catch(err => {
                console.error("Erro ao ativar funcionário:", err);
                setError(err.response?.data?.message || 'Não foi possível ativar o funcionário.');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <button onClick={onBack} className="mb-6 px-4 py-2 rounded-md font-semibold text-white bg-gray-600 hover:bg-gray-700 transition-colors">&larr; Voltar para a lista</button>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Detalhes de: {employee.name}</h2>
            {error && <p className="text-red-500 bg-red-100 p-3 rounded-md mb-4">{error}</p>}
            {loading && <p className="text-gray-500 mb-4">Processando...</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 text-gray-700">
                <p><strong>ID:</strong> {employee.id}</p>
                <p><strong>CPF:</strong> {employee.cpf}</p>
                <p><strong>Empresa:</strong> {employee.partnerName}</p>
                <p><strong>Status:</strong> <span className={`status-badge status-${employee.status}`}>{employee.status.replace('_', ' ')}</span></p>
                <p className="col-span-1 md:col-span-2"><strong>Observação:</strong> {employee.observation || 'N/A'}</p>
            </div>
            
            {employee.status === 'HOMOLOGATED' && (
                 <button onClick={handleActivateEmployee} className="mb-6 px-4 py-2 rounded-md font-semibold text-white bg-emerald-500 hover:bg-emerald-600 transition-colors disabled:bg-gray-300" disabled={loading}>Ativar Funcionário</button>
            )}

            <div className="space-y-8">
                <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-3">Documentos</h3>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <ul className="divide-y divide-gray-200">
                            {employee.documents && employee.documents.length > 0 ? (
                                employee.documents.map(doc => (
                                    <li key={doc.id} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center">
                                        <div className="mb-3 sm:mb-0">
                                            <strong className="text-gray-800">{doc.typeName}</strong> - 
                                            Status: <span className={`status-badge status-${doc.status}`}>{doc.status.replace('_', ' ')}</span>
                                        </div>
                                        <div className="flex items-center space-x-2 flex-shrink-0">
                                            <a href={downloadDocument(doc.id)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors">Visualizar</a>
                                            <button onClick={() => handleDocumentStatusUpdate(doc.id, 'VALID')} disabled={loading || doc.status === 'VALID'} className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-green-600 hover:bg-green-700 transition-colors disabled:bg-gray-300">Aprovar</button>
                                            <button onClick={() => handleDocumentStatusUpdate(doc.id, 'INVALID')} disabled={loading || doc.status === 'INVALID'} className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-red-600 hover:bg-red-700 transition-colors disabled:bg-gray-300">Rejeitar</button>
                                        </div>
                                    </li>
                                ))
                            ) : (
                                <p className="p-4 text-gray-500">Nenhum documento enviado.</p>
                            )}
                        </ul>
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-3">Histórico de Status</h3>
                    <div className="border border-gray-200 rounded-lg">
                        <ul className="divide-y divide-gray-200">
                {employee.histories && employee.histories.length > 0 ? (
                    employee.histories.slice().reverse().map(h => (
                                <li key={h.id} className="p-4 text-gray-700">
                                   <p><strong>Data:</strong> {new Date(h.changeDate).toLocaleString('pt-BR')} - De <span className={`status-badge status-${h.oldStatus}`}>{h.oldStatus.replace('_', ' ')}</span> para <span className={`status-badge status-${h.newStatus}`}>{h.newStatus.replace('_', ' ')}</span></p>
                                   <p className="mt-1 text-sm text-gray-600"><em>Observação: {h.observation}</em></p>
                                </li>
                    ))
                ) : (
                                <p className="p-4 text-gray-500">Nenhum histórico de mudança de status.</p>
                )}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default EmployeeDetails;