import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://localhost:8080', // Assumindo que a API roda na porta 8080
    headers: {
        'Content-Type': 'application/json'
    }
});

// Limite aceito pela API nas observações
export const OBSERVATION_MAX_LENGTH = 255;

// Monta o texto exibido a partir do erro da API: { message, fields: [{ field, message }] }
export const getApiErrorMessage = (err, fallback) => {
    const data = err.response?.data;
    const fields = (data?.fields ?? []).map(({ field, message }) => `${field}: ${message}`);
    return [data?.message || fallback, ...fields].join('\n');
};

// --- PartnerEmployee Endpoints ---

export const getPendingEmployees = () => {
    return apiClient.get('/employees/pending-review');
};

export const getEmployeeById = (id) => {
    return apiClient.get(`/employees/${id}`);
};

export const updateEmployeeStatus = (id, status, observation) => {
    return apiClient.patch(`/employees/${id}/status`, { status, observation });
};

// --- Document Endpoints ---

export const updateDocumentStatus = (id, status, observation) => {
    return apiClient.patch(`/documents/${id}/status`, { status, observation });
};

export const downloadDocument = (id) => {
    return `${apiClient.defaults.baseURL}/documents/download/${id}`;
};