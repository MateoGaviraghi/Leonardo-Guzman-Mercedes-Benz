"use client";

// «Pista»: cómo se recorren en pantalla parada (celular) las escenas por pasos de /sprinter-4x4.
// Elegida por Mateo el 2026-12-30 entre tres prototipos (Pista, Cinta, Telón), después de
// rechazar las escenas donde «todo es lo mismo pero se va cambiando el texto», las flechas y
// los bloques sin movimiento. La vara es el recorrido de Leonardo del inicio:
// - la pantalla queda fija y la pista viaja de costado: cambia la pantalla entera;
// - una pantalla de scroll por paso: 60 % de viaje y 40 % quieto para leer;
// - número gigante calado, contador «01 / 05» y barra de avance: se ve dónde estás y cuánto falta;
// - se avanza solo bajando: sin flechas ni gestos de costado.
// Patrón: un solo valor de avance y `pintar()` a mano (G-088).
import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { pegar } from "@/lib/texto";

gsap.registerPlugin(useGSAP, ScrollTrigger);
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

export const VERTICAL = "not all and (min-aspect-ratio: 4/3), (max-width: 639.98px)";
export const APAISADA = "(min-aspect-ratio: 4/3) and (min-width: 640px)";

const QUIETO = 0.4;
const VIAJE = 0.6;

export type PanelPista = { clave: string; media: ReactNode; pie: ReactNode };
type Props = {
  titulo: string;
  /** «Estación», «Paso», «Sistema»: lo que cuenta el contador */
  etiqueta: string;
  paneles: PanelPista[];
  /**
   * Para lo que la escena mueve por su cuenta (una película, un número que cuenta).
   * `llegada[i]` va de 0 a 1 mientras el panel `i` llega a su lugar (el primero, durante la pausa inicial).
   */
  alPintar?: (raiz: HTMLElement, llegada: number[], pos: number) => void;
};

