import { useState } from 'react';
import {
    Truck, Plus, Search, Pencil, Ban,
    CheckCircle, X, Building2
} from 'lucide-react';

import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Fornecedor {
    id: number;
    razaoSocial: string;
    nomeFantasia: string;
    cnpj: string;
    email: string;
    telefone: string;
    cidade: string;
    ativo: boolean;
}

const fornecedoresIniciais: Fornecedor[] = [
    {
        id: 1,
        razaoSocial: 'Distribuidora Tech Brasil LTDA',
        nomeFantasia: 'Tech Brasil',
        cnpj: '12.345.678/0001-95',
        email: 'contato@example.com',
        telefone: '(62) 3333-4444',
        cidade: 'Goiânia - GO',
        ativo: true
    },
    {
        id: 2,
        razaoSocial: 'Hardware Solutions LTDA',
        nomeFantasia: 'Hardware Solutions',
        cnpj: '11.222.333/0001-81',
        email: 'vendas@example.com',
        telefone: '(11) 3333-5555',
        cidade: 'São Paulo - SP',
        ativo: true
    }
];

const formularioInicial = {
    razaoSocial: '',
    nomeFantasia: '',
    cnpj: '',
    email: '',
    telefone: '',
    cidade: ''
};

function formatarCNPJ(valor: string) {
    return valor.replace(/\D/g, '')
        .slice(0, 14)
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2');
}

function validarCNPJ(valor: string) {

    const cnpj = valor.replace(/\D/g, '');

    if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) {
        return false;
    }

    function calcularDigito(base: string) {

        let peso = base.length - 7;
        let soma = 0;

        for (const numero of base) {
            soma += Number(numero) * peso;
            peso--;

            if (peso < 2) peso = 9;
        }

        const resto = soma % 11;

        return resto < 2 ? 0 : 11 - resto;
    }

    const primeiro = calcularDigito(cnpj.slice(0, 12));
    const segundo = calcularDigito(cnpj.slice(0, 12) + primeiro);

    return cnpj.endsWith(`${primeiro}${segundo}`);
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

