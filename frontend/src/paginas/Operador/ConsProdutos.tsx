import { useState } from 'react';
import { Package, Search, TriangleAlert, PackageX, Eye, X } from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Produto {
    id: number;
    nome: string;
    descricao: string;
    categoria: string;
    preco: number;
    estoque: number;
    estoqueMinimo: number;
}

const produtos: Produto[] = [
    {
        id: 1,
        nome: 'AMD Ryzen 7 5700X',
        descricao: 'Processador AMD Ryzen de 8 núcleos.',
        categoria: 'Processadores',
        preco: 999.90,
        estoque: 15,
        estoqueMinimo: 5
    },
    {
        id: 2,
        nome: 'GeForce RTX 5060 Ti',
        descricao: 'Placa de vídeo GeForce RTX.',
        categoria: 'Placas de vídeo',
        preco: 2899.90,
        estoque: 8,
        estoqueMinimo: 3
    },
    {
        id: 3,
        nome: 'Kingston Fury 16GB',
        descricao: 'Memória RAM Kingston Fury.',
        categoria: 'Memórias RAM',
        preco: 279.90,
        estoque: 20,
        estoqueMinimo: 5
    }
];

function moeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function ConsProdutos() {
    const [pesquisa, setPesquisa] = useState('');
    const [categoria, setCategoria] = useState('');
    const [situacao, setSituacao] = useState('');
    const [selecionado, setSelecionado] = useState<Produto | null>(null);

    const categorias = [...new Set(produtos.map(p => p.categoria))];

    const estoqueBaixo = produtos.filter(
        p => p.estoque > 0 && p.estoque <= p.estoqueMinimo
    ).length;

    const semEstoque = produtos.filter(p => p.estoque === 0).length;

    const filtrados = produtos.filter(p => {
        const termo = pesquisa.toLowerCase().trim();

        const correspondePesquisa =
            p.nome.toLowerCase().includes(termo) ||
            String(p.id).includes(termo);

        const correspondeCategoria =
            !categoria || p.categoria === categoria;

        const correspondeSituacao =
            !situacao ||
            (situacao === 'normal' && p.estoque > p.estoqueMinimo) ||
            (situacao === 'baixo' && p.estoque > 0 && p.estoque <= p.estoqueMinimo) ||
            (situacao === 'zerado' && p.estoque === 0);

        return correspondePesquisa &&
            correspondeCategoria &&
            correspondeSituacao;
    });

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Consulta de produtos
                </h1>
                <p className="text-sm text-slate-500 mt-2">
                    Consulte os produtos, preços e disponibilidade da TechFix.
                </p>
            </div>

            {/* INDICADORES */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <CardIndicador
                    titulo="Produtos cadastrados"
                    valor={produtos.length}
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

            {/* FILTROS */}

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
                            placeholder="Pesquisar produto..."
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
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>

                    <select
                        value={situacao}
                        onChange={e => setSituacao(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm"
                    >
                        <option value="">Todas as situações</option>
                        <option value="normal">Estoque normal</option>
                        <option value="baixo">Estoque baixo</option>
                        <option value="zerado">Sem estoque</option>
                    </select>
                </div>

                {/* TABELA */}

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">

                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {['ID', 'Produto', 'Categoria', 'Preço', 'Estoque', 'Situação', 'Ações'].map(t => (
                                    <th key={t} className="p-4">{t}</th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filtrados.map(p => (
                                <tr
                                    key={p.id}
                                    className="border-t border-slate-100 hover:bg-slate-50"
                                >
                                    <td className="p-4 text-slate-500">
                                        #{String(p.id).padStart(3, '0')}
                                    </td>

                                    <td className="p-4 font-semibold text-slate-800">
                                        {p.nome}
                                    </td>

                                    <td className="p-4 text-slate-600">
                                        {p.categoria}
                                    </td>

                                    <td className="p-4 font-semibold">
                                        {moeda(p.preco)}
                                    </td>

                                    <td className="p-4">
                                        {p.estoque} un.
                                    </td>

                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            p.estoque === 0
                                                ? 'bg-red-50 text-red-600'
                                                : p.estoque <= p.estoqueMinimo
                                                    ? 'bg-amber-50 text-amber-600'
                                                    : 'bg-green-50 text-green-700'
                                        }`}>
                                            {p.estoque === 0
                                                ? 'Sem estoque'
                                                : p.estoque <= p.estoqueMinimo
                                                    ? 'Estoque baixo'
                                                    : 'Disponível'}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <button
                                            title="Consultar produto"
                                            aria-label={`Consultar ${p.nome}`}
                                            onClick={() => setSelecionado(p)}
                                            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                                        >
                                            <Eye size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}

                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center text-slate-500">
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

            {/* MODAL DE CONSULTA */}

            {selecionado && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Detalhes do produto"
                        className="bg-white rounded-2xl w-full max-w-lg shadow-xl"
                    >

                        <div className="flex justify-between items-center p-6 border-b border-slate-200">
                            <h2 className="text-xl font-bold text-slate-800">
                                Detalhes do produto
                            </h2>

                            <button
                                aria-label="Fechar"
                                onClick={() => setSelecionado(null)}
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="p-6 space-y-5">

                            <div className="bg-blue-50 rounded-xl p-6 flex justify-center">
                                <Package size={56} className="text-blue-600" />
                            </div>

                            <h3 className="text-xl font-bold text-slate-800">
                                {selecionado.nome}
                            </h3>

                            <p className="text-sm text-slate-500">
                                {selecionado.descricao}
                            </p>

                            <div className="grid grid-cols-2 gap-4 text-sm">

                                <div>
                                    <p className="text-slate-500">Categoria</p>
                                    <p className="font-semibold">{selecionado.categoria}</p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Preço</p>
                                    <p className="font-semibold text-blue-600">
                                        {moeda(selecionado.preco)}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Estoque atual</p>
                                    <p className="font-semibold">{selecionado.estoque} unidades</p>
                                </div>

                                <div>
                                    <p className="text-slate-500">Estoque mínimo</p>
                                    <p className="font-semibold">{selecionado.estoqueMinimo} unidades</p>
                                </div>

                            </div>

                            <button
                                onClick={() => setSelecionado(null)}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold text-sm cursor-pointer"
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

export default ConsProdutos;