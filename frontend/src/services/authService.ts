import api, { definirToken } from './api';
import type {
    Usuario,
    CredenciaisLogin,
    RespostaLogin
} from '../types/Usuario';

export const authService = {
    async login(credenciais: CredenciaisLogin): Promise<Usuario> {
        const { data } = await api.post<RespostaLogin>(
            '/auth/login',
            credenciais
        );

        definirToken(data.token);

        return data.usuario;
    },

    async consultarUsuario(): Promise<Usuario> {
        const { data } = await api.get<Usuario>('/auth/me');
        return data;
    },

    async logout(): Promise<void> {
        try {
            await api.post('/auth/logout');
        } finally {
            definirToken(null);
        }
    }
};