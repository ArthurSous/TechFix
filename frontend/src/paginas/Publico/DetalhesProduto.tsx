import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft, ShoppingCart, Package, Plus, Minus,
    CheckCircle, AlertCircle, LoaderCircle
} from 'lucide-react';
import Header from '../../componentes/Header';
import Footer from '../../componentes/Footer';
import { useCarrinho } from '../../Contexto/CarrinhoContext';

interface Produto {
    id: number;
    nome: string;
    descricao: string;
    categoria: string;
    marca: string;
    modelo: string;
    preco: number;
    estoque: number;
    ativo: boolean;
    publicado: boolean;
    imagens: string[];
    especificacoes: Record<string, string>;
    componentes: Record<string, {
        produtoId: number;
        quantidade: number;
        nome?: string;
    }>;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

const moeda = (valor: number) => valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

const nomesComponentes: Record<string, string> = {
    cpu: 'Processador',
    placaMae: 'Placa-mãe',
    gpu: 'Placa de vídeo',
    ram: 'Memória RAM',
    ssd: 'Armazenamento',
    ssdExtra: 'Armazenamento adicional',
    fonte: 'Fonte',
    gabinete: 'Gabinete',
    cooler: 'Cooler',
    fans: 'Fans adicionais'
};

function DetalhesProduto() {
    const { id } = useParams();
    const { adicionarProduto, itens } = useCarrinho();

    const [produto, setProduto] = useState<Produto | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [sucesso, setSucesso] = useState(false);
    const [quantidade, setQuantidade] = useState(1);
    const [imagemAtiva, setImagemAtiva] = useState(0);
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function carregarProduto() {
            setCarregando(true);
            setProduto(null);
            setErro('');
            setMensagem('');
            setQuantidade(1);
            setImagemAtiva(0);

            try {
                const resposta = await fetch(
                    `${API_URL}/produtos/${id}`,
                    { signal: controller.signal }
                );

                if (resposta.status === 404) {
                    throw new Error('Produto não encontrado.');
                }

                if (!resposta.ok) {
                    throw new Error('Não foi possível consultar o produto.');
                }

                const dados: Produto = await resposta.json();

                if (!dados.ativo || !dados.publicado) {
                    throw new Error('Este produto não está disponível no catálogo.');
                }

                if (!controller.signal.aborted) {
                    setProduto(dados);
                }

            } catch (error) {
                if (!controller.signal.aborted) {
                    setErro(error instanceof Error
                        ? error.message
                        : 'Não foi possível carregar o produto.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        void carregarProduto();

        return () => controller.abort();
    }, [id, tentativa]);

    const quantidadeCarrinho = itens.find(
        item => item.id === produto?.id
    )?.quantidade || 0;

    const disponivel = Math.max(
        0,
        (produto?.estoque || 0) - quantidadeCarrinho
    );

    const quantidadeSelecionada = Math.min(quantidade, disponivel);

    function adicionarAoCarrinho() {
        if (!produto || quantidadeSelecionada < 1) return false;

        const adicionado = adicionarProduto({
            id: produto.id,
            nome: produto.nome,
            categoria: produto.categoria,
            preco: produto.preco,
            estoque: produto.estoque,
            imagem: produto.imagens?.[0] || ''
        }, quantidadeSelecionada);

        setSucesso(adicionado);
        setMensagem(adicionado
            ? 'Produto adicionado ao carrinho!'
            : 'Quantidade indisponível em estoque.');

        return adicionado;
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Header />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10">

                <Link
                    to="/produtos"
                    className="inline-flex items-center gap-2 text-blue-600 font-semibold mb-6"
                >
                    <ArrowLeft size={18}/>
                    Voltar aos produtos
                </Link>

                {carregando ? (
                    <div className="py-24 text-center text-slate-500">
                        <LoaderCircle className="animate-spin mx-auto mb-4" size={36}/>
                        Carregando produto...
                    </div>
                ) : erro || !produto ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                        <AlertCircle size={42} className="mx-auto text-slate-400 mb-4"/>
                        <h2 className="text-xl font-bold text-slate-800">
                            {erro || 'Produto não encontrado'}
                        </h2>
                        <button
                            onClick={() => setTentativa(atual => atual + 1)}
                            className="mt-5 bg-blue-600 text-white rounded-lg px-5 py-3 cursor-pointer"
                        >
                            Tentar novamente
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="text-sm text-slate-500 mb-6">
                            <Link to="/">Início</Link>
                            {' / '}
                            <Link to="/produtos">Produtos</Link>
                            {' / '}
                            <Link to={`/produtos?categoria=${encodeURIComponent(produto.categoria)}`}>
                                {produto.categoria}
                            </Link>
                            {' / '}
                            {produto.nome}
                        </div>

                        <section className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-10 grid grid-cols-1 lg:grid-cols-2 gap-10">

                            <div>
                                <div className="h-72 lg:h-96 flex items-center justify-center">
                                    {produto.imagens?.[imagemAtiva] ? (
                                        <img
                                            src={produto.imagens[imagemAtiva]}
                                            alt={produto.nome}
                                            className="w-full h-full object-contain"
                                        />
                                    ) : (
                                        <Package size={100} className="text-slate-300"/>
                                    )}
                                </div>

                                <div className="flex flex-wrap gap-3 mt-6">
                                    {produto.imagens?.map((imagem, i) => (
                                        <button
                                            key={i}
                                            aria-label={`Visualizar imagem ${i + 1}`}
                                            onClick={() => setImagemAtiva(i)}
                                            className={`w-20 h-20 p-2 border-2 rounded-lg cursor-pointer ${
                                                imagemAtiva === i
                                                    ? 'border-blue-600'
                                                    : 'border-slate-200'
                                            }`}
                                        >
                                            <img
                                                src={imagem}
                                                alt={`Imagem ${i + 1}`}
                                                className="w-full h-full object-contain"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-blue-600">
                                    {produto.categoria}
                                </p>

                                <h1 className="text-3xl font-bold text-slate-900 mt-3">
                                    {produto.nome}
                                </h1>

                                <p className="text-sm text-slate-500 mt-3">
                                    Marca: {produto.marca} | Modelo: {produto.modelo}
                                </p>

                                <p className="text-xs text-slate-400 mt-2">
                                    Código: #{produto.id}
                                </p>

                                <div className="border-y border-slate-200 py-6 my-6">
                                    <p className="text-sm text-slate-500">
                                        Preço unitário
                                    </p>
                                    <h2 className="text-4xl font-bold text-blue-600 mt-2">
                                        {moeda(produto.preco)}
                                    </h2>

                                    <p className={`text-sm font-semibold mt-4 ${
                                        produto.estoque > 0
                                            ? 'text-green-600'
                                            : 'text-red-600'
                                    }`}>
                                        {produto.estoque > 0
                                            ? `● ${produto.estoque} unidades em estoque`
                                            : '● Produto indisponível'}
                                    </p>
                                </div>

                                <p className="font-semibold text-slate-700 mb-3">
                                    Quantidade
                                </p>

                                <div className="flex items-center gap-4 mb-6">
                                    <div className="flex items-center border border-slate-200 rounded-lg">
                                        <button
                                            aria-label="Diminuir quantidade"
                                            disabled={quantidadeSelecionada <= 1}
                                            onClick={() => setQuantidade(quantidadeSelecionada - 1)}
                                            className="p-3 cursor-pointer disabled:opacity-30"
                                        >
                                            <Minus size={18}/>
                                        </button>

                                        <span className="w-10 text-center font-semibold">
                                            {quantidadeSelecionada}
                                        </span>

                                        <button
                                            aria-label="Aumentar quantidade"
                                            disabled={quantidadeSelecionada >= disponivel}
                                            onClick={() => setQuantidade(quantidadeSelecionada + 1)}
                                            className="p-3 cursor-pointer disabled:opacity-30"
                                        >
                                            <Plus size={18}/>
                                        </button>
                                    </div>

                                    <span className="text-sm text-slate-500">
                                        {quantidadeCarrinho} no carrinho
                                    </span>
                                </div>

                                <p className="font-semibold text-slate-700 mb-4">
                                    Subtotal: {moeda(produto.preco * quantidadeSelecionada)}
                                </p>

                                <button
                                    disabled={disponivel === 0}
                                    onClick={adicionarAoCarrinho}
                                    className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white rounded-lg py-4 font-semibold cursor-pointer disabled:bg-slate-300 disabled:cursor-not-allowed"
                                >
                                    <ShoppingCart size={22}/>
                                    {disponivel > 0
                                        ? 'Adicionar ao carrinho'
                                        : 'Sem unidades disponíveis para adicionar'}
                                </button>

                                <Link
                                    to="/carrinho"
                                    className="flex justify-center border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg py-3 font-semibold mt-3"
                                >
                                    Ver carrinho e solicitar orçamento
                                </Link>

                                {mensagem && (
                                    <div role="status" className={`flex items-center gap-2 rounded-lg p-4 mt-4 text-sm ${
                                        sucesso
                                            ? 'bg-green-50 text-green-700'
                                            : 'bg-red-50 text-red-700'
                                    }`}>
                                        {sucesso
                                            ? <CheckCircle size={20}/>
                                            : <AlertCircle size={20}/>}
                                        {mensagem}
                                    </div>
                                )}
                            </div>
                        </section>

                        <section className="bg-white border border-slate-200 rounded-xl p-6 mt-6">
                            <h2 className="text-xl font-bold text-slate-800 mb-4">
                                Descrição do produto
                            </h2>
                            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">
                                {produto.descricao}
                            </p>
                        </section>

                        <section className="bg-white border border-slate-200 rounded-xl p-6 mt-6">
                            <h2 className="text-xl font-bold text-slate-800 mb-5">
                                Especificações técnicas
                            </h2>

                            {Object.entries(produto.especificacoes || {})
                                .filter(([, valor]) => valor.trim())
                                .map(([campo, valor], i) => (
                                    <div
                                        key={campo}
                                        className={`grid grid-cols-2 gap-4 p-4 text-sm ${
                                            i % 2 === 0 ? 'bg-slate-50' : 'bg-white'
                                        }`}
                                    >
                                        <span className="font-semibold text-slate-700">
                                            {campo}
                                        </span>
                                        <span className="text-slate-600">
                                            {valor}
                                        </span>
                                    </div>
                                ))}

                            {!Object.values(produto.especificacoes || {}).some(v => v.trim()) && (
                                <p className="text-sm text-slate-500">
                                    Nenhuma especificação cadastrada.
                                </p>
                            )}
                        </section>

                        {Object.keys(produto.componentes || {}).length > 0 && (
                            <section className="bg-white border border-slate-200 rounded-xl p-6 mt-6">
                                <h2 className="text-xl font-bold text-slate-800 mb-5">
                                    Componentes do computador
                                </h2>

                                {Object.entries(produto.componentes).map(([slot, componente]) => (
                                    <div
                                        key={slot}
                                        className="flex flex-wrap justify-between gap-3 border-b border-slate-100 py-4 text-sm"
                                    >
                                        <span className="font-semibold text-slate-700">
                                            {nomesComponentes[slot] || slot}
                                        </span>

                                        <Link
                                            to={`/produtos/${componente.produtoId}`}
                                            className="text-blue-600"
                                        >
                                            {componente.quantidade}x {componente.nome || `Produto #${componente.produtoId}`}
                                        </Link>
                                    </div>
                                ))}
                            </section>
                        )}

                        <Link
                            to={`/produtos?categoria=${encodeURIComponent(produto.categoria)}`}
                            className="inline-flex items-center gap-2 text-blue-600 font-semibold mt-8"
                        >
                            Ver mais produtos desta categoria
                        </Link>
                    </>
                )}
            </main>

            <Footer />
        </div>
    );
}

export default DetalhesProduto;