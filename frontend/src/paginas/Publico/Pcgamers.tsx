import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Cpu, Monitor, MemoryStick, HardDrive, ArrowRight,
    X, Zap, CircuitBoard, Fan, PcCase, ShoppingCart, CheckCircle
} from 'lucide-react';

import Header from '../../componentes/Header';
import Footer from '../../componentes/Footer';
import { useCarrinho } from '../../Contexto/CarrinhoContext';

import pcStart from '../../assets/pc-start.png';
import pcPro from '../../assets/pc-pro.png';
import pcExtreme from '../../assets/pc-extreme.png';

const computadores = [
    {
        id: 101,
        nome: 'TechFix Start',
        categoria: 'Entrada',
        imagem: pcStart,
        preco: 2499.90,
        estoque: 5,
        processador: 'AMD Ryzen 5 5600GT',
        frequencia: '3.6 GHz até 4.6 GHz',
        nucleos: '6 núcleos / 12 threads',
        placaMae: 'MSI A520M-A PRO',
        chipset: 'A520',
        socket: 'AM4',
        placaVideo: 'AMD Radeon integrada',
        vram: 'Memória compartilhada',
        ram: '16GB DDR4',
        marcaRam: 'Kingston Fury Beast',
        frequenciaRam: '3200 MT/s',
        modulos: '2x 8GB',
        ssd: 'Kingston A400',
        capacidade: '480GB',
        tipoSSD: 'SATA III',
        hd: 'Não possui',
        fonte: 'MSI MAG A550BN',
        potencia: '550W',
        certificacao: '80 Plus Bronze',
        cooler: 'AMD Wraith Stealth',
        tipoCooler: 'Cooler Box',
        waterCooler: 'Não possui',
        radiador: 'Não possui',
        fansCooler: '1 fan',
        fansGabinete: 'Não possui',
        marcaFans: 'Não possui',
        tamanhoFans: 'Não possui',
        iluminacao: 'Não possui',
        controleFans: 'Não possui',
        gabinete: 'Gabinete compacto',
        cor: 'Preto'
    },
    {
        id: 102,
        nome: 'TechFix Pro',
        categoria: 'Intermediário',
        imagem: pcPro,
        preco: 5499.90,
        estoque: 4,
        processador: 'AMD Ryzen 7 5700X',
        frequencia: '3.4 GHz até 4.6 GHz',
        nucleos: '8 núcleos / 16 threads',
        placaMae: 'MSI B550M PRO-VDH',
        chipset: 'B550',
        socket: 'AM4',
        placaVideo: 'GeForce RTX 5060',
        vram: '8GB GDDR7',
        ram: '16GB DDR4',
        marcaRam: 'Kingston Fury Beast',
        frequenciaRam: '3200 MT/s',
        modulos: '2x 8GB',
        ssd: 'Kingston NV2',
        capacidade: '1TB',
        tipoSSD: 'NVMe M.2 PCIe 4.0',
        hd: 'Não possui',
        fonte: 'Corsair CX650',
        potencia: '650W',
        certificacao: '80 Plus Bronze',
        cooler: 'DeepCool AG400',
        tipoCooler: 'Air Cooler',
        waterCooler: 'Não possui',
        radiador: 'Não possui',
        fansCooler: '1x 120mm',
        fansGabinete: '3 unidades',
        marcaFans: 'Cooler Master',
        tamanhoFans: '120mm',
        iluminacao: 'RGB',
        controleFans: 'PWM',
        gabinete: 'Gabinete Gamer Mesh',
        cor: 'Preto'
    },
    {
        id: 103,
        nome: 'TechFix Extreme',
        categoria: 'Alto desempenho',
        imagem: pcExtreme,
        preco: 9999.90,
        estoque: 3,
        processador: 'AMD Ryzen 7 7800X3D',
        frequencia: '4.2 GHz até 5.0 GHz',
        nucleos: '8 núcleos / 16 threads',
        placaMae: 'ASUS TUF Gaming B650M-PLUS',
        chipset: 'B650',
        socket: 'AM5',
        placaVideo: 'GeForce RTX 5070',
        vram: '12GB GDDR7',
        ram: '32GB DDR5',
        marcaRam: 'Kingston Fury Beast',
        frequenciaRam: '6000 MT/s',
        modulos: '2x 16GB',
        ssd: 'Samsung 990 PRO',
        capacidade: '2TB',
        tipoSSD: 'NVMe M.2 PCIe 4.0',
        hd: 'Não possui',
        fonte: 'Corsair RM750e',
        potencia: '750W',
        certificacao: '80 Plus Gold',
        cooler: 'Corsair H100i',
        tipoCooler: 'Water Cooler',
        waterCooler: 'Possui',
        radiador: '240mm',
        fansCooler: '2x 120mm',
        fansGabinete: '6 unidades',
        marcaFans: 'Corsair',
        tamanhoFans: '120mm',
        iluminacao: 'ARGB',
        controleFans: 'PWM',
        gabinete: 'Gabinete Gamer Aquário',
        cor: 'Branco'
    }
];

