import React, { useState } from 'react';
import {
    updateDocumentStatus,
    downloadDocument,
    updateEmployeeStatus,
    getApiErrorMessage,
    OBSERVATION_MAX_LENGTH,
} from './api';

function EmployeeDetails({ employee, onBack, onRefresh }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Rejeição em preenchimento: { docId, observation } ou null
    const [rejection, setRejection] = useState(null);

    const openRejection = (docId) => {
        setError(null);
        setRejection({ docId, observation: '' });
    };

    const handleRejectionSubmit = (event) => {
        event.preventDefault();
        const observation = rejection.observation.trim();
        if (observation) {
            handleDocumentStatusUpdate(rejection.docId, 'REJECTED', observation);
        }
    };

    const handleDocumentStatusUpdate = (docId, newStatus, observation) => {
        setLoading(true);
        setError(null);
        updateDocumentStatus(docId, newStatus, observation)
            .then(() => {
                // Fecha o formulário do documento revisado; o de outro documento continua aberto
                setRejection(current => (current?.docId === docId ? null : current));
                alert(`Status do documento atualizado para ${newStatus}.`);
                onRefresh(); // Recarrega os dados do funcionário para ver as mudanças
            })
            .catch(err => {
                console.error("Erro ao atualizar status do documento:", err);
                setError(getApiErrorMessage(err, 'Não foi possível atualizar o status do documento.'));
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
                setError(getApiErrorMessage(err, 'Não foi possível ativar o funcionário.'));
            })
            .finally(() => {
                setLoading(false);
            });
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <button onClick={onBack} className="mb-6 px-4 py-2 rounded-md font-semibold text-white bg-gray-600 hover:bg-gray-700 transition-colors">&larr; Voltar para a lista</button>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Detalhes de: {employee.name}</h2>
            {error && <p role="alert" className="text-red-500 bg-red-100 p-3 rounded-md mb-4 whitespace-pre-line">{error}</p>}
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
                                    <li key={doc.id} className="p-4">
                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                                            <div className="mb-3 sm:mb-0">
                                                <strong className="text-gray-800">{doc.typeName}</strong> - 
                                                Status: <span className={`status-badge status-${doc.status}`}>{doc.status.replace('_', ' ')}</span>
                                            </div>
                                            <div className="flex items-center space-x-2 flex-shrink-0">
                                                <a href={downloadDocument(doc.id)} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors">Visualizar</a>
                                                <button onClick={() => handleDocumentStatusUpdate(doc.id, 'VALID', 'Documento Aprovado')} disabled={loading || doc.status !== 'UNDER_REVIEW'} className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-green-600 hover:bg-green-700 transition-colors disabled:bg-gray-300">Aprovar</button>
                                                <button onClick={() => openRejection(doc.id)} disabled={loading || !['UNDER_REVIEW', 'VALID'].includes(doc.status) || rejection?.docId === doc.id} className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-red-600 hover:bg-red-700 transition-colors disabled:bg-gray-300">Rejeitar</button>
                                            </div>
                                        </div>
                                        {rejection?.docId === doc.id && (
                                            <form onSubmit={handleRejectionSubmit} className="mt-4">
                                                <label htmlFor={`rejection-${doc.id}`} className="block mb-1 text-sm font-semibold text-gray-700">Motivo da rejeição (obrigatório)</label>
                                                <textarea
                                                    id={`rejection-${doc.id}`}
                                                    value={rejection.observation}
                                                    onChange={event => setRejection({ docId: doc.id, observation: event.target.value })}
                                                    maxLength={OBSERVATION_MAX_LENGTH}
                                                    rows={3}
                                                    required
                                                    autoFocus
                                                    disabled={loading}
                                                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
                                                />
                                                <p className="mb-2 text-xs text-gray-500 text-right">{rejection.observation.length}/{OBSERVATION_MAX_LENGTH}</p>
                                                <div className="flex space-x-2">
                                                    <button type="submit" disabled={loading || !rejection.observation.trim()} className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-red-600 hover:bg-red-700 transition-colors disabled:bg-gray-300">Confirmar rejeição</button>
                                                    <button type="button" onClick={() => setRejection(null)} disabled={loading} className="px-3 py-1.5 rounded-md font-semibold text-sm text-white bg-gray-600 hover:bg-gray-700 transition-colors disabled:bg-gray-300">Cancelar</button>
                                                </div>
                                            </form>
                                        )}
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