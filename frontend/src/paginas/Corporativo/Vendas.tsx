import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
    ShoppingCart, DollarSign, Package,
    Plus, Search, Trash2, X, Eye, Ban
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Produto {
    id: number;
    nome: string;
    preco: number;
    estoque: number;
}

interface ItemVenda {
    produtoId: number;
    nome: string;
    preco: number;
    quantidade: number;
}

interface Venda {
    id: number;
    cliente: string;
    itens: ItemVenda[];
    total: number;
    pagamento: string;
    data: string;
    responsavel: string;
    status: 'CONCLUIDA' | 'CANCELADA';
}

interface VendasProps {
    perfil: 'ADMIN' | 'OPERADOR';
}

const produtosIniciais: Produto[] = [
    { id: 1, nome: 'AMD Ryzen 7 5700X', preco: 999.90, estoque: 15 },
    { id: 2, nome: 'GeForce RTX 5060 Ti', preco: 2899.90, estoque: 8 },
    { id: 3, nome: 'Kingston Fury 16GB', preco: 279.90, estoque: 20 }
];

const clientes = [
    { id: 1, nome: 'Lucas Ferreira' },
    { id: 2, nome: 'Mariana Costa' }
];

function moeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function calcularTotal(itens: ItemVenda[]) {
    return itens.reduce((total, item) =>
        total + Math.round(item.preco * 100) * item.quantidade, 0
    ) / 100;
}

