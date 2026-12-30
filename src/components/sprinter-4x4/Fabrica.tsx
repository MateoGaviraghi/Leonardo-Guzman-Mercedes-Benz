"use client";

// Escena 5 de la página Sprinter 4x4 · La fábrica («La línea»).
// Material propio que pasó Mateo: fotos y videos tomados adentro del Centro Industrial Juan
// Manuel Fangio. La pantalla queda quieta y la Sprinter avanza por cinco estaciones, en el
// orden real de la planta. En cada una hay tres cuadros verticales (el material es todo
// vertical): al bajar suben y salen por arriba, como en una cinta, y entran los de la
// estación que sigue. Se muestra solo (D-090) y ningún texto pisa una foto (D-093).
// No se usa una tira que se mueve de costado: el inicio ya tiene un recorrido así (D-091).
// Patrón de animación: un solo valor de avance y `pintar()` a mano (G-088).
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { pegar } from "@/lib/texto";

gsap.registerPlugin(useGSAP, ScrollTrigger);
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

const BASE = "/sprinter-4x4/fabrica/";
type Cuadro = { archivo: string; video?: true; alt: string; foco?: string };
type Estacion = { nombre: string; frase: string; cuadros: [Cuadro, Cuadro, Cuadro] };

// cada estación: izquierda, centro (siempre un video) y derecha
const ESTACIONES: Estacion[] = [
  {
    nombre: "Soldadura",
    frase: "Los robots sueldan la chapa, pieza por pieza.",
    cuadros: [
      { archivo: "soldadura-piso", video: true, alt: "El piso de chapa de una Sprinter en la línea de soldadura" },
      { archivo: "soldadura-robot", video: true, alt: "Un robot soldando, con chispas" },
      { archivo: "soldadura-plataforma", video: true, alt: "Una parte de la carrocería sobre una plataforma elevada" },
    ],
  },
  {
    nombre: "Carrocería",
    frase: "Ya armada, la carrocería viaja colgada de una estación a la otra.",
    cuadros: [
      { archivo: "carroceria-abajo", alt: "Una carrocería de Sprinter vista desde abajo, colgada del techo" },
      { archivo: "carroceria-colgada", video: true, alt: "Una carrocería blanca avanzando por arriba de la planta" },
      { archivo: "carroceria-riel", video: true, alt: "El riel que lleva las piezas por el techo de la planta" },
    ],
  },
  {
    nombre: "Montaje",
    frase: "En Planta 3 se le montan las puertas y la mecánica.",
    cuadros: [
      { archivo: "montaje-linea", alt: "La línea de montaje con varias Sprinter en fila" },
      { archivo: "montaje-puertas", video: true, alt: "Un brazo con ventosas llevando una puerta hasta una Sprinter" },
      { archivo: "montaje-elevador", alt: "Una Sprinter gris levantada en un elevador" },
    ],
  },
  {
    nombre: "Terminada",
    frase: "Al final de la línea, la Sprinter está completa.",
    cuadros: [
      { archivo: "terminada-cartel", alt: "Una Sprinter terminada bajo el cartel del Centro Industrial Juan Manuel Fangio", foco: "50% 30%" },
      { archivo: "terminada-salon", video: true, alt: "Sprinter terminadas en el salón de la planta" },
      { archivo: "terminada-historia", alt: "Una Sprinter Furgón blanca bajo un cartel de Mercedes-Benz", foco: "50% 60%" },
    ],
  },
  {
    nombre: "Patio",
    frase: "En el patio espera el viaje a la concesionaria.",
    cuadros: [
      { archivo: "patio-foto", alt: "Sprinter en fila en el patio de la planta" },
      { archivo: "patio-fila", video: true, alt: "Recorrida por la fila de Sprinter en el patio" },
      { archivo: "patio-combi", alt: "Una Sprinter Combi blanca saliendo de la línea" },
    ],
  },
];
const N = ESTACIONES.length;

const TITULO = "De la chapa al patio.";
const BAJADA = [
  "Así se fabrica la Sprinter en el Centro Industrial Juan\u00a0Manuel\u00a0Fangio, en Virrey\u00a0del\u00a0Pino.",
  "Fotos y videos tomados adentro de la planta.",
] as const;

