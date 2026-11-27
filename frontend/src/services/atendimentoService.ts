import { useSyncExternalStore } from 'react';
import type { Atendimento, DadosAtendimento } from '../types/Atendimento';

const CHAVE = 'techfix_atendimentos';
const EVENTO = 'techfix_atendimentos_atualizados';

let cacheTexto: string | null = null;
let cache: Atendimento[] = [];

export function listarAtendimentos(): Atendimento[] {
    const texto = localStorage.getItem(CHAVE);
    if (texto !== cacheTexto) {
        cache = texto ? JSON.parse(texto) : [];
        cacheTexto = texto;
    }
    return cache;
}

function salvarAtendimentos(atendimentos: Atendimento[]) {
    localStorage.setItem(CHAVE, JSON.stringify(atendimentos));
    window.dispatchEvent(new Event(EVENTO));
}

export function criarAtendimento(dados: DadosAtendimento) {
    const atendimento: Atendimento = {
        ...dados,
        id: crypto.randomUUID(),
        data: new Date().toISOString(),
        status: 'Pendente'
    };
    salvarAtendimentos([atendimento, ...listarAtendimentos()]);
    return atendimento;
}

export function atualizarAtendimento(
    id: string,
    status: Atendimento['status'],
    ordemId?: number
) {
    const atuais = listarAtendimentos();
    const atendimento = atuais.find(a => a.id === id);

    if (!atendimento || atendimento.status !== 'Pendente') {
        throw new Error('Solicitação indisponível.');
    }

    salvarAtendimentos(atuais.map(a =>
        a.id === id ? { ...a, status, ordemId } : a
    ));
}

function inscrever(callback: () => void) {
    window.addEventListener(EVENTO, callback);
    window.addEventListener('storage', callback);
    return () => {
        window.removeEventListener(EVENTO, callback);
        window.removeEventListener('storage', callback);
    };
}

export function useAtendimentos() {
    return useSyncExternalStore(inscrever, listarAtendimentos);
}