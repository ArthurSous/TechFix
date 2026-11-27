
import { NavLink, useNavigate } from 'react-router-dom';

import {
    Cpu,
    LayoutDashboard,
    Package,
    Layers,
    Warehouse,
    ShoppingCart,
    Users,
    Truck,
    Wrench,
    Wallet,
    ChartNoAxesCombined,
    Bell,
    Contact,
    ClipboardList,
    CircleUserRound,
    LogOut
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';

// Propriedades recebidas pela Sidebar
interface SidebarProps {
    perfil: 'ADMIN' | 'OPERADOR';
    nomeUsuario?: string;
    onLogout?: () => void;
}

// Estrutura dos itens do menu
interface ItemMenu {
    nome: string;
    rota: string;
    icone: LucideIcon;
}

function Sidebar({
    perfil,
    nomeUsuario,
    onLogout
}: SidebarProps) {

    const navigate = useNavigate();

    const isAdmin = perfil === 'ADMIN';

    // Menu do administrador
    const menuAdmin: ItemMenu[] = [
        {
            nome: 'Dashboard',
            rota: '/admin',
            icone: LayoutDashboard
        },
        {
            nome: 'Produtos',
            rota: '/admin/produtos',
            icone: Package
        },
        {
            nome: 'Categorias',
            rota: '/admin/categorias',
            icone: Layers
        },
        {
            nome: 'Estoque',
            rota: '/admin/estoque',
            icone: Warehouse
        },
        {
            nome: 'Vendas',
            rota: '/admin/vendas',
            icone: ShoppingCart
        },
        {
            nome: 'Clientes',
            rota: '/admin/clientes',
            icone: Users
        },
        {
            nome: 'Fornecedores',
            rota: '/admin/fornecedores',
            icone: Truck
        },
        {
            nome: 'Assistência técnica',
            rota: '/admin/servicos',
            icone: Wrench
        },
        {
            nome: 'Orçamentos',
            rota: '/admin/orcamentos',
            icone: ClipboardList
        },
        {
            nome: 'Despesas',
            rota: '/admin/despesas',
            icone: Wallet
        },
        {
            nome: 'Relatórios',
            rota: '/admin/relatorios',
            icone: ChartNoAxesCombined
        },
        {
            nome: 'Alertas',
            rota: '/admin/alertas',
            icone: Bell
        },
        {
            nome: 'Funcionários',
            rota: '/admin/funcionarios',
            icone: Contact
        }
    ];

    // Menu do operador
    const menuOperador: ItemMenu[] = [
        {
            nome: 'Dashboard',
            rota: '/operador',
            icone: LayoutDashboard
        },
        {
            nome: 'Vendas',
            rota: '/operador/vendas',
            icone: ShoppingCart
        },
        {
            nome: 'Produtos',
            rota: '/operador/produtos',
            icone: Package
        },
        {
            nome: 'Estoque',
            rota: '/operador/estoque',
            icone: Warehouse
        },
        {
            nome: 'Clientes',
            rota: '/operador/clientes',
            icone: Users
        },
        {
            nome: 'Ordens de serviço',
            rota: '/operador/servicos',
            icone: Wrench
        },
        {
            nome: 'Orçamentos',
            rota: '/operador/orcamentos',
            icone: ClipboardList
        }
    ];

    // Define qual menu será exibido
    const menu = isAdmin ? menuAdmin : menuOperador;

    // Saída provisória do portal
    function sair() {

        if (onLogout) {
            onLogout();
            return;
        }

        navigate('/interno', { replace: true });
    }

    return (

        <aside className="w-64 h-screen sticky top-0 shrink-0 bg-white border-r border-slate-200 flex flex-col">

            {/* Logo TechFix */}
            <div className="px-6 py-7 border-b border-slate-200">

                <NavLink
                    to={isAdmin ? '/admin' : '/operador'}
                    className="flex items-center justify-center gap-2"
                    translate="no"
                >

                    <Cpu
                        size={34}
                        className="text-blue-600"
                    />

                    <h1 className="text-3xl font-bold text-slate-800">
                        Tech<span className="text-blue-600">Fix</span>
                    </h1>

                </NavLink>

                <p className="text-[10px] text-slate-400 font-semibold tracking-widest text-center mt-3">

                    {isAdmin
                        ? 'PORTAL ADMINISTRATIVO'
                        : 'PORTAL OPERACIONAL'
                    }

                </p>

            </div>

            {/* Menu de navegação */}
            <nav
                aria-label="Menu corporativo"
                className="flex-1 overflow-y-auto px-4 py-6"
            >

                <p className="text-[11px] font-semibold tracking-wider text-slate-400 px-3 mb-4">

                    MENU PRINCIPAL

                </p>

                <div className="space-y-1">

                    {menu.map((item) => {

                        const Icone = item.icone;

                        return (

                            <NavLink
                                key={item.rota}
                                to={item.rota}
                                end={
                                    item.rota === '/admin' ||
                                    item.rota === '/operador'
                                }
                                className={({ isActive }) =>

                                    `relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-150

                                    ${isActive
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
                                    }`

                                }
                            >

                                {({ isActive }) => (

                                    <>

                                        <Icone
                                            size={20}
                                            strokeWidth={1.8}
                                            className="shrink-0"
                                        />

                                        <span>
                                            {item.nome}
                                        </span>

                                        {/* Indicador da página ativa */}
                                        {isActive && (

                                            <span className="absolute right-0 top-2 bottom-2 w-1 bg-blue-600 rounded-full" />

                                        )}

                                    </>

                                )}

                            </NavLink>

                        );

                    })}

                </div>

            </nav>

            {/* Informações do usuário */}
            <div className="border-t border-slate-200 px-4 py-5">

                <div className="flex items-center gap-3 px-2">

                    <div className="bg-blue-50 rounded-full p-2.5">

                        <CircleUserRound
                            size={25}
                            className="text-blue-600"
                        />

                    </div>

                    <div className="min-w-0">

                        <p className="text-sm font-bold text-slate-800 truncate">

                            {nomeUsuario || (
                                isAdmin
                                    ? 'Administrador'
                                    : 'Operador'
                            )}

                        </p>

                        <p className="text-xs text-slate-500 mt-1">

                            {isAdmin
                                ? 'Gestão administrativa'
                                : 'Gestão operacional'
                            }

                        </p>

                    </div>

                </div>

                {/* Botão sair */}
                <button
                    type="button"
                    onClick={sair}
                    className="w-full flex items-center gap-3 text-red-600 hover:bg-red-50 px-4 py-3 rounded-lg mt-5 text-sm font-medium cursor-pointer transition-colors duration-150"
                >

                    <LogOut size={20} />

                    Sair do sistema

                </button>

            </div>

        </aside>

    );

}

export default Sidebar;
