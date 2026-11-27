export interface DadosAtendimento {
    nome: string;
    email: string;
    telefone: string;
    equipamento: string;
    marca: string;
    modelo: string;
    servico: string;
    problema: string;
}

export interface Atendimento extends DadosAtendimento {
    id: string;
    data: string;
    status: 'Pendente' | 'Aceito' | 'Recusado';
    ordemId?: number;
}