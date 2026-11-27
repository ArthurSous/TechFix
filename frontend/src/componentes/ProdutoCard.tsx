import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, CheckCircle, Eye, Package } from 'lucide-react';
import { useCarrinho } from '../Contexto/CarrinhoContext';

interface ProdutoProps {
    id: number;
    nome: string;
    categoria: string;
    preco: number;
    estoque: number;
    imagem: string;
}

function ProdutoCard({
    id,
    nome,
    categoria,
    preco,
    estoque,
    imagem
}: ProdutoProps) {

    const { adicionarProduto, itens } = useCarrinho();
    const [erro, setErro] = useState('');

    const quantidade = itens.find(
        item => item.id === id
    )?.quantidade ?? 0;

    const limiteAtingido = quantidade >= estoque;
    const rotaDetalhes = `/produtos/${id}`;

    function adicionarAoCarrinho() {
        const adicionado = adicionarProduto({
            id,
            nome,
            categoria,
            preco,
            estoque,
            imagem
        }, 1);

        setErro(adicionado ? '' : 'Limite de estoque atingido.');
    }

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col hover:shadow-lg hover:border-blue-400 transition-all duration-200">

            {/* Imagem */}
            <Link
                to={rotaDetalhes}
                aria-label={`Ver detalhes de ${nome}`}
                className="h-48 flex items-center justify-center overflow-hidden"
            >
                {imagem ? (
                    <img
                        src={imagem}
                        alt={nome}
                        className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <Package size={70} className="text-slate-300"/>
                )}
            </Link>

            {/* Categoria */}
            <p className="text-sm text-slate-500 mt-5">
                {categoria}
            </p>

            {/* Nome */}
            <h3 className="text-lg font-bold text-slate-800 mt-2">
                <Link
                    to={rotaDetalhes}
                    className="hover:text-blue-600 transition-colors"
                >
                    {nome}
                </Link>
            </h3>

            {/* Preço */}
            <p className="text-2xl font-bold text-blue-600 mt-3">
                {preco.toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                })}
            </p>

            {/* Estoque */}
            <p className={`text-sm font-medium mt-3 ${
                estoque > 0
                    ? 'text-green-600'
                    : 'text-red-600'
            }`}>
                {estoque > 0
                    ? '● Em estoque'
                    : '● Indisponível'}
            </p>

            {/* Quantidade no carrinho */}
            {quantidade > 0 && (
                <div className="flex items-center gap-2 bg-green-50 text-green-700 rounded-lg px-3 py-2 mt-4 text-xs font-medium">
                    <CheckCircle size={16}/>
                    {quantidade} {quantidade === 1
                        ? 'unidade no carrinho'
                        : 'unidades no carrinho'}
                </div>
            )}

            {/* Erro */}
            {erro && (
                <p role="alert" className="text-xs text-red-600 mt-3">
                    {erro}
                </p>
            )}

            {/* Botões */}
            <div className="mt-auto pt-6 space-y-3">

                <button
                    type="button"
                    disabled={limiteAtingido}
                    onClick={adicionarAoCarrinho}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg py-3 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <ShoppingCart size={18}/>
                    {estoque === 0
                        ? 'Indisponível'
                        : limiteAtingido
                            ? 'Limite atingido'
                            : 'Adicionar ao carrinho'}
                </button>

                <Link
                    to={rotaDetalhes}
                    className="flex items-center justify-center gap-2 border border-slate-200 text-slate-700 hover:border-blue-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg py-3 text-sm font-semibold transition-colors"
                >
                    <Eye size={18}/>
                    Ver detalhes
                </Link>

                {quantidade > 0 && (
                    <Link
                        to="/carrinho"
                        className="flex items-center justify-center border border-green-600 text-green-600 hover:bg-green-50 rounded-lg py-3 text-sm font-semibold transition-colors"
                    >
                        Ver carrinho
                    </Link>
                )}

            </div>
        </div>
    );
}

export default ProdutoCard;