
import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
    Cpu,
    UserRound,
    UserPlus,
    ShieldCheck,
    Headset,
    LockKeyhole,
    Eye,
    EyeOff,
    Check,
    Circle,
    CircleCheck,
    ArrowLeft,
    Info,
    CircleAlert
} from 'lucide-react';


// Máscara automática do CPF
function formatarCPF(valor: string): string {

    return valor
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');

}


// Máscara automática do celular
function formatarCelular(valor: string): string {

    return valor
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');

}


// Validação matemática do CPF
function validarCPF(valor: string): boolean {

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


function CadastroStaff() {

    // Informações pessoais
    const [nome, setNome] = useState('');
    const [cpf, setCpf] = useState('');
    const [matricula, setMatricula] = useState('');
    const [email, setEmail] = useState('');
    const [telefone, setTelefone] = useState('');

    // Credenciais
    const [senha, setSenha] = useState('');
    const [confirmarSenha, setConfirmarSenha] = useState('');

    // Perfil de acesso
    const [perfil, setPerfil] =
        useState<'ADMIN' | 'OPERADOR'>('OPERADOR');

    // Controle da interface
    const [mostrarSenha, setMostrarSenha] = useState(false);

    const [mostrarConfirmacao, setMostrarConfirmacao] =
        useState(false);

    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');


    const quantidadeCPF = cpf.replace(/\D/g, '').length;

    const cpfInvalido =
        quantidadeCPF === 11 && !validarCPF(cpf);


    // Permissões previstas para cada perfil
    const permissoes = {

        ADMIN: [
            'Gerenciar funcionários',
            'Gerenciar produtos e categorias',
            'Controlar estoque',
            'Gerenciar clientes e fornecedores',
            'Controlar despesas e finanças',
            'Acessar relatórios gerenciais',
            'Visualizar indicadores inteligentes',
            'Realizar operações comerciais'
        ],

        OPERADOR: [
            'Registrar vendas',
            'Consultar produtos',
            'Movimentar estoque',
            'Cadastrar clientes',
            'Gerenciar ordens de serviço',
            'Criar e consultar orçamentos'
        ]

    };


    const estiloInput =
        'w-full border border-slate-200 bg-white rounded-lg px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all';

    const estiloLabel =
        'block text-sm font-semibold text-slate-700 mb-2';


    // Limpar formulário
    function limparFormulario() {

        setNome('');
        setCpf('');
        setMatricula('');
        setEmail('');
        setTelefone('');
        setSenha('');
        setConfirmarSenha('');
        setPerfil('OPERADOR');
        setMostrarSenha(false);
        setMostrarConfirmacao(false);
        setErro('');
        setMensagem('');

    }


    return (

        <div className="min-h-screen bg-slate-100 flex flex-col">

            {/* Cabeçalho corporativo */}
            <header className="bg-white border-b border-slate-200">

                <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap justify-between items-center gap-4">

                    <Link
                        to="/admin"
                        className="flex items-center gap-2"
                        translate="no"
                    >

                        <Cpu
                            size={36}
                            className="text-blue-600"
                        />

                        <span className="text-3xl font-bold text-slate-800">

                            Tech<span className="text-blue-600">Fix</span>

                        </span>

                    </Link>


                    <div className="flex items-center gap-2 text-slate-600">

                        <ShieldCheck
                            size={22}
                            className="text-blue-600"
                        />

                        <span className="text-sm font-semibold">

                            Portal Administrativo

                        </span>

                    </div>

                </div>

            </header>


            {/* Conteúdo principal */}
            <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-10">

                {/* Voltar */}
                <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 mb-7"
                >

                    <ArrowLeft size={18} />

                    Voltar ao dashboard

                </Link>


                {/* Título da página */}
                <div className="flex items-center gap-4 mb-8">

                    <div className="bg-blue-100 text-blue-600 rounded-xl p-4">

                        <UserPlus size={32} />

                    </div>

                    <div>

                        <h1 className="text-3xl font-bold text-slate-800">

                            Cadastrar funcionário

                        </h1>

                        <p className="text-sm text-slate-500 mt-2">

                            Cadastre um novo colaborador e defina suas permissões de acesso.

                        </p>

                    </div>

                </div>


                <form
                    className="space-y-6"
                    onSubmit={e => {

                        e.preventDefault();

                        setErro('');
                        setMensagem('');

                        if (nome.trim().split(/\s+/).length < 2) {
                            setErro('Informe o nome completo do funcionário.');
                            return;
                        }

                        if (!validarCPF(cpf)) {
                            setErro('Informe um CPF válido com 11 dígitos.');
                            return;
                        }

                        if (!matricula.trim()) {
                            setErro('Informe a matrícula do funcionário.');
                            return;
                        }

                        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                            setErro('Informe um e-mail válido.');
                            return;
                        }

                        if (
                            telefone &&
                            telefone.replace(/\D/g, '').length !== 11
                        ) {
                            setErro('Informe um celular válido com DDD.');
                            return;
                        }

                        if (senha.length < 8) {
                            setErro('A senha deve possuir pelo menos 8 caracteres.');
                            return;
                        }

                        if (senha !== confirmarSenha) {
                            setErro('As senhas informadas não coincidem.');
                            return;
                        }

                        /*
                            INTEGRAÇÃO FUTURA COM SPRING BOOT

                            Dados previstos:

                            {
                                nome: nome.trim(),
                                cpf: cpf.replace(/\D/g, ''),
                                matricula: matricula.trim(),
                                email: email.trim(),
                                telefone: telefone.replace(/\D/g, ''),
                                senha: senha,
                                perfil: perfil
                            }

                            O backend deverá:

                            - Verificar se o usuário autenticado é ADMIN.
                            - Verificar CPF duplicado.
                            - Verificar e-mail duplicado.
                            - Verificar matrícula duplicada.
                            - Validar os dados recebidos.
                            - Gerar o hash da senha.
                            - Atribuir o perfil autorizado.
                            - Salvar o funcionário no MySQL.

                            Os campos serão ajustados conforme
                            o DTO desenvolvido no backend.
                        */

                        setMensagem(
                            'Formulário validado! O cadastro do funcionário aguarda integração com o servidor.'
                        );

                    }}
                >

                    {/* Informações pessoais */}
                    <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">

                        <div className="flex items-center gap-3 mb-7">

                            <UserRound
                                size={24}
                                className="text-blue-600"
                            />

                            <div>

                                <h2 className="text-lg font-bold text-slate-800">

                                    Informações pessoais

                                </h2>

                                <p className="text-xs text-slate-500 mt-1">

                                    Dados de identificação do colaborador.

                                </p>

                            </div>

                        </div>


                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {/* Nome */}
                            <div>

                                <label htmlFor="nome" className={estiloLabel}>

                                    Nome completo *

                                </label>

                                <input
                                    id="nome"
                                    type="text"
                                    placeholder="Nome completo do funcionário"
                                    value={nome}
                                    onChange={e => setNome(e.target.value)}
                                    className={estiloInput}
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
                                        cpfInvalido
                                            ? 'border-red-500'
                                            : ''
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
                                            : 'Informe os 11 dígitos.'}

                                    </p>

                                    <span className="text-xs text-slate-400">

                                        {quantidadeCPF}/11

                                    </span>

                                </div>

                            </div>


                            {/* Matrícula */}
                            <div>

                                <label htmlFor="matricula" className={estiloLabel}>

                                    Matrícula *

                                </label>

                                <input
                                    id="matricula"
                                    type="text"
                                    placeholder="Ex: FUNC001"
                                    value={matricula}
                                    onChange={e =>
                                        setMatricula(e.target.value.toUpperCase())
                                    }
                                    className={estiloInput}
                                    required
                                />

                            </div>


                            {/* Telefone */}
                            <div>

                                <label htmlFor="telefone" className={estiloLabel}>

                                    Celular

                                </label>

                                <input
                                    id="telefone"
                                    type="tel"
                                    inputMode="numeric"
                                    placeholder="(00) 00000-0000"
                                    value={telefone}
                                    onChange={e =>
                                        setTelefone(formatarCelular(e.target.value))
                                    }
                                    maxLength={15}
                                    minLength={15}
                                    className={estiloInput}
                                />

                            </div>


                            {/* E-mail */}
                            <div className="md:col-span-2">

                                <label htmlFor="email" className={estiloLabel}>

                                    E-mail corporativo *

                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    placeholder="funcionario@techfix.com.br"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    className={estiloInput}
                                    required
                                />

                            </div>

                        </div>

                    </section>


                    {/* Credenciais */}
                    <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">

                        <div className="flex items-center gap-3 mb-7">

                            <LockKeyhole
                                size={24}
                                className="text-blue-600"
                            />

                            <div>

                                <h2 className="text-lg font-bold text-slate-800">

                                    Credenciais de acesso

                                </h2>

                                <p className="text-xs text-slate-500 mt-1">

                                    Defina a senha de acesso ao Portal Corporativo.

                                </p>

                            </div>

                        </div>


                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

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
                                        aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                                        onClick={() =>
                                            setMostrarSenha(!mostrarSenha)
                                        }
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 cursor-pointer"
                                    >

                                        {mostrarSenha
                                            ? <EyeOff size={20} />
                                            : <Eye size={20} />}

                                    </button>

                                </div>

                            </div>


                            {/* Confirmar senha */}
                            <div>

                                <label htmlFor="confirmarSenha" className={estiloLabel}>

                                    Confirmar senha *

                                </label>

                                <div className="relative">

                                    <input
                                        id="confirmarSenha"
                                        type={mostrarConfirmacao ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        placeholder="Confirme a senha"
                                        value={confirmarSenha}
                                        onChange={e =>
                                            setConfirmarSenha(e.target.value)
                                        }
                                        className={`${estiloInput} pr-12`}
                                        required
                                    />

                                    <button
                                        type="button"
                                        aria-label={mostrarConfirmacao ? 'Ocultar confirmação' : 'Mostrar confirmação'}
                                        onClick={() =>
                                            setMostrarConfirmacao(!mostrarConfirmacao)
                                        }
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 cursor-pointer"
                                    >

                                        {mostrarConfirmacao
                                            ? <EyeOff size={20} />
                                            : <Eye size={20} />}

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
                                            : 'As senhas não coincidem.'}

                                    </p>

                                )}

                            </div>

                        </div>

                    </section>


                    {/* Perfil de acesso */}
                    <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">

                        <div className="flex items-center gap-3 mb-7">

                            <ShieldCheck
                                size={24}
                                className="text-blue-600"
                            />

                            <div>

                                <h2 className="text-lg font-bold text-slate-800">

                                    Perfil de acesso

                                </h2>

                                <p className="text-xs text-slate-500 mt-1">

                                    Selecione o nível de acesso do funcionário.

                                </p>

                            </div>

                        </div>


                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                            {/* Administrador */}
                            <button
                                type="button"
                                aria-pressed={perfil === 'ADMIN'}
                                onClick={() => setPerfil('ADMIN')}
                                className={`text-left border-2 rounded-xl p-6 cursor-pointer transition-all ${
                                    perfil === 'ADMIN'
                                        ? 'border-blue-600 bg-blue-50'
                                        : 'border-slate-200 hover:border-blue-300'
                                }`}
                            >

                                <div className="flex items-center justify-between mb-5">

                                    <div className="bg-blue-100 text-blue-600 rounded-lg p-3">

                                        <ShieldCheck size={30} />

                                    </div>

                                    {perfil === 'ADMIN'
                                        ? <CircleCheck size={24} className="text-blue-600" />
                                        : <Circle size={24} className="text-slate-300" />}

                                </div>

                                <h3 className="font-bold text-lg text-slate-800">

                                    Administrador

                                </h3>

                                <p className="text-sm text-slate-500 mt-2">

                                    Acesso administrativo, gerenciamento de funcionários, finanças e relatórios.

                                </p>

                            </button>


                            {/* Operador */}
                            <button
                                type="button"
                                aria-pressed={perfil === 'OPERADOR'}
                                onClick={() => setPerfil('OPERADOR')}
                                className={`text-left border-2 rounded-xl p-6 cursor-pointer transition-all ${
                                    perfil === 'OPERADOR'
                                        ? 'border-blue-600 bg-blue-50'
                                        : 'border-slate-200 hover:border-blue-300'
                                }`}
                            >

                                <div className="flex items-center justify-between mb-5">

                                    <div className="bg-blue-100 text-blue-600 rounded-lg p-3">

                                        <Headset size={30} />

                                    </div>

                                    {perfil === 'OPERADOR'
                                        ? <CircleCheck size={24} className="text-blue-600" />
                                        : <Circle size={24} className="text-slate-300" />}

                                </div>

                                <h3 className="font-bold text-lg text-slate-800">

                                    Operador

                                </h3>

                                <p className="text-sm text-slate-500 mt-2">

                                    Acesso às vendas, estoque, atendimento e atividades operacionais.

                                </p>

                            </button>

                        </div>


                        {/* Permissões dinâmicas */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 mt-6">

                            <h3 className="font-semibold text-slate-800 mb-5">

                                Permissões do perfil selecionado

                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                {permissoes[perfil].map(permissao => (

                                    <div
                                        key={permissao}
                                        className="flex items-center gap-3"
                                    >

                                        <Check
                                            size={18}
                                            className="text-green-600 shrink-0"
                                        />

                                        <span className="text-sm text-slate-600">

                                            {permissao}

                                        </span>

                                    </div>

                                ))}

                            </div>

                        </div>


                        {/* Informação de segurança */}
                        <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-lg p-4 mt-6">

                            <Info
                                size={20}
                                className="text-blue-600 shrink-0"
                            />

                            <p className="text-sm text-blue-700">

                                O cadastro de funcionários é uma operação exclusiva de administradores.
                                As permissões serão verificadas pelo servidor após a integração.

                            </p>

                        </div>

                    </section>


                    {/* Mensagem de erro */}
                    {erro && (

                        <div
                            role="alert"
                            className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-lg p-4 text-red-600"
                        >

                            <CircleAlert size={22} className="shrink-0" />

                            <p className="text-sm">{erro}</p>

                        </div>

                    )}


                    {/* Mensagem informativa */}
                    {mensagem && (

                        <div
                            role="status"
                            className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-700"
                        >

                            <Info size={22} className="shrink-0" />

                            <p className="text-sm">{mensagem}</p>

                        </div>

                    )}


                    {/* Botões */}
                    <div className="flex flex-wrap justify-end items-center gap-4">

                        <button
                            type="button"
                            onClick={limparFormulario}
                            className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-semibold text-sm px-6 py-3.5 rounded-lg cursor-pointer transition-colors"
                        >

                            Limpar formulário

                        </button>


                        <button
                            type="submit"
                            className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-7 py-3.5 rounded-lg cursor-pointer transition-colors"
                        >

                            <UserPlus size={21} />

                            Cadastrar funcionário

                        </button>

                    </div>

                </form>

            </main>


            {/* Rodapé corporativo */}
            <footer className="text-center text-xs text-slate-400 py-6">

                © {new Date().getFullYear()} TechFix — Sistema de Gestão Empresarial

            </footer>

        </div>

    );

}

export default CadastroStaff;
