import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import Sidebar from './Sidebar';
import HeaderCorporativo from './HeaderCorporativo';
import { useAuth } from '../../Contexto/AuthContext';

interface LayoutCorporativoProps {
    perfil: 'ADMIN' | 'OPERADOR';
    nomeUsuario?: string;
    onLogout?: () => void;
}

function LayoutCorporativo({
    perfil,
    nomeUsuario,
    onLogout
}: LayoutCorporativoProps) {
    const navigate = useNavigate();
    const { usuario, logout } = useAuth();
    const [saindo, setSaindo] = useState(false);

    const nomeExibido =
        usuario?.perfil === perfil
            ? usuario.nome
            : nomeUsuario || (
                perfil === 'ADMIN'
                    ? 'Administrador'
                    : 'Operador'
            );

    async function sairDoSistema() {
        if (saindo) return;

        setSaindo(true);

        let falha = false;

        try {
            await logout();
        } catch {
            falha = true;
        } finally {
            setSaindo(false);

            if (falha) {
                window.alert(
                    'Sessão local encerrada, mas não foi possível confirmar o logout no servidor.'
                );
            }

            onLogout?.();
            navigate('/interno', { replace: true });
        }
    }

    return (
        <div className="min-h-screen bg-slate-100 flex">

            <Sidebar
                perfil={perfil}
                nomeUsuario={nomeExibido}
                onLogout={sairDoSistema}
            />

            <div className="flex-1 min-w-0 flex flex-col">

                <div className="sticky top-0 z-40">
                    <HeaderCorporativo
                        perfil={perfil}
                        nomeUsuario={nomeExibido}
                    />
                </div>

                <main className="flex-1 p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>

                <footer className="border-t border-slate-200 px-6 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <p className="text-xs text-slate-500">
                            © {new Date().getFullYear()} TechFix —
                            Sistema de Gestão Empresarial
                        </p>

                        <p className="text-xs text-slate-400">
                            Versão 1.0.0
                        </p>

                    </div>
                </footer>
            </div>
        </div>
    );
}

export default LayoutCorporativo;