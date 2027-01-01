import api from "./axios.js";

export const getAnalytics = async () => {
    const response = await api.get("/analytics");

    return response.data;
};