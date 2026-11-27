import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Bell, TriangleAlert, PackageX, Package,
    Search, ArrowRight, CheckCircle, BrainCircuit
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Produto {
    id: number;
    nome: string;
    categoria: string;
    estoque: number;
    estoqueMinimo: number;
}

// Dados demonstrativos até a integração com o backend
const produtos: Produto[] = [
    { id: 1, nome: 'GeForce RTX 5060 Ti', categoria: 'Placas de vídeo', estoque: 2, estoqueMinimo: 5 },
    { id: 2, nome: 'AMD Ryzen 7 5700X', categoria: 'Processadores', estoque: 3, estoqueMinimo: 5 },
    { id: 3, nome: 'SSD Kingston 1TB', categoria: 'SSD / HD', estoque: 1, estoqueMinimo: 4 },
    { id: 4, nome: 'Kingston Fury 16GB', categoria: 'Memórias RAM', estoque: 4, estoqueMinimo: 5 },
    { id: 5, nome: 'Fonte Corsair 650W', categoria: 'Fontes', estoque: 2, estoqueMinimo: 3 },
    { id: 6, nome: 'Gabinete Gamer RGB', categoria: 'Gabinetes', estoque: 0, estoqueMinimo: 4 }
];

function Alertas() {
    const [pesquisa, setPesquisa] = useState('');
    const [prioridade, setPrioridade] = useState('');

    const alertas = produtos.filter(p => p.estoque <= p.estoqueMinimo);
    const criticos = alertas.filter(p => p.estoque === 0);
    const estoqueBaixo = alertas.filter(p => p.estoque > 0);

    const reposicao = alertas.reduce((total, p) =>
        total + Math.max(0, p.estoqueMinimo + 1 - p.estoque), 0
    );

    const filtrados = alertas.filter(p =>
        `${p.nome} ${p.categoria}`.toLowerCase()
            .includes(pesquisa.toLowerCase().trim()) &&
        (!prioridade || (
            prioridade === 'critico'
                ? p.estoque === 0
                : p.estoque > 0
        ))
    ).sort((a, b) =>
        a.estoque / Math.max(1, a.estoqueMinimo) -
        b.estoque / Math.max(1, b.estoqueMinimo)
    );

    return (
        <div className="space-y-6">
            {/* CABEÇALHO */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Alertas inteligentes
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Monitore o estoque e identifique necessidades de reposição.
                    </p>
                </div>
                <Link to="/admin/estoque"
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold">
                    <Package size={20} /> Gerenciar estoque
                </Link>
            </div>

            {/* INDICADORES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <CardIndicador
                    titulo="Alertas ativos"
                    valor={alertas.length}
                    icone={Bell}
                    cor="azul"
                />
                <CardIndicador
                    titulo="Produtos esgotados"
                    valor={criticos.length}
                    icone={PackageX}
                    cor="vermelho"
                />
                <CardIndicador
                    titulo="Estoque baixo"
                    valor={estoqueBaixo.length}
                    icone={TriangleAlert}
                    cor="amarelo"
                />
                <CardIndicador
                    titulo="Unidades para reposição"
                    valor={reposicao}
                    icone={Package}
                    cor="roxo"
                />
            </div>

            {/* ANÁLISE INTELIGENTE */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-start gap-4">
                    <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                        <BrainCircuit size={28} />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-800">
                            Análise inteligente de estoque
                        </h2>
                        <p className="text-sm text-slate-500 mt-2">
                            O sistema identifica produtos cujo estoque atual
                            é menor ou igual ao estoque mínimo estabelecido.
                        </p>
                        <p className="text-sm font-semibold text-blue-600 mt-3">
                            {alertas.length > 0
                                ? `Recomendação: repor pelo menos ${reposicao} unidades distribuídas entre ${alertas.length} produtos.`
                                : 'Todos os produtos estão acima do estoque mínimo.'}
                        </p>
                    </div>
                </div>
            </section>

            {/* FILTROS */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">
                    <div className="relative flex-1 min-w-48">
                        <Search size={19}
                            className="absolute left-3 top-3 text-slate-400" />
                        <input
                            value={pesquisa}
                            onChange={e => setPesquisa(e.target.value)}
                            placeholder="Pesquisar produto ou categoria..."
                            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"
                        />
                    </div>
                    <select
                        value={prioridade}
                        onChange={e => setPrioridade(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm">
                        <option value="">Todas as prioridades</option>
                        <option value="critico">Crítico — Esgotado</option>
                        <option value="baixo">Atenção — Estoque baixo</option>
                    </select>
                </div>

                {/* LISTAGEM */}
                <div className="divide-y divide-slate-100">
                    {filtrados.map(p => {
                        const critico = p.estoque === 0;
                        const quantidade = Math.max(
                            0, p.estoqueMinimo + 1 - p.estoque
                        );
                        const percentual = Math.min(
                            100, p.estoque / Math.max(1, p.estoqueMinimo) * 100
                        );

                        return (
                            <div key={p.id} className="p-6 hover:bg-slate-50">
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="flex items-start gap-4">
                                        <div className={`p-3 rounded-xl ${
                                            critico
                                                ? 'bg-red-50 text-red-600'
                                                : 'bg-amber-50 text-amber-600'
                                        }`}>
                                            {critico
                                                ? <PackageX size={25} />
                                                : <TriangleAlert size={25} />}
                                        </div>
                                        <div>
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                                critico
                                                    ? 'bg-red-50 text-red-700'
                                                    : 'bg-amber-50 text-amber-700'
                                            }`}>
                                                {critico ? 'CRÍTICO' : 'ATENÇÃO'}
                                            </span>
                                            <h3 className="font-bold text-slate-800 mt-3">
                                                {p.nome}
                                            </h3>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {p.categoria}
                                            </p>
                                            <p className="text-sm text-slate-500 mt-2">
                                                {critico
                                                    ? 'Produto indisponível. Reposição prioritária.'
                                                    : 'Produto atingiu ou está abaixo do estoque mínimo.'}
                                            </p>
                                        </div>
                                    </div>
                                    <Link to="/admin/estoque"
                                        className="flex items-center gap-2 text-blue-600 font-semibold text-sm">
                                        Ver estoque <ArrowRight size={17} />
                                    </Link>
                                </div>

                                <div className="grid grid-cols-3 gap-4 mt-6">
                                    <div className="bg-slate-50 rounded-lg p-4">
                                        <p className="text-xs text-slate-500">
                                            Estoque atual
                                        </p>
                                        <p className={`text-xl font-bold mt-1 ${
                                            critico ? 'text-red-600' : 'text-amber-600'
                                        }`}>
                                            {p.estoque}
                                        </p>
                                    </div>
                                    <div className="bg-slate-50 rounded-lg p-4">
                                        <p className="text-xs text-slate-500">
                                            Estoque mínimo
                                        </p>
                                        <p className="text-xl font-bold text-slate-800 mt-1">
                                            {p.estoqueMinimo}
                                        </p>
                                    </div>
                                    <div className="bg-blue-50 rounded-lg p-4">
                                        <p className="text-xs text-blue-600">
                                            Reposição sugerida
                                        </p>
                                        <p className="text-xl font-bold text-blue-700 mt-1">
                                            +{quantidade}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5">
                                    <div className="flex justify-between text-xs text-slate-500 mb-2">
                                        <span>Nível de estoque em relação ao mínimo</span>
                                        <span>{percentual.toFixed(0)}%</span>
                                    </div>
                                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${
                                                critico ? 'bg-red-500' : 'bg-amber-400'
                                            }`}
                                            style={{ width: `${percentual}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {filtrados.length === 0 && (
                        <div className="p-14 text-center">
                            <CheckCircle size={42}
                                className="mx-auto text-green-500 mb-4" />
                            <h3 className="font-bold text-slate-700">
                                Nenhum alerta encontrado
                            </h3>
                            <p className="text-sm text-slate-500 mt-2">
                                Não existem alertas correspondentes aos filtros.
                            </p>
                        </div>
                    )}
                </div>

                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtrados.length} alertas encontrados
                </div>
            </section>

            {/* REGRAS DO SISTEMA */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="font-bold text-slate-800">
                    Critérios de classificação
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
                    <div className="bg-red-50 rounded-xl p-5">
                        <PackageX size={24} className="text-red-600 mb-3" />
                        <h3 className="font-bold text-red-700">Crítico</h3>
                        <p className="text-sm text-red-600 mt-2">
                            Estoque igual a zero. Reposição prioritária.
                        </p>
                    </div>
                    <div className="bg-amber-50 rounded-xl p-5">
                        <TriangleAlert size={24} className="text-amber-600 mb-3" />
                        <h3 className="font-bold text-amber-700">Atenção</h3>
                        <p className="text-sm text-amber-600 mt-2">
                            Estoque positivo, mas menor ou igual ao mínimo.
                        </p>
                    </div>
                    <div className="bg-green-50 rounded-xl p-5">
                        <CheckCircle size={24} className="text-green-600 mb-3" />
                        <h3 className="font-bold text-green-700">Normal</h3>
                        <p className="text-sm text-green-600 mt-2">
                            Estoque acima da quantidade mínima.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Alertas;