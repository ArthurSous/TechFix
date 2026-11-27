import { Navigate } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Perfil } from '../types/Usuario';
import { useAuth } from '../Contexto/AuthContext';

interface Props {
    children: ReactNode;
    perfis: Perfil[];
}

export default function RotaProtegida({ children, perfis }: Props) {
    const { usuario, carregando } = useAuth();

    if (carregando) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center gap-3">
                <LoaderCircle className="animate-spin text-blue-600" />
                <span className="text-slate-600">
                    Verificando sessão...
                </span>
            </div>
        );
    }

    if (!usuario) {
        return (
            <Navigate
                to={perfis.includes('CLIENTE') ? '/login' : '/interno'}
                replace
            />
        );
    }

    if (!perfis.includes(usuario.perfil)) {
        const destinos: Record<Perfil, string> = {
            ADMIN: '/admin',
            OPERADOR: '/operador',
            CLIENTE: '/cliente'
        };

        return <Navigate to={destinos[usuario.perfil] || '/'} replace />;
    }

    return <>{children}</>;
}