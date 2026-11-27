import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    Users, UserPlus, Search, Pencil,
    CheckCircle, Ban, X, UserRound
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Cliente {
    id: number;
    nome: string;
    cpf: string;
    email: string;
    telefone: string;
    dataCadastro: string;
    ativo: boolean;
}

interface ClientesProps {
    perfil: 'ADMIN' | 'OPERADOR';
}

const clientesIniciais: Cliente[] = [
    {
        id: 1,
        nome: 'Lucas Ferreira',
        cpf: '529.982.247-25',
        email: 'lucas@example.com',
        telefone: '(62) 99999-1111',
        dataCadastro: '20/11/2026',
        ativo: true
    },
    {
        id: 2,
        nome: 'Mariana Costa',
        cpf: '111.444.777-35',
        email: 'mariana@example.com',
        telefone: '(62) 99999-2222',
        dataCadastro: '21/11/2026',
        ativo: true
    }
];

const formularioInicial = {
    nome: '',
    cpf: '',
    email: '',
    telefone: ''
};

function formatarCPF(valor: string) {
    return valor.replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatarTelefone(valor: string) {
    const numeros = valor.replace(/\D/g, '').slice(0, 11);

    if (numeros.length <= 10) {
        return numeros
            .replace(/^(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{4})(\d{1,4})$/, '$1-$2');
    }

    return numeros
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d{4})$/, '$1-$2');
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

        const resto = (soma * 10) % 11;
        const digito = resto === 10 ? 0 : resto;

        if (digito !== Number(cpf[tamanho])) {
            return false;
        }
    }

    return true;
}

