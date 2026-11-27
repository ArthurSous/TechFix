import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    ClipboardList, Plus, Search, X, Eye, Pencil,
    Trash2, Clock, CheckCircle, DollarSign, Ban
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

type Status = 'Pendente' | 'Aprovado' | 'Recusado' | 'Cancelado' | 'Expirado';
type Tipo = 'Produtos' | 'Manutenção';

interface Item {
    nome: string;
    quantidade: number;
    preco: number;
}

interface Orcamento {
    id: number;
    cliente: string;
    tipo: Tipo;
    itens: Item[];
    maoDeObra: number;
    desconto: number;
    observacao: string;
    data: string;
    validade: string;
    status: Status;
    responsavel: string;
}

interface Props {
    perfil: 'ADMIN' | 'OPERADOR';
}

const clientes = ['Lucas Ferreira', 'Mariana Costa'];

const produtos = [
    { nome: 'AMD Ryzen 7 5700X', preco: 999.90 },
    { nome: 'GeForce RTX 5060 Ti', preco: 2899.90 },
    { nome: 'Kingston Fury 16GB', preco: 279.90 }
];

const input = 'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';
const label = 'block text-sm font-semibold text-slate-700 mb-2';
const botao = 'flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer';

function moeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency', currency: 'BRL'
    });
}

function hoje() {
    return new Date().toLocaleDateString('sv-SE');
}

function formatarData(data: string) {
    return data ? data.split('-').reverse().join('/') : 'Não informada';
}

function subtotal(o: Orcamento) {
    return (o.itens.reduce((s, i) =>
        s + Math.round(i.preco * 100) * i.quantidade, 0
    ) + Math.round(o.maoDeObra * 100)) / 100;
}

function total(o: Orcamento) {
    return Math.max(0, Math.round(subtotal(o) * 100 -
        o.desconto * 100) / 100);
}

function statusAtual(o: Orcamento): Status {
    return o.status === 'Pendente' && o.validade < hoje()
        ? 'Expirado' : o.status;
}

function novoOrcamento(responsavel: string): Orcamento {
    const validade = new Date();
    validade.setDate(validade.getDate() + 7);

    return {
        id: 0,
        cliente: '',
        tipo: 'Produtos',
        itens: [],
        maoDeObra: 0,
        desconto: 0,
        observacao: '',
        data: hoje(),
        validade: validade.toLocaleDateString('sv-SE'),
        status: 'Pendente',
        responsavel
    };
}

