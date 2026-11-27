import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Cpu, CircuitBoard, MemoryStick, HardDrive, PcCase,
    Zap, Fan, Monitor, Plus, X, CheckCircle,
    TriangleAlert, ShoppingCart, Trash2
} from 'lucide-react';

import Header from '../../componentes/Header';
import Footer from '../../componentes/Footer';

import { useCarrinho } from '../../Contexto/CarrinhoContext';
import type { ProdutoCarrinho } from '../../Contexto/CarrinhoContext';

import pcGamer from '../../assets/pc-gamer.png';
import ryzen from '../../assets/ryzen.png';
import rtx from '../../assets/rtx.png';
import ramImagem from '../../assets/ram.png';

interface Peca extends ProdutoCarrinho {
    socket?: string;
    memoria?: string;
    potencia?: number;
    consumo?: number;
}

const categorias = [
    { id: 'cpu', nome: 'Processador', icone: Cpu },
    { id: 'placaMae', nome: 'Placa-mãe', icone: CircuitBoard },
    { id: 'gpu', nome: 'Placa de vídeo', icone: Monitor },
    { id: 'ram', nome: 'Memória RAM', icone: MemoryStick },
    { id: 'ssd', nome: 'Armazenamento', icone: HardDrive },
    { id: 'fonte', nome: 'Fonte', icone: Zap },
    { id: 'gabinete', nome: 'Gabinete', icone: PcCase },
    { id: 'cooler', nome: 'Cooler', icone: Fan }
];

const catalogo: Record<string, Peca[]> = {
    cpu: [
        {
            id: 1, nome: 'AMD Ryzen 7 5700X',
            categoria: 'Processadores', preco: 999.90,
            socket: 'AM4', consumo: 65,
            estoque: 15, imagem: ryzen
        },
        {
            id: 4, nome: 'AMD Ryzen 5 7600',
            categoria: 'Processadores', preco: 1299.90,
            socket: 'AM5', consumo: 65,
            estoque: 10, imagem: ''
        }
    ],
    placaMae: [
        {
            id: 5, nome: 'MSI B550M PRO',
            categoria: 'Placas-mãe', preco: 699.90,
            socket: 'AM4', memoria: 'DDR4',
            estoque: 10, imagem: ''
        },
        {
            id: 6, nome: 'ASUS B650M',
            categoria: 'Placas-mãe', preco: 1099.90,
            socket: 'AM5', memoria: 'DDR5',
            estoque: 8, imagem: ''
        }
    ],
    gpu: [
        {
            id: 2, nome: 'GeForce RTX 5060 Ti',
            categoria: 'Placas de vídeo', preco: 2899.90,
            consumo: 180, estoque: 8, imagem: rtx
        },
        {
            id: 7, nome: 'GeForce RTX 5070',
            categoria: 'Placas de vídeo', preco: 4299.90,
            consumo: 250, estoque: 5, imagem: ''
        }
    ],
    ram: [
        {
            id: 3, nome: 'Kingston Fury 16GB',
            categoria: 'Memórias RAM', preco: 279.90,
            memoria: 'DDR4', estoque: 20, imagem: ramImagem
        },
        {
            id: 8, nome: 'Kingston Fury 32GB DDR5',
            categoria: 'Memórias RAM', preco: 699.90,
            memoria: 'DDR5', estoque: 12, imagem: ''
        }
    ],
    ssd: [
        {
            id: 9, nome: 'SSD Kingston NVMe 1TB',
            categoria: 'SSD / HD', preco: 399.90,
            estoque: 15, imagem: ''
        },
        {
            id: 10, nome: 'SSD Kingston NVMe 2TB',
            categoria: 'SSD / HD', preco: 699.90,
            estoque: 10, imagem: ''
        }
    ],
    fonte: [
        {
            id: 11, nome: 'Corsair 650W',
            categoria: 'Fontes', preco: 449.90,
            potencia: 650, estoque: 10, imagem: ''
        },
        {
            id: 12, nome: 'Corsair 750W',
            categoria: 'Fontes', preco: 599.90,
            potencia: 750, estoque: 8, imagem: ''
        }
    ],
    gabinete: [
        {
            id: 13, nome: 'Gabinete Gamer RGB',
            categoria: 'Gabinetes', preco: 299.90,
            estoque: 10, imagem: ''
        },
        {
            id: 14, nome: 'Gabinete Gamer Aquário',
            categoria: 'Gabinetes', preco: 499.90,
            estoque: 8, imagem: ''
        }
    ],
    cooler: [
        {
            id: 15, nome: 'Air Cooler DeepCool AM4',
            categoria: 'Coolers e Water Coolers',
            preco: 199.90, socket: 'AM4',
            estoque: 12, imagem: ''
        },
        {
            id: 16, nome: 'Water Cooler 240mm AM5',
            categoria: 'Coolers e Water Coolers',
            preco: 399.90, socket: 'AM5',
            estoque: 8, imagem: ''
        }
    ]
};

