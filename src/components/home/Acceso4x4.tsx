"use client";

// Inicio · acceso a la página de la Sprinter 4x4 (2026-12-29).
// Mateo: «yo separaría y haría una sección con una imagen o con algo que lo lleve: descubrí
// todo sobre Sprinter 4x4 y su fábrica». Eligió la referencia 5 (inicio de polestar.com): la
// foto a pantalla completa, un título chico, una frase y un botón. Nada más.
// La foto es la oficial que abre /sprinter-4x4: al tocar el botón, la página arranca con la
// misma imagen. Reglas heredadas de esa página: ningún texto pisa un vehículo (D-093) y la
// composición se elige por la forma de la pantalla, nunca con `lg:` (G-091).
// Tres composiciones, según dónde la foto deja lugar:
// - vertical (celular): título y frase arriba, en el cielo; el botón abajo, en la nieve.
// - apaisada baja o angosta: todo abajo, en la nieve, en una fila.
// - apaisada grande (≥1400 × 760): todo arriba a la izquierda, como la referencia.
// La foto se agranda lo justo (`min-h`) para que los vehículos queden debajo del texto.
// Movimiento: el título sube letra por letra al llegar (una vez); en apaisado la foto va un
// poco más lenta que la página. No se fija la pantalla.
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { BotonCromo } from "@/components/ui/BotonCromo";
import { pegar } from "@/lib/texto";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const FRASE = "Dos sistemas de tracción, tres carrocerías y la fábrica por dentro.";
const BOTON = "Ver la Sprinter 4x4";

export default function Acceso4x4() {
  const sec = useRef<HTMLElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const foto = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const s = sec.current!;

      // entrada, una sola vez, con la sección ya en pantalla
      const split = SplitText.create(titulo.current, { type: "chars", mask: "chars" });
      gsap.set(split.masks, { paddingBottom: "0.2em", marginBottom: "-0.2em" });
      gsap.set(split.chars, { yPercent: 125 });
      gsap.set(".ac-entra", { opacity: 0, y: 16 });
      gsap
        .timeline({ defaults: { ease: "expo.out" }, scrollTrigger: { trigger: s, start: "top 70%", once: true } })
        .to(split.chars, { yPercent: 0, duration: 1.4, stagger: 0.035 }, 0)
        .to(".ac-entra", { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.35);

      // en apaisado, la foto va más lenta que la página (±3 % del alto; en 0 con la sección centrada)
      const mm = gsap.matchMedia();
      mm.add("(min-aspect-ratio: 4/3) and (min-width: 640px)", () => {
        const estado = { p: 0 };
        const pintar = () => {
          foto.current!.style.transform = `translate3d(0, ${(estado.p - 0.5) * 6}%, 0)`;
        };
        gsap.to(estado, {
          p: 1,
          ease: "none",
          onUpdate: pintar,
          scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: true, onRefresh: pintar },
        });
        return () => {
          if (foto.current) foto.current.style.transform = "";
        };
      });

      return () => {
        mm.revert();
        split.revert();
      };
    },
    { scope: sec },
  );

  return (
    <section ref={sec} id="sprinter-4x4" aria-label="Sprinter 4x4" className="relative h-svh min-h-[340px] overflow-hidden bg-mb-black text-white">
      {/* la foto: más alta que la pantalla donde hace falta, para dejar el cielo libre arriba */}
      <div className="absolute inset-x-0 top-0 h-full min-h-[920px] ancho:top-[-4%] ancho:h-[108%] ancho:min-h-0 [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:min-h-[1280px]">
        <div ref={foto} className="absolute inset-0 will-change-transform">
          <picture className="absolute inset-0 block">
            <source media="(max-aspect-ratio: 1/1)" type="image/avif" srcSet="/sprinter-4x4/portada-vertical.avif" />
            <source media="(max-aspect-ratio: 1/1)" type="image/webp" srcSet="/sprinter-4x4/portada-vertical.webp" />
            <source type="image/avif" srcSet="/sprinter-4x4/portada.avif" />
            <img
              src="/sprinter-4x4/portada.webp"
              alt="Tres Mercedes-Benz Sprinter 4x4 en un camino de montaña nevado: una Combi, un Furgón y un Chasis"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
          </picture>
        </div>
      </div>

      {/* velos: arriba para el header y el texto del cielo; abajo para el texto de la nieve */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[46%] bg-[linear-gradient(to_bottom,rgba(5,5,5,0.82)_0%,rgba(5,5,5,0.45)_50%,rgba(5,5,5,0)_100%)] ancho:h-[30%] [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:h-[52%]" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(to_top,rgba(5,5,5,0.8)_0%,rgba(5,5,5,0.4)_55%,rgba(5,5,5,0)_100%)] ancho:h-[52%] [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:hidden" />

      {/* título y frase (y el botón, en la composición grande) */}
      <div className="absolute inset-x-0 top-[calc(var(--nav-h,80px)+0.75rem)] mx-auto w-full max-w-[1600px] px-6 md:px-12 ancho:bottom-[clamp(1.25rem,5svh,3rem)] ancho:top-auto ancho:pr-[17rem] [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:bottom-auto [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:top-[calc(var(--nav-h,80px)+0.5rem)] [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:pr-12">
        <h2 ref={titulo} className="whitespace-nowrap text-h1 font-display font-medium leading-[1] text-white">
          Sprinter <span className="text-mb-blue">4x4</span>
        </h2>
        <p className="ac-entra mt-2.5 text-[17px] font-medium leading-snug text-white ancho:whitespace-nowrap ancho:text-[min(clamp(1rem,0.85rem+0.5vw,1.3rem),max(16px,4.4svh))]">
          {pegar(FRASE)}
        </p>
        <div className="ac-entra mt-5 hidden [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:block">
          <BotonCromo href="/sprinter-4x4">{BOTON}</BotonCromo>
        </div>
      </div>

      {/* el botón, abajo: en la nieve (celular) o a la derecha de la fila (apaisada baja) */}
      <div className="ac-entra absolute bottom-[clamp(1.5rem,6svh,3rem)] left-6 md:left-12 ancho:bottom-[clamp(1.25rem,5svh,3rem)] ancho:left-auto ancho:right-[max(1.5rem,calc((100vw-1600px)/2+3rem))] [@media(min-aspect-ratio:4/3)_and_(min-width:1400px)_and_(min-height:760px)]:hidden">
        <BotonCromo href="/sprinter-4x4">{BOTON}</BotonCromo>
      </div>
    </section>
  );
}
