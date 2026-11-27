import { useState } from 'react';
import {
    DollarSign, Wallet, TrendingUp, ShoppingCart,
    Download, ChartNoAxesCombined, CalendarDays
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface ProdutoABC {
    id: number;
    nome: string;
    quantidade: number;
    faturamento: number;
    percentual: number;
    acumulado: number;
    classe: 'A' | 'B' | 'C';
}

// Dados simulados até a integração com o Spring Boot
const financeiro = [
    { mes: '2026-06', nome: 'Jun', receita: 15200, despesas: 5200, vendas: 35 },
    { mes: '2026-07', nome: 'Jul', receita: 19800, despesas: 6100, vendas: 42 },
    { mes: '2026-08', nome: 'Ago', receita: 17600, despesas: 5800, vendas: 38 },
    { mes: '2026-09', nome: 'Set', receita: 24100, despesas: 7400, vendas: 49 },
    { mes: '2026-10', nome: 'Out', receita: 25290, despesas: 7800, vendas: 56 },
    { mes: '2026-11', nome: 'Nov', receita: 28450, despesas: 8320, vendas: 62 }
];

const produtosABC: ProdutoABC[] = [
    { id: 1, nome: 'GeForce RTX 5060 Ti', quantidade: 5, faturamento: 14500, percentual: 50.97, acumulado: 50.97, classe: 'A' },
    { id: 2, nome: 'AMD Ryzen 7 5700X', quantidade: 8, faturamento: 8000, percentual: 28.12, acumulado: 79.09, classe: 'A' },
    { id: 3, nome: 'Kingston Fury 16GB', quantidade: 10, faturamento: 2800, percentual: 9.84, acumulado: 88.93, classe: 'B' },
    { id: 4, nome: 'SSD Kingston 1TB', quantidade: 5, faturamento: 1750, percentual: 6.15, acumulado: 95.08, classe: 'B' },
    { id: 5, nome: 'Fonte Corsair 650W', quantidade: 4, faturamento: 1400, percentual: 4.92, acumulado: 100, classe: 'C' }
];

const cores = {
    A: 'bg-green-50 text-green-700',
    B: 'bg-amber-50 text-amber-700',
    C: 'bg-red-50 text-red-600'
};

function moeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency', currency: 'BRL'
    });
}

