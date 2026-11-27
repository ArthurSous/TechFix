import { useState } from 'react';
import {
    Package, Plus, Search, Pencil, Ban, CheckCircle,
    TriangleAlert, X, ImagePlus, Trash2
} from 'lucide-react';
import CardIndicador from '../../componentes/Corporativo/CardIndicador';

interface Componente {
    produtoId: number;
    quantidade: number;
}

interface Produto {
    id: number;
    nome: string;
    descricao: string;
    categoria: string;
    marca: string;
    modelo: string;
    preco: number;
    estoque: number;
    estoqueMinimo: number;
    ativo: boolean;
    publicado: boolean;
    destaque: boolean;
    imagens: string[];
    especificacoes: Record<string, string>;
    componentes: Record<string, Componente>;
}

const categorias = [
    'Processadores', 'Placas-mãe', 'Memórias RAM',
    'SSD / HD', 'Placas de vídeo', 'Gabinetes',
    'Fontes', 'Coolers e Water Coolers', 'Fans',
    'Mouses', 'Teclados', 'Headsets',
    'Monitores Gamer', 'Monitores convencionais',
    'PCs Gamers'
];

const camposTecnicos: Record<string, string[]> = {
    'Processadores': [
        'Socket', 'Frequência base (GHz)', 'Frequência turbo (GHz)',
        'Núcleos', 'Threads', 'Consumo (W)', 'Vídeo integrado'
    ],
    'Placas-mãe': [
        'Socket', 'Chipset', 'Formato', 'Tipo de memória',
        'Slots de memória', 'Memória máxima', 'Slots M.2'
    ],
    'Memórias RAM': [
        'Capacidade (GB)', 'Tipo DDR', 'Velocidade (MT/s)',
        'Quantidade de módulos', 'Latência CL', 'Iluminação'
    ],
    'SSD / HD': [
        'Tecnologia (NVMe, SATA III ou HD)', 'Capacidade',
        'Interface', 'Leitura (MB/s)', 'Gravação (MB/s)'
    ],
    'Placas de vídeo': [
        'Chip gráfico', 'VRAM (GB)', 'Tipo de memória',
        'Frequência (MHz)', 'Consumo (W)', 'Fonte recomendada (W)',
        'Comprimento (mm)'
    ],
    'Gabinetes': [
        'Cor', 'Formato', 'Material', 'Placas-mãe suportadas',
        'Limite da GPU (mm)', 'Limite do cooler (mm)',
        'Radiadores suportados', 'Fans suportados'
    ],
    'Fontes': [
        'Potência (W)', 'Certificação', 'Modularidade',
        'Formato', 'Conectores'
    ],
    'Coolers e Water Coolers': [
        'Tipo de cooler', 'Sockets suportados',
        'Radiador (mm)', 'Quantidade de fans',
        'Tamanho dos fans (mm)', 'Iluminação', 'Controle PWM'
    ],
    'Fans': [
        'Tamanho (mm)', 'Rotação (RPM)', 'Iluminação',
        'Controle PWM', 'Fluxo de ar (CFM)'
    ],
    'Mouses': ['DPI', 'Sensor', 'Conexão', 'Polling rate'],
    'Teclados': ['Tipo', 'Switch', 'Layout', 'Conexão', 'Iluminação'],
    'Headsets': ['Conexão', 'Microfone', 'Drivers'],
    'Monitores Gamer': [
        'Tamanho', 'Resolução', 'Painel',
        'Taxa de atualização (Hz)', 'Tempo de resposta'
    ],
    'Monitores convencionais': [
        'Tamanho', 'Resolução', 'Painel', 'Taxa de atualização (Hz)'
    ],
    'PCs Gamers': ['Nível de desempenho', 'Sistema operacional', 'Garantia']
};

