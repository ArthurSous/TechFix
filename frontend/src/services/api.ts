import axios from 'axios';

let tokenAcesso: string | null = null;

export function definirToken(token: string | null) {
    tokenAcesso = token;
}

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
    timeout: 15000,
    withCredentials: true,
    headers: {
        Accept: 'application/json'
    }
});

api.interceptors.request.use((config) => {
    if (tokenAcesso) {
        config.headers.Authorization = `Bearer ${tokenAcesso}`;
    }

    return config;
});

export default api;