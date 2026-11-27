import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    Search, ShoppingCart, CheckCircle,
    AlertCircle, Eye, Package
} from 'lucide-react';

import Header from '../../componentes/Header';
import Footer from '../../componentes/Footer';
import { useCarrinho } from '../../Contexto/CarrinhoContext';

import ryzen from '../../assets/ryzen.png';
import rtx from '../../assets/rtx.png';
import ram from '../../assets/ram.png';

const produtos = [
    {
        id: 1,
        nome: 'AMD Ryzen 7 5700X',
        categoria: 'Processadores',
        preco: 999.90,
        estoque: 15,
        imagem: ryzen
    },
    {
        id: 2,
        nome: 'GeForce RTX 5060 Ti',
        categoria: 'Placas de vídeo',
        preco: 2899.90,
        estoque: 8,
        imagem: rtx
    },
    {
        id: 3,
        nome: 'Kingston Fury 16GB',
        categoria: 'Memórias RAM',
        preco: 279.90,
        estoque: 20,
        imagem: ram
    }
];

const categorias = [
    'Processadores',
    'Placas-mãe',
    'Memórias RAM',
    'SSD / HD',
    'Placas de vídeo',
    'Gabinetes',
    'Fontes',
    'Coolers e Water Coolers',
    'Fans',
    'Mouses',
    'Teclados',
    'Headsets',
    'Monitores Gamer',
    'Monitores convencionais',
    'PCs Gamers'
];

function normalizar(texto: string) {
    return texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}

