import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ShoppingBag,
    Package,
    Search,
    Eye,
    X,
    LoaderCircle,
    ArrowRight
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

interface ItemCompra {
    id: number;
    nome: string;
    quantidade: number;
    preco: number;
}

interface Compra {
    id: number;
    data: string;
    status: string;
    total: number;
    pagamento: string;
    itens: ItemCompra[];
}

function formatarValor(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function formatarData(data: string) {
    return new Date(data.length === 10 ? `${data}T00:00:00` : data)
        .toLocaleDateString('pt-BR');
}

function corStatus(status: string) {
    switch (status.toLowerCase()) {
        case 'concluída':
        case 'concluida':
        case 'entregue':
        case 'confirmada':
            return 'bg-green-50 text-green-700';
        case 'cancelada':
            return 'bg-red-50 text-red-600';
        default:
            return 'bg-amber-50 text-amber-700';
    }
}

function MinhasCompras() {
    const navigate = useNavigate();

    const [compras, setCompras] = useState<Compra[]>([]);
    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('Todos');
    const [selecionada, setSelecionada] = useState<Compra | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function carregarCompras() {
            try {
                const resposta = await fetch(
                    `${API_URL}/clientes/me/compras`,
                    {
                        credentials: 'include',
                        cache: 'no-store',
                        signal: controller.signal
                    }
                );

                if (resposta.status === 401 || resposta.status === 403) {
                    navigate('/login', { replace: true });
                    return;
                }

                if (!resposta.ok) {
                    throw new Error('Compras indisponíveis.');
                }

                const dados: Compra[] = await resposta.json();

                setCompras(dados);

            } catch {
                if (!controller.signal.aborted) {
                    setErro('Não foi possível carregar seu histórico de compras.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarCompras();

        return () => controller.abort();
    }, [navigate]);

    const statusDisponiveis = [
        'Todos',
        ...new Set(compras.map(compra => compra.status))
    ];

    const comprasFiltradas = compras
        .filter(compra => {
            const termo = pesquisa.trim().toLowerCase();

            const correspondePesquisa =
                String(compra.id).includes(termo) ||
                compra.itens.some(item =>
                    item.nome.toLowerCase().includes(termo)
                );

            const correspondeStatus =
                filtro === 'Todos' || compra.status === filtro;

            return correspondePesquisa && correspondeStatus;
        })
        .sort((a, b) =>
            new Date(b.data).getTime() - new Date(a.data).getTime()
        );

    return (
        <div className="space-y-6">

            {/* Título */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Histórico de compras
                </h1>
                <p className="text-sm text-slate-500 mt-2">
                    Consulte suas compras realizadas na TechFix.
                </p>
            </div>

            {/* Pesquisa e filtros */}
            <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

                <div className="flex flex-col sm:flex-row gap-4">

                    <div className="relative flex-1">
                        <Search
                            size={20}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            placeholder="Pesquisar compra ou produto..."
                            value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            className="w-full border border-slate-200 rounded-lg pl-12 pr-4 py-3 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={filtro}
                        onChange={e => setFiltro(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-600 outline-none focus:border-blue-500"
                    >
                        {statusDisponiveis.map(status => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>

                </div>

            </section>

            {/* Carregamento */}
            {carregando && (
                <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
                    <LoaderCircle
                        className="animate-spin text-blue-600"
                    />
                    Carregando suas compras...
                </div>
            )}

            {/* Erro */}
            {erro && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-sm">
                    {erro}
                </div>
            )}

            {/* Histórico vazio */}
            {!carregando && !erro && compras.length === 0 && (
                <section className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">

                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ShoppingBag size={36} />
                    </div>

                    <h2 className="text-xl font-bold text-slate-800">
                        Você ainda não possui compras
                    </h2>

                    <p className="text-sm text-slate-500 mt-3">
                        Suas compras realizadas aparecerão aqui.
                    </p>

                    <Link
                        to="/produtos"
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 py-3 mt-6 font-semibold text-sm"
                    >
                        Explorar produtos
                        <ArrowRight size={18} />
                    </Link>

                </section>
            )}

            {/* Nenhum resultado */}
            {!carregando && !erro && compras.length > 0 && comprasFiltradas.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
                    Nenhuma compra encontrada.
                </div>
            )}

            {/* Lista de compras */}
            {!carregando && !erro && comprasFiltradas.map(compra => (
                <article
                    key={compra.id}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                >

                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-slate-200">

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                                <Package size={23} />
                            </div>

                            <div>
                                <h2 className="font-bold text-slate-800">
                                    Compra #{compra.id}
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    {formatarData(compra.data)}
                                </p>
                            </div>

                        </div>

                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${corStatus(compra.status)}`}>
                            {compra.status}
                        </span>

                    </div>

                    <div className="p-5 space-y-4">

                        {compra.itens.map(item => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-4"
                            >
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        {item.nome}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Quantidade: {item.quantidade}
                                    </p>
                                </div>

                                <span className="text-sm font-semibold text-slate-700">
                                    {formatarValor(item.preco * item.quantidade)}
                                </span>
                            </div>
                        ))}

                    </div>

                    <div className="border-t border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">

                        <div>
                            <p className="text-xs text-slate-500">
                                Valor total
                            </p>
                            <p className="text-xl font-bold text-slate-800">
                                {formatarValor(compra.total)}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelecionada(compra)}
                            className="flex items-center gap-2 border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer"
                        >
                            <Eye size={18} />
                            Ver detalhes
                        </button>

                    </div>

                </article>
            ))}

            {/* Modal de detalhes */}
            {selecionada && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-compra"
                        className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl"
                    >

                        <div className="flex items-center justify-between p-6 border-b border-slate-200">

                            <h2 id="titulo-compra" className="text-xl font-bold text-slate-800">
                                Detalhes da compra
                            </h2>

                            <button
                                type="button"
                                aria-label="Fechar detalhes"
                                onClick={() => setSelecionada(null)}
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                                <X size={24} />
                            </button>

                        </div>

                        <div className="p-6 space-y-6">

                            <div className="grid grid-cols-2 gap-5 text-sm">

                                <div>
                                    <p className="text-slate-500">Compra</p>
                                    <p className="font-semibold text-slate-800">
                                        #{selecionada.id}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Data</p>
                                    <p className="font-semibold text-slate-800">
                                        {formatarData(selecionada.data)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Pagamento</p>
                                    <p className="font-semibold text-slate-800">
                                        {selecionada.pagamento}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Status</p>
                                    <p className="font-semibold text-slate-800">
                                        {selecionada.status}
                                    </p>
                                </div>

                            </div>

                            <div className="border-t border-slate-200 pt-5">

                                <h3 className="font-bold text-slate-800 mb-4">
                                    Produtos adquiridos
                                </h3>

                                <div className="space-y-4">
                                    {selecionada.itens.map(item => (
                                        <div
                                            key={item.id}
                                            className="flex justify-between gap-4 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium text-slate-700">
                                                    {item.nome}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {item.quantidade} x {formatarValor(item.preco)}
                                                </p>
                                            </div>

                                            <p className="font-semibold text-slate-800">
                                                {formatarValor(item.preco * item.quantidade)}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                            </div>

                            <div className="flex justify-between items-center bg-slate-50 rounded-lg p-4">

                                <span className="font-semibold text-slate-700">
                                    Total da compra
                                </span>

                                <span className="text-xl font-bold text-blue-600">
                                    {formatarValor(selecionada.total)}
                                </span>

                            </div>

                            <button
                                type="button"
                                onClick={() => setSelecionada(null)}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold cursor-pointer"
                            >
                                Fechar
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
}

export default MinhasCompras;