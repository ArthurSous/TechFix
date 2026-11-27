import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Cpu,
    ShieldCheck,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle
} from 'lucide-react';

import { useAuth } from '../../Contexto/AuthContext';
import { tratarErroApi } from '../../services/apiError';

function LoginInterno() {
    const navigate = useNavigate();
    const { login, logout } = useAuth();

    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mensagem, setMensagem] = useState('');
    const [carregando, setCarregando] = useState(false);

    async function entrar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (carregando) return;

        setMensagem('');

        if (!email.trim() || !senha) {
            setMensagem('Informe seu e-mail e sua senha.');
            return;
        }

        setCarregando(true);

        try {
            const usuario = await login({
                email: email.trim().toLowerCase(),
                senha
            });

            if (usuario.perfil === 'ADMIN') {
                navigate('/admin', { replace: true });
            } else if (usuario.perfil === 'OPERADOR') {
                navigate('/operador', { replace: true });
            } else {
                await logout().catch(() => undefined);
                setMensagem('Acesso exclusivo para colaboradores.');
            }
        } catch (erro) {
            setMensagem(tratarErroApi(erro));
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="min-h-screen bg-slate-100 flex flex-col items-center justify-center px-4 py-10">
            <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-8 sm:p-10">

                <div className="flex items-center justify-center gap-2" translate="no">
                    <Cpu size={40} className="text-blue-600" />
                    <h1 className="text-3xl font-bold text-slate-800">
                        Tech<span className="text-blue-600">Fix</span>
                    </h1>
                </div>

                <div className="flex items-center justify-center gap-2 mt-4 text-blue-600">
                    <ShieldCheck size={18} />
                    <span className="text-xs font-semibold tracking-widest">
                        PORTAL CORPORATIVO
                    </span>
                </div>

                <div className="border-t border-slate-200 my-7" />

                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-800">
                        Acesso ao sistema
                    </h2>
                    <p className="text-sm text-slate-500 mt-2">
                        Entre com suas credenciais corporativas.
                    </p>
                </div>

                <form className="mt-8 space-y-5" onSubmit={entrar}>
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-semibold text-slate-700 mb-2"
                        >
                            E-mail corporativo
                        </label>

                        <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                            <Mail size={20} className="text-slate-400 shrink-0" />

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Digite seu e-mail"
                                autoComplete="username"
                                disabled={carregando}
                                required
                                className="w-full min-w-0 py-3.5 text-sm text-slate-700 outline-none bg-transparent"
                            />
                        </div>
                    </div>

                    <div>
                        <label
                            htmlFor="senha"
                            className="block text-sm font-semibold text-slate-700 mb-2"
                        >
                            Senha
                        </label>

                        <div className="flex items-center gap-3 border border-slate-300 rounded-lg px-4 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                            <LockKeyhole size={20} className="text-slate-400 shrink-0" />

                            <input
                                id="senha"
                                type={mostrarSenha ? 'text' : 'password'}
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                placeholder="Digite sua senha"
                                autoComplete="current-password"
                                disabled={carregando}
                                required
                                className="w-full min-w-0 py-3.5 text-sm text-slate-700 outline-none bg-transparent"
                            />

                            <button
                                type="button"
                                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                                onClick={() => setMostrarSenha(!mostrarSenha)}
                                className="text-slate-400 hover:text-blue-600 cursor-pointer"
                            >
                                {mostrarSenha
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }
                            </button>
                        </div>
                    </div>

                    {mensagem && (
                        <p
                            role="alert"
                            className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3"
                        >
                            {mensagem}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={carregando}
                        className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold rounded-lg py-3.5 cursor-pointer transition-colors duration-150"
                    >
                        {carregando ? (
                            <>
                                <LoaderCircle size={20} className="animate-spin" />
                                Autenticando...
                            </>
                        ) : (
                            <>
                                Acessar sistema
                                <ArrowRight size={20} />
                            </>
                        )}
                    </button>
                </form>

                <div className="border-t border-slate-200 mt-8 pt-6 flex items-center justify-center gap-2">
                    <LockKeyhole size={15} className="text-slate-400" />
                    <span className="text-xs text-slate-500">
                        Acesso exclusivo para colaboradores
                    </span>
                </div>
            </div>

            <p className="text-xs text-slate-400 text-center mt-8">
                © {new Date().getFullYear()} TechFix — Sistema de Gestão Empresarial
            </p>
        </main>
    );
}

export default LoginInterno;