function Orcamentos({ perfil }: Props) {
    const admin = perfil === 'ADMIN';
    const responsavel = admin ? 'Administrador' : 'Operador';
    const [params, setParams] = useSearchParams();

    const [orcamentos, setOrcamentos] = useState<Orcamento[]>([]);
    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('');
    const [modal, setModal] = useState(params.get('acao') === 'novo');
    const [form, setForm] = useState<Orcamento>(novoOrcamento(responsavel));
    const [detalhes, setDetalhes] = useState<Orcamento | null>(null);
    const [produto, setProduto] = useState('');
    const [quantidade, setQuantidade] = useState('1');
    const [erro, setErro] = useState('');

    const pendentes = orcamentos.filter(o => statusAtual(o) === 'Pendente');
    const aprovados = orcamentos.filter(o => o.status === 'Aprovado');

    const filtrados = orcamentos.filter(o =>
        `${o.id} ${o.cliente} ${o.tipo}`.toLowerCase()
            .includes(pesquisa.toLowerCase().trim()) &&
        (!filtro || statusAtual(o) === filtro)
    );

    function atualizar<K extends keyof Orcamento>(campo: K, valor: Orcamento[K]) {
        setForm(atual => ({ ...atual, [campo]: valor }));
    }

    function abrir(o?: Orcamento) {
        setForm(o ? {
            ...o, itens: o.itens.map(i => ({ ...i }))
        } : novoOrcamento(responsavel));
        setProduto('');
        setQuantidade('1');
        setErro('');
        setModal(true);
    }

    function fechar() {
        setModal(false);
        if (params.has('acao')) {
            const novos = new URLSearchParams(params);
            novos.delete('acao');
            setParams(novos, { replace: true });
        }
    }

    function adicionar() {
        const item = produtos.find(p => p.nome === produto);
        const qtd = Number(quantidade);

        if (!item || !Number.isInteger(qtd) || qtd <= 0) {
            setErro('Selecione um produto e uma quantidade válida.');
            return;
        }

        const existente = form.itens.find(i => i.nome === item.nome);

        atualizar('itens', existente
            ? form.itens.map(i => i.nome === item.nome
                ? { ...i, quantidade: i.quantidade + qtd } : i)
            : [...form.itens, { ...item, quantidade: qtd }]
        );

        setProduto('');
        setQuantidade('1');
        setErro('');
    }

    function salvar() {
        if (!form.cliente) {
            setErro('Selecione o cliente.');
            return;
        }

        if (!form.validade || form.validade < hoje()) {
            setErro('Informe uma data de validade válida.');
            return;
        }

        if (!Number.isFinite(form.maoDeObra) || form.maoDeObra < 0 ||
            !Number.isFinite(form.desconto) || form.desconto < 0) {
            setErro('Informe valores válidos.');
            return;
        }

        if (form.itens.length === 0 &&
            (form.tipo === 'Produtos' || form.maoDeObra <= 0)) {
            setErro('Adicione produtos ou um serviço de manutenção.');
            return;
        }

        if (form.desconto > subtotal(form)) {
            setErro('O desconto não pode ultrapassar o subtotal.');
            return;
        }

        const anterior = orcamentos.find(o => o.id === form.id);

        if (anterior && statusAtual(anterior) !== 'Pendente') {
            setErro('Este orçamento não pode mais ser editado.');
            return;
        }

        const registro: Orcamento = {
            ...form,
            id: form.id || Math.max(0, ...orcamentos.map(o => o.id)) + 1,
            responsavel
        };

        setOrcamentos(atuais => form.id
            ? atuais.map(o => o.id === form.id ? registro : o)
            : [registro, ...atuais]
        );

        fechar();
    }

    function alterarStatus(o: Orcamento, status: Status) {
        if (statusAtual(o) !== 'Pendente') return;
        if (status === 'Cancelado' && !admin) return;
        if (!window.confirm(`Alterar orçamento #${o.id} para ${status}?`)) return;

        setOrcamentos(atuais => atuais.map(item =>
            item.id === o.id ? { ...item, status } : item
        ));
        setDetalhes(null);
    }

    function corStatus(status: Status) {
        switch (status) {
            case 'Aprovado': return 'bg-green-50 text-green-700';
            case 'Pendente': return 'bg-amber-50 text-amber-700';
            case 'Recusado':
            case 'Cancelado': return 'bg-red-50 text-red-600';
            default: return 'bg-slate-100 text-slate-600';
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Orçamentos</h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Gerencie propostas comerciais e orçamentos de manutenção.
                    </p>
                </div>
                <button className={botao} onClick={() => abrir()}>
                    <Plus size={20} /> Novo orçamento
                </button>
            </div>

            {/* INDICADORES */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-5 ${
                admin ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
            }`}>
                <CardIndicador titulo="Total de orçamentos"
                    valor={orcamentos.length} icone={ClipboardList} cor="azul" />
                <CardIndicador titulo="Aguardando aprovação"
                    valor={pendentes.length} icone={Clock} cor="amarelo" />
                <CardIndicador titulo="Aprovados"
                    valor={aprovados.length} icone={CheckCircle} cor="verde" />
                {admin && (
                    <CardIndicador titulo="Valor aprovado"
                        valor={moeda(aprovados.reduce((s, o) => s + total(o), 0))}
                        icone={DollarSign} cor="roxo" />
                )}
            </div>

            {/* TABELA */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">
                    <div className="relative flex-1 min-w-48">
                        <Search size={19} className="absolute left-3 top-3 text-slate-400" />
                        <input value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            placeholder="Pesquisar orçamento ou cliente..."
                            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500" />
                    </div>
                    <select className="border border-slate-200 rounded-lg px-4 py-3 text-sm"
                        value={filtro} onChange={e => setFiltro(e.target.value)}>
                        <option value="">Todos os status</option>
                        {['Pendente', 'Aprovado', 'Recusado', 'Cancelado', 'Expirado']
                            .map(s => <option key={s}>{s}</option>)}
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {['ID', 'Cliente', 'Tipo', 'Validade', 'Total', 'Status', 'Ações']
                                    .map(t => <th key={t} className="p-4">{t}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.map(o => (
                                <tr key={o.id} className="border-t border-slate-100 hover:bg-slate-50">
                                    <td className="p-4 font-semibold text-blue-600">
                                        #{String(o.id).padStart(5, '0')}
                                    </td>
                                    <td className="p-4 font-semibold">{o.cliente}</td>
                                    <td className="p-4">{o.tipo}</td>
                                    <td className="p-4">{formatarData(o.validade)}</td>
                                    <td className="p-4 font-semibold">{moeda(total(o))}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${corStatus(statusAtual(o))}`}>
                                            {statusAtual(o)}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button title="Visualizar" onClick={() => setDetalhes(o)}
                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg cursor-pointer">
                                                <Eye size={18} />
                                            </button>
                                            {statusAtual(o) === 'Pendente' && (
                                                <>
                                                    <button title="Editar" onClick={() => abrir(o)}
                                                        className="p-2 bg-amber-50 text-amber-600 rounded-lg cursor-pointer">
                                                        <Pencil size={18} />
                                                    </button>
                                                    {admin && (
                                                        <button title="Cancelar"
                                                            onClick={() => alterarStatus(o, 'Cancelado')}
                                                            className="p-2 bg-red-50 text-red-600 rounded-lg cursor-pointer">
                                                            <Ban size={18} />
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center text-slate-500">
                                        Nenhum orçamento encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtrados.length} orçamentos encontrados
                </div>
            </section>

            {/* FORMULÁRIO */}
            {modal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true" aria-label="Orçamento"
                        className="bg-white rounded-2xl w-full max-w-3xl shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                            <h2 className="text-xl font-bold">
                                {form.id ? 'Editar orçamento' : 'Novo orçamento'}
                            </h2>
                            <button onClick={fechar} aria-label="Fechar"
                                className="text-slate-400 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={label}>Cliente</label>
                                    <select className={input} value={form.cliente}
                                        onChange={e => atualizar('cliente', e.target.value)}>
                                        <option value="">Selecione o cliente</option>
                                        {clientes.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className={label}>Tipo de orçamento</label>
                                    <select className={input} value={form.tipo}
                                        onChange={e => {
                                            const tipo = e.target.value as Tipo;
                                            setForm(f => ({
                                                ...f, tipo,
                                                maoDeObra: tipo === 'Produtos' ? 0 : f.maoDeObra
                                            }));
                                        }}>
                                        <option>Produtos</option>
                                        <option>Manutenção</option>
                                    </select>
                                </div>
                                <div>
                                    <label className={label}>Validade</label>
                                    <input type="date" className={input} min={hoje()}
                                        value={form.validade}
                                        onChange={e => atualizar('validade', e.target.value)} />
                                </div>
                                <div>
                                    <label className={label}>Desconto (R$)</label>
                                    <input type="number" min="0" step="0.01"
                                        className={input} value={form.desconto}
                                        onChange={e => atualizar('desconto', Number(e.target.value))} />
                                </div>
                            </div>

                            {/* PRODUTOS */}
                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                                <h3 className="font-bold">Produtos e componentes</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-[1fr_90px_auto] gap-3">
                                    <select className={input} value={produto}
                                        onChange={e => setProduto(e.target.value)}>
                                        <option value="">Selecione o produto</option>
                                        {produtos.map(p => (
                                            <option key={p.nome} value={p.nome}>
                                                {p.nome} — {moeda(p.preco)}
                                            </option>
                                        ))}
                                    </select>
                                    <input type="number" min="1" step="1"
                                        aria-label="Quantidade" className={input}
                                        value={quantidade}
                                        onChange={e => setQuantidade(e.target.value)} />
                                    <button className={botao} onClick={adicionar}>
                                        <Plus size={18} /> Adicionar
                                    </button>
                                </div>

                                {form.itens.map(i => (
                                    <div key={i.nome}
                                        className="flex justify-between items-center gap-3 bg-white border border-slate-200 rounded-lg p-4">
                                        <div>
                                            <p className="font-semibold text-sm">{i.nome}</p>
                                            <p className="text-xs text-slate-500">
                                                {i.quantidade} x {moeda(i.preco)}
                                            </p>
                                        </div>
                                        <strong className="text-sm">
                                            {moeda(i.quantidade * i.preco)}
                                        </strong>
                                        <button aria-label={`Remover ${i.nome}`}
                                            className="text-red-500 cursor-pointer"
                                            onClick={() => atualizar('itens',
                                                form.itens.filter(item => item.nome !== i.nome))}>
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                                {form.itens.length === 0 && (
                                    <p className="text-sm text-slate-500">
                                        Nenhum produto adicionado.
                                    </p>
                                )}
                            </div>

                            {form.tipo === 'Manutenção' && (
                                <div>
                                    <label className={label}>Mão de obra (R$)</label>
                                    <input type="number" min="0" step="0.01"
                                        className={input} value={form.maoDeObra}
                                        onChange={e => atualizar('maoDeObra', Number(e.target.value))} />
                                </div>
                            )}

                            <div>
                                <label className={label}>Observações</label>
                                <textarea className={input} rows={3}
                                    value={form.observacao}
                                    placeholder="Informações adicionais sobre a proposta..."
                                    onChange={e => atualizar('observacao', e.target.value)} />
                            </div>

                            <div className="bg-blue-50 rounded-xl p-5 space-y-3 text-sm">
                                <div className="flex justify-between text-slate-600">
                                    <span>Subtotal</span>
                                    <strong>{moeda(subtotal(form))}</strong>
                                </div>
                                <div className="flex justify-between text-red-600">
                                    <span>Desconto</span>
                                    <strong>- {moeda(form.desconto)}</strong>
                                </div>
                                <div className="flex justify-between border-t border-blue-200 pt-3 text-blue-700 text-xl font-bold">
                                    <span>Total</span>
                                    <span>{moeda(total(form))}</span>
                                </div>
                            </div>

                            {erro && (
                                <p role="alert" className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
                                    {erro}
                                </p>
                            )}

                            <div className="flex justify-end gap-3">
                                <button onClick={fechar}
                                    className="border border-slate-200 rounded-lg px-5 py-3 text-sm cursor-pointer">
                                    Cancelar
                                </button>
                                <button className={botao} onClick={salvar}>
                                    Salvar orçamento
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* DETALHES */}
            {detalhes && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true" aria-label="Detalhes do orçamento"
                        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-200 flex justify-between">
                            <h2 className="text-xl font-bold">Orçamento #{detalhes.id}</h2>
                            <button onClick={() => setDetalhes(null)}
                                aria-label="Fechar" className="text-slate-400 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${corStatus(statusAtual(detalhes))}`}>
                                {statusAtual(detalhes)}
                            </span>

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {[
                                    ['Cliente', detalhes.cliente],
                                    ['Tipo', detalhes.tipo],
                                    ['Emissão', formatarData(detalhes.data)],
                                    ['Validade', formatarData(detalhes.validade)],
                                    ['Responsável', detalhes.responsavel],
                                    ['Mão de obra', moeda(detalhes.maoDeObra)]
                                ].map(([titulo, valor]) => (
                                    <div key={titulo}>
                                        <p className="text-slate-500">{titulo}</p>
                                        <p className="font-semibold">{valor}</p>
                                    </div>
                                ))}
                            </div>

                            <h3 className="font-bold">Itens do orçamento</h3>
                            {detalhes.itens.map(i => (
                                <div key={i.nome}
                                    className="flex justify-between gap-3 border-b border-slate-100 pb-3 text-sm">
                                    <span>{i.quantidade}x {i.nome}</span>
                                    <strong>{moeda(i.quantidade * i.preco)}</strong>
                                </div>
                            ))}

                            <div className="bg-slate-50 p-4 rounded-lg">
                                <h3 className="font-semibold text-sm mb-2">Observações</h3>
                                <p className="text-sm text-slate-600">
                                    {detalhes.observacao || 'Nenhuma observação.'}
                                </p>
                            </div>

                            <div className="bg-blue-50 p-5 rounded-lg space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span>Desconto</span>
                                    <span>{moeda(detalhes.desconto)}</span>
                                </div>
                                <div className="flex justify-between font-bold text-xl text-blue-700">
                                    <span>Total</span>
                                    <span>{moeda(total(detalhes))}</span>
                                </div>
                            </div>

                            {statusAtual(detalhes) === 'Pendente' && (
                                <div className="grid grid-cols-2 gap-3">
                                    <button onClick={() => alterarStatus(detalhes, 'Recusado')}
                                        className="bg-red-50 text-red-600 rounded-lg py-3 font-semibold text-sm cursor-pointer">
                                        Registrar recusa
                                    </button>
                                    <button onClick={() => alterarStatus(detalhes, 'Aprovado')}
                                        className="bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 font-semibold text-sm cursor-pointer">
                                        Registrar aprovação
                                    </button>
                                </div>
                            )}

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

export default Orcamentos;