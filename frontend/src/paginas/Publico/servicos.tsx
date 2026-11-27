import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Wrench, Cpu, Fan, HardDrive, ShieldCheck,
    Monitor, ArrowRight, ClipboardList, Search,
    CheckCircle, Clock, X, Send, Settings
} from 'lucide-react';
import Header from '../../componentes/Header';
import Footer from '../../componentes/Footer';
import { criarAtendimento } from '../../services/atendimentoService';

const servicos = [
    {
        nome: 'Manutenção preventiva',
        descricao: 'Limpeza interna e troca de pasta térmica.',
        icone: Fan
    },
    {
        nome: 'Diagnóstico e reparo',
        descricao: 'Identificação e solução de problemas técnicos.',
        icone: Wrench
    },
    {
        nome: 'Upgrade de hardware',
        descricao: 'Melhore o desempenho do seu computador.',
        icone: Cpu
    },
    {
        nome: 'Formatação e instalação',
        descricao: 'Instalação de sistemas e programas.',
        icone: HardDrive
    },
    {
        nome: 'Montagem de computadores',
        descricao: 'Montagem personalizada de computadores.',
        icone: Monitor
    },
    {
        nome: 'Troca de componentes',
        descricao: 'Substituição de peças e componentes.',
        icone: Settings
    }
];

const etapas = [
    { nome: 'Recebimento', icone: ClipboardList },
    { nome: 'Diagnóstico', icone: Search },
    { nome: 'Manutenção', icone: Wrench },
    { nome: 'Entrega', icone: CheckCircle }
];

const formularioInicial = {
    nome: '',
    email: '',
    telefone: '',
    equipamento: '',
    marca: '',
    modelo: '',
    servico: '',
    problema: ''
};

const input = 'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';