const slotsPC = [
    { id: 'cpu', nome: 'Processador', categoria: 'Processadores', obrigatorio: true },
    { id: 'placaMae', nome: 'Placa-mãe', categoria: 'Placas-mãe', obrigatorio: true },
    { id: 'gpu', nome: 'Placa de vídeo', categoria: 'Placas de vídeo', obrigatorio: false },
    { id: 'ram', nome: 'Memória RAM', categoria: 'Memórias RAM', obrigatorio: true },
    { id: 'ssd', nome: 'Armazenamento principal', categoria: 'SSD / HD', obrigatorio: true },
    { id: 'ssdExtra', nome: 'Armazenamento adicional', categoria: 'SSD / HD', obrigatorio: false },
    { id: 'fonte', nome: 'Fonte', categoria: 'Fontes', obrigatorio: true },
    { id: 'gabinete', nome: 'Gabinete', categoria: 'Gabinetes', obrigatorio: true },
    { id: 'cooler', nome: 'Cooler do processador', categoria: 'Coolers e Water Coolers', obrigatorio: true },
    { id: 'fans', nome: 'Fans adicionais', categoria: 'Fans', obrigatorio: false }
];

const dadosPadrao = {
    marca: '',
    modelo: '',
    publicado: false,
    destaque: false,
    imagens: [] as string[],
    especificacoes: {} as Record<string, string>,
    componentes: {} as Record<string, Componente>
};

const produtosIniciais: Produto[] = [
    {
        ...dadosPadrao,
        id: 1,
        nome: 'AMD Ryzen 7 5700X',
        descricao: 'Processador AMD Ryzen 7',
        categoria: 'Processadores',
        marca: 'AMD',
        modelo: 'Ryzen 7 5700X',
        preco: 999.90,
        estoque: 15,
        estoqueMinimo: 5,
        ativo: true,
        publicado: true,
        especificacoes: {
            'Socket': 'AM4',
            'Frequência base (GHz)': '3.4',
            'Frequência turbo (GHz)': '4.6',
            'Núcleos': '8',
            'Threads': '16',
            'Consumo (W)': '65',
            'Vídeo integrado': 'Não possui'
        }
    },
    {
        ...dadosPadrao,
        id: 2,
        nome: 'GeForce RTX 5060 Ti',
        descricao: 'Placa de vídeo NVIDIA',
        categoria: 'Placas de vídeo',
        marca: 'NVIDIA',
        modelo: 'RTX 5060 Ti',
        preco: 2899.90,
        estoque: 8,
        estoqueMinimo: 3,
        ativo: true,
        publicado: true
    },
    {
        ...dadosPadrao,
        id: 3,
        nome: 'Kingston Fury 16GB',
        descricao: 'Memória RAM Kingston Fury',
        categoria: 'Memórias RAM',
        marca: 'Kingston',
        modelo: 'Fury',
        preco: 279.90,
        estoque: 20,
        estoqueMinimo: 5,
        ativo: true,
        publicado: true
    }
];

const formularioInicial = {
    ...dadosPadrao,
    nome: '',
    descricao: '',
    categoria: '',
    preco: '',
    estoqueMinimo: '5'
};

const moeda = (valor: number) =>
    valor.toLocaleString('pt-BR', {
        style: 'currency', currency: 'BRL'
    });

