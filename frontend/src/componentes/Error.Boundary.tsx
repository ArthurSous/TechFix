import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { TriangleAlert, RefreshCw, Home } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    temErro: boolean;
}

class ErrorBoundary extends Component<Props, State> {
    state: State = {
        temErro: false
    };

    static getDerivedStateFromError(): State {
        return { temErro: true };
    }

    componentDidCatch(erro: Error, info: ErrorInfo) {
        if (import.meta.env.DEV) {
            console.error('Erro na TechFix:', erro, info);
        }
    }

    render() {
        if (this.state.temErro) {
            return (
                <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 max-w-lg w-full text-center">

                        <h1 className="text-3xl font-bold text-slate-900">
                            Tech<span className="text-blue-600">Fix</span>
                        </h1>

                        <div className="bg-amber-50 text-amber-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mt-8">
                            <TriangleAlert size={32} />
                        </div>

                        <h2 className="text-2xl font-bold text-slate-800 mt-6">
                            Algo deu errado
                        </h2>

                        <p className="text-sm text-slate-500 mt-3">
                            Ocorreu um problema inesperado ao carregar esta página.
                            Tente novamente.
                        </p>

                        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">
                            <button
                                onClick={() => window.location.reload()}
                                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold text-sm"
                            >
                                <RefreshCw size={18} />
                                Tentar novamente
                            </button>

                            <a
                                href="/"
                                className="flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 px-5 py-3 rounded-lg font-semibold text-sm"
                            >
                                <Home size={18} />
                                Voltar ao início
                            </a>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;