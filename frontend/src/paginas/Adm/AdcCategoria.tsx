import { useState } from 'react';
import {
    Layers, Plus, Search, Pencil, Ban,
    CheckCircle, Package, X
} from 'lucide-react';

import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Categoria {
    id: number;
    nome: string;
    descricao: string;
    produtos: number;
    ativo: boolean;
}

const categoriasIniciais: Categoria[] = [
    { id: 1, nome: 'Processadores', descricao: 'Processadores AMD e Intel', produtos: 1, ativo: true },
    { id: 2, nome: 'Placas-mãe', descricao: 'Placas-mãe para computadores', produtos: 0, ativo: true },
    { id: 3, nome: 'Memórias RAM', descricao: 'Memórias DDR4 e DDR5', produtos: 1, ativo: true },
    { id: 4, nome: 'SSD / HD', descricao: 'Dispositivos de armazenamento', produtos: 0, ativo: true },
    { id: 5, nome: 'Placas de vídeo', descricao: 'Placas de vídeo AMD e NVIDIA', produtos: 1, ativo: true },
    { id: 6, nome: 'Gabinetes', descricao: 'Gabinetes para computadores', produtos: 0, ativo: true },
    { id: 7, nome: 'Fontes', descricao: 'Fontes de alimentação', produtos: 0, ativo: true },
    { id: 8, nome: 'Coolers e Water Coolers', descricao: 'Sistemas de refrigeração', produtos: 0, ativo: true },
    { id: 9, nome: 'Mouses', descricao: 'Mouses gamers e convencionais', produtos: 0, ativo: true },
    { id: 10, nome: 'Teclados', descricao: 'Teclados mecânicos e convencionais', produtos: 0, ativo: true },
    { id: 11, nome: 'Headsets', descricao: 'Equipamentos de áudio', produtos: 0, ativo: true },
    { id: 12, nome: 'Monitores Gamer', descricao: 'Monitores de alto desempenho', produtos: 0, ativo: true },
    { id: 13, nome: 'Monitores convencionais', descricao: 'Monitores para uso cotidiano', produtos: 0, ativo: true }
];

