import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    Cpu,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    ArrowLeft,
    ShieldCheck,
    LoaderCircle
} from 'lucide-react';

import { useAuth } from '../../Contexto/AuthContext';
import { tratarErroApi } from '../../services/apiError';

function IconeGoogle() {
    return (
        <svg width="22" height="22" viewBox="0 0 48 48">
            <path fill="#4285F4" d="M43.6 24.5c0-1.5-.1-2.9-.4-4.3H24v8.2h11a9.4 9.4 0 0 1-4.1 6.2v5.2h6.6c3.9-3.6 6.1-8.9 6.1-15.3z"/>
            <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.2c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/>
            <path fill="#FBBC05" d="M12.6 27.4a12 12 0 0 1 0-6.8v-5.3H5.8a20 20 0 0 0 0 17.4z"/>
            <path fill="#EA4335" d="M24 12.2c3 0 5.6 1 7.7 3l5.8-5.8A19.3 19.3 0 0 0 24 4 20 20 0 0 0 5.8 15.3l6.8 5.3c1.6-4.8 6.1-8.4 11.4-8.4z"/>
        </svg>
    );
}

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, logout } = useAuth();

    const [email, setEmail] = useState(
        () => localStorage.getItem('techfix_email_lembrado') || ''
    );
    const [senha, setSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [lembrar, setLembrar] = useState(
        () => Boolean(localStorage.getItem('techfix_email_lembrado'))
    );
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState(
        location.state?.mensagem || ''
    );

    const estiloInput =
        'w-full border border-slate-200 rounded-lg pl-12 pr-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

    async function entrar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (carregando) return;

        setErro('');
        setMensagem('');

        if (!email.trim() || !senha) {
            setErro('Informe seu e-mail e sua senha.');
            return;
        }

        setCarregando(true);

        try {
            const usuario = await login({
                email: email.trim().toLowerCase(),
                senha
            });

            if (usuario.perfil !== 'CLIENTE') {
                await logout().catch(() => undefined);
                setErro('Esta página é exclusiva para clientes.');
                return;
            }

            try {
                if (lembrar) {
                    localStorage.setItem(
                        'techfix_email_lembrado',
                        email.trim().toLowerCase()
                    );
                } else {
                    localStorage.removeItem('techfix_email_lembrado');
                }
            } catch {
                // Falhas no armazenamento não impedem o login.
            }

            navigate('/cliente', { replace: true });

        } catch (erroApi) {
            setErro(tratarErroApi(erroApi));
        } finally {
            setCarregando(false);
        }
    }

    function entrarComGoogle() {
        setErro('');
        setMensagem('');

        const googleUrl = import.meta.env.VITE_GOOGLE_LOGIN_URL;

        if (!googleUrl) {
            setMensagem(
                'Login com Google aguardando configuração no servidor.'
            );
            return;
        }

        window.location.assign(googleUrl);
    }

    function recuperarSenha() {
        setErro('');
        setMensagem(
            'A recuperação de senha estará disponível após a integração com o servidor.'
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col">

            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

                    <Link to="/" className="flex items-center gap-2" translate="no">
                        <Cpu size={36} className="text-blue-600"/>
                        <span className="text-3xl font-bold text-slate-800">
                            Tech<span className="text-blue-600">Fix</span>
                        </span>
                    </Link>

                    <Link
                        to="/"
                        className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
                    >
                        <ArrowLeft size={18}/>
                        Voltar à loja
                    </Link>
                </div>
            </header>

            <main className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-10">

                    <div className="flex justify-center items-center gap-2 mb-8" translate="no">
                        <Cpu size={42} className="text-blue-600"/>
                        <span className="text-4xl font-bold text-slate-800">
                            Tech<span className="text-blue-600">Fix</span>
                        </span>
                    </div>

                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-slate-800">
                            Bem-vindo de volta!
                        </h1>
                        <p className="text-sm text-slate-500 mt-3">
                            Acesse sua conta para continuar.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={entrarComGoogle}
                        disabled={carregando}
                        className="w-full flex items-center justify-center gap-3 border border-slate-300 hover:bg-slate-50 rounded-lg py-3.5 text-sm font-semibold text-slate-700 cursor-pointer disabled:opacity-50 transition-colors"
                    >
                        <IconeGoogle/>
                        Continuar com Google
                    </button>

                    <div className="flex items-center gap-4 my-7">
                        <div className="flex-1 h-px bg-slate-200"/>
                        <span className="text-xs text-slate-400">
                            ou entre com seu e-mail
                        </span>
                        <div className="flex-1 h-px bg-slate-200"/>
                    </div>

                    <form className="space-y-5" onSubmit={entrar}>

                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-semibold text-slate-700 mb-2"
                            >
                                E-mail
                            </label>

                            <div className="relative">
                                <Mail
                                    size={20}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="username"
                                    placeholder="Digite seu e-mail"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className={estiloInput}
                                    disabled={carregando}
                                    required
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

                            <div className="relative">
                                <LockKeyhole
                                    size={20}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    id="senha"
                                    type={mostrarSenha ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    placeholder="Digite sua senha"
                                    value={senha}
                                    onChange={e => setSenha(e.target.value)}
                                    className={`${estiloInput} pr-12`}
                                    disabled={carregando}
                                    required
                                />

                                <button
                                    type="button"
                                    aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                                    onClick={() => setMostrarSenha(!mostrarSenha)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 cursor-pointer"
                                >
                                    {mostrarSenha
                                        ? <EyeOff size={20}/>
                                        : <Eye size={20}/>
                                    }
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={lembrar}
                                    onChange={e => setLembrar(e.target.checked)}
                                    className="accent-blue-600"
                                />
                                <span className="text-xs text-slate-500">
                                    Lembrar meu e-mail
                                </span>
                            </label>

                            <button
                                type="button"
                                onClick={recuperarSenha}
                                className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                            >
                                Esqueci minha senha
                            </button>
                        </div>

                        {erro && (
                            <div
                                role="alert"
                                className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm"
                            >
                                {erro}
                            </div>
                        )}

                        {mensagem && (
                            <div
                                role="status"
                                className="bg-blue-50 border border-blue-200 text-blue-700 rounded-lg p-4 text-sm"
                            >
                                {mensagem}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={carregando}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white rounded-lg py-4 font-semibold flex items-center justify-center gap-3 cursor-pointer transition-colors"
                        >
                            {carregando ? (
                                <>
                                    <LoaderCircle size={20} className="animate-spin"/>
                                    Entrando...
                                </>
                            ) : (
                                <>
                                    Entrar na minha conta
                                    <ArrowRight size={20}/>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="border-t border-slate-200 mt-8 pt-6">
                        <p className="text-center text-sm text-slate-500 mb-4">
                            Ainda não possui cadastro?
                        </p>

                        <Link
                            to="/cadastro"
                            className="flex justify-center border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg py-3.5 font-semibold text-sm transition-colors"
                        >
                            Criar minha conta
                        </Link>
                    </div>

                    <div className="flex justify-center items-center gap-2 mt-7">
                        <ShieldCheck size={17} className="text-slate-400"/>
                        <span className="text-xs text-slate-400">
                            Portal de acesso do cliente
                        </span>
                    </div>
                </div>
            </main>

            <footer className="text-center text-xs text-slate-400 py-6">
                © {new Date().getFullYear()} TechFix — Todos os direitos reservados.
            </footer>
        </div>
    );
}

export default Login;