function moeda(valor: number) {
    return valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });
}

function Montador() {
    const navigate = useNavigate();
    const { adicionarProduto, itens } = useCarrinho();

    const [selecionadas, setSelecionadas] = useState<Record<string, Peca>>({});
    const [categoriaAtiva, setCategoriaAtiva] = useState<string | null>(null);
    const [mensagem, setMensagem] = useState('');
    const [sucesso, setSucesso] = useState(false);
    const [enviado, setEnviado] = useState(false);

    const quantidade = Object.keys(selecionadas).length;

    const total = Object.values(selecionadas).reduce(
        (s, p) => s + Math.round(p.preco * 100), 0
    ) / 100;

    const problemas: string[] = [];

    const { cpu, placaMae, ram, gpu, fonte, cooler } = selecionadas;

    if (cpu && placaMae && cpu.socket !== placaMae.socket)
        problemas.push('Processador incompatível com o socket da placa-mãe.');

    if (ram && placaMae && ram.memoria !== placaMae.memoria)
        problemas.push('Memória RAM incompatível com a placa-mãe.');

    if (cpu && cooler && cpu.socket !== cooler.socket)
        problemas.push('Cooler incompatível com o socket do processador.');

    const consumo = (cpu?.consumo || 0) + (gpu?.consumo || 0) + 100;
    const fonteRecomendada = Math.ceil(consumo * 1.3);

    if (fonte && (fonte.potencia || 0) < fonteRecomendada)
        problemas.push('A potência da fonte está abaixo da estimativa recomendada.');

    const completa = quantidade === categorias.length;
    const compativel = problemas.length === 0;

    function estoqueDisponivel(peca: Peca) {
        const noCarrinho = itens.find(
            item => item.id === peca.id
        )?.quantidade ?? 0;

        return Math.max(0, peca.estoque - noCarrinho);
    }

    const semEstoque = Object.values(selecionadas).filter(
        peca => estoqueDisponivel(peca) === 0
    );

    function selecionar(categoria: string, peca: Peca) {
        if (estoqueDisponivel(peca) === 0) return;

        setSelecionadas(atual => ({
            ...atual,
            [categoria]: peca
        }));

        setCategoriaAtiva(null);
        setMensagem('');
        setEnviado(false);
    }

    function remover(categoria: string) {
        setSelecionadas(atual => {
            const copia = { ...atual };
            delete copia[categoria];
            return copia;
        });

        setMensagem('');
        setEnviado(false);
    }

    function limpar() {
        setSelecionadas({});
        setMensagem('');
        setEnviado(false);
    }

    function adicionarConfiguracao(irAoCarrinho = false) {
        if (!completa || !compativel || enviado) return;

        if (semEstoque.length > 0) {
            setSucesso(false);
            setMensagem('Existem componentes sem estoque disponível.');
            return;
        }

        const produtos = Object.values(selecionadas).map(peca => ({
            id: peca.id,
            nome: peca.nome,
            categoria: peca.categoria,
            preco: peca.preco,
            imagem: peca.imagem,
            estoque: peca.estoque,
            quantidade: 1
        }));

        const adicionado = produtos.every(produto => adicionarProduto(produto));

        setSucesso(adicionado);

        if (adicionado) {
            setEnviado(true);
            setMensagem('Todos os componentes foram adicionados ao carrinho!');

            if (irAoCarrinho) {
                navigate('/carrinho');
            }
        } else {
            setMensagem('Não foi possível adicionar a configuração. Verifique o estoque.');
        }
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header/>

            <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12">

                <div className="mb-10">
                    <span className="text-blue-600 font-bold text-sm tracking-widest">
                        TECHFIX CUSTOM PC
                    </span>

                    <h1 className="text-4xl font-bold text-slate-800 mt-3">
                        Monte seu PC ideal
                    </h1>

                    <p className="text-slate-500 mt-3">
                        Escolha seus componentes e personalize sua máquina.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                    <section className="lg:col-span-2 space-y-4">

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-slate-800">
                                Escolha seus componentes
                            </h2>

                            <button
                                onClick={limpar}
                                className="flex items-center gap-2 text-red-500 text-sm cursor-pointer"
                            >
                                <Trash2 size={17}/> Limpar
                            </button>
                        </div>

                        {categorias.map(c => {
                            const peca = selecionadas[c.id];
                            const Icone = c.icone;

                            return (
                                <div key={c.id}
                                    className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center gap-4 hover:border-blue-300 transition">

                                    <div className="bg-blue-50 text-blue-600 rounded-xl p-4">
                                        <Icone size={28}/>
                                    </div>

                                    <div className="flex-1 min-w-40">
                                        <h3 className="font-bold text-slate-800">
                                            {c.nome}
                                        </h3>

                                        <p className="text-sm text-slate-500 mt-1">
                                            {peca ? peca.nome : 'Nenhum componente selecionado'}
                                        </p>

                                        {peca && (
                                            <p className="font-bold text-blue-600 mt-2">
                                                {moeda(peca.preco)}
                                            </p>
                                        )}
                                    </div>

                                    {peca && (
                                        <button
                                            onClick={() => remover(c.id)}
                                            title="Remover componente"
                                            className="text-red-500 p-2 cursor-pointer"
                                        >
                                            <Trash2 size={19}/>
                                        </button>
                                    )}

                                    <button
                                        onClick={() => setCategoriaAtiva(c.id)}
                                        className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold cursor-pointer ${
                                            peca
                                                ? 'bg-slate-100 text-slate-700'
                                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                                        }`}
                                    >
                                        {peca ? <CheckCircle size={18}/> : <Plus size={18}/>}
                                        {peca ? 'Alterar' : 'Selecionar'}
                                    </button>
                                </div>
                            );
                        })}
                    </section>

                    <aside className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:sticky lg:top-6">

                        <img
                            src={pcGamer}
                            alt="Computador gamer ilustrativo"
                            className="w-full h-56 object-contain mix-blend-multiply"
                        />

                        <h2 className="text-xl font-bold text-slate-800 mt-5">
                            Sua configuração
                        </h2>

                        <p className="text-sm text-slate-500 mt-2">
                            {quantidade} de {categorias.length} componentes selecionados
                        </p>

                        <div className="h-2 bg-slate-100 rounded-full mt-4 overflow-hidden">
                            <div
                                className="h-full bg-blue-600 rounded-full transition-all"
                                style={{ width: `${quantidade / categorias.length * 100}%` }}
                            />
                        </div>

                        <div className="border-t border-slate-200 mt-6 pt-5 space-y-3">
                            {Object.entries(selecionadas).map(([id, p]) => (
                                <div key={id} className="flex justify-between gap-3 text-xs">
                                    <span className="text-slate-500">{p.nome}</span>
                                    <span className="font-semibold text-slate-700 whitespace-nowrap">
                                        {moeda(p.preco)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-slate-200 mt-5 pt-5">
                            <p className="text-sm text-slate-500">Valor total</p>
                            <h3 className="text-3xl font-bold text-blue-600 mt-2">
                                {moeda(total)}
                            </h3>
                        </div>

                        <div className={`rounded-xl p-4 mt-5 ${
                            !compativel ? 'bg-red-50 text-red-700'
                                : completa ? 'bg-green-50 text-green-700'
                                : 'bg-amber-50 text-amber-700'
                        }`}>
                            <div className="flex items-center gap-2 text-sm font-semibold">
                                {completa && compativel
                                    ? <CheckCircle size={20}/>
                                    : <TriangleAlert size={20}/>
                                }

                                {!compativel ? 'Incompatibilidade detectada'
                                    : completa ? 'Verificação básica aprovada'
                                    : 'Configuração incompleta'}
                            </div>

                            {problemas.map(p => (
                                <p key={p} className="text-xs mt-2">{p}</p>
                            ))}

                            {cpu && gpu && (
                                <p className="text-xs mt-3">
                                    Potência mínima estimada: {fonteRecomendada}W
                                </p>
                            )}
                        </div>

                        {!enviado && semEstoque.length > 0 && (
                            <div className="bg-red-50 text-red-700 rounded-lg p-3 mt-4 text-xs">
                                <p className="font-bold">Estoque insuficiente:</p>
                                {semEstoque.map(p => (
                                    <p key={p.id} className="mt-1">{p.nome}</p>
                                ))}
                            </div>
                        )}

                        <button
                            disabled={!completa || !compativel || semEstoque.length > 0 || enviado}
                            onClick={() => adicionarConfiguracao()}
                            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg py-4 mt-5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {enviado ? <CheckCircle size={20}/> : <ShoppingCart size={20}/>}
                            {enviado ? 'Configuração adicionada' : 'Adicionar PC ao carrinho'}
                        </button>

                        <button
                            disabled={!enviado && (!completa || !compativel || semEstoque.length > 0)}
                            onClick={() => {
                                if (enviado) {
                                    navigate('/carrinho');
                                } else {
                                    adicionarConfiguracao(true);
                                }
                            }}
                            className="w-full border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold rounded-lg py-3 mt-3 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Solicitar orçamento
                        </button>

                        {mensagem && (
                            <div role="status" className={`rounded-lg p-3 mt-4 text-sm ${
                                sucesso ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                            }`}>
                                {mensagem}
                            </div>
                        )}

                        {enviado && (
                            <Link
                                to="/carrinho"
                                className="block text-center text-green-600 font-semibold mt-4 hover:underline"
                            >
                                Ver carrinho →
                            </Link>
                        )}

                        <p className="text-xs text-slate-400 text-center mt-4">
                            A configuração final será revisada pela equipe técnica.
                        </p>
                    </aside>
                </div>
            </main>

            {categoriaAtiva && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Selecionar componente"
                        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl max-h-[90vh] overflow-y-auto"
                    >
                        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    Selecione: {categorias.find(c => c.id === categoriaAtiva)?.nome}
                                </h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    Escolha o componente da sua configuração.
                                </p>
                            </div>

                            <button
                                onClick={() => setCategoriaAtiva(null)}
                                aria-label="Fechar"
                                className="text-slate-400 cursor-pointer"
                            >
                                <X size={25}/>
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {catalogo[categoriaAtiva].map(p => {
                                const disponivel = estoqueDisponivel(p);
                                const Icone = categorias.find(
                                    c => c.id === categoriaAtiva
                                )?.icone || Cpu;

                                return (
                                    <div key={p.id}
                                        className="border border-slate-200 rounded-xl p-5 flex flex-wrap items-center gap-4">

                                        <div className="bg-blue-50 p-4 rounded-xl text-blue-600">
                                            {p.imagem ? (
                                                <img
                                                    src={p.imagem}
                                                    alt={p.nome}
                                                    className="w-16 h-16 object-contain"
                                                />
                                            ) : (
                                                <Icone size={28}/>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <h3 className="font-bold text-slate-800">
                                                {p.nome}
                                            </h3>

                                            <p className="text-blue-600 font-bold mt-2">
                                                {moeda(p.preco)}
                                            </p>

                                            <p className="text-xs text-slate-500 mt-1">
                                                {[p.socket, p.memoria, p.potencia ? `${p.potencia}W` : '']
                                                    .filter(Boolean).join(' · ')}
                                            </p>

                                            <p className={`text-xs mt-2 ${
                                                disponivel > 0 ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                                {disponivel > 0
                                                    ? `${disponivel} unidades disponíveis`
                                                    : 'Indisponível'}
                                            </p>
                                        </div>

                                        <button
                                            disabled={disponivel === 0}
                                            onClick={() => selecionar(categoriaAtiva, p)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                        >
                                            Selecionar
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            <Footer/>
        </div>
    );
}

export default Montador;
