
import type { LucideIcon } from 'lucide-react';

// Propriedades do indicador
interface CardIndicadorProps {
    titulo: string;
    valor: string | number;
    icone: LucideIcon;
    descricao?: string;
    cor?: 'azul' | 'verde' | 'vermelho' | 'amarelo' | 'roxo';
}

function CardIndicador({
    titulo,
    valor,
    icone: Icone,
    descricao,
    cor = 'azul'
}: CardIndicadorProps) {

    // Cores disponíveis para os indicadores
    const cores = {
        azul: {
            fundo: 'bg-blue-50',
            texto: 'text-blue-600'
        },

        verde: {
            fundo: 'bg-green-50',
            texto: 'text-green-600'
        },

        vermelho: {
            fundo: 'bg-red-50',
            texto: 'text-red-600'
        },

        amarelo: {
            fundo: 'bg-amber-50',
            texto: 'text-amber-600'
        },

        roxo: {
            fundo: 'bg-purple-50',
            texto: 'text-purple-600'
        }
    };

    const estilo = cores[cor];

    return (

        <article className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-200 min-w-0">

            {/* Título e ícone */}
            <div className="flex items-center justify-between gap-3">

                <p className="text-sm font-medium text-slate-500">

                    {titulo}

                </p>

                <div className={`p-3 rounded-xl shrink-0 ${estilo.fundo}`}>

                    <Icone
                        size={24}
                        strokeWidth={1.8}
                        className={estilo.texto}
                    />

                </div>

            </div>

            {/* Valor do indicador */}
            <h3 className="text-2xl font-bold text-slate-800 mt-4 break-words tabular-nums">

                {valor}

            </h3>

            {/* Descrição opcional */}
            {descricao && (

                <p className={`text-xs font-medium mt-3 leading-relaxed ${estilo.texto}`}>

                    {descricao}

                </p>

            )}

        </article>

    );

}

export default CardIndicador;
