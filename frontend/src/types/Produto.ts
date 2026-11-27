export interface ComponenteProduto {
    produtoId: number;
    quantidade: number;
}

export interface Produto {
    id: number;
    nome: string;
    descricao: string;
    categoria: string;
    marca: string;
    modelo: string;
    preco: number;
    estoque: number;
    estoqueMinimo: number;
    ativo: boolean;
    publicado: boolean;
    destaque: boolean;
    imagens: string[];
    especificacoes: Record<string, string>;
    componentes: Record<string, ComponenteProduto>;
}