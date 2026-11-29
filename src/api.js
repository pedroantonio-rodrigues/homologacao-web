import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://localhost:8080', // Assumindo que a API roda na porta 8080
    headers: {
        'Content-Type': 'application/json'
    }
});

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
    const params = new URLSearchParams();
    params.append('status', status);
    if (observation) {
        params.append('observation', observation);
    }
    return apiClient.patch(`/documents/${id}/status?${params.toString()}`);
};

export const downloadDocument = (id) => {
    return `${apiClient.defaults.baseURL}/documents/download/${id}`;
};