function AdcCategoria() {

    const [categorias, setCategorias] = useState(categoriasIniciais);
    const [pesquisa, setPesquisa] = useState('');
    const [statusFiltro, setStatusFiltro] = useState('');
    const [modalAberto, setModalAberto] = useState(false);
    const [editando, setEditando] = useState<number | null>(null);
    const [nome, setNome] = useState('');
    const [descricao, setDescricao] = useState('');
    const [erro, setErro] = useState('');

    const estiloInput =
        'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';

    const ativos = categorias.filter(c => c.ativo).length;

    const totalProdutos = categorias.reduce(
        (total, categoria) => total + categoria.produtos, 0
    );

    const filtradas = categorias.filter(categoria =>
        categoria.nome.toLowerCase().includes(pesquisa.toLowerCase().trim()) &&
        (
            !statusFiltro ||
            (statusFiltro === 'ativo' && categoria.ativo) ||
            (statusFiltro === 'inativo' && !categoria.ativo)
        )
    );

    function abrirCadastro() {
        setEditando(null);
        setNome('');
        setDescricao('');
        setErro('');
        setModalAberto(true);
    }

    function abrirEdicao(categoria: Categoria) {
        setEditando(categoria.id);
        setNome(categoria.nome);
        setDescricao(categoria.descricao);
        setErro('');
        setModalAberto(true);
    }

    function fecharModal() {
        setModalAberto(false);
        setErro('');
    }

    function salvarCategoria() {

        setErro('');

        if (!nome.trim() || !descricao.trim()) {
            setErro('Preencha todos os campos obrigatórios.');
            return;
        }

        const duplicada = categorias.some(categoria =>
            categoria.nome.toLowerCase() === nome.trim().toLowerCase() &&
            categoria.id !== editando
        );

        if (duplicada) {
            setErro('Já existe uma categoria com esse nome.');
            return;
        }

        if (editando !== null) {

            setCategorias(atuais =>
                atuais.map(categoria =>
                    categoria.id === editando
                        ? {
                            ...categoria,
                            nome: nome.trim(),
                            descricao: descricao.trim()
                        }
                        : categoria
                )
            );

        } else {

            setCategorias(atuais => [
                ...atuais,
                {
                    id: Math.max(0, ...atuais.map(c => c.id)) + 1,
                    nome: nome.trim(),
                    descricao: descricao.trim(),
                    produtos: 0,
                    ativo: true
                }
            ]);
        }

        fecharModal();
    }

    function alterarStatus(categoria: Categoria) {

        if (categoria.ativo && categoria.produtos > 0) {
            window.alert(
                'Não é possível inativar uma categoria com produtos vinculados.'
            );
            return;
        }

        const acao = categoria.ativo ? 'inativar' : 'reativar';

        if (!window.confirm(`Deseja ${acao} ${categoria.nome}?`)) {
            return;
        }

        setCategorias(atuais =>
            atuais.map(item =>
                item.id === categoria.id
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
                        Gerenciamento de categorias
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Organize os produtos da TechFix por categorias.
                    </p>
                </div>

                <button
                    onClick={abrirCadastro}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer"
                >
                    <Plus size={20} />
                    Nova categoria
                </button>

            </div>

            {/* INDICADORES */}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

                <CardIndicador
                    titulo="Total de categorias"
                    valor={categorias.length}
                    icone={Layers}
                    cor="azul"
                />

                <CardIndicador
                    titulo="Categorias ativas"
                    valor={ativos}
                    icone={CheckCircle}
                    cor="verde"
                />

                <CardIndicador
                    titulo="Produtos vinculados"
                    valor={totalProdutos}
                    icone={Package}
                    cor="roxo"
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
                            type="search"
                            placeholder="Pesquisar categoria..."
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
                        <option value="ativo">Ativas</option>
                        <option value="inativo">Inativas</option>
                    </select>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-slate-50 text-slate-500">

                            <tr>
                                <th className="p-4">ID</th>
                                <th className="p-4">Categoria</th>
                                <th className="p-4">Descrição</th>
                                <th className="p-4">Produtos</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Ações</th>
                            </tr>

                        </thead>

                        <tbody>

                            {filtradas.map(categoria => (

                                <tr
                                    key={categoria.id}
                                    className="border-t border-slate-100 hover:bg-slate-50"
                                >

                                    <td className="p-4 text-slate-500">
                                        #{categoria.id}
                                    </td>

                                    <td className="p-4 font-semibold text-slate-800">

                                        <div className="flex items-center gap-3">

                                            <div className="bg-blue-50 text-blue-600 p-2 rounded-lg">
                                                <Layers size={19} />
                                            </div>

                                            {categoria.nome}

                                        </div>

                                    </td>

                                    <td className="p-4 text-slate-500">
                                        {categoria.descricao}
                                    </td>

                                    <td className="p-4 font-semibold text-slate-700">
                                        {categoria.produtos}
                                    </td>

                                    <td className="p-4">

                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            categoria.ativo
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}>
                                            {categoria.ativo ? 'Ativa' : 'Inativa'}
                                        </span>

                                    </td>

                                    <td className="p-4">

                                        <div className="flex gap-2">

                                            <button
                                                title="Editar categoria"
                                                aria-label={`Editar ${categoria.nome}`}
                                                onClick={() => abrirEdicao(categoria)}
                                                className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg cursor-pointer"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                title={categoria.ativo ? 'Inativar' : 'Reativar'}
                                                aria-label={`${categoria.ativo ? 'Inativar' : 'Reativar'} ${categoria.nome}`}
                                                onClick={() => alterarStatus(categoria)}
                                                className={`p-2 rounded-lg cursor-pointer ${
                                                    categoria.ativo
                                                        ? 'bg-red-50 text-red-600'
                                                        : 'bg-green-50 text-green-600'
                                                }`}
                                            >

                                                {categoria.ativo
                                                    ? <Ban size={17} />
                                                    : <CheckCircle size={17} />}

                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {filtradas.length === 0 && (

                                <tr>
                                    <td colSpan={6} className="p-12 text-center text-slate-500">
                                        Nenhuma categoria encontrada.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtradas.length} categorias encontradas
                </div>

            </section>

            {/* MODAL */}

            {modalAberto && (

                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="titulo-categoria"
                        className="bg-white rounded-2xl w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto"
                    >

                        <div className="flex justify-between items-center p-6 border-b border-slate-200">

                            <h2 id="titulo-categoria" className="text-xl font-bold text-slate-800">

                                {editando !== null
                                    ? 'Editar categoria'
                                    : 'Cadastrar categoria'}

                            </h2>

                            <button
                                onClick={fecharModal}
                                aria-label="Fechar"
                                className="text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                                <X size={24} />
                            </button>

                        </div>

                        <form
                            onSubmit={e => {
                                e.preventDefault();
                                salvarCategoria();
                            }}
                            className="p-6 space-y-5"
                        >

                            <div>

                                <label htmlFor="nome-categoria" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Nome da categoria
                                </label>

                                <input
                                    id="nome-categoria"
                                    required
                                    placeholder="Ex: Processadores"
                                    value={nome}
                                    onChange={e => setNome(e.target.value)}
                                    className={estiloInput}
                                />

                            </div>

                            <div>

                                <label htmlFor="descricao-categoria" className="block text-sm font-semibold text-slate-700 mb-2">
                                    Descrição
                                </label>

                                <textarea
                                    id="descricao-categoria"
                                    required
                                    rows={4}
                                    placeholder="Descreva a categoria..."
                                    value={descricao}
                                    onChange={e => setDescricao(e.target.value)}
                                    className={estiloInput}
                                />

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
                                    Salvar categoria
                                </button>

                            </div>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default AdcCategoria;