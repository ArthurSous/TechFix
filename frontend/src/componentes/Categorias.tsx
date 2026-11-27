import { Cpu, Monitor, Wrench } from 'lucide-react';
import Card from './Card';

function Categorias() {
    return (
        <section className="bg-white py-16">

            <div className="max-w-7xl mx-auto px-8">

                <div className="text-center mb-10">

                    <h2 className="text-3xl font-bold text-slate-900">
                        O que você procura?
                    </h2>

                    <p className="text-slate-500 mt-3">
                        Encontre a solução ideal para suas necessidades.
                    </p>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    <Card
                        icone={Cpu}
                        titulo="Componentes"
                        descricao="Encontre peças de qualidade para seu computador."
                        textoBotao="Ver produtos"
                    />

                    <Card
                        icone={Monitor}
                        titulo="Monte seu PC"
                        descricao="Personalize seu computador de acordo com suas necessidades."
                        textoBotao="Começar montagem"
                    />

                    <Card
                        icone={Wrench}
                        titulo="Assistência técnica"
                        descricao="Manutenção, diagnóstico e suporte especializado."
                        textoBotao="Conhecer serviços"
                    />

                </div>

            </div>

        </section>
    );
}

export default Categorias;