type Computador = typeof computadores[number];

const categorias = [
    'Todos', 'Entrada', 'Intermediário', 'Alto desempenho'
];

const moeda = (valor: number) =>
    valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

function PCsGamers() {
    const navigate = useNavigate();
    const { adicionarProduto, itens } = useCarrinho();

    const [categoria, setCategoria] = useState('Todos');
    const [ordenacao, setOrdenacao] = useState('padrao');
    const [selecionado, setSelecionado] = useState<Computador | null>(null);
    const [mensagem, setMensagem] = useState('');
    const [sucesso, setSucesso] = useState(false);

    const filtrados = computadores
        .filter(pc => categoria === 'Todos' || pc.categoria === categoria)
        .sort((a, b) => {
            if (ordenacao === 'menor') return a.preco - b.preco;
            if (ordenacao === 'maior') return b.preco - a.preco;
            return a.id - b.id;
        });

    function quantidadeNoCarrinho(id: number) {
        return itens.find(item => item.id === id)?.quantidade ?? 0;
    }

    function adicionarPC(pc: Computador, irAoCarrinho = false) {
        const adicionado = adicionarProduto({
            id: pc.id,
            nome: pc.nome,
            categoria: 'PCs Gamers',
            preco: pc.preco,
            imagem: pc.imagem,
            estoque: pc.estoque
        });

        setSucesso(adicionado);
        setMensagem(adicionado
            ? `${pc.nome} adicionado ao carrinho!`
            : 'Quantidade indisponível em estoque.'
        );

        if (adicionado && irAoCarrinho) {
            navigate('/carrinho');
        }
    }

    function abrirDetalhes(pc: Computador) {
        setSelecionado(pc);
        setMensagem('');
    }

    const especificacoes = selecionado ? [
        {
            icone: Cpu,
            titulo: 'Processador',
            dados: [
                ['Modelo', selecionado.processador],
                ['Frequência', selecionado.frequencia],
                ['Núcleos e threads', selecionado.nucleos]
            ]
        },
        {
            icone: CircuitBoard,
            titulo: 'Placa-mãe',
            dados: [
                ['Modelo', selecionado.placaMae],
                ['Chipset', selecionado.chipset],
                ['Socket', selecionado.socket]
            ]
        },
        {
            icone: Monitor,
            titulo: 'Placa de vídeo',
            dados: [
                ['Modelo', selecionado.placaVideo],
                ['VRAM', selecionado.vram]
            ]
        },
        {
            icone: MemoryStick,
            titulo: 'Memória RAM',
            dados: [
                ['Marca', selecionado.marcaRam],
                ['Capacidade e tecnologia', selecionado.ram],
                ['Velocidade', selecionado.frequenciaRam],
                ['Módulos', selecionado.modulos]
            ]
        },
        {
            icone: HardDrive,
            titulo: 'Armazenamento',
            dados: [
                ['Marca e modelo', selecionado.ssd],
                ['Capacidade', selecionado.capacidade],
                ['Tecnologia', selecionado.tipoSSD],
                ['SSD NVMe', selecionado.tipoSSD.includes('NVMe')
                    ? selecionado.capacidade : 'Não possui'],
                ['SSD SATA III', selecionado.tipoSSD === 'SATA III'
                    ? selecionado.capacidade : 'Não possui'],
                ['HD', selecionado.hd]
            ]
        },
        {
            icone: Zap,
            titulo: 'Fonte de alimentação',
            dados: [
                ['Marca e modelo', selecionado.fonte],
                ['Potência', selecionado.potencia],
                ['Certificação', selecionado.certificacao]
            ]
        },
        {
            icone: Fan,
            titulo: 'Cooler do processador',
            dados: [
                ['Modelo', selecionado.cooler],
                ['Tipo', selecionado.tipoCooler],
                ['Water Cooler', selecionado.waterCooler],
                ['Radiador', selecionado.radiador],
                ['Fans do cooler', selecionado.fansCooler]
            ]
        },
        {
            icone: Fan,
            titulo: 'Fans adicionais do gabinete',
            dados: [
                ['Quantidade', selecionado.fansGabinete],
                ['Marca', selecionado.marcaFans],
                ['Tamanho', selecionado.tamanhoFans],
                ['Iluminação', selecionado.iluminacao],
                ['Controle de rotação', selecionado.controleFans]
            ]
        },
        {
            icone: PcCase,
            titulo: 'Gabinete',
            dados: [
                ['Modelo', selecionado.gabinete],
                ['Cor', selecionado.cor]
            ]
        }
    ] : [];

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Header/>

            <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800">
                        PCs Gamers
                    </h1>
                    <p className="text-slate-500 mt-2">
                        Encontre a configuração ideal para você.
                    </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div className="flex flex-wrap gap-2">
                        {categorias.map(c => (
                            <button
                                key={c}
                                onClick={() => setCategoria(c)}
                                className={`px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer transition ${
                                    categoria === c
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-500'
                                }`}
                            >
                                {c}
                            </button>
                        ))}
                    </div>

                    <select
                        value={ordenacao}
                        onChange={e => setOrdenacao(e.target.value)}
                        className="bg-white border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-600 outline-none"
                    >
                        <option value="padrao">Ordenar por</option>
                        <option value="menor">Menor preço</option>
                        <option value="maior">Maior preço</option>
                    </select>
                </div>

                <p className="text-sm text-slate-500 mb-5">
                    {filtrados.length} computadores encontrados
                </p>

                {mensagem && !selecionado && (
                    <div role="status" className={`rounded-lg p-4 mb-5 flex flex-wrap justify-between gap-3 text-sm ${
                        sucesso ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}>
                        {mensagem}
                        {sucesso && (
                            <Link to="/carrinho" className="font-bold hover:underline">
                                Ver carrinho →
                            </Link>
                        )}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {filtrados.map(pc => {
                        const quantidade = quantidadeNoCarrinho(pc.id);
                        const limite = quantidade >= pc.estoque;

                        return (
                            <article key={pc.id}
                                className="bg-white border border-slate-200 rounded-xl p-6 hover:border-blue-400 hover:shadow-lg transition flex flex-col">

                                <span className="self-start bg-blue-50 text-blue-600 text-xs font-bold px-3 py-2 rounded-lg">
                                    {pc.categoria}
                                </span>

                                <button
                                    onClick={() => abrirDetalhes(pc)}
                                    aria-label={`Ver detalhes de ${pc.nome}`}
                                    className="cursor-pointer overflow-hidden my-5"
                                >
                                    <img
                                        src={pc.imagem}
                                        alt={pc.nome}
                                        className="w-full h-64 object-contain hover:scale-105 transition-transform duration-300"
                                    />
                                </button>

                                <button
                                    onClick={() => abrirDetalhes(pc)}
                                    className="text-left text-2xl font-bold text-slate-800 hover:text-blue-600 cursor-pointer"
                                >
                                    {pc.nome}
                                </button>

                                <div className="space-y-4 mt-6 text-sm text-slate-600">
                                    {[
                                        { icone: Cpu, texto: pc.processador },
                                        { icone: Monitor, texto: pc.placaVideo },
                                        { icone: MemoryStick, texto: `${pc.ram} • ${pc.frequenciaRam}` },
                                        { icone: HardDrive, texto: `${pc.capacidade} ${pc.tipoSSD}` },
                                        { icone: Zap, texto: `${pc.fonte} • ${pc.certificacao}` },
                                        { icone: Fan, texto: pc.cooler }
                                    ].map(item => (
                                        <div key={item.texto} className="flex items-center gap-3">
                                            <item.icone size={20} className="text-blue-600 shrink-0"/>
                                            {item.texto}
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t border-slate-100 mt-auto pt-5">
                                    <p className="text-xs text-slate-400 mt-4">
                                        Valor do computador
                                    </p>
                                    <h3 className="text-3xl font-bold text-blue-600 mt-2">
                                        {moeda(pc.preco)}
                                    </h3>
                                    <p className={`text-sm mt-3 ${
                                        pc.estoque > 0 ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                        {pc.estoque > 0 ? 'Em estoque' : 'Indisponível'}
                                    </p>
                                </div>

                                {quantidade > 0 && (
                                    <div className="flex items-center gap-2 bg-green-50 text-green-700 rounded-lg p-3 mt-4 text-xs">
                                        <CheckCircle size={17}/>
                                        {quantidade} no carrinho
                                    </div>
                                )}

                                <button
                                    onClick={() => adicionarPC(pc)}
                                    disabled={limite}
                                    className="w-full flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg py-4 mt-6 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ShoppingCart size={18}/>
                                    {pc.estoque === 0 ? 'Indisponível'
                                        : limite ? 'Limite atingido'
                                        : 'Adicionar ao carrinho'}
                                </button>

                                <button
                                    onClick={() => abrirDetalhes(pc)}
                                    className="w-full flex justify-center items-center gap-2 border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold rounded-lg py-3 mt-3 cursor-pointer"
                                >
                                    Ver detalhes <ArrowRight size={18}/>
                                </button>
                            </article>
                        );
                    })}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-8 mt-10 flex flex-wrap justify-between items-center gap-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            Prefere montar seu próprio computador?
                        </h2>
                        <p className="text-sm text-slate-500 mt-2">
                            Escolha seus componentes e personalize sua configuração.
                        </p>
                    </div>
                    <Link
                        to="/monte-seu-pc"
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-lg font-semibold"
                    >
                        Monte seu PC <ArrowRight size={20}/>
                    </Link>
                </div>
            </main>

            {selecionado && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    onClick={() => setSelecionado(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Especificações do computador"
                        onClick={e => e.stopPropagation()}
                        className="bg-white w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl shadow-xl"
                    >
                        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-5 flex justify-between items-center z-20">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    {selecionado.nome}
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Especificações técnicas
                                </p>
                            </div>
                            <button
                                onClick={() => setSelecionado(null)}
                                aria-label="Fechar"
                                className="text-slate-500 hover:text-red-500 cursor-pointer"
                            >
                                <X size={25}/>
                            </button>
                        </div>

                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">

                            <div className="self-start md:sticky md:top-28">
                                <img
                                    src={selecionado.imagem}
                                    alt={selecionado.nome}
                                    className="w-full h-80 object-contain"
                                />

                                <span className="inline-block bg-blue-50 text-blue-600 text-xs font-bold px-3 py-2 rounded-lg mt-5">
                                    {selecionado.categoria}
                                </span>

                                <h3 className="text-3xl font-bold text-slate-800 mt-3">
                                    {selecionado.nome}
                                </h3>

                                <p className="text-sm text-slate-500 mt-3">
                                    Computador completo montado pela TechFix.
                                </p>

                                <h4 className="text-4xl font-bold text-blue-600 mt-6">
                                    {moeda(selecionado.preco)}
                                </h4>

                                <button
                                    disabled={quantidadeNoCarrinho(selecionado.id) >= selecionado.estoque}
                                    onClick={() => adicionarPC(selecionado)}
                                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-4 font-semibold mt-6 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ShoppingCart size={20}/>
                                    Adicionar ao carrinho
                                </button>

                                <button
                                    disabled={selecionado.estoque === 0}
                                    onClick={() => {
                                        if (quantidadeNoCarrinho(selecionado.id) > 0) {
                                            navigate('/carrinho');
                                        } else {
                                            adicionarPC(selecionado, true);
                                        }
                                    }}
                                    className="w-full border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg py-4 font-semibold mt-3 cursor-pointer disabled:opacity-40"
                                >
                                    Solicitar orçamento
                                </button>

                                {mensagem && (
                                    <div role="status" className={`text-sm rounded-lg p-3 mt-4 ${
                                        sucesso ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                                    }`}>
                                        {mensagem}
                                    </div>
                                )}

                                {quantidadeNoCarrinho(selecionado.id) > 0 && (
                                    <Link
                                        to="/carrinho"
                                        className="block text-center text-green-600 font-semibold mt-4 hover:underline"
                                    >
                                        Ver carrinho →
                                    </Link>
                                )}
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-xl font-bold text-slate-800">
                                    Ficha técnica completa
                                </h3>

                                {especificacoes.map(item => (
                                    <section key={item.titulo}
                                        className="border border-slate-200 rounded-xl overflow-hidden">

                                        <div className="bg-slate-50 px-4 py-3 flex items-center gap-3">
                                            <item.icone size={20} className="text-blue-600"/>
                                            <h4 className="font-bold text-sm text-slate-800">
                                                {item.titulo}
                                            </h4>
                                        </div>

                                        <div className="px-4 py-2">
                                            {item.dados.map(([nome, valor]) => (
                                                <div key={nome}
                                                    className="flex justify-between gap-4 py-3 text-sm border-b last:border-0 border-slate-100">

                                                    <span className="text-slate-500">{nome}</span>
                                                    <span className={`font-medium text-right ${
                                                        valor === 'Não possui'
                                                            ? 'text-slate-400'
                                                            : 'text-slate-800'
                                                    }`}>
                                                        {valor}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <Footer/>
        </div>
    );
}

export default PCsGamers;