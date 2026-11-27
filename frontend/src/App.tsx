import { lazy, Suspense } from 'react';
import {
    BrowserRouter,
    Routes,
    Route,
    Link,
    useLocation
} from 'react-router-dom';

import { ArrowLeft, LoaderCircle } from 'lucide-react';

import { CarrinhoProvider } from './Contexto/CarrinhoContext';
import RotaProtegida from './componentes/RotaProtegida';
import type { Perfil } from './types/Usuario';
import type { ReactNode } from 'react';

// Páginas públicas
const Home = lazy(() => import('./paginas/Publico/Home'));
const Login = lazy(() => import('./paginas/Publico/Login'));
const Cadastro = lazy(() => import('./paginas/Publico/Cadastro'));
const Produtos = lazy(() => import('./paginas/Publico/Produtos'));
const DetalhesProduto = lazy(() => import('./paginas/Publico/DetalhesProduto'));
const Montador = lazy(() => import('./paginas/Publico/Montador'));
const Pcgamers = lazy(() => import('./paginas/Publico/Pcgamers'));
const Servicos = lazy(() => import('./paginas/Publico/servicos'));
const Carrinho = lazy(() => import('./paginas/Publico/CarrinhoContext'));

// Autenticação
const LoginInterno = lazy(() => import('./paginas/Autenticacao/LoginInterno'));

// Layouts
const LayoutCorporativo = lazy(() => import('./componentes/Corporativo/LayoutCorporativo'));
const LayoutCliente = lazy(() => import('./componentes/Cliente/LayoutCliente'));

// Cliente
const MeusDados = lazy(() => import('./componentes/Cliente/MeusDados'));
const MinhasCompras = lazy(() => import('./componentes/Cliente/MinhasCompras'));
const MeusOrcamentos = lazy(() => import('./componentes/Cliente/MeusOrcamentos'));
const MinhasManutencoes = lazy(() => import('./componentes/Cliente/MinhasManutencoes'));

// Administrador
const DashboardAdm = lazy(() => import('./paginas/Adm/Dashboard'));
const CadastroStaff = lazy(() => import('./paginas/Adm/CadastroStaff'));
const Staff = lazy(() => import('./paginas/Adm/Staff'));
const AdcProdutos = lazy(() => import('./paginas/Adm/AdcProdutos'));
const AdcCategoria = lazy(() => import('./paginas/Adm/AdcCategoria'));
const Fornecedores = lazy(() => import('./paginas/Adm/Fornecedores'));
const Despesas = lazy(() => import('./paginas/Adm/Despesas'));
const Relatorio = lazy(() => import('./paginas/Adm/Relatorio'));
const Alertas = lazy(() => import('./paginas/Adm/Alertas'));

// Operador
const DashboardOperador = lazy(() => import('./paginas/Operador/Dashboard'));
const ConsProdutos = lazy(() => import('./paginas/Operador/ConsProdutos'));

// Páginas corporativas compartilhadas
const Estoque = lazy(() => import('./paginas/Corporativo/Estoque'));
const Clientes = lazy(() => import('./paginas/Corporativo/Clientes'));
const Vendas = lazy(() => import('./paginas/Corporativo/Vendas'));
const OrdemServico = lazy(() => import('./paginas/Corporativo/OrdemServico'));
const Orcamento = lazy(() => import('./paginas/Corporativo/Orcamento'));

// Acesso temporário para desenvolvimento local
const modoDemonstracao =
    import.meta.env.DEV &&
    import.meta.env.VITE_MODO_DEMONSTRACAO === 'true' &&
    ['localhost', '127.0.0.1'].includes(window.location.hostname);

interface ProtecaoProps {
    children: ReactNode;
    perfis: Perfil[];
}

function Protecao({ children, perfis }: ProtecaoProps) {
    if (modoDemonstracao && !perfis.includes('CLIENTE')) {
        return <>{children}</>;
    }

    return (
        <RotaProtegida perfis={perfis}>
            {children}
        </RotaProtegida>
    );
}

function Carregamento() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
            <LoaderCircle
                size={38}
                className="animate-spin text-blue-600"
            />

            <h1 className="text-xl font-bold text-slate-800">
                Tech<span className="text-blue-600">Fix</span>
            </h1>

            <p className="text-sm text-slate-500">
                Carregando...
            </p>
        </div>
    );
}

function PaginaPortalNaoEncontrada() {
    const location = useLocation();

    const destino = location.pathname.startsWith('/admin')
        ? '/admin'
        : location.pathname.startsWith('/operador')
            ? '/operador'
            : '/cliente';

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
            <h1 className="text-5xl font-bold text-blue-600">
                404
            </h1>

            <h2 className="text-xl font-bold text-slate-800 mt-4">
                Página não encontrada
            </h2>

            <p className="text-slate-500 mt-2">
                A página solicitada não está disponível.
            </p>

            <Link
                to={destino}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg mt-6 font-medium"
            >
                <ArrowLeft size={18}/>
                Voltar ao portal
            </Link>
        </div>
    );
}

