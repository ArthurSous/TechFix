export type Perfil = 'ADMIN' | 'OPERADOR' | 'CLIENTE';

export interface Usuario {
    id: number;
    nome: string;
    email: string;
    perfil: Perfil;
}

export interface CredenciaisLogin {
    email: string;
    senha: string;
}

export interface RespostaLogin {
    token: string;
    usuario: Usuario;
}