import Header from '../../componentes/Header';
import Hero from '../../componentes/Hero';
import ProdutosDestaque from '../../componentes/ProdutosDestaque';
import Footer from '../../componentes/Footer';

function Home() {
    return (
        <div className="min-h-screen flex flex-col">

            <Header />

            <main className="flex-1">

                <Hero />
                <ProdutosDestaque />

            </main>

            <Footer />

        </div>
    );
}

export default Home;