function Fornecedores() {

    const [fornecedores, setFornecedores] = useState(fornecedoresIniciais);
    const [pesquisa, setPesquisa] = useState('');
    const [statusFiltro, setStatusFiltro] = useState('');
    const [modalAberto, setModalAberto] = useState(false);
    const [editando, setEditando] = useState<number | null>(null);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [erro, setErro] = useState('');

    const estiloInput =
        'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';

    const estiloLabel =
        'block text-sm font-semibold text-slate-700 mb-2';

    const ativos = fornecedores.filter(f => f.ativo).length;

    const filtrados = fornecedores.filter(fornecedor => {

        const termo = pesquisa.toLowerCase().trim();
        const numeros = termo.replace(/\D/g, '');

        const correspondePesquisa =
            fornecedor.razaoSocial.toLowerCase().includes(termo) ||
            fornecedor.nomeFantasia.toLowerCase().includes(termo) ||
            (
                numeros.length > 0 &&
                fornecedor.cnpj.replace(/\D/g, '').includes(numeros)
            );

        const correspondeStatus =
            !statusFiltro ||
            (statusFiltro === 'ativo' && fornecedor.ativo) ||
            (statusFiltro === 'inativo' && !fornecedor.ativo);

        return correspondePesquisa && correspondeStatus;
    });

    function abrirCadastro() {
        setEditando(null);
        setFormulario(formularioInicial);
        setErro('');
        setModalAberto(true);
    }

    function abrirEdicao(fornecedor: Fornecedor) {

        setEditando(fornecedor.id);

        setFormulario({
            razaoSocial: fornecedor.razaoSocial,
            nomeFantasia: fornecedor.nomeFantasia,
            cnpj: fornecedor.cnpj,
            email: fornecedor.email,
            telefone: fornecedor.telefone,
            cidade: fornecedor.cidade
        });

        setErro('');
        setModalAberto(true);
    }

    function salvarFornecedor() {

        setErro('');

        if (Object.values(formulario).some(valor => !valor.trim())) {
            setErro('Preencha todos os campos obrigatórios.');
            return;
        }

        if (!validarCNPJ(formulario.cnpj)) {
            setErro('Informe um CNPJ numérico válido.');
            return;
        }

        const telefone = formulario.telefone.replace(/\D/g, '');

        if (telefone.length < 10 || telefone.length > 11) {
            setErro('Informe um telefone válido com DDD.');
            return;
        }

        const duplicado = fornecedores.some(fornecedor =>
            fornecedor.cnpj.replace(/\D/g, '') ===
            formulario.cnpj.replace(/\D/g, '') &&
            fornecedor.id !== editando
        );

        if (duplicado) {
            setErro('Já existe um fornecedor com esse CNPJ.');
            return;
        }

        const dados = {
            razaoSocial: formulario.razaoSocial.trim(),
            nomeFantasia: formulario.nomeFantasia.trim(),
            cnpj: formulario.cnpj,
            email: formulario.email.trim().toLowerCase(),
            telefone: formulario.telefone,
            cidade: formulario.cidade.trim()
        };

        if (editando !== null) {

            setFornecedores(atuais =>
                atuais.map(fornecedor =>
                    fornecedor.id === editando
                        ? { ...fornecedor, ...dados }
                        : fornecedor
                )
            );

        } else {

            setFornecedores(atuais => [
                ...atuais,
                {
                    id: Math.max(0, ...atuais.map(f => f.id)) + 1,
                    ...dados,
                    ativo: true
                }
            ]);
        }

        setModalAberto(false);
    }

    function alterarStatus(fornecedor: Fornecedor) {

        const acao = fornecedor.ativo ? 'inativar' : 'reativar';

        if (!window.confirm(`Deseja ${acao} ${fornecedor.nomeFantasia}?`)) {
            return;
        }

        setFornecedores(atuais =>
            atuais.map(item =>
                item.id === fornecedor.id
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
                        Gerenciamento de fornecedores
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Gerencie os parceiros comerciais da TechFix.
                    </p>
                </div>

                <button
                    onClick={abrirCadastro}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer"
                >
                    <Plus size={20} />
                    Novo fornecedor
                </button>

            </div>

            {/* INDICADORES */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                <CardIndicador
                    titulo="Total de fornecedores"
                    valor={fornecedores.length}
                    icone={Truck}
                    cor="azul"
                />

                <CardIndicador
                    titulo="Fornecedores ativos"
                    valor={ativos}
                    icone={CheckCircle}
                    cor="verde"
                />

                <CardIndicador
                    titulo="Fornecedores inativos"
                    valor={fornecedores.length - ativos}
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
                            placeholder="Pesquisar fornecedor ou CNPJ..."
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
                                <th className="p-4">ID</th>
                                <th className="p-4">Fornecedor</th>
                                <th className="p-4">CNPJ</th>
                                <th className="p-4">Contato</th>
                                <th className="p-4">Cidade</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Ações</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filtrados.map(fornecedor => (

                                <tr
                                    key={fornecedor.id}
                                    className="border-t border-slate-100 hover:bg-slate-50"
                                >

                                    <td className="p-4 text-slate-500">
                                        #{fornecedor.id}
                                    </td>

                                    <td className="p-4">

                                        <div className="flex items-center gap-3">

                                            <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                                                <Building2 size={21} />
                                            </div>

                                            <div>
                                                <p className="font-semibold text-slate-800">
                                                    {fornecedor.nomeFantasia}
                                                </p>

                                                <p className="text-xs text-slate-500 mt-1">
                                                    {fornecedor.razaoSocial}
                                                </p>
                                            </div>

                                        </div>

                                    </td>

                                    <td className="p-4 text-slate-600 whitespace-nowrap">
                                        {fornecedor.cnpj}
                                    </td>

                                    <td className="p-4">

                                        <p className="text-slate-700">
                                            {fornecedor.telefone}
                                        </p>

                                        <p className="text-xs text-slate-500 mt-1">
                                            {fornecedor.email}
                                        </p>

                                    </td>

                                    <td className="p-4 text-slate-600">
                                        {fornecedor.cidade}
                                    </td>

                                    <td className="p-4">

                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            fornecedor.ativo
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}>
                                            {fornecedor.ativo ? 'Ativo' : 'Inativo'}
                                        </span>

                                    </td>

                                    <td className="p-4">

                                        <div className="flex gap-2">

                                            <button
                                                title="Editar fornecedor"
                                                aria-label={`Editar ${fornecedor.nomeFantasia}`}
                                                onClick={() => abrirEdicao(fornecedor)}
                                                className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                title={fornecedor.ativo ? 'Inativar' : 'Reativar'}
                                                aria-label={`${fornecedor.ativo ? 'Inativar' : 'Reativar'} ${fornecedor.nomeFantasia}`}
                                                onClick={() => alterarStatus(fornecedor)}
                                                className={`p-2 rounded-lg cursor-pointer ${
                                                    fornecedor.ativo
                                                        ? 'bg-red-50 text-red-600'
                                                        : 'bg-green-50 text-green-600'
                                                }`}
                                            >
                                                {fornecedor.ativo
                                                    ? <Ban size={17} />
                                                    : <CheckCircle size={17} />}
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-12 text-center text-slate-500">
                                        Nenhum fornecedor encontrado.
                                    </td>
                                </tr>
                            )}

                        </tbody>

                    </table>

                </div>

                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtrados.length} fornecedores encontrados
                </div>

            </section>

            {/* MODAL */}

            {modalAberto && (

                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-fornecedor"
                        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto"
                    >

                        <div className="flex justify-between items-center p-6 border-b border-slate-200">

                            <h2 id="titulo-fornecedor" className="text-xl font-bold text-slate-800">
                                {editando !== null
                                    ? 'Editar fornecedor'
                                    : 'Cadastrar fornecedor'}
                            </h2>

                            <button
                                onClick={() => setModalAberto(false)}
                                aria-label="Fechar"
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                                <X size={24} />
                            </button>

                        </div>

                        <form
                            onSubmit={e => {
                                e.preventDefault();
                                salvarFornecedor();
                            }}
                            className="p-6 space-y-5"
                        >

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                                <div>
                                    <label htmlFor="razaoSocial" className={estiloLabel}>
                                        Razão social
                                    </label>

                                    <input
                                        id="razaoSocial"
                                        required
                                        value={formulario.razaoSocial}
                                        onChange={e => setFormulario({
                                            ...formulario,
                                            razaoSocial: e.target.value
                                        })}
                                        placeholder="Empresa LTDA"
                                        className={estiloInput}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="nomeFantasia" className={estiloLabel}>
                                        Nome fantasia
                                    </label>

                                    <input
                                        id="nomeFantasia"
                                        required
                                        value={formulario.nomeFantasia}
                                        onChange={e => setFormulario({
                                            ...formulario,
                                            nomeFantasia: e.target.value
                                        })}
                                        placeholder="Nome comercial"
                                        className={estiloInput}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="cnpj" className={estiloLabel}>
                                        CNPJ
                                    </label>

                                    <input
                                        id="cnpj"
                                        required
                                        inputMode="numeric"
                                        value={formulario.cnpj}
                                        onChange={e => setFormulario({
                                            ...formulario,
                                            cnpj: formatarCNPJ(e.target.value)
                                        })}
                                        placeholder="00.000.000/0001-00"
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

                                <div>
                                    <label htmlFor="email" className={estiloLabel}>
                                        E-mail comercial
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
                                        placeholder="contato@empresa.com"
                                        className={estiloInput}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="cidade" className={estiloLabel}>
                                        Cidade / UF
                                    </label>

                                    <input
                                        id="cidade"
                                        required
                                        value={formulario.cidade}
                                        onChange={e => setFormulario({
                                            ...formulario,
                                            cidade: e.target.value
                                        })}
                                        placeholder="Goiânia - GO"
                                        className={estiloInput}
                                    />
                                </div>

                            </div>

                            {erro && (
                                <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                                    {erro}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">

                                <button
                                    type="button"
                                    onClick={() => setModalAberto(false)}
                                    className="px-5 py-3 border border-slate-200 rounded-lg text-sm cursor-pointer"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer"
                                >
                                    Salvar fornecedor
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Fornecedores;