function Vendas({ perfil }: VendasProps) {
    const location = useLocation();
    const [produtos, setProdutos] = useState(produtosIniciais);
    const [vendas, setVendas] = useState<Venda[]>([]);
    const [itens, setItens] = useState<ItemVenda[]>([]);
    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('');
    const [modal, setModal] = useState(location.pathname.endsWith('/nova'));
    const [clienteId, setClienteId] = useState('');
    const [produtoId, setProdutoId] = useState('');
    const [quantidade, setQuantidade] = useState('1');
    const [pagamento, setPagamento] = useState('');
    const [erro, setErro] = useState('');
    const [detalhes, setDetalhes] = useState<Venda | null>(null);

    const input = 'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';
    const label = 'block text-sm font-semibold text-slate-700 mb-2';
    const botao = 'flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer';

    const concluidas = vendas.filter(v => v.status === 'CONCLUIDA');
    const faturamento = concluidas.reduce((s, v) => s + Math.round(v.total * 100), 0) / 100;
    const unidades = concluidas.reduce((s, v) =>
        s + v.itens.reduce((q, i) => q + i.quantidade, 0), 0
    );

    const total = calcularTotal(itens);
    const selecionado = produtos.find(p => p.id === Number(produtoId));

    const filtradas = vendas.filter(v =>
        (v.cliente.toLowerCase().includes(pesquisa.toLowerCase().trim()) ||
            String(v.id).includes(pesquisa.trim())) &&
        (!filtro || v.status === filtro)
    );

    function abrirVenda() {
        setClienteId('');
        setProdutoId('');
        setQuantidade('1');
        setPagamento('');
        setItens([]);
        setErro('');
        setModal(true);
    }

    function adicionarProduto() {
        setErro('');
        const produto = produtos.find(p => p.id === Number(produtoId));
        const qtd = Number(quantidade);

        if (!produto) {
            setErro('Selecione um produto.');
            return;
        }

        if (!Number.isInteger(qtd) || qtd <= 0) {
            setErro('Informe uma quantidade válida.');
            return;
        }

        const existente = itens.find(i => i.produtoId === produto.id);
        const qtdTotal = (existente?.quantidade ?? 0) + qtd;

        if (qtdTotal > produto.estoque) {
            setErro('Estoque insuficiente.');
            return;
        }

        if (existente) {
            setItens(atuais => atuais.map(i =>
                i.produtoId === produto.id
                    ? { ...i, quantidade: qtdTotal }
                    : i
            ));
        } else {
            setItens(atuais => [...atuais, {
                produtoId: produto.id,
                nome: produto.nome,
                preco: produto.preco,
                quantidade: qtd
            }]);
        }

        setProdutoId('');
        setQuantidade('1');
    }

    function finalizarVenda() {
        setErro('');
        const cliente = clientes.find(c => c.id === Number(clienteId));

        if (!cliente) {
            setErro('Selecione um cliente.');
            return;
        }

        if (itens.length === 0) {
            setErro('Adicione pelo menos um produto.');
            return;
        }

        if (!pagamento) {
            setErro('Selecione a forma de pagamento.');
            return;
        }

        for (const item of itens) {
            const produto = produtos.find(p => p.id === item.produtoId);

            if (!produto || produto.estoque < item.quantidade) {
                setErro(`Estoque insuficiente: ${item.nome}`);
                return;
            }
        }

        const venda: Venda = {
            id: Math.max(0, ...vendas.map(v => v.id)) + 1,
            cliente: cliente.nome,
            itens: itens.map(i => ({ ...i })),
            total,
            pagamento,
            data: new Date().toLocaleString('pt-BR'),
            responsavel: perfil === 'ADMIN' ? 'Administrador' : 'Operador',
            status: 'CONCLUIDA'
        };

        setProdutos(atuais => atuais.map(p => {
            const item = itens.find(i => i.produtoId === p.id);
            return item
                ? { ...p, estoque: p.estoque - item.quantidade }
                : p;
        }));

        setVendas(atuais => [venda, ...atuais]);
        setModal(false);
        setItens([]);
    }

    function cancelarVenda(venda: Venda) {
        if (perfil !== 'ADMIN' || venda.status === 'CANCELADA') return;
        if (!window.confirm('Cancelar venda e devolver produtos ao estoque?')) return;

        setProdutos(atuais => atuais.map(p => {
            const item = venda.itens.find(i => i.produtoId === p.id);
            return item
                ? { ...p, estoque: p.estoque + item.quantidade }
                : p;
        }));

        setVendas(atuais => atuais.map(v =>
            v.id === venda.id ? { ...v, status: 'CANCELADA' } : v
        ));

        setDetalhes(null);
    }

    return (
        <div className="space-y-6">

            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Gerenciamento de vendas
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Registre e acompanhe as vendas da TechFix.
                    </p>
                </div>
                <button onClick={abrirVenda} className={botao}>
                    <Plus size={20} /> Nova venda
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <CardIndicador
                    titulo="Vendas concluídas"
                    valor={concluidas.length}
                    icone={ShoppingCart}
                    cor="azul"
                />
                <CardIndicador
                    titulo="Total vendido"
                    valor={moeda(faturamento)}
                    icone={DollarSign}
                    cor="verde"
                />
                <CardIndicador
                    titulo="Produtos vendidos"
                    valor={unidades}
                    icone={Package}
                    cor="roxo"
                />
            </div>

            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">

                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">
                    <div className="relative flex-1 min-w-48">
                        <Search size={19} className="absolute left-3 top-3 text-slate-400" />
                        <input
                            value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            placeholder="Pesquisar cliente ou venda..."
                            className={`${input} pl-10`}
                        />
                    </div>
                    <select
                        value={filtro}
                        onChange={e => setFiltro(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm"
                    >
                        <option value="">Todos os status</option>
                        <option value="CONCLUIDA">Concluídas</option>
                        <option value="CANCELADA">Canceladas</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {['Venda', 'Cliente', 'Data', 'Pagamento', 'Total', 'Status', 'Ações'].map(t => (
                                    <th key={t} className="p-4">{t}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filtradas.map(v => (
                                <tr key={v.id} className="border-t border-slate-100 hover:bg-slate-50">
                                    <td className="p-4 font-semibold text-blue-600">
                                        #{String(v.id).padStart(5, '0')}
                                    </td>
                                    <td className="p-4 font-semibold">{v.cliente}</td>
                                    <td className="p-4 whitespace-nowrap">{v.data}</td>
                                    <td className="p-4">{v.pagamento}</td>
                                    <td className="p-4 font-semibold">{moeda(v.total)}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            v.status === 'CONCLUIDA'
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-red-50 text-red-600'
                                        }`}>
                                            {v.status === 'CONCLUIDA' ? 'Concluída' : 'Cancelada'}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button
                                                title="Visualizar venda"
                                                onClick={() => setDetalhes(v)}
                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg cursor-pointer"
                                            >
                                                <Eye size={18} />
                                            </button>
                                            {perfil === 'ADMIN' && v.status === 'CONCLUIDA' && (
                                                <button
                                                    title="Cancelar venda"
                                                    onClick={() => cancelarVenda(v)}
                                                    className="p-2 bg-red-50 text-red-600 rounded-lg cursor-pointer"
                                                >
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
                                        Nenhuma venda encontrada.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtradas.length} vendas encontradas
                </div>
            </section>

            {modal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true" aria-label="Registrar venda"
                        className="bg-white rounded-2xl w-full max-w-4xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center p-6 border-b border-slate-200">
                            <h2 className="text-xl font-bold text-slate-800">
                                Registrar nova venda
                            </h2>
                            <button onClick={() => setModal(false)} aria-label="Fechar"
                                className="text-slate-400 hover:text-red-600 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-6">

                            <div>
                                <label className={label}>Cliente</label>
                                <select value={clienteId}
                                    onChange={e => setClienteId(e.target.value)}
                                    className={input}>
                                    <option value="">Selecione o cliente</option>
                                    {clientes.map(c => (
                                        <option key={c.id} value={c.id}>{c.nome}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                                <h3 className="font-semibold mb-4">Adicionar produtos</h3>

                                <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px_auto] gap-3 items-end">
                                    <div>
                                        <label className={label}>Produto</label>
                                        <select value={produtoId}
                                            onChange={e => setProdutoId(e.target.value)}
                                            className={input}>
                                            <option value="">Selecione o produto</option>
                                            {produtos.map(p => (
                                                <option key={p.id} value={p.id} disabled={p.estoque === 0}>
                                                    {p.nome} — {moeda(p.preco)}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className={label}>Quantidade</label>
                                        <input type="number" min="1" step="1"
                                            value={quantidade}
                                            onChange={e => setQuantidade(e.target.value)}
                                            className={input} />
                                    </div>

                                    <button onClick={adicionarProduto} className={botao}>
                                        <Plus size={18} /> Adicionar
                                    </button>
                                </div>

                                {selecionado && (
                                    <p className="text-xs text-slate-500 mt-3">
                                        Disponível: {selecionado.estoque -
                                            (itens.find(i => i.produtoId === selecionado.id)?.quantidade ?? 0)}
                                        {' '}unidades
                                    </p>
                                )}
                            </div>

                            <div className="overflow-x-auto border border-slate-200 rounded-xl">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50 text-slate-500">
                                        <tr>
                                            {['Produto', 'Preço', 'Qtd.', 'Subtotal', 'Ação'].map(t => (
                                                <th key={t} className="p-4">{t}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {itens.map(i => (
                                            <tr key={i.produtoId} className="border-t border-slate-100">
                                                <td className="p-4 font-semibold">{i.nome}</td>
                                                <td className="p-4">{moeda(i.preco)}</td>
                                                <td className="p-4">{i.quantidade}</td>
                                                <td className="p-4 font-semibold">{moeda(calcularTotal([i]))}</td>
                                                <td className="p-4">
                                                    <button
                                                        aria-label={`Remover ${i.nome}`}
                                                        onClick={() => setItens(atuais =>
                                                            atuais.filter(item => item.produtoId !== i.produtoId)
                                                        )}
                                                        className="text-red-500 cursor-pointer">
                                                        <Trash2 size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {itens.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-slate-400">
                                                    Nenhum produto adicionado.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div>
                                <label className={label}>Forma de pagamento</label>
                                <select value={pagamento}
                                    onChange={e => setPagamento(e.target.value)}
                                    className={input}>
                                    <option value="">Selecione o pagamento</option>
                                    <option>PIX</option>
                                    <option>Dinheiro</option>
                                    <option>Cartão de crédito</option>
                                    <option>Cartão de débito</option>
                                </select>
                            </div>

                            <div className="bg-blue-50 rounded-xl p-6 flex justify-between items-center">
                                <span className="font-semibold text-blue-700">Total da venda</span>
                                <span className="text-3xl font-bold text-blue-700">{moeda(total)}</span>
                            </div>

                            {erro && (
                                <div role="alert" className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
                                    {erro}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                                <button onClick={() => setModal(false)}
                                    className="px-5 py-3 border border-slate-200 rounded-lg text-sm cursor-pointer">
                                    Cancelar
                                </button>
                                <button onClick={finalizarVenda}
                                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg px-5 py-3 text-sm font-semibold cursor-pointer">
                                    <ShoppingCart size={18} /> Finalizar venda
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {detalhes && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true" aria-label="Detalhes da venda"
                        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center p-6 border-b border-slate-200">
                            <h2 className="text-xl font-bold">
                                Detalhes da venda #{detalhes.id}
                            </h2>
                            <button onClick={() => setDetalhes(null)} aria-label="Fechar"
                                className="text-slate-400 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <p><strong>Cliente:</strong> {detalhes.cliente}</p>
                                <p><strong>Responsável:</strong> {detalhes.responsavel}</p>
                                <p><strong>Data:</strong> {detalhes.data}</p>
                                <p><strong>Pagamento:</strong> {detalhes.pagamento}</p>
                                <p><strong>Status:</strong> {detalhes.status}</p>
                            </div>

                            <div className="border border-slate-200 rounded-xl divide-y divide-slate-100">
                                {detalhes.itens.map(i => (
                                    <div key={i.produtoId} className="p-4 flex justify-between gap-3">
                                        <div>
                                            <p className="font-semibold text-sm">{i.nome}</p>
                                            <p className="text-xs text-slate-500">
                                                {i.quantidade} x {moeda(i.preco)}
                                            </p>
                                        </div>
                                        <strong>{moeda(calcularTotal([i]))}</strong>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-blue-50 p-5 rounded-xl flex justify-between text-blue-700 font-bold">
                                <span>Total</span>
                                <span>{moeda(detalhes.total)}</span>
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

export default Vendas;