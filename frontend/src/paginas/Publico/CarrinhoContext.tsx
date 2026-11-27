import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ShoppingCart,
    Trash2,
    Plus,
    Minus,
    ArrowLeft,
    ArrowRight,
    ShieldCheck,
    Package,
    ClipboardList,
    LoaderCircle
} from 'lucide-react';

import Header from '../../componentes/Header';
import Footer from '../../componentes/Footer';
import { useCarrinho } from '../../Contexto/CarrinhoContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

function formatarValor(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function Carrinho() {
    const {
        itens,
        quantidadeTotal,
        valorTotal,
        removerProduto,
        alterarQuantidade,
        limparCarrinho
    } = useCarrinho();

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [modalAberto, setModalAberto] = useState(false);
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');
    const [observacao, setObservacao] = useState('');

    function limparTudo() {
        if (window.confirm('Deseja remover todos os produtos do carrinho?')) {
            limparCarrinho();
            setErro('');
            setMensagem('');
        }
    }

    async function solicitarOrcamento() {
        if (carregando || itens.length === 0) return;

        setErro('');
        setMensagem('');

        const telefoneLimpo = telefone.replace(/\D/g, '');

        if (
            nome.trim().split(/\s+/).length < 2 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            telefoneLimpo.length !== 11
        ) {
            setErro('Informe seu nome completo, e-mail e celular corretamente.');
            return;
        }

        setCarregando(true);

        try {
            const resposta = await fetch(
                `${API_URL}/orcamentos/solicitacoes`,
                {
                    method: 'POST',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        nome: nome.trim(),
                        email: email.trim().toLowerCase(),
                        telefone: telefoneLimpo,
                        observacao: observacao.trim(),
                        itens: itens.map(item => ({
                            produtoId: item.id,
                            quantidade: item.quantidade
                        }))
                    })
                }
            );

            if (resposta.status === 409) {
                setErro('Algum produto está indisponível ou teve seu estoque alterado.');
                return;
            }

            if (!resposta.ok) {
                throw new Error('Não foi possível enviar a solicitação.');
            }

            limparCarrinho();
            setModalAberto(false);
            setMensagem('Orçamento solicitado com sucesso! Aguarde o retorno da nossa equipe.');

        } catch {
            setErro('Não foi possível enviar o orçamento. Tente novamente mais tarde.');
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">

            <Header />

            <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-10">

                {/* Navegação */}
                <div className="flex items-center gap-2 text-sm text-slate-500 mb-8">
                    <Link to="/" className="hover:text-blue-600">
                        Início
                    </Link>
                    <span>/</span>
                    <span className="text-slate-800 font-medium">
                        Carrinho
                    </span>
                </div>

                {/* Título */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

                    <div className="flex items-center gap-4">

                        <div className="bg-blue-50 text-blue-600 rounded-xl p-4">
                            <ShoppingCart size={30}/>
                        </div>

                        <div>
                            <h1 className="text-3xl font-bold text-slate-800">
                                Meu carrinho
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                {quantidadeTotal} {quantidadeTotal === 1 ? 'produto' : 'produtos'} no carrinho
                            </p>
                        </div>

                    </div>

                    <Link
                        to="/produtos"
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        <ArrowLeft size={18}/>
                        Continuar comprando
                    </Link>

                </div>

                {/* Confirmação */}
                {mensagem && (
                    <div role="status" className="bg-green-50 border border-green-200 rounded-xl p-5 text-green-700 text-sm mb-6">
                        {mensagem}
                    </div>
                )}

                {/* Carrinho vazio */}
                {itens.length === 0 ? (

                    <section className="bg-white border border-slate-200 rounded-2xl p-16 text-center shadow-sm">

                        <div className="w-24 h-24 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-6">
                            <ShoppingCart size={44}/>
                        </div>

                        <h2 className="text-2xl font-bold text-slate-800">
                            Seu carrinho está vazio
                        </h2>

                        <p className="text-slate-500 text-sm mt-3">
                            Explore nossos produtos e encontre os componentes ideais para você.
                        </p>

                        <Link
                            to="/produtos"
                            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-lg font-semibold text-sm mt-7"
                        >
                            Explorar produtos
                            <ArrowRight size={18}/>
                        </Link>

                    </section>

                ) : (

                    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">

                        {/* Lista de produtos */}
                        <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">

                            <div className="flex items-center justify-between gap-4 p-6 border-b border-slate-200">

                                <h2 className="text-lg font-bold text-slate-800">
                                    Produtos selecionados
                                </h2>

                                <button
                                    type="button"
                                    onClick={limparTudo}
                                    className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 cursor-pointer"
                                >
                                    <Trash2 size={17}/>
                                    Limpar carrinho
                                </button>

                            </div>

                            {itens.map(item => (
                                <article
                                    key={item.id}
                                    className="p-6 border-b last:border-b-0 border-slate-200"
                                >

                                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">

                                        {/* Imagem */}
                                        <div className="w-28 h-28 shrink-0 bg-white border border-slate-100 rounded-lg flex items-center justify-center p-3">

                                            {item.imagem ? (
                                                <img
                                                    src={item.imagem}
                                                    alt={item.nome}
                                                    className="w-full h-full object-contain"
                                                />
                                            ) : (
                                                <Package size={40} className="text-slate-300"/>
                                            )}

                                        </div>

                                        {/* Informações */}
                                        <div className="flex-1 min-w-0">

                                            <p className="text-xs font-medium text-blue-600 mb-1">
                                                {item.categoria}
                                            </p>

                                            <h3 className="font-bold text-slate-800">
                                                {item.nome}
                                            </h3>

                                            <p className="text-sm text-slate-500 mt-2">
                                                {formatarValor(item.preco)} por unidade
                                            </p>

                                            <p className="text-xs text-green-600 font-medium mt-2">
                                                {item.estoque} unidades disponíveis
                                            </p>

                                            {/* Quantidade */}
                                            <div className="flex items-center gap-4 mt-4">

                                                <div className="inline-flex items-center border border-slate-200 rounded-lg overflow-hidden">

                                                    <button
                                                        type="button"
                                                        aria-label="Diminuir quantidade"
                                                        disabled={item.quantidade <= 1}
                                                        onClick={() =>
                                                            alterarQuantidade(
                                                                item.id,
                                                                item.quantidade - 1
                                                            )
                                                        }
                                                        className="p-2.5 hover:bg-slate-100 text-slate-600 cursor-pointer disabled:opacity-30"
                                                    >
                                                        <Minus size={16}/>
                                                    </button>

                                                    <span className="w-10 text-center text-sm font-semibold text-slate-800">
                                                        {item.quantidade}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        aria-label="Aumentar quantidade"
                                                        disabled={item.quantidade >= item.estoque}
                                                        onClick={() =>
                                                            alterarQuantidade(
                                                                item.id,
                                                                item.quantidade + 1
                                                            )
                                                        }
                                                        className="p-2.5 hover:bg-slate-100 text-slate-600 cursor-pointer disabled:opacity-30"
                                                    >
                                                        <Plus size={16}/>
                                                    </button>

                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => removerProduto(item.id)}
                                                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 cursor-pointer"
                                                >
                                                    <Trash2 size={15}/>
                                                    Remover
                                                </button>

                                            </div>

                                        </div>

                                        {/* Subtotal */}
                                        <div className="sm:text-right shrink-0">

                                            <p className="text-xs text-slate-500 mb-1">
                                                Subtotal
                                            </p>

                                            <p className="text-xl font-bold text-blue-600">
                                                {formatarValor(item.preco * item.quantidade)}
                                            </p>

                                        </div>

                                    </div>

                                </article>
                            ))}

                        </section>

                        {/* Resumo */}
                        <aside className="lg:sticky lg:top-6 space-y-4">

                            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                                <h2 className="text-xl font-bold text-slate-800 mb-6">
                                    Resumo do pedido
                                </h2>

                                <div className="space-y-4 text-sm">

                                    <div className="flex justify-between text-slate-600">
                                        <span>Produtos</span>
                                        <span>{quantidadeTotal}</span>
                                    </div>

                                    <div className="flex justify-between text-slate-600">
                                        <span>Subtotal</span>
                                        <span>{formatarValor(valorTotal)}</span>
                                    </div>

                                    <div className="border-t border-slate-200 pt-5">

                                        <p className="text-sm text-slate-500">
                                            Valor total estimado
                                        </p>

                                        <p className="text-3xl font-bold text-blue-600 mt-2">
                                            {formatarValor(valorTotal)}
                                        </p>

                                    </div>

                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setErro('');
                                        setModalAberto(true);
                                    }}
                                    className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg py-4 font-bold text-sm mt-7 cursor-pointer"
                                >
                                    <ClipboardList size={20}/>
                                    Solicitar orçamento
                                    <ArrowRight size={18}/>
                                </button>

                                <Link
                                    to="/produtos"
                                    className="w-full flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 rounded-lg py-3 text-slate-600 text-sm font-semibold mt-3"
                                >
                                    Continuar comprando
                                </Link>

                            </section>

                            <section className="bg-blue-50 border border-blue-100 rounded-xl p-5">

                                <div className="flex items-start gap-3">

                                    <ShieldCheck
                                        size={24}
                                        className="text-blue-600 shrink-0"
                                    />

                                    <div>
                                        <h3 className="font-bold text-sm text-blue-800">
                                            Orçamento sem compromisso
                                        </h3>

                                        <p className="text-xs text-slate-600 leading-relaxed mt-2">
                                            Nossa equipe verificará a disponibilidade dos
                                            produtos e confirmará os valores antes da compra.
                                            Nenhum pagamento será realizado nesta etapa.
                                        </p>
                                    </div>

                                </div>

                            </section>

                        </aside>

                    </div>
                )}

            </main>

            {/* Modal de orçamento */}
            {modalAberto && (
                <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4">

                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-orcamento"
                        className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-7 shadow-xl"
                    >

                        <h2 id="titulo-orcamento" className="text-2xl font-bold text-slate-800">
                            Solicitar orçamento
                        </h2>

                        <p className="text-sm text-slate-500 mt-2 mb-6">
                            Preencha seus dados para enviar a solicitação à nossa equipe.
                        </p>

                        <form
                            onSubmit={e => {
                                e.preventDefault();
                                solicitarOrcamento();
                            }}
                            className="space-y-4"
                        >

                            <div>
                                <label htmlFor="nome-orcamento" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Nome completo
                                </label>
                                <input
                                    id="nome-orcamento"
                                    required
                                    disabled={carregando}
                                    value={nome}
                                    onChange={e => setNome(e.target.value)}
                                    placeholder="Seu nome completo"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="email-orcamento" className="block text-sm font-semibold text-slate-700 mb-2">
                                    E-mail
                                </label>
                                <input
                                    id="email-orcamento"
                                    type="email"
                                    required
                                    disabled={carregando}
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="seuemail@email.com"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="telefone-orcamento" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Celular
                                </label>
                                <input
                                    id="telefone-orcamento"
                                    type="tel"
                                    required
                                    disabled={carregando}
                                    value={telefone}
                                    onChange={e => setTelefone(e.target.value)}
                                    placeholder="(62) 99999-9999"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="observacao-orcamento" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Observações (opcional)
                                </label>
                                <textarea
                                    id="observacao-orcamento"
                                    rows={3}
                                    disabled={carregando}
                                    value={observacao}
                                    onChange={e => setObservacao(e.target.value)}
                                    placeholder="Alguma informação adicional?"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 resize-none"
                                />
                            </div>

                            <div className="bg-slate-50 rounded-lg p-4 flex justify-between items-center gap-3">

                                <span className="text-sm font-semibold text-slate-600">
                                    Total estimado
                                </span>

                                <span className="text-xl font-bold text-blue-600">
                                    {formatarValor(valorTotal)}
                                </span>

                            </div>

                            {erro && (
                                <div role="alert" className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
                                    {erro}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3 pt-2">

                                <button
                                    type="button"
                                    disabled={carregando}
                                    onClick={() => setModalAberto(false)}
                                    className="border border-slate-200 hover:bg-slate-50 rounded-lg py-3 text-sm font-semibold text-slate-600 cursor-pointer disabled:opacity-50"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    disabled={carregando}
                                    className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg py-3 text-sm font-semibold cursor-pointer disabled:opacity-50"
                                >
                                    {carregando && (
                                        <LoaderCircle size={18} className="animate-spin"/>
                                    )}

                                    {carregando ? 'Enviando...' : 'Enviar solicitação'}
                                </button>

                            </div>

                        </form>

                    </section>

                </div>
            )}

            <Footer />

        </div>
    );
}

export default Carrinho;