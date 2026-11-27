import { Link } from 'react-router-dom';
import {
    DollarSign,
    Wallet,
    ShoppingCart,
    Package,
    TriangleAlert,
    ArrowRight,
    UserPlus,
    Plus,
    ChartNoAxesCombined,
    TrendingUp,
    Inbox
} from 'lucide-react';

import CardIndicador from '../../componentes/Corporativo/CardIndicador';
import { useAtendimentos } from '../../services/atendimentoService';

function Dashboard() {
    const atendimentos = useAtendimentos();

    const pendentes = atendimentos.filter(
        atendimento => atendimento.status === 'Pendente'
    );

    // Dados financeiros simulados
    const financeiro = [
        { mes: 'Jun', faturamento: 15200, despesas: 5200 },
        { mes: 'Jul', faturamento: 19800, despesas: 6100 },
        { mes: 'Ago', faturamento: 17600, despesas: 5800 },
        { mes: 'Set', faturamento: 24100, despesas: 7400 },
        { mes: 'Out', faturamento: 25290, despesas: 7800 },
        { mes: 'Nov', faturamento: 28450, despesas: 8320 }
    ];

    // Produtos com estoque crítico
    const alertas = [
        { id: 1, nome: 'GeForce RTX 5060 Ti', estoque: 2, minimo: 5 },
        { id: 2, nome: 'AMD Ryzen 7 5700X', estoque: 3, minimo: 5 },
        { id: 3, nome: 'SSD Kingston 1TB', estoque: 1, minimo: 4 },
        { id: 4, nome: 'Kingston Fury 16GB', estoque: 4, minimo: 5 },
        { id: 5, nome: 'Fonte Corsair 650W', estoque: 2, minimo: 3 }
    ];

    // Produtos mais vendidos
    const maisVendidos = [
        { id: 1, nome: 'AMD Ryzen 7 5700X', quantidade: 32 },
        { id: 2, nome: 'Kingston Fury 16GB', quantidade: 27 },
        { id: 3, nome: 'SSD Kingston 1TB', quantidade: 21 }
    ];

    // Últimas vendas
    const vendas = [
        {
            id: '00128',
            cliente: 'Lucas Ferreira',
            data: '24/11/2026',
            valor: 999.90,
            status: 'Concluída'
        },
        {
            id: '00127',
            cliente: 'Pedro Almeida',
            data: '24/11/2026',
            valor: 2899.90,
            status: 'Concluída'
        },
        {
            id: '00126',
            cliente: 'Mariana Costa',
            data: '23/11/2026',
            valor: 279.90,
            status: 'Concluída'
        }
    ];

    // Atalhos administrativos
    const atalhos = [
        {
            nome: 'Cadastrar funcionário',
            rota: '/admin/funcionarios/cadastro',
            icone: UserPlus
        },
        {
            nome: 'Gerenciar produtos',
            rota: '/admin/produtos',
            icone: Package
        },
        {
            nome: 'Registrar despesa',
            rota: '/admin/despesas',
            icone: Plus
        },
        {
            nome: 'Acessar relatórios',
            rota: '/admin/relatorios',
            icone: ChartNoAxesCombined
        }
    ];

    function formatarMoeda(valor: number) {
        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    const mesAtual = financeiro[financeiro.length - 1];
    const mesAnterior = financeiro[financeiro.length - 2];

    const crescimento =
        ((mesAtual.faturamento - mesAnterior.faturamento)
            / mesAnterior.faturamento) * 100;

    const maiorValor = Math.max(
        ...financeiro.map(item =>
            Math.max(item.faturamento, item.despesas)
        )
    );

    const maiorQuantidade = Math.max(
        ...maisVendidos.map(item => item.quantidade)
    );

    return (
        <div className="space-y-7">

            {/* Apresentação */}
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Visão geral
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Acompanhe o desempenho e os indicadores da sua empresa.
                    </p>
                </div>

                <span className="bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium">
                    Novembro de 2026
                </span>
            </section>

            {/* Indicadores principais */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                <CardIndicador
                    titulo="Faturamento mensal"
                    valor={formatarMoeda(mesAtual.faturamento)}
                    icone={DollarSign}
                    descricao={`+${crescimento.toFixed(1)}% em relação ao mês anterior`}
                    cor="verde"
                />

                <CardIndicador
                    titulo="Despesas mensais"
                    valor={formatarMoeda(mesAtual.despesas)}
                    icone={Wallet}
                    descricao="Total de despesas do mês"
                    cor="vermelho"
                />

                <CardIndicador
                    titulo="Vendas realizadas"
                    valor={128}
                    icone={ShoppingCart}
                    descricao="Vendas registradas neste mês"
                    cor="azul"
                />

                <CardIndicador
                    titulo="Estoque crítico"
                    valor={`${alertas.length} produtos`}
                    icone={Package}
                    descricao="Produtos que precisam de reposição"
                    cor="amarelo"
                />
            </section>

            {/* Solicitações de assistência técnica */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-5">

                    <div className="flex items-center gap-4">

                        <div className="bg-blue-50 text-blue-600 p-4 rounded-xl">
                            <Inbox size={28} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Solicitações de assistência técnica
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Acompanhe os atendimentos solicitados pelo site.
                            </p>
                        </div>

                    </div>

                    <div className="flex flex-wrap items-center gap-5">

                        <div className="text-center">
                            <p className={`text-3xl font-bold ${
                                pendentes.length > 0
                                    ? 'text-amber-600'
                                    : 'text-slate-800'
                            }`}>
                                {pendentes.length}
                            </p>

                            <p className="text-xs text-slate-500 mt-1">
                                Pendentes
                            </p>
                        </div>

                        <Link
                            to="/admin/servicos?aba=solicitacoes"
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold transition-colors"
                        >
                            Ver solicitações
                            <ArrowRight size={18} />
                        </Link>

                    </div>

                </div>

                {pendentes.length > 0 && (
                    <div className="flex items-center gap-3 bg-amber-50 text-amber-700 rounded-lg p-4 mt-5 text-sm">

                        <TriangleAlert size={20} className="shrink-0" />

                        <span>
                            {pendentes.length === 1
                                ? 'Existe uma nova solicitação aguardando atendimento.'
                                : `Existem ${pendentes.length} solicitações aguardando atendimento.`
                            }
                        </span>

                    </div>
                )}

            </section>

            {/* Financeiro e estoque */}
            <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                {/* Gráfico financeiro */}
                <article className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                    <div className="flex flex-wrap items-center justify-between gap-4">

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Desempenho financeiro
                            </h2>

                            <p className="text-sm text-slate-500 mt-1">
                                Faturamento e despesas dos últimos seis meses
                            </p>
                        </div>

                        <TrendingUp
                            size={26}
                            className="text-green-600"
                        />

                    </div>

                    {/* Gráfico de barras */}
                    <div className="flex items-end gap-3 sm:gap-6 h-64 mt-8">

                        {financeiro.map(item => (

                            <div
                                key={item.mes}
                                className="flex-1 min-w-0 flex flex-col h-full"
                            >

                                <div className="flex-1 flex items-end justify-center gap-1 sm:gap-2 border-b border-slate-200">

                                    <div
                                        title={formatarMoeda(item.faturamento)}
                                        className="w-2/5 max-w-10 bg-blue-600 hover:bg-blue-700 rounded-t-md transition-colors"
                                        style={{
                                            height: `${item.faturamento / maiorValor * 100}%`
                                        }}
                                    />

                                    <div
                                        title={formatarMoeda(item.despesas)}
                                        className="w-2/5 max-w-10 bg-slate-300 hover:bg-slate-400 rounded-t-md transition-colors"
                                        style={{
                                            height: `${item.despesas / maiorValor * 100}%`
                                        }}
                                    />

                                </div>

                                <span className="text-xs text-slate-500 text-center mt-3">
                                    {item.mes}
                                </span>

                            </div>

                        ))}

                    </div>

                    {/* Legenda */}
                    <div className="flex justify-center flex-wrap gap-6 mt-6">

                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-sm bg-blue-600" />
                            <span className="text-xs text-slate-500">
                                Faturamento
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-sm bg-slate-300" />
                            <span className="text-xs text-slate-500">
                                Despesas
                            </span>
                        </div>

                    </div>

                </article>

                {/* Alertas de estoque */}
                <article className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                    <div className="flex items-center gap-3">

                        <TriangleAlert
                            size={23}
                            className="text-amber-500"
                        />

                        <h2 className="text-lg font-bold text-slate-800">
                            Alertas de estoque
                        </h2>

                    </div>

                    <p className="text-sm text-slate-500 mt-2">
                        Produtos que precisam de atenção.
                    </p>

                    <div className="mt-5 divide-y divide-slate-100">

                        {alertas.map(produto => (

                            <div
                                key={produto.id}
                                className="flex items-center justify-between gap-3 py-4"
                            >

                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        {produto.nome}
                                    </p>

                                    <p className="text-xs text-slate-400 mt-1">
                                        Estoque mínimo: {produto.minimo}
                                    </p>
                                </div>

                                <span className="bg-red-50 text-red-600 text-xs font-semibold px-3 py-2 rounded-lg whitespace-nowrap">
                                    {produto.estoque} un.
                                </span>

                            </div>

                        ))}

                    </div>

                    <Link
                        to="/admin/alertas"
                        className="flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 mt-5"
                    >
                        Ver todos os alertas
                        <ArrowRight size={17} />
                    </Link>

                </article>

            </section>

            {/* Produtos mais vendidos */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                <h2 className="text-lg font-bold text-slate-800">
                    Produtos mais vendidos
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                    Ranking por quantidade vendida no mês
                </p>

                <div className="space-y-5 mt-6">

                    {maisVendidos.map((produto, index) => (

                        <div key={produto.id}>

                            <div className="flex items-center justify-between gap-3 mb-2">

                                <p className="text-sm font-medium text-slate-700">
                                    {index + 1}º — {produto.nome}
                                </p>

                                <span className="text-sm font-semibold text-blue-600">
                                    {produto.quantidade} un.
                                </span>

                            </div>

                            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">

                                <div
                                    className="h-full bg-blue-600 rounded-full"
                                    style={{
                                        width: `${produto.quantidade / maiorQuantidade * 100}%`
                                    }}
                                />

                            </div>

                        </div>

                    ))}

                </div>

            </section>

            {/* Últimas vendas */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-3 p-6">

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Últimas vendas
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            Acompanhe as movimentações recentes.
                        </p>
                    </div>

                    <Link
                        to="/admin/vendas"
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        Ver todas
                        <ArrowRight size={17} />
                    </Link>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-sm text-left whitespace-nowrap">

                        <thead className="bg-slate-50 text-slate-500">

                            <tr>
                                <th className="px-6 py-4 font-medium">Venda</th>
                                <th className="px-6 py-4 font-medium">Cliente</th>
                                <th className="px-6 py-4 font-medium">Data</th>
                                <th className="px-6 py-4 font-medium">Valor</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>

                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {vendas.map(venda => (

                                <tr
                                    key={venda.id}
                                    className="hover:bg-slate-50"
                                >

                                    <td className="px-6 py-4 font-semibold text-slate-800">
                                        #{venda.id}
                                    </td>

                                    <td className="px-6 py-4 text-slate-600">
                                        {venda.cliente}
                                    </td>

                                    <td className="px-6 py-4 text-slate-500">
                                        {venda.data}
                                    </td>

                                    <td className="px-6 py-4 font-semibold text-slate-800">
                                        {formatarMoeda(venda.valor)}
                                    </td>

                                    <td className="px-6 py-4">

                                        <span className="bg-green-50 text-green-600 px-3 py-1.5 rounded-full text-xs font-medium">
                                            {venda.status}
                                        </span>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* Atalhos administrativos */}
            <section>

                <h2 className="text-lg font-bold text-slate-800 mb-4">
                    Acesso rápido
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

                    {atalhos.map(atalho => (

                        <Link
                            key={atalho.rota}
                            to={atalho.rota}
                            className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-3 hover:border-blue-500 hover:shadow-md transition-all"
                        >

                            <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
                                <atalho.icone size={22} />
                            </div>

                            <span className="text-sm font-semibold text-slate-700 flex-1">
                                {atalho.nome}
                            </span>

                            <ArrowRight
                                size={17}
                                className="text-slate-400 shrink-0"
                            />

                        </Link>

                    ))}

                </div>

            </section>

        </div>
    );
}

export default Dashboard;