function AdcProduto() {
    const [produtos, setProdutos] = useState(produtosIniciais);
    const [pesquisa, setPesquisa] = useState('');
    const [categoriaFiltro, setCategoriaFiltro] = useState('');
    const [statusFiltro, setStatusFiltro] = useState('');
    const [modalAberto, setModalAberto] = useState(false);
    const [produtoEditando, setProdutoEditando] = useState<number | null>(null);
    const [formulario, setFormulario] = useState(formularioInicial);
    const [erro, setErro] = useState('');
    const [carregandoImagens, setCarregandoImagens] = useState(false);

    const estiloInput = 'w-full border border-slate-200 rounded-lg px-4 py-3 text-sm outline-none focus:border-blue-500';
    const estiloLabel = 'block text-sm font-semibold text-slate-700 mb-2';

    const ativos = produtos.filter(p => p.ativo).length;
    const estoqueBaixo = produtos.filter(p =>
        p.ativo && p.estoque <= p.estoqueMinimo
    ).length;

    const filtrados = produtos.filter(p =>
        p.nome.toLowerCase().includes(pesquisa.toLowerCase().trim()) &&
        (!categoriaFiltro || p.categoria === categoriaFiltro) &&
        (!statusFiltro ||
            (statusFiltro === 'ativo' && p.ativo) ||
            (statusFiltro === 'inativo' && !p.ativo))
    );

    const pcCompleto = formulario.categoria === 'PCs Gamers';

    function abrirCadastro() {
        setProdutoEditando(null);
        setFormulario(formularioInicial);
        setErro('');
        setModalAberto(true);
    }

    function abrirEdicao(produto: Produto) {
        setProdutoEditando(produto.id);
        setFormulario({
            nome: produto.nome,
            descricao: produto.descricao,
            categoria: produto.categoria,
            marca: produto.marca,
            modelo: produto.modelo,
            preco: String(produto.preco),
            estoqueMinimo: String(produto.estoqueMinimo),
            publicado: produto.publicado,
            destaque: produto.destaque,
            imagens: [...produto.imagens],
            especificacoes: { ...produto.especificacoes },
            componentes: { ...produto.componentes }
        });
        setErro('');
        setModalAberto(true);
    }

    function fecharModal() {
        if (carregandoImagens) return;
        setModalAberto(false);
        setErro('');
    }

    function alterarCategoria(categoria: string) {
        setFormulario(atual => ({
            ...atual,
            categoria,
            especificacoes: {},
            componentes: {}
        }));
    }

    function alterarEspecificacao(campo: string, valor: string) {
        setFormulario(atual => ({
            ...atual,
            especificacoes: {
                ...atual.especificacoes,
                [campo]: valor
            }
        }));
    }

    async function adicionarImagens(arquivos: FileList | null) {
        if (!arquivos || carregandoImagens) return;
        setErro('');

        const lista = Array.from(arquivos);

        if (formulario.imagens.length + lista.length > 5) {
            setErro('Adicione no máximo 5 imagens por produto.');
            return;
        }

        if (lista.some(a => !['image/png', 'image/jpeg', 'image/webp'].includes(a.type))) {
            setErro('Utilize imagens PNG, JPG ou WEBP.');
            return;
        }

        if (lista.some(a => a.size > 5 * 1024 * 1024)) {
            setErro('Cada imagem deve possuir até 5 MB.');
            return;
        }

        setCarregandoImagens(true);

        try {
            const imagens = await Promise.all(lista.map(arquivo =>
                new Promise<string>((resolve, reject) => {
                    const leitor = new FileReader();
                    leitor.onload = () => resolve(String(leitor.result));
                    leitor.onerror = () => reject(new Error('Falha na leitura'));
                    leitor.readAsDataURL(arquivo);
                })
            ));

            setFormulario(atual => ({
                ...atual,
                imagens: [...atual.imagens, ...imagens]
            }));
        } catch {
            setErro('Não foi possível carregar as imagens.');
        } finally {
            setCarregandoImagens(false);
        }
    }

    function removerImagem(indice: number) {
        setFormulario(atual => ({
            ...atual,
            imagens: atual.imagens.filter((_, i) => i !== indice)
        }));
    }

    function selecionarComponente(slot: string, produtoId: number) {
        setFormulario(atual => {
            const componentes = { ...atual.componentes };

            if (!produtoId) {
                delete componentes[slot];
            } else {
                componentes[slot] = { produtoId, quantidade: 1 };
            }

            return { ...atual, componentes };
        });
    }

    function alterarQuantidade(slot: string, quantidade: number) {
        setFormulario(atual => ({
            ...atual,
            componentes: {
                ...atual.componentes,
                [slot]: {
                    ...atual.componentes[slot],
                    quantidade
                }
            }
        }));
    }

    const totalComponentes = Object.values(formulario.componentes)
        .reduce((total, item) => {
            const produto = produtos.find(p => p.id === item.produtoId);
            return total + (produto?.preco || 0) * item.quantidade;
        }, 0);

    function salvarProduto() {
        setErro('');

        if (carregandoImagens) return;

        if (!formulario.nome.trim() ||
            !formulario.descricao.trim() ||
            !formulario.categoria ||
            !formulario.marca.trim() ||
            !formulario.modelo.trim()) {
            setErro('Preencha todos os campos obrigatórios.');
            return;
        }

        const preco = Number(formulario.preco);
        const estoqueMinimo = Number(formulario.estoqueMinimo);

        if (!formulario.preco.trim() || !Number.isFinite(preco) || preco < 0) {
            setErro('Informe um preço válido.');
            return;
        }

        if (!formulario.estoqueMinimo.trim() ||
            !Number.isInteger(estoqueMinimo) || estoqueMinimo < 0) {
            setErro('Informe um estoque mínimo válido.');
            return;
        }

        if (formulario.publicado && formulario.imagens.length === 0) {
            setErro('Adicione pelo menos uma imagem para publicar no site.');
            return;
        }

        if (pcCompleto) {
            const faltando = slotsPC.filter(s =>
                s.obrigatorio && !formulario.componentes[s.id]
            );

            if (faltando.length) {
                setErro(`Selecione: ${faltando.map(s => s.nome).join(', ')}.`);
                return;
            }

            for (const slot of slotsPC) {
                const item = formulario.componentes[slot.id];
                if (!item) continue;

                const produto = produtos.find(p => p.id === item.produtoId);

                if (!produto || !produto.ativo ||
                    produto.categoria !== slot.categoria ||
                    !Number.isInteger(item.quantidade) ||
                    item.quantidade < 1) {
                    setErro(`Componente inválido: ${slot.nome}.`);
                    return;
                }
            }
        }

        const dados = {
            ...formulario,
            nome: formulario.nome.trim(),
            descricao: formulario.descricao.trim(),
            marca: formulario.marca.trim(),
            modelo: formulario.modelo.trim(),
            preco: Math.round(preco * 100) / 100,
            estoqueMinimo,
            destaque: formulario.publicado && formulario.destaque
        };

        if (produtoEditando !== null) {
            setProdutos(atuais => atuais.map(p =>
                p.id === produtoEditando ? { ...p, ...dados } : p
            ));
        } else {
            setProdutos(atuais => [
                ...atuais,
                {
                    ...dados,
                    id: Math.max(0, ...atuais.map(p => p.id)) + 1,
                    estoque: 0,
                    ativo: true
                }
            ]);
        }

        fecharModal();
    }

    function alterarStatus(produto: Produto) {
        const acao = produto.ativo ? 'inativar' : 'reativar';

        if (!window.confirm(`Deseja ${acao} ${produto.nome}?`)) return;

        setProdutos(atuais => atuais.map(p =>
            p.id === produto.id ? { ...p, ativo: !p.ativo } : p
        ));
    }

    return (
        <div className="space-y-6">
            {/* CABEÇALHO */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">
                        Gerenciamento de produtos
                    </h1>
                    <p className="text-sm text-slate-500 mt-2">
                        Cadastre, consulte e gerencie os produtos da TechFix.
                    </p>
                </div>
                <button onClick={abrirCadastro}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer">
                    <Plus size={20}/> Novo produto
                </button>
            </div>

            {/* INDICADORES */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <CardIndicador titulo="Total de produtos"
                    valor={produtos.length} icone={Package} cor="azul"/>
                <CardIndicador titulo="Produtos ativos"
                    valor={ativos} icone={CheckCircle} cor="verde"/>
                <CardIndicador titulo="Estoque baixo"
                    valor={estoqueBaixo} icone={TriangleAlert} cor="amarelo"/>
            </div>

            {/* FILTROS E TABELA */}
            <section className="bg-white border border-slate-200 rounded-xl shadow-sm">
                <div className="p-5 flex flex-wrap gap-4 border-b border-slate-200">
                    <div className="relative flex-1 min-w-48">
                        <Search size={19} className="absolute left-3 top-3 text-slate-400"/>
                        <input type="search" placeholder="Pesquisar produto..."
                            value={pesquisa} onChange={e => setPesquisa(e.target.value)}
                            className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"/>
                    </div>
                    <select value={categoriaFiltro}
                        onChange={e => setCategoriaFiltro(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm">
                        <option value="">Todas as categorias</option>
                        {categorias.map(c => <option key={c}>{c}</option>)}
                    </select>
                    <select value={statusFiltro}
                        onChange={e => setStatusFiltro(e.target.value)}
                        className="border border-slate-200 rounded-lg px-4 py-3 text-sm">
                        <option value="">Todos os status</option>
                        <option value="ativo">Ativos</option>
                        <option value="inativo">Inativos</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-500">
                            <tr>
                                {['ID', 'Produto', 'Categoria', 'Preço', 'Estoque', 'Site', 'Status', 'Ações'].map(t =>
                                    <th key={t} className="p-4">{t}</th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {filtrados.map(p => (
                                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                                    <td className="p-4 text-slate-500">#{p.id}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center shrink-0">
                                                {p.imagens[0] ?
                                                    <img src={p.imagens[0]} alt={p.nome} className="w-full h-full object-contain"/> :
                                                    <Package size={23} className="text-slate-400"/>
                                                }
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-800">{p.nome}</p>
                                                <p className="text-xs text-slate-400">{p.marca}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-500">{p.categoria}</td>
                                    <td className="p-4 font-medium whitespace-nowrap">{moeda(p.preco)}</td>
                                    <td className={`p-4 font-semibold ${p.estoque <= p.estoqueMinimo ? 'text-red-600' : 'text-slate-700'}`}>
                                        {p.estoque}
                                    </td>
                                    <td className="p-4">
                                        <span className={`text-xs font-medium ${p.publicado && p.ativo ? 'text-green-600' : 'text-slate-400'}`}>
                                            {p.publicado && p.ativo ? 'Visível' : 'Oculto'}
                                        </span>
                                        {p.destaque && p.publicado && p.ativo &&
                                            <p className="text-xs text-blue-600 mt-1">Destaque</p>}
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${p.ativo ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {p.ativo ? 'Ativo' : 'Inativo'}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex gap-2">
                                            <button title="Editar produto"
                                                aria-label={`Editar ${p.nome}`}
                                                onClick={() => abrirEdicao(p)}
                                                className="p-2 bg-blue-50 text-blue-600 rounded-lg cursor-pointer">
                                                <Pencil size={17}/>
                                            </button>
                                            <button title={p.ativo ? 'Inativar' : 'Reativar'}
                                                onClick={() => alterarStatus(p)}
                                                className={`p-2 rounded-lg cursor-pointer ${p.ativo ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                                {p.ativo ? <Ban size={17}/> : <CheckCircle size={17}/>}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtrados.length === 0 &&
                                <tr>
                                    <td colSpan={8} className="p-12 text-center text-slate-500">
                                        Nenhum produto encontrado.
                                    </td>
                                </tr>
                            }
                        </tbody>
                    </table>
                </div>
                <div className="p-5 border-t border-slate-200 text-sm text-slate-500">
                    {filtrados.length} produtos encontrados
                </div>
            </section>

            {/* MODAL */}
            {modalAberto && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div role="dialog" aria-modal="true"
                        aria-labelledby="titulo-produto"
                        className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-xl">

                        <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-6 border-b border-slate-200">
                            <div>
                                <h2 id="titulo-produto" className="text-xl font-bold text-slate-800">
                                    {produtoEditando !== null ? 'Editar produto' : 'Cadastrar produto'}
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Informações comerciais e especificações técnicas
                                </p>
                            </div>
                            <button onClick={fecharModal} disabled={carregandoImagens}
                                aria-label="Fechar"
                                className="text-slate-400 hover:text-red-600 cursor-pointer">
                                <X size={24}/>
                            </button>
                        </div>

                        <form onSubmit={e => {
                            e.preventDefault();
                            salvarProduto();
                        }} className="p-6 space-y-6">

                            {/* INFORMAÇÕES BÁSICAS */}
                            <h3 className="font-bold text-slate-800">Informações do produto</h3>

                            <div>
                                <label className={estiloLabel}>Categoria</label>
                                <select required value={formulario.categoria}
                                    onChange={e => alterarCategoria(e.target.value)}
                                    className={estiloInput}>
                                    <option value="">Selecione uma categoria</option>
                                    {categorias.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className={estiloLabel}>Nome do produto</label>
                                <input required value={formulario.nome}
                                    placeholder="Nome comercial do produto"
                                    onChange={e => setFormulario({ ...formulario, nome: e.target.value })}
                                    className={estiloInput}/>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={estiloLabel}>Marca</label>
                                    <input required value={formulario.marca}
                                        onChange={e => setFormulario({ ...formulario, marca: e.target.value })}
                                        placeholder="Ex: AMD, Corsair, TechFix"
                                        className={estiloInput}/>
                                </div>
                                <div>
                                    <label className={estiloLabel}>Modelo</label>
                                    <input required value={formulario.modelo}
                                        onChange={e => setFormulario({ ...formulario, modelo: e.target.value })}
                                        placeholder="Modelo do produto"
                                        className={estiloInput}/>
                                </div>
                            </div>

                            <div>
                                <label className={estiloLabel}>Descrição</label>
                                <textarea required rows={3} value={formulario.descricao}
                                    onChange={e => setFormulario({ ...formulario, descricao: e.target.value })}
                                    className={estiloInput}
                                    placeholder="Descreva o produto..."/>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={estiloLabel}>Preço (R$)</label>
                                    <input required type="number" min="0" step="0.01"
                                        value={formulario.preco}
                                        onChange={e => setFormulario({ ...formulario, preco: e.target.value })}
                                        className={estiloInput}/>
                                </div>
                                <div>
                                    <label className={estiloLabel}>Estoque mínimo</label>
                                    <input required type="number" min="0" step="1"
                                        value={formulario.estoqueMinimo}
                                        onChange={e => setFormulario({ ...formulario, estoqueMinimo: e.target.value })}
                                        className={estiloInput}/>
                                </div>
                            </div>

                            <p className="text-xs text-slate-500">
                                O estoque será controlado pelo módulo de movimentações.
                            </p>

                            {/* IMAGENS */}
                            <section className="border-t border-slate-200 pt-6">
                                <h3 className="font-bold text-slate-800 mb-4">Imagens do produto</h3>

                                <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-8 hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition">
                                    <ImagePlus size={34} className="text-blue-600"/>
                                    <span className="text-sm font-semibold text-slate-700 mt-3">
                                        {carregandoImagens ? 'Carregando imagens...' : 'Clique para adicionar imagens'}
                                    </span>
                                    <span className="text-xs text-slate-400 mt-2">
                                        PNG, JPG ou WEBP • Até 5 imagens de 5 MB
                                    </span>
                                    <input type="file" multiple
                                        disabled={carregandoImagens}
                                        accept="image/png,image/jpeg,image/webp"
                                        className="hidden"
                                        onChange={e => {
                                            void adicionarImagens(e.target.files);
                                            e.target.value = '';
                                        }}/>
                                </label>

                                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
                                    {formulario.imagens.map((imagem, i) => (
                                        <div key={i} className="relative border border-slate-200 rounded-lg p-2">
                                            <img src={imagem} alt={`Imagem ${i + 1}`}
                                                className="w-full h-28 object-contain"/>
                                            <button type="button" disabled={carregandoImagens}
                                                onClick={() => removerImagem(i)}
                                                aria-label={`Remover imagem ${i + 1}`}
                                                className="absolute top-1 right-1 bg-red-50 text-red-600 p-2 rounded-lg cursor-pointer">
                                                <Trash2 size={15}/>
                                            </button>
                                            <p className="text-xs text-center text-slate-500 mt-2">
                                                {i === 0 ? 'Imagem principal' : `Imagem ${i + 1}`}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {pcCompleto &&
                                    <p className="text-xs text-slate-500 mt-3">
                                        Utilize fotos que correspondam aos componentes reais do computador.
                                    </p>
                                }
                            </section>

                            {/* ESPECIFICAÇÕES */}
                            {formulario.categoria && (
                                <section className="border-t border-slate-200 pt-6">
                                    <h3 className="font-bold text-slate-800 mb-4">
                                        Especificações técnicas
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {(camposTecnicos[formulario.categoria] || []).map(campo => (
                                            <div key={campo}>
                                                <label className={estiloLabel}>{campo}</label>
                                                <input value={formulario.especificacoes[campo] || ''}
                                                    onChange={e => alterarEspecificacao(campo, e.target.value)}
                                                    placeholder="Informe a especificação"
                                                    className={estiloInput}/>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            )}

                            {/* CONFIGURAÇÃO DO PC */}
                            {pcCompleto && (
                                <section className="border-t border-slate-200 pt-6">
                                    <h3 className="font-bold text-slate-800">Configuração do computador</h3>
                                    <p className="text-sm text-slate-500 mt-2 mb-5">
                                        Selecione os componentes cadastrados no catálogo.
                                    </p>

                                    <div className="space-y-4">
                                        {slotsPC.map(slot => {
                                            const selecionado = formulario.componentes[slot.id];
                                            const disponiveis = produtos.filter(p =>
                                                p.categoria === slot.categoria &&
                                                (p.ativo || p.id === selecionado?.produtoId)
                                            );

                                            return (
                                                <div key={slot.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                                                    <label className={estiloLabel}>
                                                        {slot.nome} {slot.obrigatorio ? '*' : '(opcional)'}
                                                    </label>
                                                    <div className="flex flex-wrap gap-3">
                                                        <select
                                                            required={slot.obrigatorio}
                                                            value={selecionado?.produtoId || ''}
                                                            onChange={e => selecionarComponente(slot.id, Number(e.target.value))}
                                                            className={`${estiloInput} flex-1 min-w-40 bg-white`}>
                                                            <option value="">
                                                                {slot.obrigatorio ? 'Selecione o componente' : 'Não possui'}
                                                            </option>
                                                            {disponiveis.map(p => (
                                                                <option key={p.id} value={p.id} disabled={!p.ativo}>
                                                                    {p.nome} — {moeda(p.preco)} — Estoque: {p.estoque}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        {selecionado && (
                                                            <input type="number" min="1" step="1" required
                                                                aria-label={`Quantidade de ${slot.nome}`}
                                                                value={selecionado.quantidade}
                                                                onChange={e => alterarQuantidade(slot.id, Number(e.target.value))}
                                                                className="w-20 border border-slate-200 bg-white rounded-lg px-3 py-3 text-sm"/>
                                                        )}
                                                    </div>
                                                    {disponiveis.length === 0 && (
                                                        <p className="text-xs text-amber-600 mt-2">
                                                            Nenhum componente cadastrado nesta categoria.
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="bg-blue-50 rounded-xl p-5 mt-5">
                                        <p className="text-sm text-slate-600">
                                            Soma dos preços dos componentes
                                        </p>
                                        <h3 className="text-2xl font-bold text-blue-600 mt-2">
                                            {moeda(totalComponentes)}
                                        </h3>
                                        <button type="button"
                                            onClick={() => setFormulario(atual => ({
                                                ...atual,
                                                preco: totalComponentes.toFixed(2)
                                            }))}
                                            className="text-sm font-semibold text-blue-600 mt-3 cursor-pointer">
                                            Utilizar como preço do computador
                                        </button>
                                    </div>
                                </section>
                            )}

                            {/* PUBLICAÇÃO */}
                            <section className="border-t border-slate-200 pt-6 space-y-4">
                                <h3 className="font-bold text-slate-800">Visibilidade no site</h3>

                                <label className="flex items-center gap-3 border border-slate-200 rounded-xl p-4 cursor-pointer">
                                    <input type="checkbox" checked={formulario.publicado}
                                        onChange={e => setFormulario(atual => ({
                                            ...atual,
                                            publicado: e.target.checked,
                                            destaque: e.target.checked && atual.destaque
                                        }))}
                                        className="w-5 h-5 accent-blue-600"/>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">Publicar no site</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Disponibilizar o produto no catálogo público.
                                        </p>
                                    </div>
                                </label>

                                <label className="flex items-center gap-3 border border-slate-200 rounded-xl p-4 cursor-pointer">
                                    <input type="checkbox" checked={formulario.destaque}
                                        disabled={!formulario.publicado}
                                        onChange={e => setFormulario({ ...formulario, destaque: e.target.checked })}
                                        className="w-5 h-5 accent-blue-600"/>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">Destacar na página inicial</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Exibir na seção de produtos em destaque.
                                        </p>
                                    </div>
                                </label>
                            </section>

                            {erro && (
                                <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                                    {erro}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-5 border-t border-slate-200">
                                <button type="button" onClick={fecharModal}
                                    disabled={carregandoImagens}
                                    className="px-5 py-3 border border-slate-200 rounded-lg text-sm cursor-pointer">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={carregandoImagens}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-50">
                                    Salvar produto
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdcProduto;