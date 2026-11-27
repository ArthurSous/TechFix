import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

export interface ProdutoCarrinho {
    id: number;
    nome: string;
    categoria: string;
    preco: number;
    imagem: string;
    estoque: number;
}

export interface ItemCarrinho extends ProdutoCarrinho {
    quantidade: number;
}

interface CarrinhoContextType {
    itens: ItemCarrinho[];
    quantidadeTotal: number;
    valorTotal: number;
    adicionarProduto: (produto: ProdutoCarrinho, quantidade?: number) => boolean;
    adicionarProdutos: (produtos: ItemCarrinho[]) => boolean;
    removerProduto: (id: number) => void;
    alterarQuantidade: (id: number, quantidade: number) => void;
    limparCarrinho: () => void;
}

const CarrinhoContext = createContext<CarrinhoContextType | undefined>(undefined);
const CHAVE = 'techfix_carrinho';

function carregarCarrinho(): ItemCarrinho[] {
    try {
        const dados = JSON.parse(localStorage.getItem(CHAVE) || '[]');

        if (!Array.isArray(dados)) return [];

        return dados.filter(item =>
            item &&
            Number.isInteger(item.id) &&
            typeof item.nome === 'string' &&
            typeof item.categoria === 'string' &&
            typeof item.imagem === 'string' &&
            Number.isFinite(item.preco) &&
            item.preco >= 0 &&
            Number.isInteger(item.estoque) &&
            Number.isInteger(item.quantidade) &&
            item.quantidade > 0 &&
            item.quantidade <= item.estoque
        );
    } catch {
        return [];
    }
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
    const [itens, setItens] = useState<ItemCarrinho[]>(carregarCarrinho);

    useEffect(() => {
        localStorage.setItem(CHAVE, JSON.stringify(itens));
    }, [itens]);

    function adicionarProdutos(produtos: ItemCarrinho[]): boolean {
        if (produtos.length === 0) return false;

        const novosItens = itens.map(item => ({ ...item }));

        for (const produto of produtos) {
            if (
                !Number.isInteger(produto.id) ||
                !Number.isInteger(produto.quantidade) ||
                produto.quantidade <= 0 ||
                !Number.isInteger(produto.estoque) ||
                produto.estoque <= 0 ||
                !Number.isFinite(produto.preco) ||
                produto.preco < 0
            ) {
                return false;
            }

            const indice = novosItens.findIndex(
                item => item.id === produto.id
            );

            const quantidadeAtual = indice >= 0
                ? novosItens[indice].quantidade
                : 0;

            const novaQuantidade = quantidadeAtual + produto.quantidade;

            if (novaQuantidade > produto.estoque) {
                return false;
            }

            if (indice >= 0) {
                novosItens[indice] = {
                    ...produto,
                    quantidade: novaQuantidade
                };
            } else {
                novosItens.push({ ...produto });
            }
        }

        setItens(novosItens);
        return true;
    }

    function adicionarProduto(
        produto: ProdutoCarrinho,
        quantidade = 1
    ): boolean {
        return adicionarProdutos([{ ...produto, quantidade }]);
    }

    function removerProduto(id: number) {
        setItens(atuais => atuais.filter(item => item.id !== id));
    }

    function alterarQuantidade(id: number, quantidade: number) {
        if (!Number.isInteger(quantidade)) return;

        if (quantidade <= 0) {
            removerProduto(id);
            return;
        }

        setItens(atuais =>
            atuais.map(item =>
                item.id === id
                    ? {
                        ...item,
                        quantidade: Math.min(quantidade, item.estoque)
                    }
                    : item
            )
        );
    }

    function limparCarrinho() {
        setItens([]);
    }

    const quantidadeTotal = itens.reduce(
        (total, item) => total + item.quantidade, 0
    );

    const valorTotal = itens.reduce(
        (total, item) =>
            total + Math.round(item.preco * 100) * item.quantidade, 0
    ) / 100;

    return (
        <CarrinhoContext.Provider value={{
            itens,
            quantidadeTotal,
            valorTotal,
            adicionarProduto,
            adicionarProdutos,
            removerProduto,
            alterarQuantidade,
            limparCarrinho
        }}>
            {children}
        </CarrinhoContext.Provider>
    );
}

export function useCarrinho() {
    const contexto = useContext(CarrinhoContext);

    if (!contexto) {
        throw new Error('useCarrinho deve estar dentro do CarrinhoProvider.');
    }

    return contexto;
}