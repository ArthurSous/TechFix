import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Cpu,
    UserPlus,
    ArrowLeft,
    Eye,
    EyeOff,
    LoaderCircle
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Máscara do CPF
function formatarCPF(valor: string) {
    return valor
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

// Máscara do celular
function formatarCelular(valor: string) {
    return valor
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
}

// Validação matemática do CPF
function validarCPF(valor: string) {
    const cpf = valor.replace(/\D/g, '');

    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
        return false;
    }

    for (let tamanho = 9; tamanho <= 10; tamanho++) {
        let soma = 0;

        for (let i = 0; i < tamanho; i++) {
            soma += Number(cpf[i]) * (tamanho + 1 - i);
        }

        const digito = ((soma * 10) % 11) % 10;

        if (digito !== Number(cpf[tamanho])) {
            return false;
        }
    }

    return true;
}

function Cadastro() {
    const navigate = useNavigate();

    const [nome, setNome] = useState('');
    const [cpf, setCpf] = useState('');
    const [email, setEmail] = useState('');
    const [celular, setCelular] = useState('');
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');

    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
    const [aceitouTermos, setAceitouTermos] = useState(false);

    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    const cpfInvalido =
        cpf.replace(/\D/g, '').length === 11 && !validarCPF(cpf);

    const estiloInput =
        'w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

    const estiloLabel =
        'block text-sm font-semibold text-slate-700 mb-2';

    // Cadastro do cliente
    async function cadastrarCliente(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErro('');

        if (carregando) return;

        if (nome.trim().split(/\s+/).length < 2) {
            setErro('Informe seu nome completo.');
            return;
        }

        if (!validarCPF(cpf)) {
            setErro('Informe um CPF válido.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setErro('Informe um e-mail válido.');
            return;
        }

        if (celular.replace(/\D/g, '').length !== 11) {
            setErro('Informe um celular válido com DDD.');
            return;
        }

        if (senha.length < 8) {
            setErro('A senha deve possuir pelo menos 8 caracteres.');
            return;
        }

        if (senha !== confirmarSenha) {
            setErro('As senhas não coincidem.');
            return;
        }

        if (!aceitouTermos) {
            setErro('Aceite os termos para continuar.');
            return;
        }

        setCarregando(true);

        try {
            const resposta = await fetch(`${API_URL}/auth/cadastro`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nome: nome.trim(),
                    cpf: cpf.replace(/\D/g, ''),
                    email: email.trim().toLowerCase(),
                    telefone: celular.replace(/\D/g, ''),
                    senha
                })
            });

            if (resposta.status === 409) {
                setErro('Já existe uma conta com este CPF ou e-mail.');
                return;
            }

            if (!resposta.ok) {
                setErro('Não foi possível realizar o cadastro.');
                return;
            }

            // Confirma se o servidor autenticou o cliente
            const sessao = await fetch(`${API_URL}/auth/me`, {
                method: 'GET',
                credentials: 'include',
                cache: 'no-store'
            });

            if (!sessao.ok) {
                navigate('/login', {
                    replace: true,
                    state: {
                        mensagem: 'Cadastro realizado! Entre na sua conta.'
                    }
                });
                return;
            }

            const cliente = await sessao.json();

            if (cliente.perfil !== 'CLIENTE') {
                navigate('/login', { replace: true });
                return;
            }

            navigate('/cliente', { replace: true });

        } catch {
            setErro(
                'Não foi possível confirmar a operação. Verifique a conexão com o servidor.'
            );
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="min-h-screen bg-slate-100 flex flex-col">

            {/* Cabeçalho */}
            <header className="bg-white border-b border-slate-200">

                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">

                    <Link
                        to="/"
                        className="flex items-center gap-2"
                        translate="no"
                    >
                        <Cpu size={36} className="text-blue-600" />

                        <span className="text-3xl font-bold text-slate-800">
                            Tech<span className="text-blue-600">Fix</span>
                        </span>
                    </Link>

                    <Link
                        to="/"
                        className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
                    >
                        <ArrowLeft size={18} />
                        Voltar à loja
                    </Link>

                </div>
            </header>

            {/* Conteúdo principal */}
            <main className="flex-1 flex items-center justify-center px-4 py-12">

                <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-10">

                    <div className="text-center mb-8">

                        <div className="inline-flex bg-blue-50 text-blue-600 rounded-xl p-4 mb-4">
                            <UserPlus size={32} />
                        </div>

                        <h1 className="text-3xl font-bold text-slate-800">
                            Crie sua conta
                        </h1>

                        <p className="text-sm text-slate-500 mt-3">
                            Faça parte da TechFix.
                        </p>

                    </div>

                    <form
                        className="space-y-5"
                        onSubmit={cadastrarCliente}
                    >

                        {/* Nome */}
                        <div>
                            <label htmlFor="nome" className={estiloLabel}>
                                Nome completo *
                            </label>

                            <input
                                id="nome"
                                type="text"
                                autoComplete="name"
                                placeholder="Digite seu nome completo"
                                value={nome}
                                onChange={e => setNome(e.target.value)}
                                className={estiloInput}
                                maxLength={120}
                                required
                            />
                        </div>

                        {/* CPF */}
                        <div>
                            <label htmlFor="cpf" className={estiloLabel}>
                                CPF *
                            </label>

                            <input
                                id="cpf"
                                type="text"
                                inputMode="numeric"
                                placeholder="000.000.000-00"
                                value={cpf}
                                onChange={e =>
                                    setCpf(formatarCPF(e.target.value))
                                }
                                maxLength={14}
                                minLength={14}
                                aria-invalid={cpfInvalido}
                                className={`${estiloInput} ${
                                    cpfInvalido ? 'border-red-500' : ''
                                }`}
                                required
                            />

                            <div className="flex justify-between mt-2">

                                <p className={`text-xs ${
                                    cpfInvalido
                                        ? 'text-red-600'
                                        : 'text-slate-400'
                                }`}>
                                    {cpfInvalido
                                        ? 'CPF inválido.'
                                        : 'Informe os 11 dígitos.'
                                    }
                                </p>

                                <span className="text-xs text-slate-400">
                                    {cpf.replace(/\D/g, '').length}/11
                                </span>

                            </div>
                        </div>

                        {/* E-mail */}
                        <div>
                            <label htmlFor="email" className={estiloLabel}>
                                E-mail *
                            </label>

                            <input
                                id="email"
                                type="email"
                                autoComplete="email"
                                placeholder="Digite seu e-mail"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className={estiloInput}
                                maxLength={254}
                                required
                            />
                        </div>

                        {/* Celular */}
                        <div>
                            <label htmlFor="celular" className={estiloLabel}>
                                Celular *
                            </label>

                            <input
                                id="celular"
                                type="tel"
                                autoComplete="tel-national"
                                placeholder="(00) 00000-0000"
                                value={celular}
                                onChange={e =>
                                    setCelular(formatarCelular(e.target.value))
                                }
                                maxLength={15}
                                minLength={15}
                                className={estiloInput}
                                required
                            />
                        </div>

                        {/* Senha */}
                        <div>
                            <label htmlFor="senha" className={estiloLabel}>
                                Senha *
                            </label>

                            <div className="relative">

                                <input
                                    id="senha"
                                    type={mostrarSenha ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    placeholder="Mínimo de 8 caracteres"
                                    value={senha}
                                    onChange={e => setSenha(e.target.value)}
                                    minLength={8}
                                    className={`${estiloInput} pr-12`}
                                    required
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        mostrarSenha
                                            ? 'Ocultar senha'
                                            : 'Mostrar senha'
                                    }
                                    onClick={() =>
                                        setMostrarSenha(!mostrarSenha)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                                >
                                    {mostrarSenha
                                        ? <EyeOff size={20} />
                                        : <Eye size={20} />
                                    }
                                </button>

                            </div>
                        </div>

                        {/* Confirmação de senha */}
                        <div>
                            <label
                                htmlFor="confirmarSenha"
                                className={estiloLabel}
                            >
                                Confirmar senha *
                            </label>

                            <div className="relative">

                                <input
                                    id="confirmarSenha"
                                    type={
                                        mostrarConfirmacao
                                            ? 'text'
                                            : 'password'
                                    }
                                    autoComplete="new-password"
                                    placeholder="Confirme sua senha"
                                    value={confirmarSenha}
                                    onChange={e =>
                                        setConfirmarSenha(e.target.value)
                                    }
                                    className={`${estiloInput} pr-12`}
                                    required
                                />

                                <button
                                    type="button"
                                    aria-label={
                                        mostrarConfirmacao
                                            ? 'Ocultar confirmação'
                                            : 'Mostrar confirmação'
                                    }
                                    onClick={() =>
                                        setMostrarConfirmacao(!mostrarConfirmacao)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                                >
                                    {mostrarConfirmacao
                                        ? <EyeOff size={20} />
                                        : <Eye size={20} />
                                    }
                                </button>

                            </div>

                            {confirmarSenha && (
                                <p className={`text-xs mt-2 ${
                                    senha === confirmarSenha
                                        ? 'text-green-600'
                                        : 'text-red-600'
                                }`}>
                                    {senha === confirmarSenha
                                        ? 'As senhas coincidem.'
                                        : 'As senhas não coincidem.'
                                    }
                                </p>
                            )}
                        </div>

                        {/* Termos */}
                        <label className="flex items-start gap-3 cursor-pointer">

                            <input
                                type="checkbox"
                                checked={aceitouTermos}
                                onChange={e =>
                                    setAceitouTermos(e.target.checked)
                                }
                                className="accent-blue-600 w-4 h-4 shrink-0"
                                required
                            />

                            <span className="text-xs text-slate-500">
                                Li e aceito os Termos de Uso e a Política
                                de Privacidade. (Documentos em desenvolvimento.)
                            </span>

                        </label>

                        {/* Mensagem de erro */}
                        {erro && (
                            <div
                                role="alert"
                                className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg text-sm"
                            >
                                {erro}
                            </div>
                        )}

                        {/* Botão de cadastro */}
                        <button
                            type="submit"
                            disabled={carregando}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white py-4 rounded-lg font-semibold flex items-center justify-center gap-3 cursor-pointer transition-colors"
                        >

                            {carregando ? (
                                <>
                                    <LoaderCircle
                                        size={20}
                                        className="animate-spin"
                                    />
                                    Criando sua conta...
                                </>
                            ) : (
                                <>
                                    <UserPlus size={20} />
                                    Criar minha conta
                                </>
                            )}

                        </button>

                    </form>

                    {/* Acesso ao login */}
                    <div className="border-t border-slate-200 mt-7 pt-6 text-center">

                        <p className="text-sm text-slate-500">
                            Já possui cadastro?

                            <Link
                                to="/login"
                                className="text-blue-600 font-semibold ml-2 hover:underline"
                            >
                                Entrar
                            </Link>
                        </p>

                    </div>

                </div>

            </main>

            {/* Rodapé */}
            <footer className="text-center text-xs text-slate-400 py-6">
                © {new Date().getFullYear()} TechFix — Todos os direitos reservados.
            </footer>

        </div>
    );
}

export default Cadastro;