export default function PistaMovil({ titulo, etiqueta, paneles, alPintar }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const N = paneles.length;

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const r = raiz.current!;
      const mm = gsap.matchMedia();
      mm.add(VERTICAL, () => {
        const q = (sel: string) => Array.from(r.querySelectorAll<HTMLElement>(sel));
        const pista = r.querySelector<HTMLElement>(".pm-pista")!;
        const textos = q(".pm-texto");
        const numeros = q(".pm-num");
        const cuenta = r.querySelector<HTMLElement>(".pm-cuenta")!;
        const avance = r.querySelector<HTMLElement>(".pm-avance")!;
        const videos = q(".pm-panel").map((p) => p.querySelector<HTMLVideoElement>("video"));

        const LARGO = QUIETO + (N - 1) * (VIAJE + QUIETO) + 0.2;
        const suave = gsap.parseEase("power2.inOut");
        const tramo = (k: number, desde: number, hasta: number) => gsap.utils.clamp(0, 1, (k - desde) / (hasta - desde));

        const estado = { p: 0 };
        let activa = -1;
        let aLaVista = false;
        const reproducir = () =>
          videos.forEach((v, i) => {
            if (!v) return;
            if (aLaVista && i === activa) void v.play().catch(() => {});
            else v.pause();
          });
        const pintar = () => {
          const t = estado.p * LARGO;
          const llegada = [tramo(t, 0, QUIETO)];
          let pos = 0;
          for (let j = 0; j < N - 1; j++) {
            const a = QUIETO + j * (VIAJE + QUIETO);
            const k = suave(tramo(t, a, a + VIAJE));
            llegada.push(k);
            pos += k;
          }
          pista.style.transform = `translate3d(${(-pos * 100) / N}%, 0, 0)`;
          // el texto y el número llegan un poco después que la pantalla
          textos.forEach((el, i) => {
            const d = gsap.utils.clamp(-1, 1, i - pos);
            el.style.transform = `translate3d(${d * 22}%, 0, 0)`;
            el.style.opacity = String(1 - gsap.utils.clamp(0, 1, Math.abs(d) * 1.7));
          });
          numeros.forEach((el, i) => (el.style.transform = `translate3d(${gsap.utils.clamp(-1, 1, i - pos) * 45}%, 0, 0)`));
          avance.style.transform = `scaleX(${(pos + 1) / N})`;
          const ahora = Math.round(pos);
          if (ahora !== activa) {
            activa = ahora;
            cuenta.textContent = `0${ahora + 1}`;
            reproducir();
          }
          alPintar?.(r, llegada, pos);
        };
        pintar();

        const cerca = new IntersectionObserver(
          ([e]) => {
            if (!e.isIntersecting) return;
            cerca.disconnect();
            r.dataset.cerca = "1";
            r.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((img) => (img.loading = "eager"));
            pintar();
          },
          { rootMargin: "150% 0px" },
        );
        // no antes de que la página termine de cargar: la portada va primero
        const mirar = () => window.setTimeout(() => cerca.observe(r), 600);
        if (document.readyState === "complete") mirar();
        else window.addEventListener("load", mirar, { once: true });

        const ojo = new IntersectionObserver(
          ([e]) => {
            aLaVista = e.isIntersecting;
            reproducir();
          },
          { threshold: 0.25 },
        );
        ojo.observe(r);

        gsap.from(q(".pm-entra"), {
          opacity: 0,
          y: 26,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: r, start: "top 65%", once: true },
        });
        gsap.to(estado, {
          p: 1,
          ease: "none",
          onUpdate: pintar,
          scrollTrigger: { trigger: r, start: "top top", end: `+=${LARGO * 100}%`, pin: true, scrub: 0.9, anticipatePin: 1, onRefresh: pintar },
        });
        return () => {
          ojo.disconnect();
          cerca.disconnect();
          window.removeEventListener("load", mirar);
        };
      });
      return () => mm.revert();
    },
    { scope: raiz },
  );

  return (
    <div className="ancho:hidden motion-reduce:hidden">
      <div ref={raiz} className="relative h-svh min-h-[480px] overflow-hidden bg-mb-black text-white">
        <h2 className="pm-entra absolute inset-x-0 top-0 z-20 whitespace-nowrap px-6 pt-[calc(var(--escena-top)+0.9rem)] font-display text-[clamp(1.6rem,7.4vw,2.4rem)] font-medium leading-[1] tracking-[-0.02em]">
          {pegar(titulo)}
        </h2>
        <div className="pm-entra absolute inset-x-0 bottom-[4.25rem] top-[calc(var(--escena-top)+3.9rem)] overflow-hidden">
          <div className="pm-pista flex h-full will-change-transform" style={{ width: `${N * 100}%` }}>
            {paneles.map((p, i) => (
              <div key={p.clave} className="pm-panel flex h-full shrink-0 grow basis-0 flex-col px-6">
                <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size]">{p.media}</div>
                <div className="relative mt-3 pb-2">
                  <span aria-hidden className="pm-num pointer-events-none absolute bottom-0 right-0 font-display text-[8.5rem] font-medium leading-none text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.28)]">
                    {i + 1}
                  </span>
                  <div className="pm-texto relative">{p.pie}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* dónde estás y cuánto falta */}
        <div className="pm-entra absolute inset-x-0 bottom-0 px-6 pb-[clamp(0.9rem,2.6svh,1.5rem)]">
          <div aria-hidden className="h-[3px] w-full bg-white/15">
            <span className="pm-avance block h-full origin-left bg-mb-blue" style={{ transform: `scaleX(${1 / N})` }} />
          </div>
          <p className="mt-2 flex items-baseline justify-between text-[15px] font-semibold text-white">
            <span>{etiqueta}</span>
            <span className="tabular-nums">
              <span className="pm-cuenta text-mb-blue">01</span> / 0{N}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
