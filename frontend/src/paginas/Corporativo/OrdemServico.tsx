import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Wrench, Plus, Search, X, Pencil, Eye,
    Clock, CheckCircle, DollarSign, Ban,
    Trash2, ClipboardList, Inbox
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';
import {
    useAtendimentos,
    atualizarAtendimento
} from '../../services/atendimentoService';
import type { Atendimento } from '../../types/Atendimento';

const statusLista = [
    'Recebido',
    'Em diagnóstico',
    'Aguardando aprovação',
    'Aguardando peças',
    'Em manutenção',
    'Pronto para retirada',
    'Entregue',
    'Cancelado'
] as const;

type Status = typeof statusLista[number];

interface Peca {
    nome: string;
    quantidade: number;
    valor: number;
}

interface Historico {
    data: string;
    descricao: string;
    responsavel: string;
}

interface Ordem {
    id: number;
    solicitacaoId?: string;
    cliente: string;
    equipamento: string;
    marca: string;
    modelo: string;
    problema: string;
    diagnostico: string;
    pecas: Peca[];
    maoDeObra: number;
    entrada: string;
    previsao: string;
    responsavel: string;
    status: Status;
    historico: Historico[];
}

interface Props {
    perfil: 'ADMIN' | 'OPERADOR';
}

const clientes = [
    'Lucas Ferreira',
    'Mariana Costa'
];

const componentes = [
    { nome: 'AMD Ryzen 7 5700X', valor: 999.90 },
    { nome: 'GeForce RTX 5060 Ti', valor: 2899.90 },
    { nome: 'Kingston Fury 16GB', valor: 279.90 }
];

const CHAVE = 'techfix_ordens_servico';

const input = 'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';

const label = 'block text-sm font-semibold text-slate-700 mb-2';

const botao = 'flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer';

function moeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function total(os: Ordem) {
    return (
        Math.round(os.maoDeObra * 100) +
        os.pecas.reduce((s, p) =>
            s + Math.round(p.valor * 100) * p.quantidade, 0)
    ) / 100;
}

function encerrada(os: Ordem) {
    return os.status === 'Entregue' ||
        os.status === 'Cancelado';
}

function carregarOrdens(): Ordem[] {
    try {
        return JSON.parse(localStorage.getItem(CHAVE) || '[]');
    } catch {
        return [];
    }
}

function novaOrdem(responsavel: string): Ordem {
    return {
        id: 0,
        cliente: '',
        equipamento: '',
        marca: '',
        modelo: '',
        problema: '',
        diagnostico: '',
        pecas: [],
        maoDeObra: 0,
        entrada: new Date().toLocaleDateString('pt-BR'),
        previsao: '',
        responsavel,
        status: 'Recebido',
        historico: []
    };
}