function Clientes({ perfil }: ClientesProps) {
    const [params, setParams] = useSearchParams();

    const [clientes, setClientes] = useState(clientesIniciais);
    const [pesquisa, setPesquisa] = useState('');
    const [statusFiltro, setStatusFiltro] = useState('');
    const [modalAberto, setModalAberto] = useState(false);
    const [editando, setEditando] = useState<number | null>(null);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [erro, setErro] = useState('');

    const cadastroPelaRota = params.get('acao') === 'novo';
    const exibirModal = modalAberto || cadastroPelaRota;

    const estiloInput =
        'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';

    const estiloLabel =
        'block text-sm font-semibold text-slate-700 mb-2';

    const ativos = clientes.filter(c => c.ativo).length;
    const inativos = clientes.length - ativos;

    const filtrados = clientes.filter(cliente => {
        const termo = pesquisa.toLowerCase().trim();
        const numeros = termo.replace(/\D/g, '');

        const correspondePesquisa =
            cliente.nome.toLowerCase().includes(termo) ||
            cliente.email.toLowerCase().includes(termo) ||
            (
                numeros.length > 0 &&
                cliente.cpf.replace(/\D/g, '').includes(numeros)
            );

        const correspondeStatus =
            !statusFiltro ||
            (statusFiltro === 'ativo' && cliente.ativo) ||
            (statusFiltro === 'inativo' && !cliente.ativo);

        return correspondePesquisa && correspondeStatus;
    });

    function fecharModal() {
        setModalAberto(false);
        setEditando(null);
        setFormulario(formularioInicial);
        setErro('');

        const novosParams = new URLSearchParams(params);
        novosParams.delete('acao');
        setParams(novosParams, { replace: true });
    }

    function abrirCadastro() {
        setEditando(null);
        setFormulario(formularioInicial);
        setErro('');
        setModalAberto(true);
    }

    function abrirEdicao(cliente: Cliente) {
        setEditando(cliente.id);

        setFormulario({
            nome: cliente.nome,
            cpf: cliente.cpf,
            email: cliente.email,
            telefone: cliente.telefone
        });

        setErro('');
        setModalAberto(true);
    }

    function salvarCliente() {
        setErro('');

        if (formulario.nome.trim().split(/\s+/).length < 2) {
            setErro('Informe o nome completo do cliente.');
            return;
        }

        if (!validarCPF(formulario.cpf)) {
            setErro('Informe um CPF válido.');
            return;
        }

        const telefone = formulario.telefone.replace(/\D/g, '');

        if (telefone.length < 10 || telefone.length > 11) {
            setErro('Informe um telefone válido com DDD.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim())) {
            setErro('Informe um e-mail válido.');
            return;
        }

        const cpfDuplicado = clientes.some(cliente =>
            cliente.cpf.replace(/\D/g, '') ===
            formulario.cpf.replace(/\D/g, '') &&
            cliente.id !== editando
        );

        if (cpfDuplicado) {
            setErro('Já existe um cliente com esse CPF.');
            return;
        }

        const emailDuplicado = clientes.some(cliente =>
            cliente.email.toLowerCase() ===
            formulario.email.trim().toLowerCase() &&
            cliente.id !== editando
        );

        if (emailDuplicado) {
            setErro('Já existe um cliente com esse e-mail.');
            return;
        }

        const dados = {
            ...formulario,
            nome: formulario.nome.trim(),
            email: formulario.email.trim().toLowerCase()
        };

        if (editando !== null) {
            setClientes(atuais =>
                atuais.map(cliente =>
                    cliente.id === editando
                        ? { ...cliente, ...dados }
                        : cliente
                )
            );
        } else {
            setClientes(atuais => [
                ...atuais,
                {
                    id: Math.max(0, ...atuais.map(c => c.id)) + 1,
                    ...dados,
                    dataCadastro: new Date().toLocaleDateString('pt-BR'),
                    ativo: true
                }
            ]);
        }

        fecharModal();
    }

    function alterarStatus(cliente: Cliente) {
        if (perfil !== 'ADMIN') return;

        const acao = cliente.ativo ? 'inativar' : 'reativar';

        if (!window.confirm(`Deseja ${acao} ${cliente.nome}?`)) {
            return;
        }

        setClientes(atuais =>
            atuais.map(item =>
                item.id === cliente.id
                    ? { ...item, ativo: !item.ativo }
                    : item
            )
        );
    }

    return (
        <div className="space-y-6">

            {/* CABEÇALHO */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Gerenciamento de clientes
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Consulte e gerencie os clientes da TechFix.
                    </p>
                </div>

                <button
                    onClick={abrirCadastro}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer"
                >
                    <UserPlus size={20}/>
                    Novo cliente
                </button>
            </div>

            {/* INDICADORES */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <CardIndicador
                    titulo="Total de clientes"
                    valor={clientes.length}
                    icone={Users}
                    cor="azul"
                />
                <CardIndicador
                    titulo="Clientes ativos"
                    valor={ativos}
                    icone={CheckCircle}
                    cor="verde"
                />
                <CardIndicador
                    titulo="Clientes inativos"
                    valor={inativos}
                    icone={Ban}
                    cor="vermelho"
                />
            </div>

            {/* LISTAGEM */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">

                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">
                    <div className="relative flex-1 min-w-48">
                        <Search
                            size={19}
                            className="absolute left-3 top-3 text-slate-400"
                        />
                        <input
                            placeholder="Pesquisar por nome, CPF ou e-mail..."
                            value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={statusFiltro}
                        onChange={e => setStatusFiltro(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm"
                    >
                        <option value="">Todos os status</option>
                        <option value="ativo">Ativos</option>
                        <option value="inativo">Inativos</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {['ID', 'Cliente', 'CPF', 'Telefone', 'Cadastro', 'Status', 'Ações'].map(titulo => (
                                    <th key={titulo} className="p-4">
                                        {titulo}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filtrados.map(cliente => (
                                <tr
                                    key={cliente.id}
                                    className="border-t border-slate-100 hover:bg-slate-50"
                                >
                                    <td className="p-4 text-slate-500">
                                        #{cliente.id}
                                    </td>

                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-50 text-blue-600 p-3 rounded-full">
                                                <UserRound size={20}/>
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-800">
                                                    {cliente.nome}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    {cliente.email}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="p-4 text-slate-600 whitespace-nowrap">
                                        {cliente.cpf}
                                    </td>

                                    <td className="p-4 text-slate-600 whitespace-nowrap">
                                        {cliente.telefone}
                                    </td>

                                    <td className="p-4 text-slate-500">
                                        {cliente.dataCadastro}
                                    </td>

                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            cliente.ativo
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}>
                                            {cliente.ativo ? 'Ativo' : 'Inativo'}
                                        </span>
                                    </td>

                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button
                                                title="Editar cliente"
                                                aria-label={`Editar ${cliente.nome}`}
                                                onClick={() => abrirEdicao(cliente)}
                                                className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                                            >
                                                <Pencil size={17}/>
                                            </button>

                                            {perfil === 'ADMIN' && (
                                                <button
                                                    title={cliente.ativo ? 'Inativar' : 'Reativar'}
                                                    aria-label={`${cliente.ativo ? 'Inativar' : 'Reativar'} ${cliente.nome}`}
                                                    onClick={() => alterarStatus(cliente)}
                                                    className={`p-2 rounded-lg cursor-pointer ${
                                                        cliente.ativo
                                                            ? 'bg-red-50 text-red-600'
                                                            : 'bg-green-50 text-green-600'
                                                    }`}
                                                >
                                                    {cliente.ativo
                                                        ? <Ban size={17}/>
                                                        : <CheckCircle size={17}/>}
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center text-slate-500">
                                        Nenhum cliente encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtrados.length} clientes encontrados
                </div>
            </section>

            {/* MODAL */}
            {exibirModal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-cliente"
                        className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex justify-between items-center p-6 border-b border-slate-200">
                            <h2 id="titulo-cliente" className="text-xl font-bold text-slate-800">
                                {editando !== null
                                    ? 'Editar cliente'
                                    : 'Cadastrar cliente'}
                            </h2>

                            <button
                                onClick={fecharModal}
                                aria-label="Fechar"
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                                <X size={24}/>
                            </button>
                        </div>

                        <form
                            onSubmit={e => {
                                e.preventDefault();
                                salvarCliente();
                            }}
                            className="p-6 space-y-5"
                        >
                            <div>
                                <label htmlFor="nome" className={estiloLabel}>
                                    Nome completo
                                </label>
                                <input
                                    id="nome"
                                    required
                                    value={formulario.nome}
                                    onChange={e => setFormulario({
                                        ...formulario,
                                        nome: e.target.value
                                    })}
                                    placeholder="Nome do cliente"
                                    className={estiloInput}
                                />
                            </div>

                            <div>
                                <label htmlFor="cpf" className={estiloLabel}>
                                    CPF
                                </label>
                                <input
                                    id="cpf"
                                    required
                                    inputMode="numeric"
                                    value={formulario.cpf}
                                    onChange={e => setFormulario({
                                        ...formulario,
                                        cpf: formatarCPF(e.target.value)
                                    })}
                                    placeholder="000.000.000-00"
                                    className={estiloInput}
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className={estiloLabel}>
                                    E-mail
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    value={formulario.email}
                                    onChange={e => setFormulario({
                                        ...formulario,
                                        email: e.target.value
                                    })}
                                    placeholder="cliente@email.com"
                                    className={estiloInput}
                                />
                            </div>

                            <div>
                                <label htmlFor="telefone" className={estiloLabel}>
                                    Telefone
                                </label>
                                <input
                                    id="telefone"
                                    type="tel"
                                    required
                                    value={formulario.telefone}
                                    onChange={e => setFormulario({
                                        ...formulario,
                                        telefone: formatarTelefone(e.target.value)
                                    })}
                                    placeholder="(62) 99999-9999"
                                    className={estiloInput}
                                />
                            </div>

                            <div className="bg-blue-50 text-blue-700 p-4 rounded-lg text-xs">
                                Os dados do cliente devem ser utilizados apenas
                                para atendimento, vendas e serviços da TechFix.
                            </div>

                            {erro && (
                                <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                                    {erro}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={fecharModal}
                                    className="px-5 py-3 border border-slate-200 rounded-lg text-sm cursor-pointer"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer"
                                >
                                    Salvar cliente
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Clientes;