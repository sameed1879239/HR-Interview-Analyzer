import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}/gd`; // Adjust based on your backend config

export const createApiClient = () => {
    const token = localStorage.getItem('token');
    return axios.create({
        baseURL: API_URL,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` })
        }
    });
};

export const generateTopic = async () => {
    try {
        const client = createApiClient();
        const response = await client.post('/generate-topic');
        return response.data;
    } catch (error) {
        console.error("Error generating topic:", error);
        throw error;
    }
};

export const generateResponse = async (payload) => {
    try {
        const client = createApiClient();
        const response = await client.post('/generate-response', payload);
        return response.data;
    } catch (error) {
        console.error("Error generating AI response:", error);
        throw error;
    }
};

export const evaluateDiscussion = async (payload) => {
    try {
        const client = createApiClient();
        const response = await client.post('/evaluate', payload);
        return response.data;
    } catch (error) {
        console.error("Error evaluating discussion:", error);
        throw error;
    }
};
