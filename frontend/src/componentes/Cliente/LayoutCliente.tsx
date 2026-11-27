import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    UserRound,
    ShoppingBag,
    ClipboardList,
    Wrench,
    LogOut,
    LoaderCircle,
    ArrowLeft,
    ShieldCheck
} from 'lucide-react';

import Header from '../Header';
import Footer from '../Footer';
import { useAuth } from '../../Contexto/AuthContext';

const menu = [
    {
        nome: 'Meus dados pessoais',
        rota: '/cliente',
        icone: UserRound
    },
    {
        nome: 'Histórico de compras',
        rota: '/cliente/compras',
        icone: ShoppingBag
    },
    {
        nome: 'Meus orçamentos',
        rota: '/cliente/orcamentos',
        icone: ClipboardList
    },
    {
        nome: 'Acompanhamento de manutenção',
        rota: '/cliente/manutencoes',
        icone: Wrench
    }
];

function LayoutCliente() {
    const navigate = useNavigate();
    const { usuario, carregando, logout } = useAuth();
    const [saindo, setSaindo] = useState(false);

    const cliente = usuario?.perfil === 'CLIENTE'
        ? usuario
        : null;

    async function sairDaConta() {
        if (saindo) return;

        setSaindo(true);

        let mensagem = 'Você saiu da sua conta.';

        try {
            await logout();
        } catch {
            mensagem =
                'Sessão local encerrada, mas não foi possível confirmar o logout no servidor.';
        } finally {
            setSaindo(false);

            navigate('/login', {
                replace: true,
                state: { mensagem }
            });
        }
    }

    if (carregando) {
        return (
            <div className="min-h-screen bg-slate-100 flex flex-col">

                <Header />

                <main className="flex-1 flex items-center justify-center gap-3 text-slate-500">
                    <LoaderCircle
                        size={28}
                        className="animate-spin text-blue-600"
                    />
                    Carregando sua conta...
                </main>

                <Footer />

            </div>
        );
    }

    if (!cliente) {
        return (
            <div className="min-h-screen bg-slate-100 flex flex-col">

                <Header />

                <main className="flex-1 flex items-center justify-center px-4 py-12">

                    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-md">

                        <UserRound
                            size={42}
                            className="mx-auto text-slate-400 mb-4"
                        />

                        <h1 className="text-xl font-bold text-slate-800">
                            Acesso à minha conta
                        </h1>

                        <p className="text-sm text-slate-500 mt-3">
                            Entre na sua conta para continuar.
                        </p>

                        <button
                            onClick={() => navigate('/login')}
                            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold cursor-pointer"
                        >
                            Ir para o login
                        </button>

                    </div>

                </main>

                <Footer />

            </div>
        );
    }

    const primeiroNome = cliente.nome.trim().split(/\s+/)[0];

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col">

            <Header />

            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">

                    <NavLink
                        to="/"
                        className="hover:text-blue-600"
                    >
                        Início
                    </NavLink>

                    <span>/</span>

                    <span className="font-medium text-slate-700">
                        Minha conta
                    </span>

                </div>

                <div className="mb-8">

                    <h1 className="text-3xl font-bold text-slate-800">
                        Minha conta
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Olá, {primeiroNome}! Gerencie sua conta TechFix.
                    </p>

                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-6 items-start">

                    <aside className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden lg:sticky lg:top-6">

                        <div className="p-6 border-b border-slate-200">

                            <div className="flex items-center gap-3">

                                <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                    <UserRound size={25} />
                                </div>

                                <div className="min-w-0">

                                    <h2 className="font-bold text-slate-800 truncate">
                                        {cliente.nome}
                                    </h2>

                                    <p className="text-xs text-slate-500 mt-1 truncate">
                                        {cliente.email}
                                    </p>

                                </div>

                            </div>

                            <div className="flex items-center gap-2 mt-4 text-xs font-medium text-blue-600">

                                <ShieldCheck size={16} />

                                Conta de cliente

                            </div>

                        </div>

                        <nav
                            aria-label="Menu do cliente"
                            className="p-3 space-y-1"
                        >
                            {menu.map(item => {
                                const Icone = item.icone;

                                return (
                                    <NavLink
                                        key={item.rota}
                                        to={item.rota}
                                        end={item.rota === '/cliente'}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 px-4 py-4 rounded-lg text-sm font-medium transition-colors ${
                                                isActive
                                                    ? 'bg-blue-50 text-blue-600'
                                                    : 'text-slate-600 hover:bg-slate-50 hover:text-blue-600'
                                            }`
                                        }
                                    >
                                        <Icone
                                            size={20}
                                            className="shrink-0"
                                        />

                                        <span>{item.nome}</span>

                                    </NavLink>
                                );
                            })}
                        </nav>

                        <div className="border-t border-slate-200 p-3">

                            <button
                                type="button"
                                onClick={sairDaConta}
                                disabled={saindo}
                                className="w-full flex items-center gap-3 px-4 py-4 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg cursor-pointer disabled:opacity-50 transition-colors"
                            >
                                {saindo
                                    ? <LoaderCircle size={20} className="animate-spin" />
                                    : <LogOut size={20} />
                                }

                                {saindo ? 'Saindo...' : 'Sair da conta'}

                            </button>

                        </div>

                        <div className="border-t border-slate-200 p-4">

                            <NavLink
                                to="/"
                                className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-blue-600"
                            >
                                <ArrowLeft size={16} />

                                Voltar à loja

                            </NavLink>

                        </div>

                    </aside>

                    <section className="min-w-0">
                        <Outlet />
                    </section>

                </div>

            </main>

            <Footer />

        </div>
    );
}

export default LayoutCliente;