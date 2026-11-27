
import { useState } from 'react';

import {
    Bell,
    CircleUserRound,
    ShieldCheck,
    Headset,
    CalendarDays,
    X
} from 'lucide-react';

// Propriedades do componente
interface HeaderCorporativoProps {
    perfil: 'ADMIN' | 'OPERADOR';
    nomeUsuario?: string;
}

function HeaderCorporativo({
    perfil,
    nomeUsuario
}: HeaderCorporativoProps) {

    const [notificacoesAbertas, setNotificacoesAbertas] =
        useState(false);

    const isAdmin = perfil === 'ADMIN';

    // Data atual do sistema
    const dataAtual = new Date().toLocaleDateString('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });

    return (

        <header className="bg-white border-b border-slate-200 px-6 py-5 flex flex-wrap items-center justify-between gap-4">

            {/* Identificação do portal */}
            <div>

                <div className="flex items-center gap-2">

                    {isAdmin
                        ? <ShieldCheck
                            size={23}
                            className="text-blue-600"
                        />
                        : <Headset
                            size={23}
                            className="text-blue-600"
                        />
                    }

                    <h2 className="text-lg font-bold text-slate-800">

                        {isAdmin
                            ? 'Portal Administrativo'
                            : 'Portal Operacional'
                        }

                    </h2>

                </div>

                {/* Data atual */}
                <div className="flex items-center gap-2 mt-2 text-slate-500">

                    <CalendarDays size={15} />

                    <span className="text-xs capitalize">

                        {dataAtual}

                    </span>

                </div>

            </div>

            {/* Área direita */}
            <div className="flex items-center gap-5">

                {/* Notificações */}
                <div className="relative">

                    <button
                        type="button"
                        aria-label="Notificações"
                        aria-expanded={notificacoesAbertas}
                        onClick={() =>
                            setNotificacoesAbertas(
                                !notificacoesAbertas
                            )
                        }
                        className={`p-3 rounded-lg cursor-pointer transition-colors duration-150 ${
                            notificacoesAbertas
                                ? 'bg-blue-50 text-blue-600'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-blue-600'
                        }`}
                    >

                        <Bell size={23} />

                    </button>

                    {/* Painel de notificações */}
                    {notificacoesAbertas && (

                        <div className="absolute right-0 top-full mt-3 w-72 bg-white border border-slate-200 rounded-xl shadow-lg z-50">

                            <div className="flex items-center justify-between border-b border-slate-200 p-4">

                                <h3 className="font-bold text-slate-800">

                                    Notificações

                                </h3>

                                <button
                                    type="button"
                                    aria-label="Fechar notificações"
                                    onClick={() =>
                                        setNotificacoesAbertas(false)
                                    }
                                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                                >

                                    <X size={19} />

                                </button>

                            </div>

                            <div className="flex flex-col items-center text-center p-8">

                                <div className="bg-slate-100 rounded-full p-4">

                                    <Bell
                                        size={28}
                                        className="text-slate-400"
                                    />

                                </div>

                                <p className="text-sm font-semibold text-slate-700 mt-4">

                                    Nenhuma notificação

                                </p>

                                <p className="text-xs text-slate-500 mt-2">

                                    As notificações do sistema
                                    aparecerão aqui.

                                </p>

                            </div>

                        </div>

                    )}

                </div>

                {/* Separador */}
                <div className="h-10 w-px bg-slate-200" />

                {/* Identificação do funcionário */}
                <div className="flex items-center gap-3">

                    <div className="bg-blue-50 rounded-full p-2.5">

                        <CircleUserRound
                            size={29}
                            className="text-blue-600"
                        />

                    </div>

                    <div>

                        <p className="text-sm font-bold text-slate-800">

                            {nomeUsuario || (
                                isAdmin
                                    ? 'Administrador'
                                    : 'Operador'
                            )}

                        </p>

                        <p className="text-xs text-slate-500 mt-1">

                            {isAdmin
                                ? 'Gestor do sistema'
                                : 'Colaborador'
                            }

                        </p>

                    </div>

                </div>

            </div>

        </header>

    );

}

export default HeaderCorporativo;
