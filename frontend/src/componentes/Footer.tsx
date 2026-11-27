import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Cpu,
    ShieldCheck,
    Wrench,
    Headset,
    MessageCircle,
    Mail,
    MapPin,
    LockKeyhole,
    X,
    CircleUserRound,
    ClipboardList
} from 'lucide-react';

const informacoes = {
    sobre: {
        titulo: 'Sobre a TechFix',
        texto: 'A TechFix é uma empresa fictícia desenvolvida para um projeto acadêmico de gestão empresarial, especializada em componentes de informática, computadores personalizados e assistência técnica.'
    },
    privacidade: {
        titulo: 'Política de privacidade',
        texto: 'Os dados cadastrados no sistema destinam-se à identificação dos usuários, gerenciamento de solicitações, orçamentos e serviços. A proteção e o controle de acesso aos dados serão implementados na integração com o servidor.'
    },
    termos: {
        titulo: 'Termos de uso',
        texto: 'A TechFix é uma plataforma acadêmica de demonstração. Os produtos, preços, orçamentos e serviços apresentados possuem finalidade de simulação, sem realização de pagamentos reais.'
    }
};

type Informacao = keyof typeof informacoes;

function Footer() {
    const [informacao, setInformacao] = useState<Informacao>('sobre');
    const dialogRef = useRef<HTMLDialogElement>(null);

    function abrirInformacao(tipo: Informacao) {
        setInformacao(tipo);
        dialogRef.current?.showModal();
    }

    function fecharInformacao() {
        dialogRef.current?.close();
    }

    function rotaCategorias(categorias: string[]) {
        const parametros = new URLSearchParams();

        categorias.forEach(categoria => {
            parametros.append('categoria', categoria);
        });

        return `/produtos?${parametros.toString()}`;
    }

    const beneficios = [
        {
            icone: ShieldCheck,
            titulo: 'Compra segura',
            descricao: 'Proteção dos seus dados',
            acao: () => abrirInformacao('privacidade')
        },
        {
            icone: Wrench,
            titulo: 'Suporte especializado',
            descricao: 'Assistência técnica',
            rota: '/assistencia-tecnica'
        },
        {
            icone: Headset,
            titulo: 'Atendimento ao cliente',
            descricao: 'Estamos aqui para ajudar',
            rota: '/assistencia-tecnica'
        }
    ];

    const departamentos = [
        {
            nome: 'Hardware',
            rota: rotaCategorias([
                'Processadores',
                'Placas-mãe',
                'Memórias RAM',
                'SSD / HD',
                'Placas de vídeo',
                'Gabinetes',
                'Fontes',
                'Coolers e Water Coolers',
                'Fans'
            ])
        },
        {
            nome: 'Periféricos',
            rota: rotaCategorias([
                'Mouses',
                'Teclados',
                'Headsets'
            ])
        },
        {
            nome: 'Monitores',
            rota: rotaCategorias([
                'Monitores Gamer',
                'Monitores convencionais'
            ])
        },
        {
            nome: 'PCs Gamers',
            rota: '/pcs-gamers'
        },
        {
            nome: 'Monte seu PC',
            rota: '/monte-seu-pc'
        }
    ];

    const estiloLink = 'text-sm text-slate-500 hover:text-blue-600 transition-colors duration-100 cursor-pointer';

    const estiloBeneficio = 'flex items-center justify-center gap-4 text-white text-left hover:opacity-80 transition-opacity cursor-pointer';

    const estiloSocial = 'bg-white border border-slate-200 rounded-lg p-3 text-slate-400 opacity-60 cursor-not-allowed';

    return (
        <footer className="bg-slate-100">

            {/* Barra de benefícios */}
            <div className="bg-blue-600">

                <div className="max-w-7xl mx-auto px-8 py-7 grid grid-cols-1 md:grid-cols-3 gap-8">

                    {beneficios.map(beneficio => {
                        const conteudo = (
                            <>
                                <beneficio.icone
                                    size={36}
                                    strokeWidth={1.7}
                                    className="shrink-0"
                                />

                                <div>
                                    <h3 className="font-semibold text-base">
                                        {beneficio.titulo}
                                    </h3>

                                    <p className="text-sm text-blue-100 mt-1">
                                        {beneficio.descricao}
                                    </p>
                                </div>
                            </>
                        );

                        return beneficio.rota ? (
                            <Link
                                key={beneficio.titulo}
                                to={beneficio.rota}
                                className={estiloBeneficio}
                            >
                                {conteudo}
                            </Link>
                        ) : (
                            <button
                                key={beneficio.titulo}
                                type="button"
                                onClick={beneficio.acao}
                                className={estiloBeneficio}
                            >
                                {conteudo}
                            </button>
                        );
                    })}

                </div>
            </div>

            {/* Conteúdo principal */}
            <div className="max-w-7xl mx-auto px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

                {/* Identidade da empresa */}
                <div>

                    <Link
                        to="/"
                        className="inline-flex items-center gap-2"
                        translate="no"
                    >
                        <Cpu
                            size={32}
                            className="text-blue-600"
                        />

                        <h2 className="text-2xl font-bold text-slate-800">
                            Tech<span className="text-blue-600">Fix</span>
                        </h2>
                    </Link>

                    <p className="text-sm text-slate-500 leading-relaxed mt-4">
                        Tecnologia, performance e soluções para o seu
                        computador. Encontre componentes de qualidade
                        e assistência técnica especializada.
                    </p>

                    {/* Redes sociais desativadas */}
                    <div className="flex items-center gap-3 mt-6">

                        <button
                            type="button"
                            disabled
                            aria-label="Instagram indisponível"
                            className={estiloSocial}
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <rect x="3" y="3" width="18" height="18" rx="5" />
                                <circle cx="12" cy="12" r="4" />
                                <circle cx="17.5" cy="6.5" r=".5" fill="currentColor" />
                            </svg>
                        </button>

                        <button
                            type="button"
                            disabled
                            aria-label="Facebook indisponível"
                            className={estiloSocial}
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                fill="currentColor"
                            >
                                <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" />
                            </svg>
                        </button>

                        <button
                            type="button"
                            disabled
                            aria-label="WhatsApp indisponível"
                            className={estiloSocial}
                        >
                            <MessageCircle size={20}/>
                        </button>

                    </div>
                </div>

                {/* Institucional */}
                <div>

                    <h3 className="font-bold text-slate-800 mb-5">
                        Institucional
                    </h3>

                    <ul className="space-y-3">

                        <li>
                            <button
                                type="button"
                                onClick={() => abrirInformacao('sobre')}
                                className={estiloLink}
                            >
                                Sobre nós
                            </button>
                        </li>

                        <li>
                            <Link
                                to="/assistencia-tecnica"
                                className={estiloLink}
                            >
                                Assistência técnica
                            </Link>
                        </li>

                        <li>
                            <button
                                type="button"
                                onClick={() => abrirInformacao('privacidade')}
                                className={estiloLink}
                            >
                                Política de privacidade
                            </button>
                        </li>

                        <li>
                            <button
                                type="button"
                                onClick={() => abrirInformacao('termos')}
                                className={estiloLink}
                            >
                                Termos de uso
                            </button>
                        </li>

                    </ul>
                </div>

                {/* Departamentos */}
                <div>

                    <h3 className="font-bold text-slate-800 mb-5">
                        Departamentos
                    </h3>

                    <ul className="space-y-3">

                        {departamentos.map(item => (
                            <li key={item.nome}>

                                <Link
                                    to={item.rota}
                                    className={estiloLink}
                                >
                                    {item.nome}
                                </Link>

                            </li>
                        ))}

                    </ul>
                </div>

                {/* Atendimento */}
                <div>

                    <h3 className="font-bold text-slate-800 mb-5">
                        Atendimento
                    </h3>

                    <div className="flex flex-col gap-4">

                        <Link
                            to="/cliente"
                            className="flex items-center gap-3 text-sm text-slate-500 hover:text-blue-600 transition-colors"
                        >
                            <CircleUserRound
                                size={20}
                                className="text-blue-600"
                            />
                            Minha conta
                        </Link>

                        <Link
                            to="/cliente/orcamentos"
                            className="flex items-center gap-3 text-sm text-slate-500 hover:text-blue-600 transition-colors"
                        >
                            <ClipboardList
                                size={20}
                                className="text-blue-600"
                            />
                            Meus orçamentos
                        </Link>

                        <Link
                            to="/assistencia-tecnica"
                            className="flex items-center gap-3 text-sm text-slate-500 hover:text-blue-600 transition-colors"
                        >
                            <Wrench
                                size={20}
                                className="text-blue-600"
                            />
                            Suporte técnico
                        </Link>

                        <button
                            type="button"
                            disabled
                            className="flex items-center gap-3 text-sm text-slate-400 cursor-not-allowed"
                        >
                            <MessageCircle size={20}/>
                            WhatsApp
                        </button>

                        <button
                            type="button"
                            disabled
                            className="flex items-center gap-3 text-sm text-slate-400 cursor-not-allowed"
                        >
                            <Mail size={20}/>
                            E-mail
                        </button>

                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <MapPin
                                size={20}
                                className="text-blue-600"
                            />
                            Goiânia - GO
                        </div>

                    </div>
                </div>
            </div>

            {/* Barra inferior */}
            <div className="border-t border-slate-200">

                <div className="max-w-7xl mx-auto px-8 py-5 flex flex-col md:flex-row items-center justify-between gap-4">

                    <p className="text-xs text-slate-500">
                        © {new Date().getFullYear()} TechFix.
                        Todos os direitos reservados.
                    </p>

                    <button
                        type="button"
                        onClick={() => abrirInformacao('privacidade')}
                        className="flex items-center gap-2 hover:text-blue-600 cursor-pointer"
                    >
                        <LockKeyhole
                            size={16}
                            className="text-green-600"
                        />

                        <span className="text-xs text-slate-500">
                            Segurança e privacidade
                        </span>
                    </button>

                </div>
            </div>

            {/* Janela de informações */}
            <dialog
                ref={dialogRef}
                aria-labelledby="footer-modal-titulo"
                className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-6 shadow-2xl backdrop:bg-slate-900/50"
                onClick={e => {
                    if (e.target === e.currentTarget) {
                        fecharInformacao();
                    }
                }}
            >

                <div className="flex items-center justify-between gap-4 mb-5">

                    <h2
                        id="footer-modal-titulo"
                        className="text-xl font-bold text-slate-800"
                    >
                        {informacoes[informacao].titulo}
                    </h2>

                    <button
                        type="button"
                        aria-label="Fechar janela"
                        onClick={fecharInformacao}
                        className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                    >
                        <X size={22}/>
                    </button>

                </div>

                <p className="text-sm leading-relaxed text-slate-600">
                    {informacoes[informacao].texto}
                </p>

                <button
                    type="button"
                    onClick={fecharInformacao}
                    className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold cursor-pointer"
                >
                    Fechar
                </button>

            </dialog>

        </footer>
    );
}

export default Footer;