function Relatorio() {
    const [aba, setAba] = useState<'financeiro' | 'abc'>('financeiro');
    const [inicio, setInicio] = useState('2026-06');
    const [fim, setFim] = useState('2026-11');
    const [classe, setClasse] = useState('');
    const periodoValido = inicio <= fim;

    const dados = periodoValido
        ? financeiro.filter(f => f.mes >= inicio && f.mes <= fim)
        : [];

    const receita = dados.reduce((s, f) => s + f.receita, 0);
    const despesas = dados.reduce((s, f) => s + f.despesas, 0);
    const resultado = receita - despesas;
    const vendas = dados.reduce((s, f) => s + f.vendas, 0);
    const maximo = Math.max(1, ...dados.map(f => Math.max(f.receita, f.despesas)));

    const abcFiltrada = produtosABC.filter(p => !classe || p.classe === classe);

    function exportarCSV() {
        const linhas = aba === 'financeiro'
            ? [
                ['Mês', 'Faturamento', 'Despesas', 'Resultado', 'Vendas'],
                ...dados.map(f => [
                    f.mes, f.receita, f.despesas,
                    f.receita - f.despesas, f.vendas
                ])
            ]
            : [
                ['Produto', 'Quantidade', 'Faturamento', 'Percentual', 'Acumulado', 'Classe'],
                ...abcFiltrada.map(p => [
                    p.nome, p.quantidade, p.faturamento,
                    p.percentual, p.acumulado, p.classe
                ])
            ];

        const csv = linhas.map(linha =>
            linha.map(valor => `"${String(valor).replace(/"/g, '""')}"`).join(';')
        ).join('\n');

        const blob = new Blob(['\uFEFF', csv], {
            type: 'text/csv;charset=utf-8;'
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `techfix-${aba}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Relatórios gerenciais
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Acompanhe o desempenho financeiro e comercial da TechFix.
                    </p>
                </div>
                <button onClick={exportarCSV}
                    disabled={aba === 'financeiro' && !periodoValido}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer">
                    <Download size={19} /> Exportar CSV
                </button>
            </div>

            {/* ABAS */}
            <div className="flex gap-6 border-b border-slate-200">
                <button onClick={() => setAba('financeiro')}
                    className={`flex items-center gap-2 pb-4 text-sm font-semibold cursor-pointer ${
                        aba === 'financeiro'
                            ? 'border-b-2 border-blue-600 text-blue-600'
                            : 'text-slate-500'
                    }`}>
                    <DollarSign size={19} /> Relatório financeiro
                </button>
                <button onClick={() => setAba('abc')}
                    className={`flex items-center gap-2 pb-4 text-sm font-semibold cursor-pointer ${
                        aba === 'abc'
                            ? 'border-b-2 border-blue-600 text-blue-600'
                            : 'text-slate-500'
                    }`}>
                    <ChartNoAxesCombined size={19} /> Curva ABC
                </button>
            </div>

            {aba === 'financeiro' && (
                <>
                    {/* FILTROS */}
                    <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-end gap-5">
                        <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm pb-3">
                            <CalendarDays size={20} /> Período
                        </div>
                        <div>
                            <label className="block text-xs text-slate-500 mb-2">De</label>
                            <input type="month" value={inicio}
                                onChange={e => setInicio(e.target.value)}
                                className="border border-slate-200 rounded-lg px-4 py-3 text-sm" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-500 mb-2">Até</label>
                            <input type="month" value={fim}
                                onChange={e => setFim(e.target.value)}
                                className="border border-slate-200 rounded-lg px-4 py-3 text-sm" />
                        </div>
                        <button onClick={() => {
                            setInicio('2026-06');
                            setFim('2026-11');
                        }} className="text-blue-600 font-semibold text-sm pb-3 cursor-pointer">
                            Restaurar período
                        </button>
                    </section>

                    {!periodoValido && (
                        <p className="text-red-600 text-sm">
                            O período inicial não pode ser posterior ao final.
                        </p>
                    )}

                    {/* INDICADORES */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                        <CardIndicador titulo="Faturamento"
                            valor={moeda(receita)} icone={DollarSign} cor="verde" />
                        <CardIndicador titulo="Despesas"
                            valor={moeda(despesas)} icone={Wallet} cor="vermelho" />
                        <CardIndicador titulo="Resultado financeiro"
                            valor={moeda(resultado)} icone={TrendingUp}
                            cor={resultado >= 0 ? 'azul' : 'vermelho'} />
                        <CardIndicador titulo="Vendas realizadas"
                            valor={vendas} icone={ShoppingCart} cor="roxo" />
                    </div>

                    {/* GRÁFICO FINANCEIRO */}
                    <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-800">
                            Faturamento x Despesas
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            Comparativo financeiro mensal
                        </p>
                        <div className="flex gap-5 mt-5 text-xs text-slate-600">
                            <span className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded bg-blue-600" />
                                Faturamento
                            </span>
                            <span className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded bg-red-400" />
                                Despesas
                            </span>
                        </div>

                        {dados.length > 0 ? (
                            <div className="flex items-end justify-around gap-4 mt-8 overflow-x-auto">
                                {dados.map(f => (
                                    <div key={f.mes} className="flex-1 min-w-12 text-center">
                                        <div className="h-56 flex items-end justify-center gap-2 border-b border-slate-200">
                                            <div title={moeda(f.receita)}
                                                className="bg-blue-600 rounded-t-md w-9 hover:bg-blue-700"
                                                style={{ height: `${f.receita / maximo * 100}%` }} />
                                            <div title={moeda(f.despesas)}
                                                className="bg-red-400 rounded-t-md w-9 hover:bg-red-500"
                                                style={{ height: `${f.despesas / maximo * 100}%` }} />
                                        </div>
                                        <p className="text-xs text-slate-500 mt-3">{f.nome}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-slate-400 py-16">
                                Nenhum dado disponível neste período.
                            </p>
                        )}
                    </section>

                    {/* TABELA FINANCEIRA */}
                    <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-slate-200">
                            <h2 className="font-bold text-slate-800">Demonstrativo mensal</h2>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        {['Mês', 'Vendas', 'Faturamento', 'Despesas', 'Resultado']
                                            .map(t => <th key={t} className="p-4">{t}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {dados.map(f => (
                                        <tr key={f.mes} className="border-t border-slate-100">
                                            <td className="p-4 font-semibold">{f.nome}</td>
                                            <td className="p-4">{f.vendas}</td>
                                            <td className="p-4 text-green-600 font-semibold">{moeda(f.receita)}</td>
                                            <td className="p-4 text-red-600">{moeda(f.despesas)}</td>
                                            <td className={`p-4 font-bold ${
                                                f.receita >= f.despesas ? 'text-blue-600' : 'text-red-600'
                                            }`}>
                                                {moeda(f.receita - f.despesas)}
                                            </td>
                                        </tr>
                                    ))}
                                    {dados.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="p-10 text-center text-slate-500">
                                                Nenhum registro encontrado.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}

            {aba === 'abc' && (
                <>
                    <section className="bg-white border border-slate-200 rounded-xl p-6">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                                <ChartNoAxesCombined size={26} />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-800">
                                    Classificação inteligente de produtos
                                </h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    Classificação pelo impacto no faturamento.
                                </p>
                            </div>
                        </div>
                        <p className="text-sm text-slate-500 mt-4">
                            Período demonstrativo: Novembro de 2026.
                        </p>
                    </section>

                    {/* CLASSES ABC */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {(['A', 'B', 'C'] as const).map(c => {
                            const itens = produtosABC.filter(p => p.classe === c);
                            const valor = itens.reduce((s, p) => s + p.faturamento, 0);
                            const percentual = itens.reduce((s, p) => s + p.percentual, 0);

                            return (
                                <div key={c} className="bg-white border border-slate-200 rounded-xl p-6">
                                    <span className={`px-3 py-1 rounded-lg font-bold text-sm ${cores[c]}`}>
                                        Classe {c}
                                    </span>
                                    <h3 className="text-3xl font-bold text-slate-800 mt-4">
                                        {percentual.toFixed(2)}%
                                    </h3>
                                    <p className="text-sm text-slate-500 mt-2">
                                        {itens.length} produtos — {moeda(valor)}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-4">
                                        {c === 'A' ? 'Alta prioridade comercial'
                                            : c === 'B' ? 'Prioridade intermediária'
                                            : 'Menor participação no faturamento'}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* GRÁFICO ABC */}
                    <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                        <h2 className="font-bold text-slate-800">
                            Participação no faturamento
                        </h2>
                        <div className="space-y-5 mt-6">
                            {produtosABC.map(p => (
                                <div key={p.id}>
                                    <div className="flex justify-between gap-3 text-sm mb-2">
                                        <span className="font-semibold text-slate-700">{p.nome}</span>
                                        <span className="text-slate-500">{p.percentual.toFixed(2)}%</span>
                                    </div>
                                    <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${
                                            p.classe === 'A' ? 'bg-green-500'
                                                : p.classe === 'B' ? 'bg-amber-400'
                                                : 'bg-red-400'
                                        }`} style={{ width: `${p.percentual}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* TABELA ABC */}
                    <section className="bg-white border border-slate-200 rounded-xl shadow-sm">
                        <div className="p-5 flex flex-wrap justify-between items-center gap-3 border-b border-slate-200">
                            <h2 className="font-bold text-slate-800">Classificação ABC detalhada</h2>
                            <select value={classe}
                                onChange={e => setClasse(e.target.value)}
                                className="border border-slate-200 rounded-lg px-4 py-3 text-sm">
                                <option value="">Todas as classes</option>
                                <option value="A">Classe A</option>
                                <option value="B">Classe B</option>
                                <option value="C">Classe C</option>
                            </select>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        {['Produto', 'Qtd. vendida', 'Faturamento', 'Participação', 'Acumulado', 'Classe']
                                            .map(t => <th key={t} className="p-4">{t}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {abcFiltrada.map(p => (
                                        <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                                            <td className="p-4 font-semibold">{p.nome}</td>
                                            <td className="p-4">{p.quantidade}</td>
                                            <td className="p-4 font-semibold">{moeda(p.faturamento)}</td>
                                            <td className="p-4">{p.percentual.toFixed(2)}%</td>
                                            <td className="p-4">{p.acumulado.toFixed(2)}%</td>
                                            <td className="p-4">
                                                <span className={`px-3 py-1 rounded-lg font-bold ${cores[p.classe]}`}>
                                                    {p.classe}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* EXPLICAÇÃO DA CLASSIFICAÇÃO */}
                    <section className="bg-white border border-slate-200 rounded-xl p-6">
                        <h2 className="font-bold text-slate-800">Como interpretar a Curva ABC?</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-5 text-sm">
                            <div>
                                <h3 className="font-bold text-green-600">Classe A — até 80%</h3>
                                <p className="text-slate-500 mt-2">
                                    Produtos com maior participação acumulada no faturamento.
                                    Merecem atenção prioritária.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-bold text-amber-600">Classe B — até 95%</h3>
                                <p className="text-slate-500 mt-2">
                                    Produtos de importância intermediária.
                                    Exigem acompanhamento regular.
                                </p>
                            </div>
                            <div>
                                <h3 className="font-bold text-red-600">Classe C — restante</h3>
                                <p className="text-slate-500 mt-2">
                                    Produtos com menor participação.
                                    Avaliar demanda e reposição.
                                </p>
                            </div>
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}

export default Relatorio;