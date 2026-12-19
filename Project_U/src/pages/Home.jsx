// Portada con el diseño K: oscura, con carrusel 3D de categorías.
// Tiene su propio encabezado y pie; las demás páginas usan los de siempre.
import '../styles/inicio.css';
import Header from '../components/inicio/Header';
import Intro from '../components/inicio/Intro';
import CategoryCarousel from '../components/inicio/CategoryCarousel';
import ProductReveal from '../components/inicio/ProductReveal';
import Ofertas from '../components/inicio/Ofertas';
import MotoSearch from '../components/inicio/MotoSearch';
import Workshops from '../components/inicio/Workshops';
import Footer from '../components/inicio/Footer';
import { BigBrake, BrandMarquee, HowItWorks, WhatsAppCta } from '../components/inicio/Secciones';

export default function Home() {
  return (
    <div className="k">
      <Header />
      <main>
        <Intro />
        <CategoryCarousel />
        <Ofertas />
        <ProductReveal />
        <MotoSearch />
        <BrandMarquee />
        <HowItWorks />
        <Workshops />
        <WhatsAppCta />
        <BigBrake />
      </main>
      <Footer />
    </div>
  );
}