function Servicos() {
    const [modalAberto, setModalAberto] = useState(false);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [mensagem, setMensagem] = useState('');
    const [erro, setErro] = useState('');

    function abrirSolicitacao(servico = '') {
        setFormulario({ ...formularioInicial, servico });
        setMensagem('');
        setErro('');
        setModalAberto(true);
    }

    function atualizar(campo: keyof typeof formularioInicial, valor: string) {
        setFormulario(atual => ({ ...atual, [campo]: valor }));
    }

    function formatarTelefone(valor: string) {
        return valor.replace(/\D/g, '').slice(0, 11)
            .replace(/^(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{5})(\d)/, '$1-$2');
    }

    function solicitarAtendimento() {
        setErro('');
        if (!formulario.nome.trim() ||
            !formulario.email.trim() ||
            !formulario.telefone ||
            !formulario.equipamento ||
            !formulario.servico ||
            !formulario.problema.trim()) {
            setErro('Preencha todos os campos obrigatórios.');
            return;
        }

        if (formulario.telefone.replace(/\D/g, '').length !== 11) {
            setErro('Informe um telefone válido.');
            return;
        }

        try {
            const atendimento = criarAtendimento(formulario);
            setMensagem(`Solicitação registrada! Protocolo: ${atendimento.id}`);
        } catch {
            setErro('Não foi possível registrar a solicitação.');
        }
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header />

            <main className="flex-1">
                <section className="bg-white border-b border-slate-200">
                    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-wrap justify-between items-center gap-6">
                        <div>
                            <span className="flex items-center gap-2 text-blue-600 font-semibold text-sm">
                                <ShieldCheck size={20} />
                                SUPORTE ESPECIALIZADO
                            </span>
                            <h1 className="text-4xl font-bold text-slate-800 mt-3">
                                Assistência técnica
                            </h1>
                            <p className="text-slate-500 mt-4 max-w-xl">
                                Soluções especializadas para computadores e notebooks.
                                Conte com a TechFix para cuidar do seu equipamento.
                            </p>
                        </div>

                        <button
                            onClick={() => abrirSolicitacao()}
                            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-lg font-semibold cursor-pointer"
                        >
                            <Wrench size={20} />
                            Solicitar atendimento
                            <ArrowRight size={20} />
                        </button>
                    </div>
                </section>

                <section className="max-w-7xl mx-auto px-6 py-12">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">
                        Nossos serviços
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {servicos.map(servico => (
                            <article key={servico.nome}
                                className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-md transition-all">
                                <div className="bg-blue-50 text-blue-600 w-fit p-4 rounded-xl">
                                    <servico.icone size={28} />
                                </div>

                                <h3 className="font-bold text-lg mt-5">
                                    {servico.nome}
                                </h3>

                                <p className="text-sm text-slate-500 mt-2">
                                    {servico.descricao}
                                </p>

                                <button
                                    onClick={() => abrirSolicitacao(servico.nome)}
                                    className="flex items-center gap-2 text-blue-600 font-semibold text-sm mt-6 cursor-pointer"
                                >
                                    Solicitar serviço
                                    <ArrowRight size={17} />
                                </button>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="max-w-7xl mx-auto px-6 pb-12">
                    <h2 className="text-2xl font-bold text-slate-800 mb-6">
                        Como funciona?
                    </h2>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                        {etapas.map((etapa, index) => (
                            <div key={etapa.nome}
                                className="bg-white border border-slate-200 rounded-xl p-6 text-center">
                                <etapa.icone size={30} className="mx-auto text-blue-600" />
                                <h3 className="font-bold mt-4">
                                    {index + 1}. {etapa.nome}
                                </h3>
                            </div>
                        ))}
                    </div>

                    <div className="bg-blue-50 rounded-xl p-8 mt-10 flex flex-wrap items-center justify-between gap-5">
                        <div>
                            <h3 className="text-xl font-bold text-blue-800 flex items-center gap-3">
                                <Clock size={24} />
                                Acompanhe sua manutenção
                            </h3>
                            <p className="text-blue-700 text-sm mt-2">
                                Consulte o andamento pela sua conta.
                            </p>
                        </div>

                        <Link to="/login"
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold">
                            Minha conta
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />

            {modalAberto && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b border-slate-200">
                            <h2 className="text-xl font-bold">
                                Solicitar atendimento
                            </h2>
                            <button onClick={() => setModalAberto(false)}
                                aria-label="Fechar">
                                <X size={24} />
                            </button>
                        </div>

                        {mensagem ? (
                            <div className="p-8 text-center">
                                <CheckCircle size={48} className="text-green-600 mx-auto" />
                                <p className="text-green-700 mt-4 break-all">
                                    {mensagem}
                                </p>
                                <button onClick={() => setModalAberto(false)}
                                    className="bg-blue-600 text-white rounded-lg px-6 py-3 mt-6">
                                    Fechar
                                </button>
                            </div>
                        ) : (
                            <form className="p-6 space-y-5"
                                onSubmit={e => {
                                    e.preventDefault();
                                    solicitarAtendimento();
                                }}>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <input required className={input}
                                        placeholder="Nome completo"
                                        value={formulario.nome}
                                        onChange={e => atualizar('nome', e.target.value)} />

                                    <input required type="email" className={input}
                                        placeholder="E-mail"
                                        value={formulario.email}
                                        onChange={e => atualizar('email', e.target.value)} />

                                    <input required className={input}
                                        placeholder="Telefone"
                                        value={formulario.telefone}
                                        onChange={e => atualizar('telefone', formatarTelefone(e.target.value))} />

                                    <select required className={input}
                                        value={formulario.equipamento}
                                        onChange={e => atualizar('equipamento', e.target.value)}>
                                        <option value="">Equipamento</option>
                                        <option>Computador desktop</option>
                                        <option>Notebook</option>
                                        <option>PC Gamer</option>
                                        <option>Outro</option>
                                    </select>

                                    <input className={input} placeholder="Marca"
                                        value={formulario.marca}
                                        onChange={e => atualizar('marca', e.target.value)} />

                                    <input className={input} placeholder="Modelo"
                                        value={formulario.modelo}
                                        onChange={e => atualizar('modelo', e.target.value)} />
                                </div>

                                <select required className={input}
                                    value={formulario.servico}
                                    onChange={e => atualizar('servico', e.target.value)}>
                                    <option value="">Selecione o serviço</option>
                                    {servicos.map(s => (
                                        <option key={s.nome}>{s.nome}</option>
                                    ))}
                                </select>

                                <textarea required className={input}
                                    rows={4} maxLength={1000}
                                    placeholder="Descreva o problema do equipamento"
                                    value={formulario.problema}
                                    onChange={e => atualizar('problema', e.target.value)} />

                                <p className="text-xs text-slate-500">
                                    Ambiente acadêmico de demonstração.
                                    Utilize somente dados fictícios.
                                </p>

                                {erro && (
                                    <p className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
                                        {erro}
                                    </p>
                                )}

                                <button type="submit"
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-4 font-semibold flex items-center justify-center gap-2">
                                    <Send size={19} />
                                    Enviar solicitação
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Servicos;