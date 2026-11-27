import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Wallet, Plus, Search, Pencil,
    Trash2, X, DollarSign, CalendarDays
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Despesa {
    id: number;
    descricao: string;
    categoria: string;
    valor: number;
    data: string;
    pagamento: string;
}

const categorias = [
    'Aluguel',
    'Energia elétrica',
    'Água',
    'Internet',
    'Fornecedores',
    'Salários',
    'Impostos',
    'Manutenção',
    'Marketing',
    'Transporte',
    'Outros'
];

const pagamentos = [
    'PIX', 'Dinheiro', 'Cartão', 'Boleto', 'Transferência'
];

const input = 'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';
const label = 'block text-sm font-semibold text-slate-700 mb-2';
const botao = 'flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer';

function hoje() {
    return new Date().toLocaleDateString('sv-SE');
}

function moeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function formularioInicial(): Despesa {
    return {
        id: 0,
        descricao: '',
        categoria: '',
        valor: 0,
        data: hoje(),
        pagamento: ''
    };
}

function Despesas() {
    const [params, setParams] = useSearchParams();

    const [despesas, setDespesas] = useState<Despesa[]>([]);
    const [pesquisa, setPesquisa] = useState('');
    const [categoria, setCategoria] = useState('');
    const [mes, setMes] = useState(hoje().slice(0, 7));
    const [modal, setModal] = useState(false);
    const [form, setForm] = useState<Despesa>(formularioInicial);
    const [erro, setErro] = useState('');

    const exibirModal = modal || params.get('acao') === 'novo';

    const despesasMes = despesas.filter(d =>
        d.data.startsWith(hoje().slice(0, 7))
    );

    const totalMes = despesasMes.reduce((s, d) =>
        s + Math.round(d.valor * 100), 0
    ) / 100;

    const filtradas = despesas.filter(d =>
        d.descricao.toLowerCase().includes(pesquisa.toLowerCase().trim()) &&
        (!categoria || d.categoria === categoria) &&
        (!mes || d.data.startsWith(mes))
    );

    const totalFiltrado = filtradas.reduce((s, d) =>
        s + Math.round(d.valor * 100), 0
    ) / 100;

    function atualizar<K extends keyof Despesa>(campo: K, valor: Despesa[K]) {
        setForm(atual => ({ ...atual, [campo]: valor }));
    }

    function abrir(despesa?: Despesa) {
        setForm(despesa ? { ...despesa } : formularioInicial());
        setErro('');
        setModal(true);
    }

    function fecharModal() {
        setModal(false);
        setForm(formularioInicial());
        setErro('');

        const novosParams = new URLSearchParams(params);
        novosParams.delete('acao');
        setParams(novosParams, { replace: true });
    }

    function salvar() {
        if (!form.descricao.trim() || !form.categoria ||
            !form.data || !form.pagamento) {
            setErro('Preencha todos os campos.');
            return;
        }

        const centavos = Math.round(form.valor * 100);

        if (!Number.isSafeInteger(centavos) || centavos <= 0) {
            setErro('Informe um valor válido de pelo menos R$ 0,01.');
            return;
        }

        const registro = {
            ...form,
            descricao: form.descricao.trim(),
            valor: centavos / 100,
            id: form.id || Math.max(0, ...despesas.map(d => d.id)) + 1
        };

        setDespesas(atuais => form.id
            ? atuais.map(d => d.id === form.id ? registro : d)
            : [registro, ...atuais]
        );

        setMes(registro.data.slice(0, 7));
        setCategoria('');
        setPesquisa('');

        fecharModal();
    }

    function excluir(despesa: Despesa) {
        if (!window.confirm(`Excluir a despesa "${despesa.descricao}"?`)) {
            return;
        }

        setDespesas(atuais =>
            atuais.filter(d => d.id !== despesa.id)
        );
    }

    return (
        <div className="space-y-6">

            {/* CABEÇALHO */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Gerenciamento de despesas
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Controle os gastos e custos operacionais da TechFix.
                    </p>
                </div>

                <button className={botao} onClick={() => abrir()}>
                    <Plus size={20}/>
                    Nova despesa
                </button>
            </div>

            {/* INDICADORES */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <CardIndicador
                    titulo="Despesas deste mês"
                    valor={moeda(totalMes)}
                    icone={Wallet}
                    cor="vermelho"
                />

                <CardIndicador
                    titulo="Despesas registradas no mês"
                    valor={despesasMes.length}
                    icone={CalendarDays}
                    cor="azul"
                />

                <CardIndicador
                    titulo="Total do filtro"
                    valor={moeda(totalFiltrado)}
                    icone={DollarSign}
                    cor="roxo"
                />
            </div>

            {/* FILTROS E TABELA */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">

                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">

                    <div className="relative flex-1 min-w-48">
                        <Search
                            size={19}
                            className="absolute left-3 top-3 text-slate-400"
                        />

                        <input
                            value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            placeholder="Pesquisar despesas..."
                            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={categoria}
                        onChange={e => setCategoria(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm"
                    >
                        <option value="">Todas as categorias</option>
                        {categorias.map(c => (
                            <option key={c}>{c}</option>
                        ))}
                    </select>

                    <input
                        type="month"
                        aria-label="Mês de referência"
                        value={mes}
                        onChange={e => setMes(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm"
                    />

                    <button
                        onClick={() => {
                            setPesquisa('');
                            setCategoria('');
                            setMes('');
                        }}
                        className="text-blue-600 text-sm font-semibold px-3 cursor-pointer"
                    >
                        Limpar filtros
                    </button>
                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {[
                                    'ID', 'Descrição', 'Categoria',
                                    'Data', 'Pagamento', 'Valor', 'Ações'
                                ].map(t => (
                                    <th key={t} className="p-4">
                                        {t}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filtradas.map(d => (
                                <tr
                                    key={d.id}
                                    className="border-t border-slate-100 hover:bg-slate-50"
                                >
                                    <td className="p-4 font-semibold text-blue-600">
                                        #{String(d.id).padStart(5, '0')}
                                    </td>

                                    <td className="p-4 font-semibold text-slate-800">
                                        {d.descricao}
                                    </td>

                                    <td className="p-4">
                                        <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-semibold">
                                            {d.categoria}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        {d.data.split('-').reverse().join('/')}
                                    </td>

                                    <td className="p-4">
                                        {d.pagamento}
                                    </td>

                                    <td className="p-4 font-bold text-red-600">
                                        {moeda(d.valor)}
                                    </td>

                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button
                                                title="Editar despesa"
                                                aria-label={`Editar ${d.descricao}`}
                                                onClick={() => abrir(d)}
                                                className="p-2 bg-amber-50 text-amber-600 rounded-lg cursor-pointer"
                                            >
                                                <Pencil size={18}/>
                                            </button>

                                            <button
                                                title="Excluir despesa"
                                                aria-label={`Excluir ${d.descricao}`}
                                                onClick={() => excluir(d)}
                                                className="p-2 bg-red-50 text-red-600 rounded-lg cursor-pointer"
                                            >
                                                <Trash2 size={18}/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filtradas.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center">
                                        <Wallet
                                            size={36}
                                            className="mx-auto text-slate-300 mb-3"
                                        />

                                        <p className="font-semibold text-slate-600">
                                            Nenhuma despesa encontrada
                                        </p>

                                        <p className="text-sm text-slate-400 mt-1">
                                            Cadastre uma despesa ou altere os filtros.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-5 border-t border-slate-200 flex flex-wrap justify-between items-center gap-3">
                    <span className="text-sm text-slate-500">
                        {filtradas.length} despesas encontradas
                    </span>

                    <span className="font-bold text-red-600">
                        Total: {moeda(totalFiltrado)}
                    </span>
                </div>
            </section>

            {/* FORMULÁRIO */}
            {exibirModal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Cadastro de despesa"
                        className="bg-white rounded-2xl w-full max-w-xl shadow-xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-800">
                                {form.id ? 'Editar despesa' : 'Nova despesa'}
                            </h2>

                            <button
                                onClick={fecharModal}
                                aria-label="Fechar"
                                className="text-slate-400 cursor-pointer"
                            >
                                <X size={24}/>
                            </button>
                        </div>

                        <form
                            className="p-6 space-y-5"
                            onSubmit={e => {
                                e.preventDefault();
                                salvar();
                            }}
                        >
                            <div>
                                <label htmlFor="descricao" className={label}>
                                    Descrição da despesa
                                </label>

                                <textarea
                                    id="descricao"
                                    required
                                    className={input}
                                    rows={3}
                                    value={form.descricao}
                                    placeholder="Ex.: pagamento da conta de energia..."
                                    onChange={e => atualizar('descricao', e.target.value)}
                                />
                            </div>

                            <div>
                                <label htmlFor="categoria" className={label}>
                                    Categoria
                                </label>

                                <select
                                    id="categoria"
                                    required
                                    className={input}
                                    value={form.categoria}
                                    onChange={e => atualizar('categoria', e.target.value)}
                                >
                                    <option value="">
                                        Selecione a categoria
                                    </option>

                                    {categorias.map(c => (
                                        <option key={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                                <div>
                                    <label htmlFor="valor" className={label}>
                                        Valor (R$)
                                    </label>

                                    <input
                                        id="valor"
                                        type="number"
                                        min="0.01"
                                        step="0.01"
                                        required
                                        className={input}
                                        value={form.valor || ''}
                                        onChange={e => atualizar('valor', Number(e.target.value))}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="data" className={label}>
                                        Data da despesa
                                    </label>

                                    <input
                                        id="data"
                                        type="date"
                                        required
                                        className={input}
                                        value={form.data}
                                        onChange={e => atualizar('data', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="pagamento" className={label}>
                                    Forma de pagamento
                                </label>

                                <select
                                    id="pagamento"
                                    required
                                    className={input}
                                    value={form.pagamento}
                                    onChange={e => atualizar('pagamento', e.target.value)}
                                >
                                    <option value="">
                                        Selecione o pagamento
                                    </option>

                                    {pagamentos.map(p => (
                                        <option key={p}>{p}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="bg-red-50 rounded-xl p-5 flex justify-between items-center">
                                <span className="font-semibold text-red-700">
                                    Valor da despesa
                                </span>

                                <strong className="text-2xl text-red-700">
                                    {moeda(form.valor)}
                                </strong>
                            </div>

                            {erro && (
                                <p
                                    role="alert"
                                    className="bg-red-50 text-red-600 rounded-lg p-4 text-sm"
                                >
                                    {erro}
                                </p>
                            )}

                            <div className="flex justify-end gap-3">

                                <button
                                    type="button"
                                    onClick={fecharModal}
                                    className="border border-slate-200 rounded-lg px-5 py-3 text-sm cursor-pointer"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className={botao}
                                >
                                    Salvar despesa
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Despesas;