function Pieza({ c, vivo }: { c: Cuadro; vivo: boolean }) {
  const clase = "block h-full w-full object-cover";
  if (c.video && vivo) {
    return (
      <video
        className={clase}
        src={`${BASE}${c.archivo}.mp4`}
        poster={`${BASE}${c.archivo}.webp`}
        muted
        loop
        playsInline
        preload="none"
        aria-label={c.alt}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={clase}
      style={c.foco ? { objectPosition: c.foco } : undefined}
      src={`${BASE}${c.archivo}.webp`}
      alt={c.alt}
      width={c.video ? 478 : 738}
      height={c.video ? 850 : 1600}
      loading="lazy"
      decoding="async"
    />
  );
}

export default function Fabrica() {
  const sec = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const s = sec.current!;
      const q = (sel: string) => Array.from(s.querySelectorAll<HTMLElement>(sel));
      const marcos = q(".fab-marco").map((el) => ({ el, i: Number(el.dataset.i), c: Number(el.dataset.c) }));
      const nombres = q(".fab-nombre");
      const frases = q(".fab-frase");
      const pasos = q(".fab-paso");
      const avance = q(".fab-avance");
      const cuenta = q(".fab-cuenta");
      const flechas = Array.from(s.querySelectorAll<HTMLButtonElement>(".fab-ir"));
      const videos = Array.from(s.querySelectorAll<HTMLVideoElement>("video")).map((v) => ({
        v,
        i: Number(v.closest<HTMLElement>(".fab-marco")!.dataset.i),
      }));

      // el recorrido: cuatro cambios de estación, con una pausa para mirar entre uno y otro
      const INI = 0.1;
      const PASO = 0.21;
      const DUR = 0.14;
      const suave = gsap.parseEase("power2.inOut");
      const tramo = (k: number, desde: number, hasta: number) => gsap.utils.clamp(0, 1, (k - desde) / (hasta - desde));
      /** en qué estación va la columna `c` (0 a 4, con decimales durante un cambio); las columnas salen escalonadas */
      const posicion = (p: number, c: number) => {
        let pos = 0;
        for (let j = 0; j < N - 1; j++) {
          const crudo = tramo(p, INI + j * PASO, INI + j * PASO + DUR);
          pos += suave(tramo(crudo, c * 0.14, c * 0.14 + 0.72));
        }
        return pos;
      };

      const estado = { p: 0 };
      let activa = -1;
      let aLaVista = false;
      const reproducir = () =>
        videos.forEach(({ v, i }) => {
          if (aLaVista && i === activa) void v.play().catch(() => {});
          else v.pause();
        });
      const pintar = () => {
        const cols = [posicion(estado.p, 0), posicion(estado.p, 1), posicion(estado.p, 2)];
        marcos.forEach(({ el, i, c }) => {
          const d = i - cols[c];
          el.style.transform = `translate3d(0, ${d * 125}%, 0)`;
          el.style.visibility = Math.abs(d) >= 0.999 ? "hidden" : "visible";
        });
        const pos = cols[1];
        nombres.forEach((el, i) => (el.style.transform = `translate3d(0, ${gsap.utils.clamp(-1, 1, i - pos) * 115}%, 0)`));
        frases.forEach((el, i) => {
          const o = 1 - gsap.utils.clamp(0, 1, Math.abs(i - pos) * 2.4);
          el.style.opacity = String(o);
          el.style.visibility = o <= 0.001 ? "hidden" : "visible";
        });
        const ahora = Math.round(pos);
        pasos.forEach((el, i) => (el.dataset.activo = String(i === ahora)));
        avance.forEach((el) => (el.style.transform = `scaleX(${(pos + 1) / N})`));
        if (ahora !== activa) {
          activa = ahora;
          cuenta.forEach((el) => (el.textContent = String(ahora + 1)));
          flechas.forEach((b) => (b.disabled = ahora + Number(b.dataset.d) < 0 || ahora + Number(b.dataset.d) > N - 1));
          reproducir();
        }
      };
      pintar();

      // los videos corren solo con la escena en pantalla
      const ojo = new IntersectionObserver(
        ([e]) => {
          aLaVista = e.isIntersecting;
          reproducir();
        },
        { threshold: 0.25 },
      );
      ojo.observe(s);

      // ── entrada, cuando la escena ya se ve ──
      gsap.set(".fab-entra", { opacity: 0, y: 26 });
      gsap.set(".fab-escena", { autoAlpha: 0, scale: 0.94, transformOrigin: "50% 60%" });
      gsap
        .timeline({ defaults: { ease: "expo.out" }, scrollTrigger: { trigger: s, start: "top 65%", once: true } })
        .to(".fab-escena", { autoAlpha: 1, scale: 1, duration: 1.8 }, 0)
        .to(".fab-entra", { opacity: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.15);

      // ── atado al scroll: la línea avanza ──
      const linea = gsap.to(estado, {
        p: 1,
        ease: "none",
        onUpdate: pintar,
        scrollTrigger: { trigger: s, start: "top top", end: "+=300%", pin: true, scrub: 0.9, anticipatePin: 1, onRefresh: pintar },
      });

      // ── pasar de estación sin scrollear (2026-12-29, en el teléfono: «no puede mirar las otras
      //    imágenes, no lo deja pasar»). Los tres cuadros parecen un carrusel: ahora también se pasa
      //    deslizando de costado sobre ellos o con las flechas. Los dos caminos mueven el scroll
      //    hasta la pausa de esa estación, así la línea avanza igual que bajando.
      const irA = (i: number) => {
        const st = linea.scrollTrigger;
        if (!st) return;
        const k = gsap.utils.clamp(0, N - 1, i);
        const p = k === 0 ? 0 : k === N - 1 ? 0.94 : INI + (k - 1) * PASO + DUR + (PASO - DUR) / 2;
        window.scrollTo({ top: st.start + p * (st.end - st.start), behavior: "smooth" });
      };
      const alTocar = (e: Event) => irA(activa + Number((e.currentTarget as HTMLElement).dataset.d));
      flechas.forEach((b) => b.addEventListener("click", alTocar));
      const escena = s.querySelector<HTMLElement>(".fab-escena")!;
      let x0 = 0;
      let y0 = 0;
      const baja = (e: TouchEvent) => {
        x0 = e.touches[0].clientX;
        y0 = e.touches[0].clientY;
      };
      const sube = (e: TouchEvent) => {
        const dx = e.changedTouches[0].clientX - x0;
        const dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) irA(activa + (dx < 0 ? 1 : -1));
      };
      escena.addEventListener("touchstart", baja, { passive: true });
      escena.addEventListener("touchend", sube, { passive: true });

      return () => {
        ojo.disconnect();
        flechas.forEach((b) => b.removeEventListener("click", alTocar));
        escena.removeEventListener("touchstart", baja);
        escena.removeEventListener("touchend", sube);
      };
    },
    { scope: sec },
  );

  return (
    <section ref={sec} aria-label="La fábrica" className="relative overflow-hidden bg-mb-black text-white">
      {/* ── la escena ── */}
      <div className="h-svh min-h-[340px] motion-reduce:hidden">
        <div className="mx-auto grid h-full w-full max-w-[1600px] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] gap-y-[clamp(0.6rem,2svh,1.25rem)] pb-[clamp(0.9rem,3svh,2rem)] pt-[calc(var(--escena-top)+0.75rem)] ancho:grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)] ancho:grid-rows-[auto_minmax(0,1fr)] ancho:gap-x-[clamp(2rem,4vw,5rem)] ancho:px-12 ancho:pb-[clamp(1.25rem,4svh,2.5rem)] ancho:pt-[calc(var(--escena-top)+clamp(0.5rem,2.5svh,1.5rem))]">
          {/* título */}
          <div className="px-6 md:px-12 ancho:col-start-2 ancho:row-start-1 ancho:px-0">
            <h2 className="fab-entra text-balance font-display text-[min(clamp(2rem,1.2rem+4.4vw,4.6rem),6.4svh)] font-medium leading-[1.02] tracking-[-0.02em] ancho:text-[min(clamp(1.9rem,0.9rem+2.6vw,4.2rem),9.5svh)]">
              {pegar(TITULO)}
            </h2>
            <p className="fab-entra mt-[clamp(0.4rem,1.6svh,1.1rem)] hidden text-[16px] leading-snug text-white/85 ancho:[@media(min-height:600px)]:block ancho:text-[clamp(1rem,0.85rem+0.35vw,1.2rem)] ancho:leading-snug [@media(min-height:720px)]:block">
              <span className="block">{pegar(BAJADA[0])}</span>
              <span className="hidden text-white/70 ancho:block">{pegar(BAJADA[1])}</span>
            </p>
          </div>

          {/* los tres cuadros */}
          <div className="fab-escena flex min-h-0 touch-pan-y items-center justify-center overflow-hidden [container-type:size] ancho:col-start-1 ancho:row-span-2 ancho:row-start-1">
            <div className="grid h-[100cqh] w-[calc(100cqh*1.739)] shrink-0 grid-cols-[repeat(3,minmax(0,1fr))] items-center gap-x-[1.5%] ancho:h-auto ancho:w-[min(100cqw,calc(100cqh*1.389))] ancho:aspect-[1/0.72] ancho:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
              {[0, 1, 2].map((c) => (
                <div
                  key={c}
                  className={`relative aspect-[478/850] ${c === 1 ? "" : "opacity-45 ancho:opacity-100"} ${c === 0 ? "ancho:[transform:translateY(-6%)]" : c === 2 ? "ancho:[transform:translateY(6%)]" : ""}`}
                >
                  {ESTACIONES.map((e, i) => (
                    <div key={e.nombre} data-i={i} data-c={c} className={`fab-marco absolute inset-0 overflow-hidden bg-white/[0.06] will-change-transform ${i === 0 ? "" : "invisible"}`}>
                      <Pieza c={e.cuadros[c]} vivo />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* qué estación es */}
          <div className="px-6 md:px-12 ancho:col-start-2 ancho:row-start-2 ancho:self-end ancho:px-0">
            <p className="fab-entra grid overflow-hidden pb-[0.14em] font-display text-[min(clamp(2.2rem,1.2rem+5vw,4.4rem),6.6svh)] font-medium leading-[1] tracking-[-0.02em] ancho:text-[min(clamp(2rem,0.8rem+3.3vw,5.2rem),12svh)]">
              {ESTACIONES.map((e, i) => (
                <span key={e.nombre} className={`fab-nombre col-start-1 row-start-1 ${i === 0 ? "" : "[transform:translateY(115%)]"}`}>
                  {e.nombre}
                </span>
              ))}
            </p>
            <p className="fab-entra mt-[clamp(0.3rem,1.2svh,1rem)] grid text-[16px] leading-snug text-white/90 ancho:text-[clamp(1.05rem,0.85rem+0.5vw,1.35rem)] ancho:leading-relaxed">
              {ESTACIONES.map((e, i) => (
                <span key={e.nombre} className={`fab-frase col-start-1 row-start-1 ${i === 0 ? "" : "invisible opacity-0"}`}>
                  {pegar(e.frase)}
                </span>
              ))}
            </p>
            <div aria-hidden className="fab-entra mt-[clamp(0.6rem,2svh,1.25rem)] h-[3px] w-full bg-white/15">
              <span className="fab-avance block h-full origin-left bg-mb-blue [transform:scaleX(0.2)]" />
            </div>
            <div className="fab-entra mt-2 flex items-center justify-between ancho:hidden">
              <p className="text-[15px] font-semibold text-white">
                Estación <span className="fab-cuenta text-mb-blue">1</span> de {N}
              </p>
              <div className="flex gap-2.5">
                <button type="button" data-d="-1" disabled aria-label="Estación anterior" className="fab-ir grid h-11 w-11 place-items-center rounded-full border border-white/30 text-white transition-opacity duration-300 active:scale-[0.97] disabled:opacity-30">
                  <ArrowLeft size={18} aria-hidden />
                </button>
                <button type="button" data-d="1" aria-label="Estación siguiente" className="fab-ir grid h-11 w-11 place-items-center rounded-full border border-white/30 text-white transition-opacity duration-300 active:scale-[0.97] disabled:opacity-30">
                  <ArrowRight size={18} aria-hidden />
                </button>
              </div>
            </div>
            <ol className="fab-entra mt-2 hidden text-[15px] font-semibold leading-relaxed [text-wrap:balance] ancho:block" aria-label="Las cinco estaciones">
              {ESTACIONES.map((e, i) => (
                <li key={e.nombre} data-activo={i === 0} className="fab-paso mr-4 inline-block opacity-45 transition-[opacity,color] duration-500 data-[activo=true]:text-mb-blue data-[activo=true]:opacity-100">
                  {e.nombre}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* ── con movimiento reducido: las cinco estaciones, una debajo de la otra, sin videos ── */}
      <div className="mx-auto hidden w-full max-w-[1600px] px-6 pb-16 pt-[calc(var(--escena-top)+1.5rem)] motion-reduce:block md:px-12">
        <h2 className="text-balance font-display text-[clamp(2rem,1.2rem+4.4vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.02em]">{pegar(TITULO)}</h2>
        <p className="mt-3 text-[17px] leading-relaxed text-white/85">{pegar(`${BAJADA[0]} ${BAJADA[1]}`)}</p>
        {ESTACIONES.map((e) => (
          <div key={e.nombre} className="mt-12">
            <h3 className="font-display text-[clamp(1.8rem,1.1rem+2.4vw,3.2rem)] font-medium leading-[1.04] tracking-[-0.015em]">{e.nombre}</h3>
            <p className="mt-2 text-[17px] leading-relaxed text-white/90">{pegar(e.frase)}</p>
            <div className="mt-4 grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2 md:max-w-[900px] md:gap-4">
              {e.cuadros.map((c) => (
                <div key={c.archivo} className="aspect-[478/850] overflow-hidden bg-white/[0.06]">
                  <Pieza c={c} vivo={false} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
