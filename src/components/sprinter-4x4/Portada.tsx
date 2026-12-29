"use client";

// Escena 1 de la página Sprinter 4x4 · Portada (tercera versión, D-097).
// Rechazadas antes: el marco que se abre con texto sobre los vehículos (D-092) y el bloque negro
// con el nombre de lado a lado arriba de la foto (D-096: «esto no tiene que ir», «el hero no se
// ve bien la imagen», «en vez de estar con la pantalla completa como corresponde»).
// Ahora: la foto oficial a pantalla completa desde el primer cuadro; el nombre, la frase y el
// botón van abajo, en la nieve, sin pisar ningún vehículo (D-093 sigue valiendo en eso).
// Movimiento: al cargar, una cortina negra baja y destapa la foto mientras se asienta, y el
// nombre sube letra por letra. Al bajar no se fija nada: la foto se queda atrás y el texto se
// va, mientras la escena siguiente sube.
// La foto es oficial de Mercedes-Benz Vans: ningún texto dice que es de una prueba propia.
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { BotonCromo } from "@/components/ui/BotonCromo";
import { waLink } from "@/lib/site";
import { pegar } from "@/lib/texto";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

const MENSAJE = "Hola Leonardo. Quiero consultar por la Sprinter 4x4.";

export default function Portada() {
  const sec = useRef<HTMLElement>(null);
  const nombre = useRef<HTMLHeadingElement>(null);
  const foto = useRef<HTMLDivElement>(null);
  const contenido = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const s = sec.current!;

      // ── entrada al cargar ──
      const split = SplitText.create(nombre.current, { type: "chars", mask: "chars" });
      gsap.set(split.masks, { paddingBottom: "0.26em", marginBottom: "-0.26em", paddingTop: "0.08em", marginTop: "-0.08em" });
      gsap.set(split.chars, { yPercent: 130 });
      gsap.set(".pt-entra", { opacity: 0, y: 18 });
      const img = s.querySelector<HTMLImageElement>("img");
      const entrada = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      entrada
        .to(".pt-cortina", { yPercent: 101, duration: 1.7, ease: "expo.inOut" }, 0)
        .fromTo(".pt-zoom", { scale: 1.14 }, { scale: 1, duration: 2.4 }, 0)
        .to(split.chars, { yPercent: 0, duration: 1.5, stagger: 0.04 }, 0.55)
        .to(".pt-entra", { opacity: 1, y: 0, duration: 1.1, stagger: 0.1 }, 1.0);
      void (img?.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => entrada.play());

      // ── atado al scroll: la foto se queda atrás y el texto se va (un solo valor, G-088) ──
      const estado = { p: 0 };
      const pintar = () => {
        foto.current!.style.transform = `translate3d(0, ${estado.p * 16}%, 0)`;
        const c = contenido.current!;
        const k = gsap.utils.clamp(0, 1, estado.p / 0.55);
        c.style.transform = `translate3d(0, ${-k * 8}svh, 0)`;
        c.style.opacity = String(1 - k);
      };
      gsap.to(estado, {
        p: 1,
        ease: "none",
        onUpdate: pintar,
        scrollTrigger: { trigger: s, start: "top top", end: "bottom top", scrub: true, onRefresh: pintar },
      });

      return () => split.revert();
    },
    { scope: sec },
  );

  return (
    <section ref={sec} aria-label="Sprinter 4x4" className="relative h-svh min-h-[340px] overflow-hidden bg-mb-black text-white">
      {/* la foto, a pantalla completa */}
      <div ref={foto} className="absolute inset-0 will-change-transform">
        <picture className="pt-zoom absolute inset-0 block">
          <source media="(max-aspect-ratio: 1/1)" type="image/avif" srcSet="/sprinter-4x4/portada-vertical.avif" />
          <source media="(max-aspect-ratio: 1/1)" type="image/webp" srcSet="/sprinter-4x4/portada-vertical.webp" />
          <source type="image/avif" srcSet="/sprinter-4x4/portada.avif" />
          <img
            src="/sprinter-4x4/portada.webp"
            alt="Tres Mercedes-Benz Sprinter 4x4 en un camino de montaña nevado: una Combi, un Furgón y un Chasis"
            fetchPriority="high"
            className="h-full w-full object-cover object-[50%_60%]"
          />
        </picture>
        <span aria-hidden className="pt-cortina absolute inset-0 bg-mb-black motion-reduce:hidden" />
      </div>

      {/* velo neutro abajo, donde va el texto: en la nieve, debajo de los vehículos */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-[linear-gradient(to_top,rgba(5,5,5,0.86)_0%,rgba(5,5,5,0.55)_45%,rgba(5,5,5,0)_100%)]" />

      <div ref={contenido} className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-[1600px] px-6 pb-[clamp(1.25rem,5svh,3.25rem)] will-change-transform md:px-12 ancho:flex ancho:items-end ancho:justify-between ancho:gap-10">
        <div>
          <h1 ref={nombre} className="whitespace-nowrap font-display text-[min(clamp(3.3rem,1rem+11.5vw,11rem),15svh)] font-medium leading-[0.92] tracking-[-0.035em] ancho:text-[min(clamp(3rem,1rem+7.5vw,9.5rem),16svh)]">
            Sprinter <span className="text-mb-blue">4x4</span>
          </h1>
          <p className="pt-entra mt-[clamp(0.5rem,1.8svh,1.25rem)] text-[17px] leading-snug text-white ancho:whitespace-nowrap ancho:text-[min(clamp(1rem,0.8rem+0.7vw,1.7rem),max(16px,4.2svh))]">
            <span className="block font-semibold">{pegar("Tracción en las cuatro ruedas y caja automática.")}</span>
            <span className="block text-white/75">{pegar("La consultás con Leonardo Guzmán, en Automotores Mega SA, Paraná.")}</span>
          </p>
        </div>
        <div className="pt-entra mt-[clamp(0.9rem,2.6svh,1.5rem)] shrink-0 ancho:mt-0 ancho:pb-1">
          <BotonCromo href={waLink(MENSAJE)} externo tono="verde">
            <span className="flex items-center gap-2.5">
              <WhatsAppIcon className="h-4 w-4" />
              Escribime
            </span>
          </BotonCromo>
        </div>
      </div>
    </section>
  );
}
