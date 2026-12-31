import api from "./axios.js";

// Create application
export const createApplication = async (applicationData, confirmSimilar = false) => {
    const response = await api.post(
        "/applications",
        applicationData, {
    headers: confirmSimilar ? { "X-Confirm-Similar": "true" } : {},
  }
    );

    return response.data;
};

// Get all applications
export const getApplications = async (params = {}, signal) => {
    const response = await api.get("/applications", {
        params,
        signal,
    });

    return response.data;
};

// Get individual application
export const getApplication = async (id) => {
    const response = await api.get(`/applications/${id}`);

    return response.data;
};

// Update application
export const updateApplication = async (id, applicationData, confirmSimilar = false) => {
    const response = api.patch(
        `/applications/${id}`,
        applicationData, {
    headers: confirmSimilar ? { "X-Confirm-Similar": "true" } : {},
  }
    );

    return (await response).data;
};

// Delete application
export const deleteApplication = async (id) => {
    const response = await api.delete(`/applications/${id}`);

    return response.data;
};