function PaginaNaoEncontrada() {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
            <div className="text-center">
                <h1 className="text-7xl font-bold text-blue-600">
                    404
                </h1>

                <h2 className="text-2xl font-bold text-slate-800 mt-4">
                    Página não encontrada
                </h2>

                <p className="text-slate-500 mt-3">
                    A página que você procura não existe.
                </p>

                <Link
                    to="/"
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg mt-6 font-medium"
                >
                    <ArrowLeft size={18}/>
                    Voltar ao início
                </Link>
            </div>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <CarrinhoProvider>

                <Suspense fallback={<Carregamento/>}>

                    <Routes>

                        {/* ROTAS PÚBLICAS */}

                        <Route path="/" element={<Home/>}/>

                        <Route path="/login" element={<Login/>}/>

                        <Route path="/cadastro" element={<Cadastro/>}/>

                        <Route path="/produtos" element={<Produtos/>}/>

                        <Route
                            path="/produtos/:id"
                            element={<DetalhesProduto/>}
                        />

                        <Route
                            path="/monte-seu-pc"
                            element={<Montador/>}
                        />

                        <Route
                            path="/pcs-gamers"
                            element={<Pcgamers/>}
                        />

                        <Route
                            path="/assistencia-tecnica"
                            element={<Servicos/>}
                        />

                        <Route
                            path="/carrinho"
                            element={<Carrinho/>}
                        />

                        {/* LOGIN INTERNO */}

                        <Route
                            path="/interno"
                            element={<LoginInterno/>}
                        />

                        {/* PORTAL DO CLIENTE */}

                        <Route
                            path="/cliente"
                            element={
                                <Protecao perfis={['CLIENTE']}>
                                    <LayoutCliente/>
                                </Protecao>
                            }
                        >
                            <Route index element={<MeusDados/>}/>

                            <Route
                                path="compras"
                                element={<MinhasCompras/>}
                            />

                            <Route
                                path="orcamentos"
                                element={<MeusOrcamentos/>}
                            />

                            <Route
                                path="manutencoes"
                                element={<MinhasManutencoes/>}
                            />

                            <Route
                                path="*"
                                element={<PaginaPortalNaoEncontrada/>}
                            />
                        </Route>

                        {/* CADASTRO DE FUNCIONÁRIOS */}

                        <Route
                            path="/admin/funcionarios/cadastro"
                            element={
                                <Protecao perfis={['ADMIN']}>
                                    <CadastroStaff/>
                                </Protecao>
                            }
                        />

                        {/* PORTAL ADMINISTRATIVO */}

                        <Route
                            path="/admin"
                            element={
                                <Protecao perfis={['ADMIN']}>
                                    <LayoutCorporativo
                                        perfil="ADMIN"
                                        nomeUsuario="Administrador"
                                    />
                                </Protecao>
                            }
                        >
                            <Route index element={<DashboardAdm/>}/>

                            <Route
                                path="produtos"
                                element={<AdcProdutos/>}
                            />

                            <Route
                                path="categorias"
                                element={<AdcCategoria/>}
                            />

                            <Route
                                path="fornecedores"
                                element={<Fornecedores/>}
                            />

                            <Route
                                path="estoque"
                                element={<Estoque key="admin" perfil="ADMIN"/>}
                            />

                            <Route
                                path="clientes"
                                element={<Clientes key="admin" perfil="ADMIN"/>}
                            />

                            <Route
                                path="vendas"
                                element={<Vendas key="admin" perfil="ADMIN"/>}
                            />

                            <Route
                                path="servicos"
                                element={<OrdemServico key="admin" perfil="ADMIN"/>}
                            />

                            <Route
                                path="orcamentos"
                                element={<Orcamento key="admin" perfil="ADMIN"/>}
                            />

                            <Route
                                path="despesas"
                                element={<Despesas/>}
                            />

                            <Route
                                path="funcionarios"
                                element={<Staff/>}
                            />

                            <Route
                                path="relatorios"
                                element={<Relatorio/>}
                            />

                            <Route
                                path="alertas"
                                element={<Alertas/>}
                            />

                            <Route
                                path="*"
                                element={<PaginaPortalNaoEncontrada/>}
                            />
                        </Route>

                        {/* PORTAL OPERACIONAL */}

                        <Route
                            path="/operador"
                            element={
                                <Protecao perfis={['OPERADOR']}>
                                    <LayoutCorporativo
                                        perfil="OPERADOR"
                                        nomeUsuario="Operador"
                                    />
                                </Protecao>
                            }
                        >
                            <Route index element={<DashboardOperador/>}/>

                            <Route
                                path="produtos"
                                element={<ConsProdutos/>}
                            />

                            <Route
                                path="estoque"
                                element={<Estoque key="operador" perfil="OPERADOR"/>}
                            />

                            <Route
                                path="clientes"
                                element={<Clientes key="operador" perfil="OPERADOR"/>}
                            />

                            <Route
                                path="vendas"
                                element={<Vendas key="operador" perfil="OPERADOR"/>}
                            />

                            <Route
                                path="vendas/nova"
                                element={<Vendas key="operador-nova" perfil="OPERADOR"/>}
                            />

                            <Route
                                path="servicos"
                                element={<OrdemServico key="operador" perfil="OPERADOR"/>}
                            />

                            <Route
                                path="orcamentos"
                                element={<Orcamento key="operador" perfil="OPERADOR"/>}
                            />

                            <Route
                                path="*"
                                element={<PaginaPortalNaoEncontrada/>}
                            />
                        </Route>

                        {/* PÁGINA NÃO ENCONTRADA */}

                        <Route
                            path="*"
                            element={<PaginaNaoEncontrada/>}
                        />

                    </Routes>

                </Suspense>

            </CarrinhoProvider>
        </BrowserRouter>
    );
}

export default App;