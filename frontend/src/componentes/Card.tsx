import { ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface CardProps {
    icone: LucideIcon;
    titulo: string;
    descricao: string;
    textoBotao: string;
}

function Card({
    icone: Icone,
    titulo,
    descricao,
    textoBotao
}: CardProps) {

    return (
        <div className="bg-white border border-slate-200 rounded-xl p-8 flex flex-col items-start hover:border-blue-500 hover:shadow-lg transition-all duration-200">

            <div className="bg-blue-50 p-4 rounded-xl">
                <Icone size={28} className="text-blue-600" />
            </div>

            <h3 className="text-xl font-bold text-slate-800 mt-5">
                {titulo}
            </h3>

            <p className="text-slate-500 leading-relaxed mt-3">
                {descricao}
            </p>

            <button className="flex items-center gap-2 text-blue-600 font-semibold cursor-pointer mt-auto pt-6 hover:text-blue-800">
                {textoBotao}
                <ArrowRight size={18} />
            </button>

        </div>
    );
}

export default Card;