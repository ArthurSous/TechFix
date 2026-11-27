import { useState } from 'react';
import {
    Package, TriangleAlert, PackageX,
    ArrowDownToLine, ArrowUpFromLine,
    Search, X, History
} from 'lucide-react';

import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Produto {
    id: number;
    nome: string;
    categoria: string;
    estoque: number;
    estoqueMinimo: number;
}

interface Movimentacao {
    id: number;
    produto: string;
    tipo: 'ENTRADA' | 'SAIDA';
    quantidade: number;
    motivo: string;
    data: string;
    responsavel: string;
}

const produtosIniciais: Produto[] = [
    {
        id: 1,
        nome: 'AMD Ryzen 7 5700X',
        categoria: 'Processadores',
        estoque: 15,
        estoqueMinimo: 5
    },
    {
        id: 2,
        nome: 'GeForce RTX 5060 Ti',
        categoria: 'Placas de vídeo',
        estoque: 8,
        estoqueMinimo: 3
    },
    {
        id: 3,
        nome: 'Kingston Fury 16GB',
        categoria: 'Memórias RAM',
        estoque: 20,
        estoqueMinimo: 5
    }
];

interface EstoqueProps {
    perfil: 'ADMIN' | 'OPERADOR';
}

function Estoque({ perfil }: EstoqueProps) {

    const [produtos, setProdutos] = useState(produtosIniciais);
    const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);

    const [pesquisa, setPesquisa] = useState('');
    const [filtro, setFiltro] = useState('');
    const [aba, setAba] = useState<'estoque' | 'historico'>('estoque');

    const [modalAberto, setModalAberto] = useState(false);
    const [tipo, setTipo] = useState<'ENTRADA' | 'SAIDA'>('ENTRADA');

    const [produtoId, setProdutoId] = useState('');
    const [quantidade, setQuantidade] = useState('');
    const [motivo, setMotivo] = useState('');
    const [erro, setErro] = useState('');

    const estiloInput =
        'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';

    const estiloLabel =
        'block text-sm font-semibold text-slate-700 mb-2';

    const totalUnidades = produtos.reduce(
        (total, produto) => total + produto.estoque, 0
    );

    const estoqueBaixo = produtos.filter(
        p => p.estoque > 0 && p.estoque <= p.estoqueMinimo
    ).length;

    const semEstoque = produtos.filter(
        p => p.estoque === 0
    ).length;

    const produtoSelecionado = produtos.find(
        p => p.id === Number(produtoId)
    );

    const filtrados = produtos.filter(produto => {

        const correspondePesquisa =
            produto.nome.toLowerCase().includes(pesquisa.toLowerCase().trim()) ||
            produto.categoria.toLowerCase().includes(pesquisa.toLowerCase().trim());

        const correspondeFiltro =
            !filtro ||
            (filtro === 'normal' && produto.estoque > produto.estoqueMinimo) ||
            (filtro === 'baixo' && produto.estoque > 0 && produto.estoque <= produto.estoqueMinimo) ||
            (filtro === 'zerado' && produto.estoque === 0);

        return correspondePesquisa && correspondeFiltro;
    });

    function abrirModal(tipoMovimentacao: 'ENTRADA' | 'SAIDA') {
        setTipo(tipoMovimentacao);
        setProdutoId('');
        setQuantidade('');
        setMotivo('');
        setErro('');
        setModalAberto(true);
    }

    function registrarMovimentacao() {

        setErro('');

        const qtd = Number(quantidade);

        if (!produtoSelecionado) {
            setErro('Selecione um produto.');
            return;
        }

        if (!Number.isInteger(qtd) || qtd <= 0) {
            setErro('Informe uma quantidade inteira maior que zero.');
            return;
        }

        if (!motivo.trim()) {
            setErro('Informe o motivo da movimentação.');
            return;
        }

        if (tipo === 'SAIDA' && qtd > produtoSelecionado.estoque) {
            setErro('Quantidade superior ao estoque disponível.');
            return;
        }

        setProdutos(atuais =>
            atuais.map(produto =>
                produto.id === produtoSelecionado.id
                    ? {
                        ...produto,
                        estoque: tipo === 'ENTRADA'
                            ? produto.estoque + qtd
                            : produto.estoque - qtd
                    }
                    : produto
            )
        );

        setMovimentacoes(atuais => [
            {
                id: Math.max(0, ...atuais.map(m => m.id)) + 1,
                produto: produtoSelecionado.nome,
                tipo,
                quantidade: qtd,
                motivo: motivo.trim(),
                data: new Date().toLocaleString('pt-BR'),
                responsavel: perfil === 'ADMIN'
                    ? 'Administrador'
                    : 'Operador'
            },
            ...atuais
        ]);

        setModalAberto(false);
    }

    return (

        <div className="space-y-6">

            {/* CABEÇALHO */}

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Controle de estoque
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Gerencie as entradas e saídas de produtos.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        onClick={() => abrirModal('ENTRADA')}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                        <ArrowDownToLine size={19} />
                        Registrar entrada
                    </button>

                    <button
                        onClick={() => abrirModal('SAIDA')}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer"
                    >
                        <ArrowUpFromLine size={19} />
                        Registrar saída
                    </button>

                </div>

            </div>

            {/* INDICADORES */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                <CardIndicador
                    titulo="Unidades em estoque"
                    valor={totalUnidades}
                    icone={Package}
                    cor="azul"
                />

                <CardIndicador
                    titulo="Estoque baixo"
                    valor={estoqueBaixo}
                    icone={TriangleAlert}
                    cor="amarelo"
                />

                <CardIndicador
                    titulo="Sem estoque"
                    valor={semEstoque}
                    icone={PackageX}
                    cor="vermelho"
                />

            </div>

            {/* ABAS */}

            <div className="flex gap-6 border-b border-slate-200">

                <button
                    onClick={() => setAba('estoque')}
                    className={`flex items-center gap-2 pb-4 text-sm font-semibold cursor-pointer ${
                        aba === 'estoque'
                            ? 'border-b-2 border-blue-600 text-blue-600'
                            : 'text-slate-500'
                    }`}
                >
                    <Package size={19} />
                    Estoque atual
                </button>

                <button
                    onClick={() => setAba('historico')}
                    className={`flex items-center gap-2 pb-4 text-sm font-semibold cursor-pointer ${
                        aba === 'historico'
                            ? 'border-b-2 border-blue-600 text-blue-600'
                            : 'text-slate-500'
                    }`}
                >
                    <History size={19} />
                    Histórico de movimentações
                </button>

            </div>

            {/* ESTOQUE ATUAL */}

            {aba === 'estoque' && (

                <section className="bg-white border border-slate-200 rounded-xl shadow-sm">

                    <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">

                        <div className="relative flex-1 min-w-48">

                            <Search
                                size={19}
                                className="absolute left-3 top-3 text-slate-400"
                            />

                            <input
                                placeholder="Pesquisar produto..."
                                value={pesquisa}
                                onChange={e => setPesquisa(e.target.value)}
                                className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"
                            />

                        </div>

                        <select
                            value={filtro}
                            onChange={e => setFiltro(e.target.value)}
                            className="border border-slate-200 rounded-lg px-4 py-3 text-sm"
                        >
                            <option value="">Todas as situações</option>
                            <option value="normal">Estoque normal</option>
                            <option value="baixo">Estoque baixo</option>
                            <option value="zerado">Sem estoque</option>
                        </select>

                    </div>

                    <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm">

                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    <th className="p-4">ID</th>
                                    <th className="p-4">Produto</th>
                                    <th className="p-4">Categoria</th>
                                    <th className="p-4">Estoque atual</th>
                                    <th className="p-4">Estoque mínimo</th>
                                    <th className="p-4">Situação</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filtrados.map(produto => (

                                    <tr
                                        key={produto.id}
                                        className="border-t border-slate-100 hover:bg-slate-50"
                                    >

                                        <td className="p-4 text-slate-500">
                                            #{produto.id}
                                        </td>

                                        <td className="p-4 font-semibold text-slate-800">
                                            {produto.nome}
                                        </td>

                                        <td className="p-4 text-slate-500">
                                            {produto.categoria}
                                        </td>

                                        <td className={`p-4 font-bold ${
                                            produto.estoque <= produto.estoqueMinimo
                                                ? 'text-red-600'
                                                : 'text-slate-800'
                                        }`}>
                                            {produto.estoque} un.
                                        </td>

                                        <td className="p-4 text-slate-600">
                                            {produto.estoqueMinimo} un.
                                        </td>

                                        <td className="p-4">

                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                produto.estoque === 0
                                                    ? 'bg-red-50 text-red-600'
                                                    : produto.estoque <= produto.estoqueMinimo
                                                        ? 'bg-amber-50 text-amber-700'
                                                        : 'bg-green-50 text-green-700'
                                            }`}>

                                                {produto.estoque === 0
                                                    ? 'Sem estoque'
                                                    : produto.estoque <= produto.estoqueMinimo
                                                        ? 'Estoque baixo'
                                                        : 'Normal'}

                                            </span>

                                        </td>

                                    </tr>

                                ))}

                                {filtrados.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-12 text-center text-slate-500">
                                            Nenhum produto encontrado.
                                        </td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                    </div>

                    <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                        {filtrados.length} produtos encontrados
                    </div>

                </section>

            )}

            {/* HISTÓRICO */}

            {aba === 'historico' && (

                <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-slate-50 text-slate-500">

                            <tr>
                                <th className="p-4">Produto</th>
                                <th className="p-4">Tipo</th>
                                <th className="p-4">Quantidade</th>
                                <th className="p-4">Motivo</th>
                                <th className="p-4">Responsável</th>
                                <th className="p-4">Data</th>
                            </tr>

                        </thead>

                        <tbody>

                            {movimentacoes.map(m => (

                                <tr key={m.id} className="border-t border-slate-100">

                                    <td className="p-4 font-semibold text-slate-800">
                                        {m.produto}
                                    </td>

                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            m.tipo === 'ENTRADA'
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-red-50 text-red-600'
                                        }`}>
                                            {m.tipo === 'ENTRADA' ? 'Entrada' : 'Saída'}
                                        </span>
                                    </td>

                                    <td className="p-4 font-semibold">
                                        {m.tipo === 'ENTRADA' ? '+' : '-'}
                                        {m.quantidade}
                                    </td>

                                    <td className="p-4 text-slate-600">{m.motivo}</td>
                                    <td className="p-4 text-slate-600">{m.responsavel}</td>
                                    <td className="p-4 text-slate-500">{m.data}</td>

                                </tr>

                            ))}

                            {movimentacoes.length === 0 && (

                                <tr>
                                    <td colSpan={6} className="p-12 text-center text-slate-500">
                                        Nenhuma movimentação registrada.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </section>

            )}

            {/* MODAL DE MOVIMENTAÇÃO */}

            {modalAberto && (

                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-movimentacao"
                        className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto"
                    >

                        <div className="flex justify-between items-center p-6 border-b border-slate-200">

                            <h2 id="titulo-movimentacao" className="text-xl font-bold text-slate-800">

                                {tipo === 'ENTRADA'
                                    ? 'Registrar entrada'
                                    : 'Registrar saída'}

                            </h2>

                            <button
                                onClick={() => setModalAberto(false)}
                                aria-label="Fechar"
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                                <X size={24} />
                            </button>

                        </div>

                        <form
                            onSubmit={e => {
                                e.preventDefault();
                                registrarMovimentacao();
                            }}
                            className="p-6 space-y-5"
                        >

                            <div>

                                <label htmlFor="produto" className={estiloLabel}>
                                    Produto
                                </label>

                                <select
                                    id="produto"
                                    required
                                    value={produtoId}
                                    onChange={e => setProdutoId(e.target.value)}
                                    className={estiloInput}
                                >

                                    <option value="">Selecione um produto</option>

                                    {produtos.map(produto => (
                                        <option key={produto.id} value={produto.id}>
                                            {produto.nome}
                                        </option>
                                    ))}

                                </select>

                            </div>

                            {produtoSelecionado && (

                                <div className="bg-blue-50 text-blue-700 rounded-lg p-4 text-sm">
                                    Estoque disponível: {produtoSelecionado.estoque} unidades
                                </div>

                            )}

                            <div>

                                <label htmlFor="quantidade" className={estiloLabel}>
                                    Quantidade
                                </label>

                                <input
                                    id="quantidade"
                                    type="number"
                                    min="1"
                                    step="1"
                                    required
                                    value={quantidade}
                                    onChange={e => setQuantidade(e.target.value)}
                                    placeholder="Informe a quantidade"
                                    className={estiloInput}
                                />

                            </div>

                            <div>

                                <label htmlFor="motivo" className={estiloLabel}>
                                    Motivo da movimentação
                                </label>

                                <textarea
                                    id="motivo"
                                    required
                                    rows={3}
                                    value={motivo}
                                    onChange={e => setMotivo(e.target.value)}
                                    placeholder="Ex: Compra de fornecedor ou ajuste de estoque"
                                    className={estiloInput}
                                />

                            </div>

                            {erro && (

                                <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                                    {erro}
                                </div>

                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">

                                <button
                                    type="button"
                                    onClick={() => setModalAberto(false)}
                                    className="px-5 py-3 border border-slate-200 rounded-lg text-sm cursor-pointer"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className={`text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer ${
                                        tipo === 'ENTRADA'
                                            ? 'bg-green-600 hover:bg-green-700'
                                            : 'bg-blue-600 hover:bg-blue-700'
                                    }`}
                                >
                                    Confirmar movimentação
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Estoque;