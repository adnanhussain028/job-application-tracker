import api from "./axios.js";

// Register
export const registerUser = async (userData) => {
    const response = await api.post("/auth/register", userData);

    return response.data;
};

// Login
export const loginUser = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    return response.data;
};

//Google authentication
export const googleLogin = async (credential) => {
    const response = await api.post("/auth/google", {
        credential,
    });

    return response.data;
};

// Link Google account
export const linkGoogleAccount = async (credential, password) => {
    const response = await api.post("/auth/google/link", {
        credential,
        password,
    });

    return response.data;
};

// Get current user
export const getCurrentUser = async () => {
    const response = await api.get("/auth/me");

    return response.data;
};

// Logout
export const logoutUser = async () => {
    const response = await api.post("/auth/logout");

    return response.data;
};