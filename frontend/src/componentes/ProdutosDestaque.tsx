import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import ProdutoCard from './ProdutoCard';

import ryzen from '../assets/ryzen.png';
import rtx from '../assets/rtx.png';
import ram from '../assets/ram.png';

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

function ProdutosDestaque() {

    return (
        <section className="bg-slate-50 py-16">

            <div className="max-w-7xl mx-auto px-8">

                <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

                    <div>
                        <h2 className="text-3xl font-bold text-slate-800">
                            Produtos em destaque
                        </h2>

                        <p className="text-slate-500 mt-2">
                            Confira os componentes selecionados para você.
                        </p>
                    </div>

                    <Link
                        to="/produtos"
                        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                    >
                        Ver todos os produtos
                        <ArrowRight size={20}/>
                    </Link>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    {produtos.map(produto => (

                        <ProdutoCard
                            key={produto.id}
                            id={produto.id}
                            nome={produto.nome}
                            categoria={produto.categoria}
                            preco={produto.preco}
                            estoque={produto.estoque}
                            imagem={produto.imagem}
                        />

                    ))}

                </div>

            </div>

        </section>
    );
}

export default ProdutosDestaque;