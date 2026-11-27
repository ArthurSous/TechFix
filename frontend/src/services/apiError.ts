import axios from 'axios';

export function tratarErroApi(erro: unknown): string {
    if (axios.isAxiosError(erro)) {
        if (erro.code === 'ECONNABORTED' || erro.code === 'ETIMEDOUT') {
            return 'O servidor demorou para responder. Tente novamente.';
        }

        if (!erro.response) {
            return 'Não foi possível conectar ao servidor.';
        }

        switch (erro.response.status) {
            case 400:
                return 'Verifique os dados informados.';
            case 401:
                return 'Autenticação necessária ou credenciais inválidas.';
            case 403:
                return 'Você não possui permissão para esta operação.';
            case 404:
                return 'Registro não encontrado.';
            case 409:
                return 'A operação gerou um conflito com os dados existentes.';
            case 422:
                return 'Os dados informados são inválidos.';
            case 429:
                return 'Muitas solicitações. Aguarde e tente novamente.';
            case 500:
            case 502:
            case 503:
            case 504:
                return 'Servidor temporariamente indisponível.';
            default:
                return 'Não foi possível concluir a operação.';
        }
    }

    return 'Ocorreu um erro inesperado. Tente novamente.';
}