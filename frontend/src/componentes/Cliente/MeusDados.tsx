import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    UserRound,
    Mail,
    Phone,
    IdCard,
    LockKeyhole,
    Save,
    ShieldCheck,
    Eye,
    EyeOff,
    LoaderCircle
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

interface Cliente {
    id: number;
    nome: string;
    cpf: string;
    email: string;
    telefone: string;
    perfil: string;
}

function formatarCPF(valor: string) {
    return valor.replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatarTelefone(valor: string) {
    return valor.replace(/\D/g, '')
        .slice(0, 11)
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
}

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

        if (((soma * 10) % 11) % 10 !== Number(cpf[tamanho])) {
            return false;
        }
    }

    return true;
}

function MeusDados() {
    const navigate = useNavigate();

    const [cliente, setCliente] = useState<Cliente | null>(null);
    const [nome, setNome] = useState('');
    const [cpf, setCpf] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');

    const [senhaAtual, setSenhaAtual] = useState('');
    const [novaSenha, setNovaSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [alterandoSenha, setAlterandoSenha] = useState(false);

    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [erroSenha, setErroSenha] = useState('');
    const [mensagemSenha, setMensagemSenha] = useState('');

    const estiloInput =
        'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100 disabled:text-slate-500';

    const estiloLabel =
        'block text-sm font-semibold text-slate-700 mb-2';

    // Buscar os dados do cliente autenticado
    useEffect(() => {
        const controller = new AbortController();

        async function carregarCliente() {
            try {
                const resposta = await fetch(`${API_URL}/auth/me`, {
                    credentials: 'include',
                    cache: 'no-store',
                    signal: controller.signal
                });

                if (resposta.status === 401 || resposta.status === 403) {
                    navigate('/login', { replace: true });
                    return;
                }

                if (!resposta.ok) {
                    throw new Error('Não foi possível carregar seus dados.');
                }

                const dados: Cliente = await resposta.json();

                if (dados.perfil !== 'CLIENTE') {
                    navigate('/login', { replace: true });
                    return;
                }

                setCliente(dados);
                setNome(dados.nome || '');
                setCpf(formatarCPF(dados.cpf || ''));
                setEmail(dados.email || '');
                setTelefone(formatarTelefone(dados.telefone || ''));

            } catch {
                if (!controller.signal.aborted) {
                    setErro('Não foi possível carregar seus dados. Verifique a conexão com o servidor.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCarregando(false);
                }
            }
        }

        carregarCliente();

        return () => controller.abort();
    }, [navigate]);

    // Atualizar dados pessoais
    async function salvarDados(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (salvando || !cliente) return;

        setErro('');
        setMensagem('');

        if (nome.trim().split(/\s+/).length < 2) {
            setErro('Informe seu nome completo.');
            return;
        }

        if (!validarCPF(cpf)) {
            setErro('Informe um CPF válido.');
            return;
        }

        if (telefone.replace(/\D/g, '').length !== 11) {
            setErro('Informe um celular válido com DDD.');
            return;
        }

        setSalvando(true);

        try {
            const resposta = await fetch(`${API_URL}/clientes/me`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    nome: nome.trim(),
                    cpf: cpf.replace(/\D/g, ''),
                    telefone: telefone.replace(/\D/g, '')
                })
            });

            if (resposta.status === 401 || resposta.status === 403) {
                navigate('/login', { replace: true });
                return;
            }

            if (resposta.status === 409) {
                setErro('CPF já cadastrado em outra conta.');
                return;
            }

            if (!resposta.ok) {
                throw new Error('Não foi possível atualizar seus dados.');
            }

            const consulta = await fetch(`${API_URL}/auth/me`, {
                credentials: 'include',
                cache: 'no-store'
            });

            if (!consulta.ok) {
                setMensagem('Alteração enviada. Recarregue a página para consultar os dados atualizados.');
                return;
            }

            const dados: Cliente = await consulta.json();

            if (dados.perfil !== 'CLIENTE') {
                navigate('/login', { replace: true });
                return;
            }

            setCliente(dados);
            setNome(dados.nome || '');
            setCpf(formatarCPF(dados.cpf || ''));
            setEmail(dados.email || '');
            setTelefone(formatarTelefone(dados.telefone || ''));

            setMensagem('Dados pessoais atualizados com sucesso!');

        } catch {
            setErro('Não foi possível confirmar a atualização dos dados.');
        } finally {
            setSalvando(false);
        }
    }

    // Alterar senha
    async function alterarSenha(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (alterandoSenha || !cliente) return;

        setErroSenha('');
        setMensagemSenha('');

        if (novaSenha.length < 8) {
            setErroSenha('A nova senha deve possuir pelo menos 8 caracteres.');
            return;
        }

        if (novaSenha !== confirmarSenha) {
            setErroSenha('As senhas não coincidem.');
            return;
        }

        if (senhaAtual === novaSenha) {
            setErroSenha('A nova senha deve ser diferente da atual.');
            return;
        }

        setAlterandoSenha(true);

        try {
            const resposta = await fetch(`${API_URL}/auth/alterar-senha`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    senhaAtual,
                    novaSenha
                })
            });

            if (resposta.status === 401 || resposta.status === 403) {
                navigate('/login', { replace: true });
                return;
            }

            if (!resposta.ok) {
                setErroSenha('Não foi possível alterar a senha. Verifique sua senha atual.');
                return;
            }

            setSenhaAtual('');
            setNovaSenha('');
            setConfirmarSenha('');

            setMensagemSenha('Senha alterada com sucesso!');

        } catch {
            setErroSenha('Não foi possível conectar ao servidor.');
        } finally {
            setAlterandoSenha(false);
        }
    }

    if (carregando) {
        return (
            <div className="flex items-center justify-center gap-3 py-24 text-slate-500">
                <LoaderCircle className="animate-spin text-blue-600" />
                Carregando seus dados...
            </div>
        );
    }

    if (!cliente) {
        return (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
                <UserRound size={42} className="mx-auto text-slate-400 mb-4" />
                <h2 className="text-xl font-bold text-slate-800">
                    Dados indisponíveis
                </h2>
                <p className="text-sm text-slate-500 mt-3">
                    {erro || 'Entre na sua conta para continuar.'}
                </p>
                <button
                    onClick={() => navigate('/login')}
                    className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg cursor-pointer"
                >
                    Voltar ao login
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* Título */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">
                    Meus dados pessoais
                </h1>
                <p className="text-sm text-slate-500 mt-2">
                    Gerencie suas informações pessoais e a segurança da sua conta.
                </p>
            </div>

            {/* Perfil */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                        <UserRound size={32} />
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-xl font-bold text-slate-800 break-words">
                            {cliente.nome}
                        </h2>
                        <p className="text-sm text-slate-500 mt-1 break-all">
                            {cliente.email}
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-xs text-blue-600 bg-blue-50 px-3 py-1 rounded-full mt-3">
                            <ShieldCheck size={14} />
                            Cliente TechFix
                        </span>
                    </div>
                </div>
            </section>

            {/* Informações pessoais */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                <div className="flex items-center gap-3 mb-6">
                    <UserRound size={23} className="text-blue-600" />
                    <h2 className="text-lg font-bold text-slate-800">
                        Informações pessoais
                    </h2>
                </div>

                <form onSubmit={salvarDados} className="space-y-5">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <div>
                            <label htmlFor="nome" className={estiloLabel}>
                                <UserRound size={15} className="inline mr-2" />
                                Nome completo
                            </label>
                            <input
                                id="nome"
                                value={nome}
                                onChange={e => setNome(e.target.value)}
                                className={estiloInput}
                                autoComplete="name"
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="cpf" className={estiloLabel}>
                                <IdCard size={15} className="inline mr-2" />
                                CPF
                            </label>
                            <input
                                id="cpf"
                                value={cpf}
                                onChange={e => setCpf(formatarCPF(e.target.value))}
                                className={estiloInput}
                                inputMode="numeric"
                                maxLength={14}
                                disabled={Boolean(cliente.cpf)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className={estiloLabel}>
                                <Mail size={15} className="inline mr-2" />
                                E-mail
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                className={estiloInput}
                                disabled
                            />
                        </div>

                        <div>
                            <label htmlFor="telefone" className={estiloLabel}>
                                <Phone size={15} className="inline mr-2" />
                                Celular
                            </label>
                            <input
                                id="telefone"
                                type="tel"
                                value={telefone}
                                onChange={e => setTelefone(formatarTelefone(e.target.value))}
                                className={estiloInput}
                                maxLength={15}
                                required
                            />
                        </div>

                    </div>

                    <p className="text-xs text-slate-400">
                        O e-mail e o CPF já cadastrado são protegidos contra alterações diretas.
                    </p>

                    {erro && (
                        <div role="alert" className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-4 text-sm">
                            {erro}
                        </div>
                    )}

                    {mensagem && (
                        <div role="status" className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-4 text-sm">
                            {mensagem}
                        </div>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={salvando}
                            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer"
                        >
                            {salvando
                                ? <LoaderCircle size={18} className="animate-spin" />
                                : <Save size={18} />
                            }
                            {salvando ? 'Salvando...' : 'Salvar alterações'}
                        </button>
                    </div>

                </form>
            </section>

            {/* Segurança */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                <div className="flex items-center gap-3 mb-3">
                    <LockKeyhole size={23} className="text-blue-600" />
                    <h2 className="text-lg font-bold text-slate-800">
                        Alterar senha
                    </h2>
                </div>

                <p className="text-sm text-slate-500 mb-6">
                    Mantenha sua conta protegida utilizando uma senha segura.
                    Se você utiliza exclusivamente o Google, gerencie sua senha na conta Google.
                </p>

                <form onSubmit={alterarSenha} className="space-y-5">

                    <div>
                        <label htmlFor="senhaAtual" className={estiloLabel}>
                            Senha atual
                        </label>

                        <div className="relative">
                            <input
                                id="senhaAtual"
                                type={mostrarSenha ? 'text' : 'password'}
                                value={senhaAtual}
                                onChange={e => setSenhaAtual(e.target.value)}
                                className={`${estiloInput} pr-12`}
                                autoComplete="current-password"
                                required
                            />
                            <button
                                type="button"
                                aria-label={mostrarSenha ? 'Ocultar senhas' : 'Mostrar senhas'}
                                onClick={() => setMostrarSenha(!mostrarSenha)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                            >
                                {mostrarSenha
                                    ? <EyeOff size={20} />
                                    : <Eye size={20} />
                                }
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <div>
                            <label htmlFor="novaSenha" className={estiloLabel}>
                                Nova senha
                            </label>
                            <input
                                id="novaSenha"
                                type={mostrarSenha ? 'text' : 'password'}
                                value={novaSenha}
                                onChange={e => setNovaSenha(e.target.value)}
                                placeholder="Mínimo de 8 caracteres"
                                className={estiloInput}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="confirmarSenha" className={estiloLabel}>
                                Confirmar nova senha
                            </label>
                            <input
                                id="confirmarSenha"
                                type={mostrarSenha ? 'text' : 'password'}
                                value={confirmarSenha}
                                onChange={e => setConfirmarSenha(e.target.value)}
                                className={estiloInput}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                    </div>

                    {erroSenha && (
                        <div role="alert" className="bg-red-50 text-red-600 border border-red-200 rounded-lg p-4 text-sm">
                            {erroSenha}
                        </div>
                    )}

                    {mensagemSenha && (
                        <div role="status" className="bg-green-50 text-green-700 border border-green-200 rounded-lg p-4 text-sm">
                            {mensagemSenha}
                        </div>
                    )}

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={alterandoSenha}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-semibold text-sm cursor-pointer"
                        >
                            {alterandoSenha
                                ? <LoaderCircle size={18} className="animate-spin" />
                                : <LockKeyhole size={18} />
                            }
                            {alterandoSenha ? 'Alterando...' : 'Alterar senha'}
                        </button>
                    </div>

                </form>
            </section>

        </div>
    );
}

export default MeusDados;