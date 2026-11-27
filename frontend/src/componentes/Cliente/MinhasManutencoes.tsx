import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Wrench,
    Search,
    Clock,
    CheckCircle,
    XCircle,
    ClipboardList,
    CalendarDays,
    LoaderCircle,
    ArrowRight,
    Eye,
    X,
    RefreshCw
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

interface Peca {
    nome: string;
    quantidade: number;
    valor: number;
}

interface Historico {
    data: string;
    descricao: string;
}

interface Manutencao {
    id: number;
    protocolo: string;
    equipamento: string;
    marca: string;
    modelo: string;
    problema: string;
    diagnostico: string;
    status: string;
    entrada: string;
    previsao: string | null;
    pecas: Peca[];
    maoDeObra: number;
    total: number;
    historico: Historico[];
}

interface Solicitacao {
    id: string;
    equipamento: string;
    servico: string;
    problema: string;
    data: string;
    status: string;
    ordemId?: number;
}

const etapas = [
    'Recebido',
    'Em diagnóstico',
    'Aguardando aprovação',
    'Aguardando peças',
    'Em manutenção',
    'Pronto para retirada',
    'Entregue'
];

function formatarValor(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function formatarData(data: string | null) {
    if (!data) return 'Não informada';

    return new Date(
        data.length === 10 ? `${data}T00:00:00` : data
    ).toLocaleDateString('pt-BR');
}

function corStatus(status: string) {
    switch (status) {
        case 'Entregue':
        case 'Pronto para retirada':
        case 'Aceito':
            return 'bg-green-50 text-green-700';
        case 'Cancelado':
        case 'Recusado':
            return 'bg-red-50 text-red-600';
        case 'Pendente':
        case 'Aguardando aprovação':
        case 'Aguardando peças':
            return 'bg-amber-50 text-amber-700';
        default:
            return 'bg-blue-50 text-blue-700';
    }
}

function MinhasManutencoes() {
    const navigate = useNavigate();

    const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
    const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
    const [selecionada, setSelecionada] = useState<Manutencao | null>(null);

    const [aba, setAba] = useState<'solicitacoes' | 'manutencoes'>('manutencoes');
    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('Todos');
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [atualizacao, setAtualizacao] = useState(0);

    // Consultar solicitações e ordens do cliente autenticado
    useEffect(() => {
        const controller = new AbortController();

        async function carregarDados() {
            setCarregando(true);
            setErro('');

            try {
                const configuracao: RequestInit = {
                    credentials: 'include',
                    cache: 'no-store',
                    signal: controller.signal
                };

                const [respostaManutencoes, respostaSolicitacoes] =
                    await Promise.all([
                        fetch(
                            `${API_URL}/clientes/me/manutencoes`,
                            configuracao
                        ),
                        fetch(
                            `${API_URL}/clientes/me/solicitacoes`,
                            configuracao
                        )
                    ]);

                if (
                    [401, 403].includes(respostaManutencoes.status) ||
                    [401, 403].includes(respostaSolicitacoes.status)
                ) {
                    navigate('/login', { replace: true });
                    return;
                }

                if (!respostaManutencoes.ok || !respostaSolicitacoes.ok) {
                    throw new Error('Dados indisponíveis.');
                }

                const dadosManutencoes: Manutencao[] =
                    await respostaManutencoes.json();

                const dadosSolicitacoes: Solicitacao[] =
                    await respostaSolicitacoes.json();

                setManutencoes(dadosManutencoes);
                setSolicitacoes(dadosSolicitacoes);

            } catch {
                if (!controller.signal.aborted) {
                    setErro('Não foi possível carregar seus atendimentos.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarDados();

        return () => controller.abort();
    }, [navigate, atualizacao]);

    function trocarAba(novaAba: 'solicitacoes' | 'manutencoes') {
        setAba(novaAba);
        setPesquisa('');
        setFiltro('Todos');
    }

    const pendentes = solicitacoes.filter(
        s => s.status === 'Pendente'
    ).length;

    const emAndamento = manutencoes.filter(
        m => !['Entregue', 'Cancelado', 'Pronto para retirada'].includes(m.status)
    ).length;

    const prontas = manutencoes.filter(
        m => m.status === 'Pronto para retirada'
    ).length;

    const manutencoesFiltradas = manutencoes.filter(m => {
        const termo = pesquisa.trim().toLowerCase();

        const correspondePesquisa =
            String(m.id).includes(termo) ||
            m.equipamento.toLowerCase().includes(termo) ||
            m.modelo.toLowerCase().includes(termo) ||
            m.protocolo.toLowerCase().includes(termo);

        return correspondePesquisa &&
            (filtro === 'Todos' || m.status === filtro);
    });

    const solicitacoesFiltradas = solicitacoes.filter(s => {
        const termo = pesquisa.trim().toLowerCase();

        return (
            s.id.toLowerCase().includes(termo) ||
            s.equipamento.toLowerCase().includes(termo) ||
            s.servico.toLowerCase().includes(termo)
        ) && (filtro === 'Todos' || s.status === filtro);
    });

    const statusDisponiveis = aba === 'manutencoes'
        ? [...etapas, 'Cancelado']
        : ['Pendente', 'Aceito', 'Recusado'];

    return (
        <div className="space-y-6">

            {/* Título */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">
                        Acompanhamento de manutenção
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Acompanhe seus equipamentos e solicitações de assistência técnica.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={carregando}
                    onClick={() => setAtualizacao(valor => valor + 1)}
                    className="flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-lg px-4 py-3 text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={carregando ? 'animate-spin' : ''}
                    />
                    Atualizar
                </button>
            </div>

            {/* Indicadores */}
            {!carregando && !erro && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                        <Clock size={24} className="text-amber-500 mb-3"/>
                        <p className="text-sm text-slate-500">
                            Solicitações pendentes
                        </p>
                        <p className="text-2xl font-bold text-slate-800 mt-1">
                            {pendentes}
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                        <Wrench size={24} className="text-blue-600 mb-3"/>
                        <p className="text-sm text-slate-500">
                            Em andamento
                        </p>
                        <p className="text-2xl font-bold text-slate-800 mt-1">
                            {emAndamento}
                        </p>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                        <CheckCircle size={24} className="text-green-600 mb-3"/>
                        <p className="text-sm text-slate-500">
                            Prontos para retirada
                        </p>
                        <p className="text-2xl font-bold text-slate-800 mt-1">
                            {prontas}
                        </p>
                    </div>

                </div>
            )}

            {/* Abas */}
            <div className="bg-white border border-slate-200 rounded-xl p-2 flex flex-wrap gap-2">

                <button
                    type="button"
                    onClick={() => trocarAba('manutencoes')}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold cursor-pointer ${
                        aba === 'manutencoes'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:bg-slate-50'
                    }`}
                >
                    <Wrench size={18}/>
                    Minhas manutenções
                </button>

                <button
                    type="button"
                    onClick={() => trocarAba('solicitacoes')}
                    className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold cursor-pointer ${
                        aba === 'solicitacoes'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 hover:bg-slate-50'
                    }`}
                >
                    <ClipboardList size={18}/>
                    Minhas solicitações
                </button>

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
                            placeholder="Pesquisar equipamento ou protocolo..."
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

                        {statusDisponiveis.map(status => (
                            <option key={status}>{status}</option>
                        ))}
                    </select>

                </div>
            </section>

            {/* Carregamento */}
            {carregando && (
                <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
                    <LoaderCircle className="animate-spin text-blue-600"/>
                    Carregando seus atendimentos...
                </div>
            )}

            {/* Erro */}
            {erro && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-5 text-sm">
                    {erro}
                </div>
            )}

            {/* Lista vazia */}
            {!carregando && !erro && (
                (aba === 'manutencoes' && manutencoesFiltradas.length === 0) ||
                (aba === 'solicitacoes' && solicitacoesFiltradas.length === 0)
            ) && (
                <section className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">

                    <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Wrench size={36}/>
                    </div>

                    <h2 className="text-xl font-bold text-slate-800">
                        Nenhum atendimento encontrado
                    </h2>

                    <p className="text-sm text-slate-500 mt-3">
                        Consulte seus filtros ou solicite uma assistência técnica.
                    </p>

                    <Link
                        to="/assistencia-tecnica"
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6 py-3 mt-6 font-semibold text-sm"
                    >
                        Solicitar assistência
                        <ArrowRight size={18}/>
                    </Link>

                </section>
            )}

            {/* Solicitações */}
            {!carregando && !erro && aba === 'solicitacoes' &&
                solicitacoesFiltradas.map(solicitacao => (
                    <article
                        key={solicitacao.id}
                        className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4"
                    >

                        <div className="flex flex-wrap items-center justify-between gap-3">

                            <div>
                                <h2 className="font-bold text-slate-800">
                                    {solicitacao.equipamento}
                                </h2>

                                <p className="text-sm text-slate-500 mt-1">
                                    {solicitacao.servico}
                                </p>
                            </div>

                            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${corStatus(solicitacao.status)}`}>
                                {solicitacao.status}
                            </span>

                        </div>

                        <p className="text-xs text-slate-500 break-all">
                            Protocolo: {solicitacao.id}
                        </p>

                        <p className="text-sm text-slate-600">
                            {solicitacao.problema}
                        </p>

                        <p className="text-xs text-slate-500">
                            Solicitado em: {formatarData(solicitacao.data)}
                        </p>

                        {solicitacao.status === 'Pendente' && (
                            <div className="flex items-center gap-2 bg-amber-50 text-amber-700 rounded-lg p-3 text-sm">
                                <Clock size={18}/>
                                Aguardando análise da equipe técnica.
                            </div>
                        )}

                        {solicitacao.status === 'Aceito' && (
                            <div className="flex items-center gap-2 bg-green-50 text-green-700 rounded-lg p-3 text-sm">
                                <CheckCircle size={18}/>
                                Solicitação aceita pela equipe técnica.
                            </div>
                        )}

                        {solicitacao.status === 'Aceito' &&
                            solicitacao.ordemId && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        trocarAba('manutencoes');
                                        setPesquisa(String(solicitacao.ordemId));
                                    }}
                                    className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
                                >
                                    Consultar ordem de serviço
                                </button>
                            )}

                        {solicitacao.status === 'Recusado' && (
                            <div className="flex items-center gap-2 bg-red-50 text-red-600 rounded-lg p-3 text-sm">
                                <XCircle size={18}/>
                                Solicitação recusada.
                            </div>
                        )}

                    </article>
                ))
            }

            {/* Ordens de serviço */}
            {!carregando && !erro && aba === 'manutencoes' &&
                manutencoesFiltradas.map(manutencao => (
                    <article
                        key={manutencao.id}
                        className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                    >

                        <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-slate-200">

                            <div className="flex items-center gap-3">

                                <div className="bg-blue-50 text-blue-600 rounded-lg p-3">
                                    <Wrench size={24}/>
                                </div>

                                <div>
                                    <h2 className="font-bold text-slate-800">
                                        Ordem de serviço #{manutencao.id}
                                    </h2>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {manutencao.equipamento} — {manutencao.modelo}
                                    </p>
                                </div>

                            </div>

                            <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${corStatus(manutencao.status)}`}>
                                {manutencao.status}
                            </span>

                        </div>

                        <div className="p-5 space-y-5">

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <div className="flex items-center gap-3">
                                    <CalendarDays size={20} className="text-slate-400"/>
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Data de entrada
                                        </p>
                                        <p className="text-sm font-medium text-slate-700">
                                            {formatarData(manutencao.entrada)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Clock size={20} className="text-slate-400"/>
                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Previsão de entrega
                                        </p>
                                        <p className="text-sm font-medium text-slate-700">
                                            {formatarData(manutencao.previsao)}
                                        </p>
                                    </div>
                                </div>

                            </div>

                            {/* Situação atual */}
                            <div className="bg-slate-50 rounded-lg p-4">

                                <p className="text-xs text-slate-500 mb-2">
                                    Situação atual
                                </p>

                                <div className="flex items-center gap-3">

                                    {manutencao.status === 'Cancelado'
                                        ? <XCircle className="text-red-500"/>
                                        : manutencao.status === 'Entregue' ||
                                          manutencao.status === 'Pronto para retirada'
                                            ? <CheckCircle className="text-green-600"/>
                                            : <Clock className="text-blue-600"/>
                                    }

                                    <p className="font-semibold text-slate-700">
                                        {manutencao.status}
                                    </p>

                                </div>

                            </div>

                        </div>

                        <div className="border-t border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">

                            <div>
                                <p className="text-xs text-slate-500">
                                    Valor informado
                                </p>
                                <p className="text-xl font-bold text-slate-800">
                                    {formatarValor(manutencao.total)}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelecionada(manutencao)}
                                className="flex items-center gap-2 border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg px-4 py-2.5 text-sm font-semibold cursor-pointer"
                            >
                                <Eye size={18}/>
                                Ver detalhes
                            </button>

                        </div>

                    </article>
                ))
            }

            {/* Modal de detalhes */}
            {selecionada && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-manutencao"
                        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl"
                    >

                        <div className="flex items-center justify-between p-6 border-b border-slate-200">

                            <h2 id="titulo-manutencao" className="text-xl font-bold text-slate-800">
                                Ordem de serviço #{selecionada.id}
                            </h2>

                            <button
                                type="button"
                                aria-label="Fechar detalhes"
                                onClick={() => setSelecionada(null)}
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                                <X size={24}/>
                            </button>

                        </div>

                        <div className="p-6 space-y-6">

                            {/* Equipamento */}
                            <div className="grid grid-cols-2 gap-5 text-sm">

                                <div>
                                    <p className="text-slate-500">Equipamento</p>
                                    <p className="font-semibold text-slate-800">
                                        {selecionada.equipamento}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Marca</p>
                                    <p className="font-semibold text-slate-800">
                                        {selecionada.marca}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Modelo</p>
                                    <p className="font-semibold text-slate-800">
                                        {selecionada.modelo}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Status</p>
                                    <span className={`inline-block mt-1 text-xs font-semibold px-3 py-1 rounded-full ${corStatus(selecionada.status)}`}>
                                        {selecionada.status}
                                    </span>
                                </div>

                            </div>

                            {/* Problema */}
                            <div className="bg-slate-50 rounded-lg p-4">
                                <h3 className="font-bold text-slate-700 mb-2">
                                    Problema relatado
                                </h3>
                                <p className="text-sm text-slate-600 whitespace-pre-wrap">
                                    {selecionada.problema}
                                </p>
                            </div>

                            {/* Diagnóstico */}
                            <div className="bg-blue-50 rounded-lg p-4">
                                <h3 className="font-bold text-blue-700 mb-2">
                                    Diagnóstico técnico
                                </h3>
                                <p className="text-sm text-slate-600 whitespace-pre-wrap">
                                    {selecionada.diagnostico ||
                                        'Aguardando diagnóstico da equipe técnica.'}
                                </p>
                            </div>

                            {/* Peças */}
                            <div>
                                <h3 className="font-bold text-slate-800 mb-4">
                                    Peças e componentes
                                </h3>

                                {selecionada.pecas.length === 0 && (
                                    <p className="text-sm text-slate-500">
                                        Nenhuma peça informada.
                                    </p>
                                )}

                                <div className="space-y-3">

                                    {selecionada.pecas.map((peca, index) => (
                                        <div
                                            key={index}
                                            className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm"
                                        >
                                            <div>
                                                <p className="font-medium text-slate-700">
                                                    {peca.nome}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    Quantidade: {peca.quantidade}
                                                </p>
                                            </div>

                                            <span className="font-semibold text-slate-800">
                                                {formatarValor(peca.valor * peca.quantidade)}
                                            </span>
                                        </div>
                                    ))}

                                </div>
                            </div>

                            {/* Valores */}
                            <div className="bg-slate-50 rounded-xl p-5 space-y-3">

                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Peças e componentes</span>
                                    <span>
                                        {formatarValor(
                                            selecionada.pecas.reduce(
                                                (total, peca) =>
                                                    total + peca.valor * peca.quantidade,
                                                0
                                            )
                                        )}
                                    </span>
                                </div>

                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Mão de obra</span>
                                    <span>{formatarValor(selecionada.maoDeObra)}</span>
                                </div>

                                <div className="border-t border-slate-200 pt-4 flex justify-between items-center">
                                    <span className="font-bold text-slate-800">
                                        Valor total
                                    </span>
                                    <span className="text-2xl font-bold text-blue-600">
                                        {formatarValor(selecionada.total)}
                                    </span>
                                </div>

                            </div>

                            {/* Histórico */}
                            <div>

                                <h3 className="font-bold text-slate-800 mb-5">
                                    Histórico do atendimento
                                </h3>

                                {selecionada.historico.length === 0 && (
                                    <p className="text-sm text-slate-500">
                                        Nenhuma atualização registrada.
                                    </p>
                                )}

                                <div className="border-l-2 border-blue-100 ml-2 space-y-6">

                                    {[...selecionada.historico]
                                        .sort((a, b) =>
                                            new Date(b.data).getTime() -
                                            new Date(a.data).getTime()
                                        )
                                        .map((evento, index) => (
                                            <div
                                                key={index}
                                                className="relative pl-6"
                                            >

                                                <div className="absolute -left-[7px] top-1 w-3 h-3 bg-blue-600 rounded-full ring-4 ring-white"/>

                                                <p className="text-xs text-slate-400 mb-1">
                                                    {formatarData(evento.data)}
                                                </p>

                                                <p className="text-sm font-medium text-slate-700">
                                                    {evento.descricao}
                                                </p>

                                            </div>
                                        ))
                                    }

                                </div>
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

export default MinhasManutencoes;