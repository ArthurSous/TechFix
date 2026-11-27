import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

import pcGamer from '../assets/pc-gamer.png';

function Hero() {
    return (
        <section className="bg-slate-50">

            <div className="max-w-7xl mx-auto px-8 py-24 grid grid-cols-1 md:grid-cols-2 items-center gap-12">

                <div>

                    <span className="text-blue-600 font-bold text-sm tracking-widest">
                        TECNOLOGIA E PERFORMANCE
                    </span>

                    <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 leading-tight mt-6">

                        Seu próximo computador começa{' '}

                        <span className="text-blue-600">
                            aqui.
                        </span>

                    </h1>

                    <p className="text-lg text-slate-500 leading-relaxed mt-6">
                        Monte seu PC, encontre os melhores componentes e conte com assistência técnica especializada.
                    </p>

                    <div className="flex flex-wrap gap-4 mt-8">

                        <Link
                            to="/monte-seu-pc"
                            className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-4 rounded-lg transition-colors"
                        >
                            Monte seu PC
                            <ArrowRight size={22}/>
                        </Link>

                        <Link
                            to="/assistencia-tecnica"
                            className="flex items-center justify-center border border-slate-300 hover:bg-slate-100 hover:border-blue-600 text-slate-700 font-semibold px-6 py-4 rounded-lg transition-colors"
                        >
                            Conheça nossos serviços
                        </Link>

                    </div>

                </div>

                <div className="flex items-center justify-center">

                    <img
                        src={pcGamer}
                        alt="Computador Gamer TechFix"
                        className="w-full object-contain mix-blend-multiply"
                    />

                </div>

            </div>

        </section>
    );
}

export default Hero;