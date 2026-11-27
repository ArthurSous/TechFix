import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Users, UserPlus, Search, Pencil, Ban,
    CheckCircle, ShieldCheck, UserRound, X
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Funcionario {
    id: number;
    nome: string;
    matricula: string;
    email: string;
    telefone: string;
    perfil: 'ADMIN' | 'OPERADOR';
    ativo: boolean;
    dataCadastro: string;
}

const input = 'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';
const label = 'block text-sm font-semibold text-slate-700 mb-2';
const botao = 'flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer';

function Staff() {
    const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
    const [pesquisa, setPesquisa] = useState('');
    const [perfil, setPerfil] = useState('');
    const [status, setStatus] = useState('');
    const [form, setForm] = useState<Funcionario | null>(null);
    const [erro, setErro] = useState('');

    const ativos = funcionarios.filter(f => f.ativo);
    const administradores = ativos.filter(f => f.perfil === 'ADMIN');
    const operadores = ativos.filter(f => f.perfil === 'OPERADOR');

    const filtrados = funcionarios.filter(f =>
        `${f.nome} ${f.email} ${f.matricula}`
            .toLowerCase().includes(pesquisa.toLowerCase().trim()) &&
        (!perfil || f.perfil === perfil) &&
        (!status || (status === 'ativo' ? f.ativo : !f.ativo))
    );

    function editar(f: Funcionario) {
        setForm({ ...f });
        setErro('');
    }

    function atualizar<K extends keyof Funcionario>(
        campo: K, valor: Funcionario[K]
    ) {
        setForm(atual => atual ? { ...atual, [campo]: valor } : null);
    }

    function salvar() {
        if (!form) return;

        if (form.nome.trim().split(/\s+/).length < 2 ||
            !form.matricula.trim() || !form.email.trim()) {
            setErro('Preencha corretamente os campos obrigatórios.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            setErro('Informe um e-mail válido.');
            return;
        }

        if (funcionarios.some(f => f.id !== form.id &&
            f.email.toLowerCase() === form.email.trim().toLowerCase())) {
            setErro('Este e-mail já está cadastrado.');
            return;
        }

        if (funcionarios.some(f => f.id !== form.id &&
            f.matricula === form.matricula.trim())) {
            setErro('Esta matrícula já está cadastrada.');
            return;
        }

        const anterior = funcionarios.find(f => f.id === form.id);

        if (anterior?.ativo && anterior.perfil === 'ADMIN' &&
            form.perfil !== 'ADMIN' && administradores.length <= 1) {
            setErro('O sistema precisa manter um administrador ativo.');
            return;
        }

        setFuncionarios(atuais => atuais.map(f =>
            f.id === form.id ? {
                ...form,
                nome: form.nome.trim(),
                email: form.email.trim().toLowerCase(),
                matricula: form.matricula.trim()
            } : f
        ));

        setForm(null);
    }

    function alterarStatus(f: Funcionario) {
        if (f.ativo && f.perfil === 'ADMIN' &&
            administradores.length <= 1) {
            window.alert('Não é possível desativar o último administrador.');
            return;
        }

        const acao = f.ativo ? 'Desativar' : 'Ativar';

        if (!window.confirm(`${acao} a conta de ${f.nome}?`)) return;

        setFuncionarios(atuais => atuais.map(item =>
            item.id === f.id ? { ...item, ativo: !item.ativo } : item
        ));
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Gerenciamento de funcionários
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Gerencie a equipe, contas e permissões da TechFix.
                    </p>
                </div>
                <Link to="/admin/funcionarios/cadastro" className={botao}>
                    <UserPlus size={20} /> Novo funcionário
                </Link>
            </div>

            {/* INDICADORES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <CardIndicador titulo="Total de funcionários"
                    valor={funcionarios.length} icone={Users} cor="azul" />
                <CardIndicador titulo="Funcionários ativos"
                    valor={ativos.length} icone={CheckCircle} cor="verde" />
                <CardIndicador titulo="Administradores ativos"
                    valor={administradores.length} icone={ShieldCheck} cor="roxo" />
                <CardIndicador titulo="Operadores ativos"
                    valor={operadores.length} icone={UserRound} cor="amarelo" />
            </div>

            {/* FILTROS */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">
                    <div className="relative flex-1 min-w-48">
                        <Search size={19}
                            className="absolute left-3 top-3 text-slate-400" />
                        <input value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            placeholder="Pesquisar nome, e-mail ou matrícula..."
                            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500" />
                    </div>
                    <select value={perfil}
                        onChange={e => setPerfil(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm">
                        <option value="">Todos os perfis</option>
                        <option value="ADMIN">Administrador</option>
                        <option value="OPERADOR">Operador</option>
                    </select>
                    <select value={status}
                        onChange={e => setStatus(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm">
                        <option value="">Todos os status</option>
                        <option value="ativo">Ativo</option>
                        <option value="inativo">Inativo</option>
                    </select>
                </div>

                {/* TABELA */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {['Matrícula', 'Funcionário', 'Telefone',
                                    'Perfil', 'Cadastro', 'Status', 'Ações']
                                    .map(t => <th key={t} className="p-4">{t}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.map(f => (
                                <tr key={f.id}
                                    className="border-t border-slate-100 hover:bg-slate-50">
                                    <td className="p-4 font-semibold text-blue-600">
                                        {f.matricula}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-50 text-blue-600 p-3 rounded-full">
                                                <UserRound size={20} />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-800">{f.nome}</p>
                                                <p className="text-xs text-slate-500">{f.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">{f.telefone}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            f.perfil === 'ADMIN'
                                                ? 'bg-purple-50 text-purple-700'
                                                : 'bg-blue-50 text-blue-700'
                                        }`}>
                                            {f.perfil === 'ADMIN' ? 'Administrador' : 'Operador'}
                                        </span>
                                    </td>
                                    <td className="p-4">{f.dataCadastro}</td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                            f.ativo ? 'bg-green-50 text-green-700'
                                                : 'bg-red-50 text-red-600'
                                        }`}>
                                            {f.ativo ? 'Ativo' : 'Inativo'}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button title="Editar funcionário"
                                                onClick={() => editar(f)}
                                                className="p-2 bg-amber-50 text-amber-600 rounded-lg cursor-pointer">
                                                <Pencil size={18} />
                                            </button>
                                            <button title={f.ativo ? 'Desativar' : 'Ativar'}
                                                onClick={() => alterarStatus(f)}
                                                className={`p-2 rounded-lg cursor-pointer ${
                                                    f.ativo ? 'bg-red-50 text-red-600'
                                                        : 'bg-green-50 text-green-600'
                                                }`}>
                                                {f.ativo ? <Ban size={18} /> : <CheckCircle size={18} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtrados.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-14 text-center">
                                        <Users size={40} className="mx-auto text-slate-300 mb-4" />
                                        <p className="font-semibold text-slate-600">
                                            Nenhum funcionário encontrado
                                        </p>
                                        <p className="text-sm text-slate-400 mt-2">
                                            Cadastre um funcionário ou altere os filtros.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtrados.length} funcionários encontrados
                </div>
            </section>

            {/* INFORMAÇÕES DE PERMISSÕES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <ShieldCheck size={25} className="text-purple-600 mb-3" />
                    <h3 className="font-bold text-slate-800">Administrador</h3>
                    <p className="text-sm text-slate-500 mt-2">
                        Gerenciamento empresarial, funcionários, produtos,
                        fornecedores, despesas, relatórios e alertas inteligentes.
                    </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <UserRound size={25} className="text-blue-600 mb-3" />
                    <h3 className="font-bold text-slate-800">Operador</h3>
                    <p className="text-sm text-slate-500 mt-2">
                        Atendimento, vendas, clientes, consultas de produtos,
                        estoque, ordens de serviço e orçamentos.
                    </p>
                </div>
            </div>

            {/* EDIÇÃO */}
            {form && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true" aria-label="Editar funcionário"
                        className="bg-white rounded-2xl w-full max-w-xl shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-800">
                                Editar funcionário
                            </h2>
                            <button onClick={() => setForm(null)}
                                aria-label="Fechar" className="text-slate-400 cursor-pointer">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className={label}>Nome completo</label>
                                <input className={input} value={form.nome}
                                    onChange={e => atualizar('nome', e.target.value)} />
                            </div>
                            <div>
                                <label className={label}>Matrícula</label>
                                <input className={input} value={form.matricula}
                                    onChange={e => atualizar('matricula', e.target.value)} />
                            </div>
                            <div>
                                <label className={label}>E-mail</label>
                                <input type="email" className={input} value={form.email}
                                    onChange={e => atualizar('email', e.target.value)} />
                            </div>
                            <div>
                                <label className={label}>Telefone</label>
                                <input type="tel" className={input} value={form.telefone}
                                    onChange={e => atualizar('telefone', e.target.value)} />
                            </div>
                            <div>
                                <label className={label}>Perfil de acesso</label>
                                <select className={input} value={form.perfil}
                                    onChange={e => atualizar('perfil',
                                        e.target.value as Funcionario['perfil'])}>
                                    <option value="ADMIN">Administrador</option>
                                    <option value="OPERADOR">Operador</option>
                                </select>
                            </div>
                            {erro && (
                                <p role="alert" className="bg-red-50 text-red-600 rounded-lg p-4 text-sm">
                                    {erro}
                                </p>
                            )}
                            <div className="flex justify-end gap-3 pt-3">
                                <button onClick={() => setForm(null)}
                                    className="border border-slate-200 rounded-lg px-5 py-3 text-sm cursor-pointer">
                                    Cancelar
                                </button>
                                <button onClick={salvar} className={botao}>
                                    Salvar alterações
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Staff;