import { Link } from 'react-router-dom';
import {
    ShoppingCart,
    Wrench,
    ClipboardList,
    Package,
    UserPlus,
    ArrowRight,
    Clock,
    Inbox
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';
import { useAtendimentos } from '../../services/atendimentoService';

function Dashboard() {
    const atendimentos = useAtendimentos();

    const pendentes = atendimentos.filter(
        atendimento => atendimento.status === 'Pendente'
    );

    const aceitos = atendimentos.filter(
        atendimento => atendimento.status === 'Aceito'
    );

    const recusados = atendimentos.filter(
        atendimento => atendimento.status === 'Recusado'
    );

    const atalhos = [
        {
            titulo: 'Nova venda',
            descricao: 'Registrar uma venda de produtos',
            icone: ShoppingCart,
            rota: '/operador/vendas/nova'
        },
        {
            titulo: 'Novo cliente',
            descricao: 'Cadastrar um cliente no sistema',
            icone: UserPlus,
            rota: '/operador/clientes?acao=novo'
        },
        {
            titulo: 'Ordem de serviço',
            descricao: 'Registrar um atendimento técnico',
            icone: Wrench,
            rota: '/operador/servicos?acao=novo'
        },
        {
            titulo: 'Novo orçamento',
            descricao: 'Criar um orçamento para o cliente',
            icone: ClipboardList,
            rota: '/operador/orcamentos?acao=novo'
        }
    ];

    // Ordens de serviço armazenadas localmente
    interface OrdemServico {
        id: number;
        cliente: string;
        equipamento: string;
        problema: string;
        entrada: string;
        status: string;
    }

    function carregarOrdens(): OrdemServico[] {
        try {
            const dados = JSON.parse(
                localStorage.getItem('techfix_ordens_servico') || '[]'
            );

            return Array.isArray(dados) ? dados : [];
        } catch {
            return [];
        }
    }

    const ordens = carregarOrdens();

    const servicos = [...ordens]
        .sort((a, b) => b.id - a.id)
        .slice(0, 5);

    // Estoque simulado até a integração
    const produtos = [
        { id: 1, nome: 'GeForce RTX 5060 Ti', estoque: 2 },
        { id: 2, nome: 'AMD Ryzen 7 5700X', estoque: 3 },
        { id: 3, nome: 'SSD Kingston 1TB', estoque: 1 },
        { id: 4, nome: 'Kingston Fury 16GB', estoque: 4 },
        { id: 5, nome: 'Fonte Corsair 650W', estoque: 2 }
    ];

    function formatarData(data: string) {
        if (!data) return '—';

        const valor = new Date(
            data.length === 10 ? `${data}T12:00:00` : data
        );

        return Number.isNaN(valor.getTime())
            ? data
            : valor.toLocaleDateString('pt-BR');
    }

    function corStatus(status: string) {
        switch (status) {
            case 'Entregue':
            case 'Pronto para retirada':
                return 'bg-green-50 text-green-600';

            case 'Em manutenção':
            case 'Em diagnóstico':
                return 'bg-blue-50 text-blue-600';

            case 'Recebido':
            case 'Aguardando aprovação':
            case 'Aguardando peças':
                return 'bg-amber-50 text-amber-600';

            case 'Cancelado':
                return 'bg-red-50 text-red-600';

            default:
                return 'bg-slate-100 text-slate-600';
        }
    }

    return (
        <div className="space-y-7">

            {/* Apresentação */}
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Painel operacional
                    </h1>

                    <p className="text-sm text-slate-500 mt-2">
                        Gerencie vendas, clientes e atendimentos da empresa.
                    </p>
                </div>

                <Link
                    to="/operador/vendas/nova"
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold text-sm transition-colors"
                >
                    <ShoppingCart size={20} />
                    Nova venda
                </Link>
            </section>

            {/* Indicadores principais */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                <CardIndicador
                    titulo="Vendas de hoje"
                    valor={12}
                    icone={ShoppingCart}
                    descricao="Vendas registradas hoje"
                    cor="azul"
                />

                <Link
                    to="/operador/servicos?aba=solicitacoes"
                    className="block rounded-xl hover:shadow-md transition-all"
                >
                    <CardIndicador
                        titulo="Serviços pendentes"
                        valor={pendentes.length}
                        icone={Wrench}
                        descricao="Solicitações aguardando atendimento"
                        cor="amarelo"
                    />
                </Link>

                <CardIndicador
                    titulo="Orçamentos abertos"
                    valor={5}
                    icone={ClipboardList}
                    descricao="Aguardando aprovação"
                    cor="roxo"
                />

                <CardIndicador
                    titulo="Estoque baixo"
                    valor={produtos.length}
                    icone={Package}
                    descricao="Produtos com estoque crítico"
                    cor="vermelho"
                />
            </section>

            {/* Solicitações recebidas pelo site */}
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
                                Atendimentos solicitados pelos clientes no site.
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
                            to="/operador/servicos?aba=solicitacoes"
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold transition-colors"
                        >
                            Ver solicitações
                            <ArrowRight size={18} />
                        </Link>

                    </div>
                </div>

                {pendentes.length > 0 ? (

                    <div className="mt-6 divide-y divide-slate-100">

                        {pendentes.slice(0, 3).map(atendimento => (

                            <div
                                key={atendimento.id}
                                className="flex flex-wrap items-center justify-between gap-3 py-4"
                            >

                                <div>
                                    <p className="text-sm font-semibold text-slate-800">
                                        {atendimento.nome}
                                    </p>

                                    <p className="text-xs text-slate-500 mt-1">
                                        {atendimento.servico} — {atendimento.equipamento}
                                    </p>

                                    <p className="text-xs text-slate-400 mt-1">
                                        {formatarData(atendimento.data)}
                                    </p>
                                </div>

                                <span className="bg-amber-50 text-amber-600 px-3 py-2 rounded-lg text-xs font-semibold">
                                    Pendente
                                </span>

                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="bg-slate-50 rounded-lg p-4 mt-5 text-sm text-slate-500">
                        Nenhuma solicitação aguardando atendimento.
                    </div>

                )}

            </section>

            {/* Ações rápidas */}
            <section>

                <h2 className="text-lg font-bold text-slate-800 mb-4">
                    Ações rápidas
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

                    {atalhos.map((atalho, index) => (

                        <Link
                            key={atalho.rota}
                            to={atalho.rota}
                            className={`rounded-xl p-6 border transition-all duration-150 hover:shadow-md flex flex-col items-start ${
                                index === 0
                                    ? 'bg-blue-600 border-blue-600 hover:bg-blue-700 text-white'
                                    : 'bg-white border-slate-200 hover:border-blue-500 text-slate-800'
                            }`}
                        >

                            <div className={`p-3 rounded-xl ${
                                index === 0
                                    ? 'bg-white/20 text-white'
                                    : 'bg-blue-50 text-blue-600'
                            }`}>
                                <atalho.icone size={26} />
                            </div>

                            <h3 className="font-bold mt-4">
                                {atalho.titulo}
                            </h3>

                            <p className={`text-xs leading-relaxed mt-2 ${
                                index === 0
                                    ? 'text-blue-100'
                                    : 'text-slate-500'
                            }`}>
                                {atalho.descricao}
                            </p>

                            <ArrowRight
                                size={19}
                                className="mt-5"
                            />

                        </Link>

                    ))}

                </div>

            </section>

            {/* Ordens de serviço recentes */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">

                <div className="flex flex-wrap items-center justify-between gap-4 p-6">

                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Ordens de serviço recentes
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            Acompanhe os últimos atendimentos técnicos.
                        </p>
                    </div>

                    <Link
                        to="/operador/servicos"
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                        Ver todas
                        <ArrowRight size={17} />
                    </Link>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left text-sm whitespace-nowrap">

                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                <th className="px-6 py-4 font-medium">Ordem</th>
                                <th className="px-6 py-4 font-medium">Cliente</th>
                                <th className="px-6 py-4 font-medium">Equipamento</th>
                                <th className="px-6 py-4 font-medium">Data</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {servicos.length === 0 ? (

                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center text-slate-500 py-12"
                                    >
                                        Nenhuma ordem de serviço registrada.
                                    </td>
                                </tr>

                            ) : (

                                servicos.map(servico => (

                                    <tr
                                        key={servico.id}
                                        className="hover:bg-slate-50"
                                    >

                                        <td className="px-6 py-4 font-semibold text-slate-800">
                                            #{String(servico.id).padStart(5, '0')}
                                        </td>

                                        <td className="px-6 py-4 text-slate-600">
                                            {servico.cliente}
                                        </td>

                                        <td className="px-6 py-4 text-slate-600">
                                            {servico.equipamento}
                                        </td>

                                        <td className="px-6 py-4 text-slate-500">
                                            {formatarData(servico.entrada)}
                                        </td>

                                        <td className="px-6 py-4">

                                            <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                                                corStatus(servico.status)
                                            }`}>
                                                {servico.status}
                                            </span>

                                        </td>

                                    </tr>

                                ))

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* Estoque e atendimento */}
            <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Estoque baixo */}
                <article className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                    <div className="flex items-center gap-3">

                        <Package
                            size={23}
                            className="text-amber-500"
                        />

                        <h2 className="text-lg font-bold text-slate-800">
                            Produtos com estoque baixo
                        </h2>

                    </div>

                    <div className="divide-y divide-slate-100 mt-4">

                        {produtos.map(produto => (

                            <div
                                key={produto.id}
                                className="flex items-center justify-between gap-3 py-4"
                            >

                                <p className="text-sm font-medium text-slate-700">
                                    {produto.nome}
                                </p>

                                <span className="text-red-600 bg-red-50 rounded-lg px-3 py-2 text-xs font-semibold">
                                    {produto.estoque} un.
                                </span>

                            </div>

                        ))}

                    </div>

                    <Link
                        to="/operador/estoque"
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 mt-5"
                    >
                        Consultar estoque
                        <ArrowRight size={17} />
                    </Link>

                </article>

                {/* Resumo das solicitações */}
                <article className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">

                    <div className="flex items-center gap-3">

                        <Clock
                            size={23}
                            className="text-blue-600"
                        />

                        <h2 className="text-lg font-bold text-slate-800">
                            Resumo das solicitações
                        </h2>

                    </div>

                    <div className="space-y-4 mt-6">

                        <div className="bg-amber-50 rounded-xl p-5 flex items-center justify-between">

                            <span className="text-sm font-medium text-amber-700">
                                Solicitações pendentes
                            </span>

                            <strong className="text-2xl text-amber-600">
                                {pendentes.length}
                            </strong>

                        </div>

                        <div className="bg-green-50 rounded-xl p-5 flex items-center justify-between">

                            <span className="text-sm font-medium text-green-700">
                                Solicitações aceitas
                            </span>

                            <strong className="text-2xl text-green-600">
                                {aceitos.length}
                            </strong>

                        </div>

                        <div className="bg-red-50 rounded-xl p-5 flex items-center justify-between">

                            <span className="text-sm font-medium text-red-700">
                                Solicitações recusadas
                            </span>

                            <strong className="text-2xl text-red-600">
                                {recusados.length}
                            </strong>

                        </div>

                        <div className="bg-blue-50 rounded-xl p-5 flex items-center justify-between">

                            <span className="text-sm font-medium text-blue-700">
                                Ordens de serviço registradas
                            </span>

                            <strong className="text-2xl text-blue-600">
                                {ordens.length}
                            </strong>

                        </div>

                    </div>

                    <Link
                        to="/operador/servicos?aba=solicitacoes"
                        className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 mt-5"
                    >
                        Gerenciar solicitações
                        <ArrowRight size={17} />
                    </Link>

                </article>

            </section>

        </div>
    );
}

export default Dashboard;