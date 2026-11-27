import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    ClipboardList,
    Search,
    Eye,
    X,
    CheckCircle,
    XCircle,
    LoaderCircle,
    ArrowRight,
    CalendarDays,
    Clock
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

interface ItemOrcamento {
    nome: string;
    quantidade: number;
    preco: number;
}

interface Orcamento {
    id: number;
    tipo: string;
    data: string;
    validade: string;
    status: string;
    itens: ItemOrcamento[];
    maoDeObra: number;
    desconto: number;
    total: number;
    observacao: string;
    podeResponder: boolean;
}

function formatarValor(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function formatarData(data: string) {
    if (!data) return 'Não informada';

    return new Date(
        data.length === 10 ? `${data}T00:00:00` : data
    ).toLocaleDateString('pt-BR');
}

function corStatus(status: string) {
    switch (status.toLowerCase()) {
        case 'aprovado':
            return 'bg-green-50 text-green-700';
        case 'recusado':
        case 'cancelado':
            return 'bg-red-50 text-red-600';
        case 'expirado':
            return 'bg-slate-100 text-slate-600';
        default:
            return 'bg-amber-50 text-amber-700';
    }
}

function MeusOrcamentos() {
    const navigate = useNavigate();

    const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('Todos');
    const [selecionado, setSelecionado] = useState<Orcamento | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [processando, setProcessando] = useState(false);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [erroModal, setErroModal] = useState('');

    // Buscar orçamentos do cliente autenticado
    useEffect(() => {
        const controller = new AbortController();

        async function carregarOrcamentos() {
            try {
                const resposta = await fetch(
                    `${API_URL}/clientes/me/orcamentos`,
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
                    throw new Error('Orçamentos indisponíveis.');
                }

                const dados: Orcamento[] = await resposta.json();
                setOrcamentos(dados);

            } catch {
                if (!controller.signal.aborted) {
                    setErro('Não foi possível carregar seus orçamentos.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarOrcamentos();

        return () => controller.abort();
    }, [navigate]);

    // Aprovar ou recusar orçamento
    async function responderOrcamento(
        status: 'Aprovado' | 'Recusado'
    ) {
        if (!selecionado || processando || !selecionado.podeResponder) {
            return;
        }

        const acao = status === 'Aprovado' ? 'aprovar' : 'recusar';

        if (!window.confirm(`Deseja realmente ${acao} este orçamento?`)) {
            return;
        }

        setProcessando(true);
        setErroModal('');
        setMensagem('');

        try {
            const resposta = await fetch(
                `${API_URL}/clientes/me/orcamentos/${selecionado.id}/resposta`,
                {
                    method: 'PATCH',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status })
                }
            );

            if (resposta.status === 401 || resposta.status === 403) {
                navigate('/login', { replace: true });
                return;
            }

            if (resposta.status === 409) {
                setErroModal(
                    'Este orçamento não está mais disponível para aprovação ou recusa.'
                );
                return;
            }

            if (!resposta.ok) {
                throw new Error('Não foi possível registrar sua resposta.');
            }

            const atualizado: Orcamento = await resposta.json();

            setOrcamentos(atuais =>
                atuais.map(orcamento =>
                    orcamento.id === atualizado.id
                        ? atualizado
                        : orcamento
                )
            );

            setSelecionado(atualizado);

            setMensagem(
                status === 'Aprovado'
                    ? 'Orçamento aprovado com sucesso!'
                    : 'Orçamento recusado com sucesso!'
            );

        } catch {
            setErroModal('Não foi possível confirmar sua resposta.');
        } finally {
            setProcessando(false);
        }
    }

    const orcamentosFiltrados = orcamentos
        .filter(orcamento => {
            const termo = pesquisa.trim().toLowerCase();

            const correspondePesquisa =
                String(orcamento.id).includes(termo) ||
                orcamento.tipo.toLowerCase().includes(termo) ||
                orcamento.itens.some(item =>
                    item.nome.toLowerCase().includes(termo)
                );

            const correspondeStatus =
                filtro === 'Todos' || orcamento.status === filtro;

            return correspondePesquisa && correspondeStatus;
        })
        .sort((a, b) =>
            new Date(b.data).getTime() - new Date(a.data).getTime()
        );

    const pendentes = orcamentos.filter(
        o => o.status === 'Pendente'
    ).length;

    const aprovados = orcamentos.filter(
        o => o.status === 'Aprovado'
    ).length;

    const recusados = orcamentos.filter(
        o => o.status === 'Recusado'
    ).length;

    return (
        <div className="space-y-6">

            {/* Título */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Meus orçamentos
                </h1>
                <p className="text-sm text-slate-500 mt-2">
                    Consulte e acompanhe seus orçamentos na TechFix.
                </p>
            </div>

            {/* Resumo */}
            {!carregando && !erro && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                        <Clock size={24} className="text-amber-500 mb-3"/>
                        <p className="text-sm text-slate-500">Pendentes</p>
                        <p className="text-2xl font-bold text-slate-800 mt-1">
                            {pendentes}
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                        <CheckCircle size={24} className="text-green-600 mb-3"/>
                        <p className="text-sm text-slate-500">Aprovados</p>
                        <p className="text-2xl font-bold text-slate-800 mt-1">
                            {aprovados}
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                        <XCircle size={24} className="text-red-500 mb-3"/>
                        <p className="text-sm text-slate-500">Recusados</p>
                        <p className="text-2xl font-bold text-slate-800 mt-1">
                            {recusados}
                        </p>
                    </div>

                </div>
            )}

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
                            placeholder="Pesquisar orçamento..."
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
                        <option>Todos</option>
                        <option>Pendente</option>
                        <option>Aprovado</option>
                        <option>Recusado</option>
                        <option>Cancelado</option>
                        <option>Expirado</option>
                    </select>

                </div>

            </section>

            {/* Carregamento */}
            {carregando && (
                <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
                    <LoaderCircle className="animate-spin text-blue-600"/>
                    Carregando seus orçamentos...
                </div>
            )}

            {/* Erro */}
            {erro && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-sm">
                    {erro}
                </div>
            )}

            {/* Confirmação */}
            {mensagem && (
                <div role="status" className="bg-green-50 border border-green-200 text-green-700 rounded-xl p-5 text-sm">
                    {mensagem}
                </div>
            )}

            {/* Lista vazia */}
            {!carregando && !erro && orcamentos.length === 0 && (
                <section className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">

                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <ClipboardList size={36}/>
                    </div>

                    <h2 className="text-xl font-bold text-slate-800">
                        Você ainda não possui orçamentos
                    </h2>

                    <p className="text-sm text-slate-500 mt-3">
                        Seus orçamentos solicitados aparecerão aqui.
                    </p>

                    <Link
                        to="/produtos"
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 py-3 mt-6 font-semibold text-sm"
                    >
                        Explorar produtos
                        <ArrowRight size={18}/>
                    </Link>

                </section>
            )}

            {!carregando && !erro && orcamentos.length > 0 && orcamentosFiltrados.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
                    Nenhum orçamento encontrado.
                </div>
            )}

            {/* Orçamentos */}
            {!carregando && !erro && orcamentosFiltrados.map(orcamento => (
                <article
                    key={orcamento.id}
                    className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                >

                    <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-slate-200">

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                                <ClipboardList size={24}/>
                            </div>

                            <div>
                                <h2 className="font-bold text-slate-800">
                                    Orçamento #{orcamento.id}
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    {orcamento.tipo}
                                </p>
                            </div>

                        </div>

                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${corStatus(orcamento.status)}`}>
                            {orcamento.status}
                        </span>

                    </div>

                    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">

                        <div className="flex items-center gap-3">
                            <CalendarDays size={20} className="text-slate-400"/>
                            <div>
                                <p className="text-xs text-slate-500">Solicitação</p>
                                <p className="font-medium text-slate-700">
                                    {formatarData(orcamento.data)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Clock size={20} className="text-slate-400"/>
                            <div>
                                <p className="text-xs text-slate-500">Validade</p>
                                <p className="font-medium text-slate-700">
                                    {formatarData(orcamento.validade)}
                                </p>
                            </div>
                        </div>

                    </div>

                    <div className="border-t border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">

                        <div>
                            <p className="text-xs text-slate-500">
                                Valor do orçamento
                            </p>
                            <p className="text-xl font-bold text-slate-800">
                                {formatarValor(orcamento.total)}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                setSelecionado(orcamento);
                                setErroModal('');
                            }}
                            className="flex items-center gap-2 border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer"
                        >
                            <Eye size={18}/>
                            Ver detalhes
                        </button>

                    </div>

                </article>
            ))}

            {/* Modal de detalhes */}
            {selecionado && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-orcamento"
                        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
                    >

                        <div className="flex items-center justify-between p-6 border-b border-slate-200">

                            <h2 id="titulo-orcamento" className="text-xl font-bold text-slate-800">
                                Orçamento #{selecionado.id}
                            </h2>

                            <button
                                type="button"
                                aria-label="Fechar"
                                disabled={processando}
                                onClick={() => setSelecionado(null)}
                                className="text-slate-400 hover:text-red-600 cursor-pointer disabled:opacity-50"
                            >
                                <X size={24}/>
                            </button>

                        </div>

                        <div className="p-6 space-y-6">

                            <div className="grid grid-cols-2 gap-5 text-sm">

                                <div>
                                    <p className="text-slate-500">Tipo</p>
                                    <p className="font-semibold text-slate-800">
                                        {selecionado.tipo}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Status</p>
                                    <span className={`inline-block mt-1 text-xs font-semibold px-3 py-1 rounded-full ${corStatus(selecionado.status)}`}>
                                        {selecionado.status}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-slate-500">Data</p>
                                    <p className="font-semibold text-slate-800">
                                        {formatarData(selecionado.data)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Validade</p>
                                    <p className="font-semibold text-slate-800">
                                        {formatarData(selecionado.validade)}
                                    </p>
                                </div>

                            </div>

                            {/* Itens */}
                            <div className="border-t border-slate-200 pt-5">

                                <h3 className="font-bold text-slate-800 mb-4">
                                    Produtos e componentes
                                </h3>

                                {selecionado.itens.length === 0 && (
                                    <p className="text-sm text-slate-500">
                                        Nenhum componente informado.
                                    </p>
                                )}

                                <div className="space-y-4">

                                    {selecionado.itens.map((item, index) => (
                                        <div
                                            key={index}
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

                            {/* Valores */}
                            <div className="bg-slate-50 rounded-xl p-5 space-y-3 text-sm">

                                <div className="flex justify-between text-slate-600">
                                    <span>Subtotal dos produtos</span>
                                    <span>
                                        {formatarValor(
                                            selecionado.itens.reduce(
                                                (total, item) =>
                                                    total + item.preco * item.quantidade,
                                                0
                                            )
                                        )}
                                    </span>
                                </div>

                                <div className="flex justify-between text-slate-600">
                                    <span>Mão de obra</span>
                                    <span>{formatarValor(selecionado.maoDeObra)}</span>
                                </div>

                                <div className="flex justify-between text-green-600">
                                    <span>Desconto</span>
                                    <span>- {formatarValor(selecionado.desconto)}</span>
                                </div>

                                <div className="border-t border-slate-200 pt-4 flex justify-between items-center">

                                    <span className="font-bold text-slate-800">
                                        Valor total
                                    </span>

                                    <span className="text-2xl font-bold text-blue-600">
                                        {formatarValor(selecionado.total)}
                                    </span>

                                </div>

                            </div>

                            {/* Observações */}
                            {selecionado.observacao && (
                                <div className="bg-slate-50 rounded-lg p-4">

                                    <h3 className="text-sm font-bold text-slate-700 mb-2">
                                        Observações
                                    </h3>

                                    <p className="text-sm text-slate-500 whitespace-pre-wrap">
                                        {selecionado.observacao}
                                    </p>

                                </div>
                            )}

                            {erroModal && (
                                <div role="alert" className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-600">
                                    {erroModal}
                                </div>
                            )}

                            {/* Aprovação e recusa */}
                            {selecionado.status === 'Pendente' && selecionado.podeResponder && (
                                <>
                                    <p className="text-xs text-slate-500">
                                        A aprovação do orçamento não realiza
                                        pagamento automático.
                                    </p>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                                        <button
                                            type="button"
                                            disabled={processando}
                                            onClick={() => responderOrcamento('Recusado')}
                                            className="flex items-center justify-center gap-2 border border-red-500 text-red-600 hover:bg-red-50 rounded-lg py-3 font-semibold text-sm cursor-pointer disabled:opacity-50"
                                        >
                                            <XCircle size={18}/>
                                            Recusar orçamento
                                        </button>

                                        <button
                                            type="button"
                                            disabled={processando}
                                            onClick={() => responderOrcamento('Aprovado')}
                                            className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 font-semibold text-sm cursor-pointer disabled:opacity-50"
                                        >
                                            {processando
                                                ? <LoaderCircle size={18} className="animate-spin"/>
                                                : <CheckCircle size={18}/>
                                            }
                                            Aprovar orçamento
                                        </button>

                                    </div>
                                </>
                            )}

                            <button
                                type="button"
                                disabled={processando}
                                onClick={() => setSelecionado(null)}
                                className="w-full border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg py-3 font-semibold text-sm cursor-pointer disabled:opacity-50"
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

export default MeusOrcamentos;