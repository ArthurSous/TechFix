import {
    createContext,
    useContext,
    useState,
    useEffect
} from 'react';

import type { ReactNode } from 'react';
import type { Usuario, CredenciaisLogin } from '../types/Usuario';
import { authService } from '../services/authService';
import { definirToken } from '../services/api';

interface AuthContextType {
    usuario: Usuario | null;
    autenticado: boolean;
    carregando: boolean;
    login: (credenciais: CredenciaisLogin) => Promise<Usuario>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        let ativo = true;

        authService.consultarUsuario()
            .then((dados) => {
                if (ativo) setUsuario(dados);
            })
            .catch(() => {
                if (ativo) setUsuario(null);
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, []);

    async function login(credenciais: CredenciaisLogin) {
        const dados = await authService.login(credenciais);
        setUsuario(dados);
        return dados;
    }

    async function logout() {
        try {
            await authService.logout();
        } finally {
            definirToken(null);
            setUsuario(null);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                usuario,
                autenticado: usuario !== null,
                carregando,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error('useAuth deve ser utilizado dentro do AuthProvider.');
    }

    return contexto;
}