function Servicos({ perfil }: Props) {
    const admin = perfil === 'ADMIN';
    const responsavel = admin ? 'Administrador' : 'Operador';

    const atendimentos = useAtendimentos();
    const [params, setParams] = useSearchParams();

    const [ordens, setOrdens] = useState<Ordem[]>(carregarOrdens);

    const [aba, setAba] = useState<'solicitacoes' | 'ordens'>(
        params.get('aba') === 'solicitacoes'
            ? 'solicitacoes'
            : 'ordens'
    );

    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('');
    const [modal, setModal] = useState(params.get('acao') === 'novo');
    const [form, setForm] = useState<Ordem>(novaOrdem(responsavel));
    const [detalhes, setDetalhes] = useState<Ordem | null>(null);
    const [solicitacao, setSolicitacao] = useState<Atendimento | null>(null);
    const [peca, setPeca] = useState('');
    const [quantidade, setQuantidade] = useState('1');
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');

    const pendentes = atendimentos.filter(a =>
        a.status === 'Pendente'
    );

    const abertas = ordens.filter(o => !encerrada(o));

    const concluidas = ordens.filter(o =>
        o.status === 'Entregue'
    );

    const prontas = ordens.filter(o =>
        o.status === 'Pronto para retirada'
    );

    const faturamento = concluidas.reduce(
        (s, o) => s + Math.round(total(o) * 100), 0
    ) / 100;

    const filtradas = ordens.filter(o =>
        `${o.id} ${o.cliente} ${o.equipamento} ${o.modelo}`
            .toLowerCase().includes(pesquisa.toLowerCase().trim()) &&
        (!filtro || o.status === filtro)
    );

    const solicitacoesFiltradas = atendimentos.filter(a =>
        `${a.nome} ${a.servico} ${a.equipamento} ${a.id}`
            .toLowerCase().includes(pesquisa.toLowerCase().trim()) &&
        (!filtro || a.status === filtro)
    );

    function persistirOrdens(novas: Ordem[]) {
        localStorage.setItem(CHAVE, JSON.stringify(novas));
        setOrdens(novas);
    }

    function trocarAba(nova: 'solicitacoes' | 'ordens') {
        setAba(nova);
        setFiltro('');
        setPesquisa('');
        setErro('');
        setParams({ aba: nova }, { replace: true });
    }

    function atualizar<K extends keyof Ordem>(
        campo: K, valor: Ordem[K]
    ) {
        setForm(atual => ({ ...atual, [campo]: valor }));
    }

    function abrir(os?: Ordem) {
        setForm(os ? {
            ...os,
            pecas: os.pecas.map(p => ({ ...p }))
        } : novaOrdem(responsavel));

        setPeca('');
        setQuantidade('1');
        setErro('');
        setModal(true);
    }

    function fecharModal() {
        setModal(false);
        const novosParams = new URLSearchParams(params);
        novosParams.delete('acao');
        setParams(novosParams, { replace: true });
    }

    function aceitarAtendimento(a: Atendimento) {
        if (a.status !== 'Pendente') return;

        setForm({
            ...novaOrdem(responsavel),
            solicitacaoId: a.id,
            cliente: a.nome,
            equipamento: a.equipamento,
            marca: a.marca,
            modelo: a.modelo,
            problema: `${a.servico}: ${a.problema}`
        });

        setSolicitacao(null);
        setPeca('');
        setQuantidade('1');
        setErro('');
        setModal(true);
    }

    function recusarAtendimento(a: Atendimento) {
        if (!window.confirm('Recusar esta solicitação?')) return;

        try {
            atualizarAtendimento(a.id, 'Recusado');
            setSolicitacao(null);
            setMensagem('Solicitação recusada.');
            setErro('');
        } catch {
            setErro('Não foi possível recusar a solicitação.');
        }
    }

    function adicionarPeca() {
        const componente = componentes.find(c => c.nome === peca);
        const qtd = Number(quantidade);

        if (!componente || !Number.isInteger(qtd) || qtd <= 0) {
            setErro('Selecione uma peça e uma quantidade válida.');
            return;
        }

        const existente = form.pecas.find(p =>
            p.nome === componente.nome
        );

        atualizar('pecas', existente
            ? form.pecas.map(p =>
                p.nome === componente.nome
                    ? { ...p, quantidade: p.quantidade + qtd }
                    : p
            )
            : [...form.pecas, { ...componente, quantidade: qtd }]
        );

        setPeca('');
        setQuantidade('1');
        setErro('');
    }

    function salvar() {
        setErro('');

        if (!form.cliente.trim() ||
            !form.equipamento.trim() ||
            !form.problema.trim()) {
            setErro('Preencha cliente, equipamento e problema.');
            return;
        }

        if (!Number.isFinite(form.maoDeObra) ||
            form.maoDeObra < 0) {
            setErro('Informe um valor válido para a mão de obra.');
            return;
        }

        const atuais = carregarOrdens();
        const anterior = atuais.find(o => o.id === form.id);

        if (form.id && !anterior) {
            setErro('Ordem de serviço não encontrada.');
            return;
        }

        if (anterior && encerrada(anterior)) {
            setErro('Esta ordem já foi encerrada.');
            return;
        }

        if (form.status === 'Cancelado') {
            setErro('Utilize a opção de cancelamento.');
            return;
        }

        if (form.status === 'Entregue' &&
            anterior?.status !== 'Pronto para retirada') {
            setErro('A manutenção precisa estar pronta para retirada.');
            return;
        }

        if (['Pronto para retirada', 'Entregue'].includes(form.status) &&
            !form.diagnostico.trim()) {
            setErro('Registre o diagnóstico antes de concluir.');
            return;
        }

        if (!form.id && form.solicitacaoId) {
            const atendimento = atendimentos.find(a =>
                a.id === form.solicitacaoId
            );

            if (!atendimento || atendimento.status !== 'Pendente' ||
                atuais.some(o => o.solicitacaoId === form.solicitacaoId)) {
                setErro('Esta solicitação já foi processada.');
                return;
            }
        }

        const registro: Ordem = {
            ...form,
            id: form.id || Math.max(0, ...atuais.map(o => o.id)) + 1,
            responsavel,
            historico: [...(anterior?.historico || []), {
                data: new Date().toLocaleString('pt-BR'),
                descricao: !anterior
                    ? 'Ordem de serviço aberta'
                    : anterior.status !== form.status
                        ? `${anterior.status} → ${form.status}`
                        : 'Informações da manutenção atualizadas',
                responsavel
            }]
        };

        try {
            persistirOrdens(form.id
                ? atuais.map(o => o.id === form.id ? registro : o)
                : [registro, ...atuais]
            );

            if (!form.id && form.solicitacaoId) {
                try {
                    atualizarAtendimento(
                        form.solicitacaoId,
                        'Aceito',
                        registro.id
                    );
                } catch {
                    persistirOrdens(atuais);
                    throw new Error('Falha ao aceitar solicitação.');
                }
            }

            fecharModal();
            trocarAba('ordens');
            setMensagem('Ordem de serviço salva com sucesso.');
        } catch {
            setErro('Não foi possível salvar a ordem de serviço.');
        }
    }

    function cancelar(os: Ordem) {
        if (!admin || encerrada(os)) return;
        if (!window.confirm(`Cancelar a OS #${os.id}?`)) return;

        try {
            const atuais = carregarOrdens();

            persistirOrdens(atuais.map(o =>
                o.id === os.id && !encerrada(o) ? {
                    ...o,
                    status: 'Cancelado',
                    historico: [...o.historico, {
                        data: new Date().toLocaleString('pt-BR'),
                        descricao: 'Ordem de serviço cancelada',
                        responsavel
                    }]
                } : o
            ));

            setDetalhes(null);
            setMensagem('Ordem de serviço cancelada.');
        } catch {
            setErro('Não foi possível cancelar a ordem.');
        }
    }

    function corStatus(status: string) {
        if (['Cancelado', 'Recusado'].includes(status))
            return 'bg-red-50 text-red-600';

        if (['Entregue', 'Pronto para retirada', 'Aceito'].includes(status))
            return 'bg-green-50 text-green-700';

        if (status.startsWith('Aguardando') || status === 'Pendente')
            return 'bg-amber-50 text-amber-700';

        return 'bg-blue-50 text-blue-700';
    }

    return (
        <div className="space-y-6">

            {/* CABEÇALHO */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        {admin ? 'Assistência técnica' : 'Ordens de serviço'}
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Gerencie solicitações, manutenções e reparos.
                    </p>
                </div>

                <button onClick={() => abrir()} className={botao}>
                    <Plus size={20} /> Nova ordem de serviço
                </button>
            </div>

            {/* INDICADORES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <CardIndicador
                    titulo="Solicitações pendentes"
                    valor={pendentes.length}
                    icone={Inbox}
                    cor="amarelo"
                />

                <CardIndicador
                    titulo="Manutenções abertas"
                    valor={abertas.length}
                    icone={Wrench}
                    cor="azul"
                />

                <CardIndicador
                    titulo="Prontas para retirada"
                    valor={prontas.length}
                    icone={Clock}
                    cor="roxo"
                />

                <CardIndicador
                    titulo="Entregues"
                    valor={concluidas.length}
                    icone={CheckCircle}
                    cor="verde"
                />

                {admin && (
                    <CardIndicador
                        titulo="Faturamento de serviços"
                        valor={moeda(faturamento)}
                        icone={DollarSign}
                        cor="verde"
                    />
                )}
            </div>

            {mensagem && (
                <div className="flex justify-between items-center bg-green-50 text-green-700 p-4 rounded-lg text-sm">
                    {mensagem}
                    <button onClick={() => setMensagem('')}>
                        <X size={18} />
                    </button>
                </div>
            )}

            {erro && !modal && (
                <p className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
                    {erro}
                </p>
            )}

            {/* ABAS */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">

                <div className="flex flex-wrap border-b border-slate-200 px-5 gap-6">
                    <button
                        onClick={() => trocarAba('solicitacoes')}
                        className={`flex items-center gap-2 py-5 text-sm font-semibold border-b-2 cursor-pointer ${
                            aba === 'solicitacoes'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500'
                        }`}>
                        <Inbox size={19} />
                        Solicitações recebidas

                        <span className="bg-blue-50 text-blue-600 rounded-full px-2 py-1 text-xs">
                            {pendentes.length}
                        </span>
                    </button>

                    <button
                        onClick={() => trocarAba('ordens')}
                        className={`flex items-center gap-2 py-5 text-sm font-semibold border-b-2 cursor-pointer ${
                            aba === 'ordens'
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-slate-500'
                        }`}>
                        <ClipboardList size={19} />
                        Ordens de serviço
                    </button>
                </div>

                {/* PESQUISA */}
                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">
                    <div className="relative flex-1 min-w-48">
                        <Search size={19}
                            className="absolute left-3 top-3 text-slate-400" />

                        <input
                            value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            placeholder="Pesquisar cliente ou equipamento..."
                            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={filtro}
                        onChange={e => setFiltro(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm">

                        <option value="">Todos os status</option>

                        {(aba === 'ordens'
                            ? statusLista
                            : ['Pendente', 'Aceito', 'Recusado']
                        ).map(s => (
                            <option key={s}>{s}</option>
                        ))}
                    </select>
                </div>

                {/* SOLICITAÇÕES RECEBIDAS */}
                {aba === 'solicitacoes' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    {['Cliente', 'Serviço', 'Equipamento',
                                        'Data', 'Status', 'Ações'].map(t => (
                                        <th key={t} className="p-4">{t}</th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {solicitacoesFiltradas.map(a => (
                                    <tr key={a.id}
                                        className="border-t border-slate-100 hover:bg-slate-50">

                                        <td className="p-4 font-semibold">
                                            {a.nome}
                                            <p className="text-xs text-slate-400 mt-1">
                                                {a.telefone}
                                            </p>
                                        </td>

                                        <td className="p-4">{a.servico}</td>
                                        <td className="p-4">{a.equipamento}</td>

                                        <td className="p-4">
                                            {new Date(a.data).toLocaleDateString('pt-BR')}
                                        </td>

                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${corStatus(a.status)}`}>
                                                {a.status}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            <div className="flex flex-wrap gap-2">

                                                <button
                                                    title="Visualizar solicitação"
                                                    onClick={() => setSolicitacao(a)}
                                                    className="p-2 bg-blue-50 text-blue-600 rounded-lg cursor-pointer">
                                                    <Eye size={18} />
                                                </button>

                                                {a.status === 'Pendente' && (
                                                    <>
                                                        <button
                                                            title="Abrir ordem de serviço"
                                                            onClick={() => aceitarAtendimento(a)}
                                                            className="p-2 bg-green-50 text-green-600 rounded-lg cursor-pointer">
                                                            <CheckCircle size={18} />
                                                        </button>

                                                        <button
                                                            title="Recusar"
                                                            onClick={() => recusarAtendimento(a)}
                                                            className="p-2 bg-red-50 text-red-600 rounded-lg cursor-pointer">
                                                            <Ban size={18} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {solicitacoesFiltradas.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-slate-500">
                                            <Inbox size={40} className="mx-auto mb-3 text-slate-300" />
                                            Nenhuma solicitação encontrada.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* ORDENS DE SERVIÇO */}
                {aba === 'ordens' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    {['OS', 'Cliente', 'Equipamento',
                                        'Entrada', 'Status', 'Valor', 'Ações'].map(t => (
                                        <th key={t} className="p-4">{t}</th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {filtradas.map(o => (
                                    <tr key={o.id}
                                        className="border-t border-slate-100 hover:bg-slate-50">

                                        <td className="p-4 font-semibold text-blue-600">
                                            #{String(o.id).padStart(5, '0')}
                                        </td>

                                        <td className="p-4 font-semibold">{o.cliente}</td>
                                        <td className="p-4">{o.equipamento}</td>
                                        <td className="p-4">{o.entrada}</td>

                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${corStatus(o.status)}`}>
                                                {o.status}
                                            </span>
                                        </td>

                                        <td className="p-4 font-semibold">
                                            {moeda(total(o))}
                                        </td>

                                        <td className="p-4">
                                            <div className="flex gap-2">

                                                <button
                                                    title="Visualizar"
                                                    onClick={() => setDetalhes(o)}
                                                    className="p-2 bg-blue-50 text-blue-600 rounded-lg cursor-pointer">
                                                    <Eye size={18} />
                                                </button>

                                                {!encerrada(o) && (
                                                    <button
                                                        title="Editar"
                                                        onClick={() => abrir(o)}
                                                        className="p-2 bg-amber-50 text-amber-600 rounded-lg cursor-pointer">
                                                        <Pencil size={18} />
                                                    </button>
                                                )}

                                                {admin && !encerrada(o) && (
                                                    <button
                                                        title="Cancelar"
                                                        onClick={() => cancelar(o)}
                                                        className="p-2 bg-red-50 text-red-600 rounded-lg cursor-pointer">
                                                        <Ban size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filtradas.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="p-12 text-center text-slate-500">
                                            Nenhuma ordem de serviço encontrada.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {aba === 'ordens'
                        ? `${filtradas.length} ordens encontradas`
                        : `${solicitacoesFiltradas.length} solicitações encontradas`}
                </div>
            </section>

            {/* DETALHES DA SOLICITAÇÃO */}
            {solicitacao && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true"
                        aria-label="Detalhes da solicitação"
                        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                            <h2 className="text-xl font-bold">
                                Solicitação de atendimento
                            </h2>

                            <button onClick={() => setSolicitacao(null)}
                                aria-label="Fechar">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${corStatus(solicitacao.status)}`}>
                                {solicitacao.status}
                            </span>

                            <div className="grid sm:grid-cols-2 gap-4 text-sm">
                                {[
                                    ['Cliente', solicitacao.nome],
                                    ['E-mail', solicitacao.email],
                                    ['Telefone', solicitacao.telefone],
                                    ['Equipamento', solicitacao.equipamento],
                                    ['Marca', solicitacao.marca],
                                    ['Modelo', solicitacao.modelo],
                                    ['Serviço', solicitacao.servico],
                                    ['Data', new Date(solicitacao.data).toLocaleString('pt-BR')]
                                ].map(([titulo, valor]) => (
                                    <div key={titulo}>
                                        <p className="text-slate-500">{titulo}</p>
                                        <p className="font-semibold break-words">
                                            {valor || 'Não informado'}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-slate-50 rounded-lg p-4">
                                <h3 className="font-semibold mb-2">
                                    Problema relatado
                                </h3>
                                <p className="text-sm break-words">
                                    {solicitacao.problema}
                                </p>
                            </div>

                            <p className="text-xs text-slate-500 break-all">
                                Protocolo: {solicitacao.id}
                            </p>

                            {solicitacao.ordemId && (
                                <p className="text-sm font-semibold text-blue-600">
                                    Ordem vinculada: #{solicitacao.ordemId}
                                </p>
                            )}

                            {solicitacao.status === 'Pendente' && (
                                <div className="flex flex-wrap justify-end gap-3">
                                    <button
                                        onClick={() => recusarAtendimento(solicitacao)}
                                        className="border border-red-200 text-red-600 px-5 py-3 rounded-lg text-sm font-semibold">
                                        Recusar
                                    </button>

                                    <button
                                        onClick={() => aceitarAtendimento(solicitacao)}
                                        className={botao}>
                                        <CheckCircle size={18} />
                                        Abrir ordem de serviço
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* FORMULÁRIO DA ORDEM */}
            {modal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true"
                        aria-label="Ordem de serviço"
                        className="bg-white rounded-2xl w-full max-w-4xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                            <h2 className="text-xl font-bold">
                                {form.id
                                    ? `Editar OS #${form.id}`
                                    : 'Nova ordem de serviço'}
                            </h2>

                            <button onClick={fecharModal}
                                aria-label="Fechar"
                                className="text-slate-400 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">

                            {form.solicitacaoId && (
                                <div className="bg-blue-50 text-blue-700 p-4 rounded-lg text-sm">
                                    Ordem vinculada a uma solicitação do site.
                                </div>
                            )}

                            <h3 className="font-bold text-slate-800">
                                Dados do equipamento
                            </h3>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={label}>Cliente</label>

                                    <select className={input}
                                        value={form.cliente}
                                        disabled={!!form.solicitacaoId}
                                        onChange={e => atualizar('cliente', e.target.value)}>

                                        <option value="">Selecione o cliente</option>

                                        {[...new Set([
                                            ...clientes,
                                            ...atendimentos.map(a => a.nome),
                                            ...(form.cliente ? [form.cliente] : [])
                                        ])].map(c => (
                                            <option key={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className={label}>Equipamento</label>
                                    <select className={input}
                                        value={form.equipamento}
                                        onChange={e => atualizar('equipamento', e.target.value)}>

                                        <option value="">Selecione</option>
                                        <option>Computador desktop</option>
                                        <option>Notebook</option>
                                        <option>PC Gamer</option>
                                        <option>Outro</option>
                                    </select>
                                </div>

                                <div>
                                    <label className={label}>Marca</label>
                                    <input className={input}
                                        value={form.marca}
                                        onChange={e => atualizar('marca', e.target.value)} />
                                </div>

                                <div>
                                    <label className={label}>Modelo</label>
                                    <input className={input}
                                        value={form.modelo}
                                        onChange={e => atualizar('modelo', e.target.value)} />
                                </div>

                                <div>
                                    <label className={label}>Previsão de entrega</label>
                                    <input type="date" className={input}
                                        value={form.previsao}
                                        onChange={e => atualizar('previsao', e.target.value)} />
                                </div>

                                <div>
                                    <label className={label}>Status</label>
                                    <select className={input}
                                        value={form.status}
                                        disabled={!form.id}
                                        onChange={e => atualizar('status', e.target.value as Status)}>

                                        {statusLista.filter(s =>
                                            s !== 'Cancelado'
                                        ).map(s => (
                                            <option key={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className={label}>Problema relatado</label>
                                <textarea className={input}
                                    rows={3}
                                    value={form.problema}
                                    placeholder="Descreva o problema..."
                                    onChange={e => atualizar('problema', e.target.value)} />
                            </div>

                            <div>
                                <label className={label}>Diagnóstico técnico</label>
                                <textarea className={input}
                                    rows={3}
                                    value={form.diagnostico}
                                    placeholder="Defeito identificado e manutenção realizada..."
                                    onChange={e => atualizar('diagnostico', e.target.value)} />
                            </div>

                            {/* COMPONENTES */}
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">

                                <h3 className="font-bold">
                                    Componentes utilizados
                                </h3>

                                <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_auto] gap-3">

                                    <select className={input}
                                        value={peca}
                                        onChange={e => setPeca(e.target.value)}>

                                        <option value="">Selecione o componente</option>

                                        {componentes.map(c => (
                                            <option key={c.nome} value={c.nome}>
                                                {c.nome} — {moeda(c.valor)}
                                            </option>
                                        ))}
                                    </select>

                                    <input type="number" min="1" step="1"
                                        aria-label="Quantidade"
                                        className={input}
                                        value={quantidade}
                                        onChange={e => setQuantidade(e.target.value)} />

                                    <button onClick={adicionarPeca}
                                        className={botao}>
                                        <Plus size={18} /> Adicionar
                                    </button>
                                </div>

                                {form.pecas.map(p => (
                                    <div key={p.nome}
                                        className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-4">

                                        <div>
                                            <p className="text-sm font-semibold">
                                                {p.nome}
                                            </p>

                                            <p className="text-xs text-slate-500">
                                                {p.quantidade} x {moeda(p.valor)}
                                            </p>
                                        </div>

                                        <strong className="text-sm">
                                            {moeda(p.valor * p.quantidade)}
                                        </strong>

                                        <button
                                            aria-label={`Remover ${p.nome}`}
                                            onClick={() => atualizar(
                                                'pecas',
                                                form.pecas.filter(item => item.nome !== p.nome)
                                            )}
                                            className="text-red-500 cursor-pointer">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}

                                {form.pecas.length === 0 && (
                                    <p className="text-sm text-slate-500">
                                        Nenhum componente adicionado.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className={label}>
                                    Valor da mão de obra (R$)
                                </label>

                                <input type="number" min="0" step="0.01"
                                    className={input}
                                    value={form.maoDeObra}
                                    onChange={e => atualizar(
                                        'maoDeObra', Number(e.target.value)
                                    )} />
                            </div>

                            <div className="bg-blue-50 rounded-xl p-6 flex justify-between items-center">
                                <span className="font-semibold text-blue-700">
                                    Valor total da manutenção
                                </span>

                                <strong className="text-2xl text-blue-700">
                                    {moeda(total(form))}
                                </strong>
                            </div>

                            {erro && (
                                <p role="alert"
                                    className="bg-red-50 text-red-600 rounded-lg p-4 text-sm">
                                    {erro}
                                </p>
                            )}

                            <div className="flex justify-end gap-3">
                                <button onClick={fecharModal}
                                    className="border border-slate-200 rounded-lg px-5 py-3 text-sm cursor-pointer">
                                    Cancelar
                                </button>

                                <button onClick={salvar} className={botao}>
                                    Salvar ordem de serviço
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* DETALHES E HISTÓRICO */}
            {detalhes && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true"
                        aria-label="Detalhes da OS"
                        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="p-6 border-b border-slate-200 flex justify-between">
                            <h2 className="text-xl font-bold">
                                Ordem de serviço #{detalhes.id}
                            </h2>

                            <button onClick={() => setDetalhes(null)}
                                aria-label="Fechar"
                                className="text-slate-400 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">

                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${corStatus(detalhes.status)}`}>
                                {detalhes.status}
                            </span>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {[
                                    ['Cliente', detalhes.cliente],
                                    ['Equipamento', detalhes.equipamento],
                                    ['Marca', detalhes.marca],
                                    ['Modelo', detalhes.modelo],
                                    ['Entrada', detalhes.entrada],
                                    ['Previsão', detalhes.previsao],
                                    ['Responsável', detalhes.responsavel],
                                    ['Mão de obra', moeda(detalhes.maoDeObra)]
                                ].map(([titulo, valor]) => (
                                    <div key={titulo}>
                                        <p className="text-slate-500">{titulo}</p>
                                        <p className="font-semibold">
                                            {valor || 'Não informado'}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-slate-50 p-4 rounded-lg">
                                <h3 className="font-semibold text-sm mb-2">
                                    Problema relatado
                                </h3>

                                <p className="text-sm break-words">
                                    {detalhes.problema}
                                </p>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-lg">
                                <h3 className="font-semibold text-sm mb-2">
                                    Diagnóstico
                                </h3>

                                <p className="text-sm break-words">
                                    {detalhes.diagnostico || 'Aguardando diagnóstico'}
                                </p>
                            </div>

                            <h3 className="font-bold">
                                Componentes utilizados
                            </h3>

                            {detalhes.pecas.map(p => (
                                <div key={p.nome}
                                    className="flex justify-between gap-3 text-sm">

                                    <span>{p.quantidade}x {p.nome}</span>
                                    <strong>{moeda(p.valor * p.quantidade)}</strong>
                                </div>
                            ))}

                            {detalhes.pecas.length === 0 && (
                                <p className="text-sm text-slate-500">
                                    Nenhuma peça utilizada.
                                </p>
                            )}

                            <div className="bg-blue-50 rounded-lg p-5 flex justify-between text-blue-700 font-bold">
                                <span>Total</span>
                                <span>{moeda(total(detalhes))}</span>
                            </div>

                            <h3 className="font-bold">
                                Histórico da manutenção
                            </h3>

                            <div className="border-l-2 border-blue-200 pl-4 space-y-4">
                                {detalhes.historico.map((h, i) => (
                                    <div key={i}>
                                        <p className="text-sm font-semibold">
                                            {h.descricao}
                                        </p>

                                        <p className="text-xs text-slate-500">
                                            {h.data} — {h.responsavel}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <button onClick={() => setDetalhes(null)}
                                className={`${botao} w-full`}>
                                Fechar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Servicos;