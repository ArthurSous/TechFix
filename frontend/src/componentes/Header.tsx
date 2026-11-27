import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    Cpu,
    Search,
    CircleUserRound,
    ShoppingCart,
    Headset,
    Menu,
    ChevronDown,
    ChevronRight,
    CircuitBoard,
    MemoryStick,
    HardDrive,
    PcCase,
    Zap,
    Fan,
    Mouse,
    Monitor,
    Keyboard
} from 'lucide-react';

import { useCarrinho } from '../Contexto/CarrinhoContext';
import { useAuth } from '../Contexto/AuthContext';

function Header() {
    const location = useLocation();
    const navigate = useNavigate();
    const menuRef = useRef<HTMLDivElement>(null);

    const { quantidadeTotal } = useCarrinho();
    const { usuario } = useAuth();

    const cliente = usuario?.perfil === 'CLIENTE'
        ? usuario
        : null;

    const [departamentosAberto, setDepartamentosAberto] = useState(false);
    const [categoriaAtiva, setCategoriaAtiva] = useState<string | null>(null);
    const [pesquisa, setPesquisa] = useState('');

    useEffect(() => {
        function clicarFora(evento: PointerEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(evento.target as Node)
            ) {
                setDepartamentosAberto(false);
                setCategoriaAtiva(null);
            }
        }

        function pressionarTecla(evento: KeyboardEvent) {
            if (evento.key === 'Escape') {
                setDepartamentosAberto(false);
                setCategoriaAtiva(null);
            }
        }

        document.addEventListener('pointerdown', clicarFora);
        document.addEventListener('keydown', pressionarTecla);

        return () => {
            document.removeEventListener('pointerdown', clicarFora);
            document.removeEventListener('keydown', pressionarTecla);
        };
    }, []);

    const menus = [
        { nome: 'Início', rota: '/' },
        { nome: 'Produtos', rota: '/produtos' },
        { nome: 'Monte seu PC', rota: '/monte-seu-pc' },
        { nome: 'PCs Gamers', rota: '/pcs-gamers' },
        { nome: 'Assistência técnica', rota: '/assistencia-tecnica' }
    ];

    const departamentos = [
        {
            nome: 'Hardware',
            icone: Cpu,
            subcategorias: [
                { nome: 'Processadores', icone: Cpu },
                { nome: 'Placas-mãe', icone: CircuitBoard },
                { nome: 'Memórias RAM', icone: MemoryStick },
                { nome: 'SSD / HD', icone: HardDrive },
                { nome: 'Placas de vídeo', icone: CircuitBoard },
                { nome: 'Gabinetes', icone: PcCase },
                { nome: 'Fontes', icone: Zap },
                { nome: 'Coolers e Water Coolers', icone: Fan },
                { nome: 'Fans', icone: Fan }
            ]
        },
        {
            nome: 'Periféricos',
            icone: Mouse,
            subcategorias: [
                { nome: 'Mouses', icone: Mouse },
                { nome: 'Teclados', icone: Keyboard },
                { nome: 'Headsets', icone: Headset }
            ]
        },
        {
            nome: 'Monitores',
            icone: Monitor,
            subcategorias: [
                { nome: 'Monitores Gamer', icone: Monitor },
                { nome: 'Monitores convencionais', icone: Monitor }
            ]
        }
    ];

    function fecharDepartamentos() {
        setDepartamentosAberto(false);
        setCategoriaAtiva(null);
    }

    function alternarDepartamentos() {
        if (departamentosAberto) {
            fecharDepartamentos();
        } else {
            setDepartamentosAberto(true);
        }
    }

    function abrirCategoria(categoria: string) {
        const parametros = new URLSearchParams({ categoria });

        navigate(`/produtos?${parametros.toString()}`);

        fecharDepartamentos();
        setPesquisa('');
    }

    function pesquisarProdutos() {
        const termo = pesquisa.trim();

        if (!termo) {
            navigate('/produtos');
            fecharDepartamentos();
            return;
        }

        const parametros = new URLSearchParams({
            busca: termo
        });

        navigate(`/produtos?${parametros.toString()}`);

        fecharDepartamentos();
    }

    function menuAtivo(rota: string) {
        if (rota === '/') {
            return location.pathname === '/';
        }

        return (
            location.pathname === rota ||
            location.pathname.startsWith(`${rota}/`)
        );
    }

    return (
        <header className="bg-white shadow-sm">

            {/* ATENDIMENTO AO CLIENTE */}
            <div className="bg-slate-50 border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-8 py-2 flex justify-end">
                    <Link
                        to="/assistencia-tecnica"
                        onClick={fecharDepartamentos}
                        className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 transition-colors"
                    >
                        <Headset size={18}/>
                        Atendimento ao cliente
                    </Link>
                </div>
            </div>

            {/* CABEÇALHO PRINCIPAL */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 flex flex-wrap items-center gap-4 lg:gap-8">

                {/* LOGO */}
                <Link
                    to="/"
                    onClick={fecharDepartamentos}
                    className="flex items-center gap-2 whitespace-nowrap"
                    translate="no"
                >
                    <Cpu size={36} className="text-blue-600"/>

                    <h1 className="text-3xl font-bold text-slate-800">
                        Tech<span className="text-blue-600">Fix</span>
                    </h1>
                </Link>

                {/* PESQUISA */}
                <form
                    className="order-last lg:order-none flex w-full lg:w-auto lg:flex-1 min-w-0 bg-slate-100 border border-slate-200 rounded-lg overflow-hidden focus-within:border-blue-500"
                    onSubmit={e => {
                        e.preventDefault();
                        pesquisarProdutos();
                    }}
                >
                    <input
                        type="search"
                        value={pesquisa}
                        onChange={e => setPesquisa(e.target.value)}
                        placeholder="O que você está procurando?"
                        aria-label="Pesquisar produtos"
                        className="w-full min-w-0 px-4 py-3 text-sm text-slate-700 outline-none"
                    />

                    <button
                        type="submit"
                        aria-label="Pesquisar"
                        className="bg-blue-600 hover:bg-blue-700 px-5 text-white cursor-pointer transition-colors"
                    >
                        <Search size={22}/>
                    </button>
                </form>

                {/* MINHA CONTA */}
                <Link
                    to={cliente ? '/cliente' : '/login'}
                    onClick={fecharDepartamentos}
                    aria-label="Minha conta"
                    className="ml-auto lg:ml-0 flex items-center gap-3 text-slate-700 hover:text-blue-600 cursor-pointer transition-colors"
                >
                    <CircleUserRound size={32}/>

                    <div className="hidden sm:block text-left whitespace-nowrap">
                        <p className="text-xs text-slate-500">
                            {cliente
                                ? `Olá, ${cliente.nome.trim().split(/\s+/)[0]}`
                                : 'Olá, visitante'}
                        </p>

                        <p className="text-sm font-semibold">
                            Minha conta
                        </p>
                    </div>
                </Link>

                {/* CARRINHO */}
                <Link
                    to="/carrinho"
                    onClick={fecharDepartamentos}
                    aria-label={`Carrinho com ${quantidadeTotal} produtos`}
                    className="flex items-center gap-2 sm:gap-4 bg-green-600 hover:bg-green-700 text-white px-3 sm:px-6 py-3 rounded-lg cursor-pointer transition-colors"
                >
                    <ShoppingCart size={30}/>

                    <div className="text-left">
                        <p className="hidden sm:block font-bold">
                            CARRINHO
                        </p>

                        <p className="text-xs">
                            {quantidadeTotal}{' '}

                            <span className="hidden sm:inline">
                                {quantidadeTotal === 1
                                    ? 'produto'
                                    : 'produtos'}
                            </span>
                        </p>
                    </div>
                </Link>
            </div>

            {/* MENU DE NAVEGAÇÃO */}
            <div className="bg-blue-600">
                <nav className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col lg:flex-row items-stretch">

                    {/* DEPARTAMENTOS */}
                    <div
                        ref={menuRef}
                        className="relative"
                        onMouseLeave={() => {
                            if (
                                window.matchMedia(
                                    '(hover: hover) and (min-width: 1024px)'
                                ).matches
                            ) {
                                fecharDepartamentos();
                            }
                        }}
                    >
                        <button
                            type="button"
                            onClick={alternarDepartamentos}
                            aria-expanded={departamentosAberto}
                            className="w-full flex items-center gap-3 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-4 cursor-pointer"
                        >
                            <Menu size={22}/>

                            Departamentos

                            <ChevronDown
                                size={16}
                                className={`ml-auto transition-transform ${
                                    departamentosAberto
                                        ? 'rotate-180'
                                        : ''
                                }`}
                            />
                        </button>

                        {departamentosAberto && (
                            <div className="absolute top-full left-0 w-full lg:w-60 bg-white border border-slate-200 shadow-xl rounded-b-lg z-50">

                                {departamentos.map(departamento => (
                                    <div
                                        key={departamento.nome}
                                        className="relative"
                                        onMouseEnter={() => {
                                            if (
                                                window.matchMedia(
                                                    '(hover: hover) and (min-width: 1024px)'
                                                ).matches
                                            ) {
                                                setCategoriaAtiva(departamento.nome);
                                            }
                                        }}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCategoriaAtiva(
                                                    categoriaAtiva === departamento.nome
                                                        ? null
                                                        : departamento.nome
                                                );
                                            }}
                                            aria-expanded={
                                                categoriaAtiva === departamento.nome
                                            }
                                            className={`flex items-center gap-3 w-full px-5 py-4 text-sm font-medium cursor-pointer ${
                                                categoriaAtiva === departamento.nome
                                                    ? 'bg-blue-50 text-blue-600'
                                                    : 'text-slate-700 hover:bg-blue-50'
                                            }`}
                                        >
                                            <departamento.icone size={21}/>

                                            <span className="flex-1 text-left">
                                                {departamento.nome}
                                            </span>

                                            <ChevronRight
                                                size={16}
                                                className={`transition-transform ${
                                                    categoriaAtiva === departamento.nome
                                                        ? 'rotate-90 lg:rotate-0'
                                                        : ''
                                                }`}
                                            />
                                        </button>

                                        {/* SUBCATEGORIAS */}
                                        {categoriaAtiva === departamento.nome && (
                                            <div className="relative lg:absolute lg:top-0 lg:left-full w-full lg:w-72 bg-white border border-slate-200 lg:shadow-xl lg:rounded-r-lg max-h-[60vh] overflow-y-auto">

                                                {departamento.subcategorias.map(subcategoria => (
                                                    <button
                                                        type="button"
                                                        key={subcategoria.nome}
                                                        onClick={() =>
                                                            abrirCategoria(subcategoria.nome)
                                                        }
                                                        className="flex items-center gap-3 w-full px-5 py-4 text-left text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                                                    >
                                                        <subcategoria.icone
                                                            size={20}
                                                            className="text-blue-600 shrink-0"
                                                        />

                                                        {subcategoria.nome}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* MENUS PRINCIPAIS */}
                    <div className="flex flex-1 flex-wrap">

                        {menus.map(menu => (
                            <Link
                                key={menu.nome}
                                to={menu.rota}
                                onClick={fecharDepartamentos}
                                aria-current={
                                    menuAtivo(menu.rota)
                                        ? 'page'
                                        : undefined
                                }
                                className={`flex-1 text-center px-3 lg:px-5 py-4 whitespace-nowrap text-sm font-semibold text-white transition-colors ${
                                    menuAtivo(menu.rota)
                                        ? 'bg-blue-700'
                                        : 'hover:bg-blue-700'
                                }`}
                            >
                                {menu.nome}
                            </Link>
                        ))}
                    </div>
                </nav>
            </div>
        </header>
    );
}

export default Header;