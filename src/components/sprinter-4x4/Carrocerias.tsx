"use client";

// Escena 4 de la página Sprinter 4x4 · Las tres carrocerías (plan de la entrada 64;
// referencia elegida por Mateo: Polestar 4, una imagen grande por pantalla con poco texto).
// - Tres pantallas claras (el «papel» del sitio, que alterna con el negro de las escenas
//   anteriores). Cada una se queda fija y la siguiente sube y la tapa, como hojas apiladas.
// - En cada una manda la Sprinter, que entra rodando desde el costado mientras su hoja sube;
//   el nombre de la carrocería va enorme, del lado opuesto. Ningún texto pisa el vehículo.
// - La hoja que queda debajo se achica apenas y se apaga mientras la siguiente la tapa.
// Sin nada que tocar para enterarse: el link a la ficha es lo único que se toca.
// Datos: OQ-026, sin precios. Las fotos de estudio son Sprinter sin el kit 4x4.
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MODELOS_MENU } from "@/lib/vehicles/menu-modelos";
import { pegar } from "@/lib/texto";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const ficha = (nombre: string) => MODELOS_MENU.find((m) => m.nombre === nombre)?.href ?? "/#gama-sprinter";

const CARROCERIAS = [
  {
    nombre: "Furgón",
    frase: "Para cargar: la caja cerrada de siempre, ahora con tracción en las cuatro ruedas.",
    traccion: "Con tracción permanente o a demanda.",
    href: ficha("Sprinter Furgón"),
    link: "Ver la ficha del Furgón",
    foto: "/sprinter-4x4/recortes/furgon.webp",
    ancho: 1225,
    alto: 778,
    fondo: "bg-paper-0",
  },
  {
    nombre: "Combi",
    frase: "Para llevar gente: 15 o 19 pasajeros, más el conductor.",
    traccion: "Con tracción a demanda.",
    href: ficha("Sprinter Combi"),
    link: "Ver la ficha de la Combi",
    foto: "/sprinter-4x4/recortes/combi.webp",
    ancho: 1215,
    alto: 802,
    fondo: "bg-paper-1",
  },
  {
    nombre: "Chasis",
    frase: "Para armarlo a tu medida: la cabina y el bastidor, listos para la caja que necesite tu trabajo.",
    traccion: "Con tracción permanente o a demanda.",
    href: ficha("Sprinter Chasis"),
    link: "Ver la ficha del Chasis",
    foto: "/sprinter-4x4/recortes/chasis.webp",
    ancho: 1175,
    alto: 821,
    fondo: "bg-paper-0",
  },
];

export default function Carrocerias() {
  const sec = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const hojas = gsap.utils.toArray<HTMLElement>(".cr-hoja");
      hojas.forEach((hoja, i) => {
        const auto = hoja.querySelector(".cr-auto");
        const deLado = i % 2 === 0 ? 1 : -1; // el vehículo entra desde su lado de la pantalla
        // mientras la hoja sube: el vehículo rueda hasta su lugar y el nombre termina de subir
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hoja, start: "top bottom", end: "top top", scrub: 0.9 } })
          .fromTo(auto, { xPercent: 22 * deLado }, { xPercent: 0, ease: "power2.out" }, 0)
          .fromTo(hoja.querySelectorAll(".cr-sube"), { yPercent: 110 }, { yPercent: 0, ease: "power2.out", stagger: 0.08 }, 0.25)
          .fromTo(hoja.querySelectorAll(".cr-entra"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, ease: "power2.out", stagger: 0.08 }, 0.45);
        // cuando la siguiente la tapa: la de abajo se achica apenas y se apaga
        const sig = hojas[i + 1];
        if (sig) {
          gsap.fromTo(
            hoja.querySelector(".cr-adentro"),
            { scale: 1, opacity: 1 },
            { scale: 0.93, opacity: 0.35, ease: "none", transformOrigin: "50% 40%", scrollTrigger: { trigger: sig, start: "top bottom", end: "top top", scrub: true } },
          );
        }
      });
    },
    { scope: sec },
  );

  return (
    <section ref={sec} aria-label="Las tres carrocerías" data-nav-theme="papel" className="relative bg-paper-0 text-ink">
      <h2 className="sr-only">Las tres carrocerías de la Sprinter 4x4</h2>
      {CARROCERIAS.map((c, i) => {
        const espejo = i % 2 === 1; // la del medio va al revés: texto a la derecha
        return (
          <article key={c.nombre} className={`cr-hoja sticky top-0 h-svh min-h-[340px] overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:min-h-0 ${c.fondo}`}>
            <div className="cr-adentro mx-auto grid h-full w-full max-w-[1600px] grid-cols-[minmax(0,1fr)] content-center gap-y-[clamp(1rem,3svh,2rem)] px-6 pb-[clamp(1rem,4svh,3rem)] pt-[calc(var(--escena-top)+0.75rem)] md:px-12 ancho:grid-cols-[repeat(12,minmax(0,1fr))] ancho:items-center ancho:gap-x-6">
              {/* el nombre y lo que hay que saber */}
              <div className={`ancho:row-start-1 ${espejo ? "ancho:col-start-8 ancho:col-end-13" : "ancho:col-start-1 ancho:col-end-6"}`}>
                <h3 className="overflow-hidden pb-[0.1em] font-display text-[min(clamp(3.2rem,2rem+7vw,9rem),13svh)] font-medium leading-[0.9] tracking-[-0.03em]">
                  <span className="cr-sube block">{c.nombre}</span>
                </h3>
                <p className="cr-entra mt-[clamp(0.75rem,2.5svh,1.75rem)] text-[17px] leading-relaxed text-ink ancho:text-[clamp(1.1rem,0.85rem+0.6vw,1.45rem)]">{pegar(c.frase)}</p>
                <p className="cr-entra mt-2 text-[16px] font-semibold leading-relaxed text-ink ancho:text-[clamp(1rem,0.85rem+0.4vw,1.2rem)]">{pegar(c.traccion)}</p>
                <Link
                  href={c.href}
                  className="cr-entra group mt-[clamp(1rem,3svh,2rem)] inline-flex min-h-11 items-center gap-3 text-[16px] font-medium text-ink ancho:text-[clamp(1rem,0.85rem+0.4vw,1.2rem)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  <span className="border-b border-ink pb-1">{pegar(c.link)}</span>
                  <span aria-hidden className="transition-transform duration-700 ease-[var(--ease-primary)] [@media(hover:hover)]:group-hover:translate-x-1.5">→</span>
                </Link>
              </div>

              {/* el vehículo */}
              <div className={`cr-auto relative ancho:row-start-1 ${espejo ? "ancho:col-start-1 ancho:col-end-8" : "ancho:col-start-6 ancho:col-end-13"}`}>
                <div className="relative mx-auto w-full max-w-[min(100%,46svh)] ancho:max-w-[min(100%,104svh)]">
                  <span aria-hidden className="pointer-events-none absolute bottom-[-2%] left-[4%] h-[16%] w-[92%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(11,11,13,0.28),rgba(11,11,13,0))]" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.foto} alt={`Sprinter ${c.nombre}`} width={c.ancho} height={c.alto} loading="lazy" className="relative block h-auto w-full" />
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
