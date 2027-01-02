import api from "./axios.js";

// Create interview
export const createInterview = async (
    data,
    confirmOverlap = false
) => {
    const response = await api.post(
        "/interviews",
        data,
        {
            headers: confirmOverlap
                ? { "X-Confirm-Overlap": "true" }
                : {},
        }
    );

    return response.data;
};

// Get all interviews
export const getInterviews = async (params = {}, signal) => {
    const response = await api.get("/interviews", {
        params,
        signal,
    });

    return response.data;
};

// Get individual interview
export const getInterview = async (id) => {
    const response = await api.get(`/interviews/${id}`);

    return response.data;
};

// Get upcoming interviews
export const getUpcomingInterviews = async () => {
    const response = await api.get("/interviews/upcoming");

    return response.data;
};

// Update interview
export const updateInterview = async (
    id,
    data,
    confirmOverlap = false
) => {
    const response = await api.patch(
        `/interviews/${id}`,
        data,
        {
            headers: confirmOverlap
                ? { "X-Confirm-Overlap": "true" }
                : {},
        }
    );

    return response.data;
};

// Delete interview
export const deleteInterview = async (id) => {
    const response = await api.delete(`/interviews/${id}`);

    return response.data;
};