function Produtos() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { adicionarProduto, itens } = useCarrinho();

    const [precoMin, setPrecoMin] = useState('');
    const [precoMax, setPrecoMax] = useState('');
    const [ordenacao, setOrdenacao] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [sucesso, setSucesso] = useState(false);

    const pesquisa = searchParams.get('busca') ?? '';
    const selecionadas = searchParams.getAll('categoria');

    function adicionarAoCarrinho(produto: typeof produtos[number]) {
        const adicionado = adicionarProduto(produto, 1);

        setSucesso(adicionado);

        if (adicionado) {
            setMensagem(`${produto.nome} adicionado ao carrinho!`);
        } else {
            setMensagem('Não é possível adicionar mais unidades deste produto.');
        }
    }

    function quantidadeNoCarrinho(id: number) {
        return itens.find(item => item.id === id)?.quantidade ?? 0;
    }

    function setPesquisa(valor: string) {
        const parametros = new URLSearchParams(searchParams);

        if (valor) {
            parametros.set('busca', valor);
        } else {
            parametros.delete('busca');
        }

        setSearchParams(parametros, { replace: true });
    }

    function selecionarCategoria(categoria: string) {
        const novasCategorias = selecionadas.includes(categoria)
            ? selecionadas.filter(item => item !== categoria)
            : [...selecionadas, categoria];

        const parametros = new URLSearchParams(searchParams);

        parametros.delete('categoria');

        novasCategorias.forEach(item => {
            parametros.append('categoria', item);
        });

        setSearchParams(parametros);
    }

    function limparFiltros() {
        setSearchParams({});
        setPrecoMin('');
        setPrecoMax('');
        setOrdenacao('');
        setMensagem('');
    }

    const filtrados = produtos.filter(produto => {
        const textoProduto = normalizar(
            `${produto.nome} ${produto.categoria}`
        );

        return (
            textoProduto.includes(normalizar(pesquisa)) &&
            (selecionadas.length === 0 ||
                selecionadas.includes(produto.categoria)) &&
            (!precoMin || produto.preco >= Number(precoMin)) &&
            (!precoMax || produto.preco <= Number(precoMax))
        );

    }).sort((a, b) => {
        if (ordenacao === 'menor') return a.preco - b.preco;
        if (ordenacao === 'maior') return b.preco - a.preco;
        if (ordenacao === 'nome') return a.nome.localeCompare(b.nome);

        return 0;
    });

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">

            <Header />

            <main className="w-full max-w-7xl mx-auto px-6 py-10 flex-1">

                {/* NAVEGAÇÃO */}
                <div className="text-sm text-slate-500 mb-4">
                    <Link to="/" className="hover:text-blue-600">
                        Início
                    </Link>
                    {' / Produtos'}
                </div>

                <h1 className="text-3xl font-bold text-slate-800 mb-2">
                    Todos os produtos
                </h1>

                <p className="text-slate-500 mb-8">
                    Encontre os componentes ideais para seu computador.
                </p>

                <div className="flex flex-col lg:flex-row gap-6">

                    {/* FILTROS */}
                    <aside className="w-full lg:w-64 shrink-0">

                        <div className="bg-white border border-slate-200 rounded-xl p-5">

                            <div className="flex justify-between items-center mb-5">
                                <h2 className="font-bold text-slate-800">
                                    Filtros
                                </h2>

                                <button
                                    onClick={limparFiltros}
                                    className="text-xs text-blue-600 hover:underline cursor-pointer"
                                >
                                    Limpar
                                </button>
                            </div>

                            <h3 className="font-semibold text-sm mb-4">
                                Categorias
                            </h3>

                            <div className="space-y-3">
                                {categorias.map(categoria => (
                                    <label
                                        key={categoria}
                                        className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selecionadas.includes(categoria)}
                                            onChange={() => selecionarCategoria(categoria)}
                                            className="accent-blue-600"
                                        />
                                        {categoria}
                                    </label>
                                ))}
                            </div>

                            <div className="border-t border-slate-200 mt-6 pt-5">

                                <h3 className="font-semibold text-sm mb-4">
                                    Faixa de preço
                                </h3>

                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Preço mínimo"
                                    value={precoMin}
                                    onChange={e => setPrecoMin(e.target.value)}
                                    className="w-full border border-slate-200 rounded-lg p-3 text-sm mb-3"
                                />

                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Preço máximo"
                                    value={precoMax}
                                    onChange={e => setPrecoMax(e.target.value)}
                                    className="w-full border border-slate-200 rounded-lg p-3 text-sm"
                                />

                            </div>
                        </div>
                    </aside>

                    {/* CATÁLOGO */}
                    <section className="flex-1 min-w-0">

                        <div className="flex flex-wrap gap-4 mb-6">

                            <div className="relative flex-1 min-w-48">

                                <Search
                                    size={20}
                                    className="absolute left-3 top-3 text-slate-400"
                                />

                                <input
                                    type="search"
                                    placeholder="Pesquisar produtos..."
                                    value={pesquisa}
                                    onChange={e => setPesquisa(e.target.value)}
                                    className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <select
                                value={ordenacao}
                                onChange={e => setOrdenacao(e.target.value)}
                                className="bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm"
                            >
                                <option value="">Ordenar por</option>
                                <option value="menor">Menor preço</option>
                                <option value="maior">Maior preço</option>
                                <option value="nome">Nome A-Z</option>
                            </select>

                        </div>

                        <p className="text-sm text-slate-500 mb-5">
                            {filtrados.length} produtos encontrados
                            {pesquisa && ` para "${pesquisa}"`}
                        </p>

                        {/* MENSAGEM DO CARRINHO */}
                        {mensagem && (
                            <div
                                role="status"
                                className={`flex flex-wrap items-center justify-between gap-3 border rounded-lg p-4 mb-5 text-sm ${
                                    sucesso
                                        ? 'bg-green-50 border-green-200 text-green-700'
                                        : 'bg-red-50 border-red-200 text-red-700'
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    {sucesso
                                        ? <CheckCircle size={20}/>
                                        : <AlertCircle size={20}/>
                                    }
                                    <span>{mensagem}</span>
                                </div>

                                {sucesso && (
                                    <Link
                                        to="/carrinho"
                                        className="font-semibold hover:underline"
                                    >
                                        Ver carrinho →
                                    </Link>
                                )}
                            </div>
                        )}

                        {/* PRODUTOS */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

                            {filtrados.map(produto => {
                                const quantidade = quantidadeNoCarrinho(produto.id);
                                const limiteAtingido = quantidade >= produto.estoque;
                                const rotaDetalhes = `/produtos/${produto.id}`;

                                return (
                                    <article
                                        key={produto.id}
                                        className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col hover:shadow-lg transition-all"
                                    >

                                        {/* IMAGEM CLICÁVEL */}
                                        <Link
                                            to={rotaDetalhes}
                                            aria-label={`Ver detalhes de ${produto.nome}`}
                                            className="w-full h-48 flex items-center justify-center mb-5 overflow-hidden"
                                        >
                                            {produto.imagem ? (
                                                <img
                                                    src={produto.imagem}
                                                    alt={produto.nome}
                                                    className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                                                />
                                            ) : (
                                                <Package
                                                    size={70}
                                                    className="text-slate-300"
                                                />
                                            )}
                                        </Link>

                                        <p className="text-xs text-slate-400">
                                            {produto.categoria}
                                        </p>

                                        {/* NOME CLICÁVEL */}
                                        <h2 className="font-semibold text-slate-800 mt-2">
                                            <Link
                                                to={rotaDetalhes}
                                                className="hover:text-blue-600 transition-colors"
                                            >
                                                {produto.nome}
                                            </Link>
                                        </h2>

                                        <p className="text-2xl font-bold text-blue-600 mt-4">
                                            {produto.preco.toLocaleString('pt-BR', {
                                                style: 'currency',
                                                currency: 'BRL'
                                            })}
                                        </p>

                                        <p className={`text-xs mt-2 mb-5 ${
                                            produto.estoque > 0
                                                ? 'text-green-600'
                                                : 'text-red-600'
                                        }`}>
                                            {produto.estoque > 0
                                                ? 'Em estoque'
                                                : 'Indisponível'}
                                        </p>

                                        {/* QUANTIDADE NO CARRINHO */}
                                        {quantidade > 0 && (
                                            <div className="flex items-center gap-2 bg-green-50 text-green-700 rounded-lg px-3 py-2 mb-3 text-xs font-medium">
                                                <CheckCircle size={15}/>
                                                {quantidade} {quantidade === 1
                                                    ? 'unidade no carrinho'
                                                    : 'unidades no carrinho'}
                                            </div>
                                        )}

                                        {/* BOTÕES */}
                                        <div className="mt-auto space-y-3">

                                            <button
                                                type="button"
                                                disabled={limiteAtingido}
                                                onClick={() => adicionarAoCarrinho(produto)}
                                                className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <ShoppingCart size={18}/>
                                                {produto.estoque === 0
                                                    ? 'Indisponível'
                                                    : limiteAtingido
                                                        ? 'Limite atingido'
                                                        : 'Adicionar ao carrinho'}
                                            </button>

                                            <Link
                                                to={rotaDetalhes}
                                                className="w-full flex justify-center items-center gap-2 border border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg py-3 text-sm font-semibold transition-colors"
                                            >
                                                <Eye size={18}/>
                                                Ver detalhes
                                            </Link>

                                            {quantidade > 0 && (
                                                <Link
                                                    to="/carrinho"
                                                    className="w-full flex justify-center items-center border border-green-600 text-green-600 hover:bg-green-50 rounded-lg py-3 text-sm font-semibold transition-colors"
                                                >
                                                    Ver carrinho
                                                </Link>
                                            )}

                                        </div>
                                    </article>
                                );
                            })}
                        </div>

                        {/* RESULTADO VAZIO */}
                        {filtrados.length === 0 && (
                            <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">

                                <Search
                                    size={40}
                                    className="mx-auto text-slate-300 mb-4"
                                />

                                <h2 className="font-semibold text-slate-700">
                                    Nenhum produto encontrado
                                </h2>

                                <p className="text-sm text-slate-400 mt-2">
                                    Tente alterar os filtros.
                                </p>

                                <button
                                    onClick={limparFiltros}
                                    className="mt-5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-5 py-3 text-sm font-semibold cursor-pointer"
                                >
                                    Limpar filtros
                                </button>

                            </div>
                        )}

                    </section>
                </div>
            </main>

            <Footer />

        </div>
    );
}

export default Produtos;