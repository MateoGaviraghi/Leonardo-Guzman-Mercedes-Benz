"use client";

// Escena 2 de la página Sprinter 4x4 · «Por dentro».
// Una película atada al scroll: la Sprinter quieta en el estudio y, al bajar, la carrocería
// se vuelve de vidrio de adelante hacia atrás. 65 cuadros sacados del video que generó Mateo
// en Flow, dibujados en un <canvas> (más parejo que mover el tiempo de un <video>).
// La película va a pantalla completa desde el primer cuadro: no arranca en un rectángulo que
// crece (D-090, D-092) ni deja franjas negras en el celular (D-096). Para la pantalla parada
// hay un juego de cuadros vertical, armado desde el horizontal estirando el fondo del estudio.
// El texto va en el estudio vacío, al costado o arriba y abajo: nunca sobre el vehículo (D-093).
// La mecánica que se ve es una ilustración, no un plano de Mercedes: la escena lo dice.
// La composición se elige por la forma de la pantalla (`ancho:`), no por el ancho (G-091).
// Patrón de animación: un solo valor de avance y `pintar()` a mano (G-088).
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { pegar } from "@/lib/texto";
import PistaMovil, { APAISADA } from "./PistaMovil";

gsap.registerPlugin(useGSAP, ScrollTrigger);
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

const BASE = "/sprinter-4x4/por-dentro/";
const CUADROS = 65;
type Juego = "d" | "m" | "v";
const nombre = (juego: Juego, i: number) => `${BASE}${juego}-${String(i).padStart(2, "0")}.webp`;
// d: apaisado grande · m: apaisado chico (teléfono acostado) · v: vertical (teléfono parado)
const JUEGOS: Record<Juego, { ancho: number; alto: number }> = {
  d: { ancho: 1600, alto: 900 },
  m: { ancho: 960, alto: 540 },
  v: { ancho: 720, alto: 1280 },
};
// pantalla parada: la película se parte en tres tramos, uno por paso (cuadro inicial y final)
const TRAMOS = [
  [0, 20],
  [20, 46],
  [46, 64],
] as const;
const PASOS = ["La carrocería", "El motor", "La tracción"] as const;

const TITULO = "Por dentro.";
const FRASES = [
  "La carrocería se vuelve de vidrio.",
  "Adelante, el motor diésel y la caja automática.",
  "Desde ahí, la fuerza llega a las cuatro ruedas.",
] as const;
const NOTA = "Imagen ilustrativa: no es un plano de Mercedes-Benz.";

// ── la película en la pista (pantalla parada): cada lienzo avanza por su tramo mientras su
//    pantalla llega. Los cuadros del juego vertical se piden una vez, al primer pintado ──
const fotosPista: (HTMLImageElement | undefined)[] = [];
const pedirPista = (i: number) => {
  if (!fotosPista[i]) {
    const img = new Image();
    img.decoding = "async";
    img.src = nombre("v", i);
    fotosPista[i] = img;
  }
  return fotosPista[i]!;
};
const dibujados = new WeakMap<HTMLCanvasElement, number>();
function pintarPista(raiz: HTMLElement, llegada: number[]) {
  if (raiz.dataset.cerca !== "1") return;
  if (fotosPista.length === 0) for (let i = 0; i < CUADROS; i += 2) pedirPista(i);
  raiz.querySelectorAll<HTMLCanvasElement>(".pdm-cv").forEach((cv) => {
    const [desde, hasta] = TRAMOS[Number(cv.dataset.i)];
    let i = Math.round((desde + (hasta - desde) * (llegada[Number(cv.dataset.i)] ?? 0)) / 2) * 2;
    // el cuadro pedido o, si todavía no bajó, el anterior más cercano que ya esté
    while (i > desde && !(fotosPista[i]?.complete && fotosPista[i]!.naturalWidth)) i -= 2;
    const img = pedirPista(i);
    if (!img.complete || !img.naturalWidth) {
      img.addEventListener("load", () => pintarPista(raiz, llegada), { once: true });
      return;
    }
    if (dibujados.get(cv) === i) return;
    cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
    dibujados.set(cv, i);
  });
}

export default function PorDentro() {
  const sec = useRef<HTMLElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const s = sec.current!;
      const mm = gsap.matchMedia();
      mm.add(APAISADA, () => {
      const c = lienzo.current!;
      const ctx = c.getContext("2d")!;
      const frases = Array.from(s.querySelectorAll<HTMLElement>(".pd-frase"));
      const avance = s.querySelector<HTMLElement>(".pd-avance")!;
      const apaisada = window.matchMedia(APAISADA);

      // ── los cuadros: el primero enseguida, el resto cuando la escena se acerca ──
      let juego: Juego = "v";
      let imgs: (HTMLImageElement | undefined)[] = [];
      let quiero = 0;
      let dibujado = -1;
      let todos = false;
      const dibujar = () => {
        // el cuadro pedido o, si todavía no bajó, el anterior más cercano que ya esté
        let i = quiero;
        while (i > 0 && !(imgs[i]?.complete && imgs[i]!.naturalWidth)) i--;
        const img = imgs[i];
        if (!img?.complete || !img.naturalWidth || i === dibujado) return;
        ctx.drawImage(img, 0, 0, c.width, c.height);
        dibujado = i;
      };
      const cargar = (i: number) => {
        if (imgs[i]) return;
        const img = new Image();
        img.decoding = "async";
        img.onload = dibujar;
        img.src = nombre(juego, i);
        imgs[i] = img;
      };
      const cargarTodos = () => {
        todos = true;
        for (let i = 1; i < CUADROS; i++) cargar(i);
      };
      /** elige el juego según la forma de la pantalla; si cambia (se gira el teléfono), vuelve a cargar */
      const elegir = () => {
        const nuevo: Juego = !apaisada.matches ? "v" : window.innerWidth >= 1024 ? "d" : "m";
        if (nuevo === juego && imgs.length) return;
        juego = nuevo;
        c.width = JUEGOS[juego].ancho;
        c.height = JUEGOS[juego].alto;
        imgs = new Array(CUADROS);
        dibujado = -1;
        cargar(0);
        if (todos) cargarTodos();
      };
      elegir();
      apaisada.addEventListener("change", elegir);

      const ojo = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          cargarTodos();
          ojo.disconnect();
        },
        { rootMargin: "150% 0px" },
      );
      // la escena viene justo después de la portada: los cuadros esperan a que la página termine de cargar
      const arrancar = () => window.setTimeout(() => ojo.observe(s), 600);
      if (document.readyState === "complete") arrancar();
      else window.addEventListener("load", arrancar, { once: true });

      // ── el recorrido ──
      const DESDE = 0.05; // hasta acá se la ve entera
      const HASTA = 0.84; // desde acá queda de vidrio, quieta
      const tramo = (k: number, desde: number, hasta: number) => gsap.utils.clamp(0, 1, (k - desde) / (hasta - desde));
      const CORTES = [0.3, 0.62]; // dónde cambia la frase
      const estado = { p: 0 };
      const pintar = () => {
        quiero = Math.round(tramo(estado.p, DESDE, HASTA) * (CUADROS - 1));
        dibujar();
        const pos = tramo(estado.p, CORTES[0] - 0.05, CORTES[0] + 0.05) + tramo(estado.p, CORTES[1] - 0.05, CORTES[1] + 0.05);
        const activa = Math.round(pos);
        frases.forEach((el, i) => (el.dataset.activo = String(i === activa)));
        avance.style.transform = `scaleX(${tramo(estado.p, DESDE, HASTA)})`;
      };
      pintar();

      // ── entrada, cuando la escena ya se ve ──
      gsap.set(".pd-entra", { autoAlpha: 0, y: 26 });
      gsap.set(".pd-pelicula", { autoAlpha: 0 });
      gsap
        .timeline({ defaults: { ease: "expo.out" }, scrollTrigger: { trigger: s, start: "top 65%", once: true } })
        .to(".pd-pelicula", { autoAlpha: 1, duration: 1.8, ease: "power2.out" }, 0)
        .to(".pd-entra", { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0.2);

      // ── atado al scroll ──
      gsap.to(estado, {
        p: 1,
        ease: "none",
        onUpdate: pintar,
        scrollTrigger: { trigger: s, start: "top top", end: "+=200%", pin: true, scrub: 0.9, anticipatePin: 1, onRefresh: pintar },
      });

      return () => {
        window.removeEventListener("load", arrancar);
        apaisada.removeEventListener("change", elegir);
        ojo.disconnect();
      };
      });
      return () => mm.revert();
    },
    { scope: sec },
  );

  return (
    <section ref={sec} aria-label="La Sprinter por dentro" className="relative overflow-hidden bg-mb-black text-white">
      {/* ── la escena ── */}
      {/* pantalla parada (celular): la pista. Cada paso es una pantalla con su tramo de la película,
          que corre mientras esa pantalla llega (los cuadros los dibuja `pintarPista`) */}
      <PistaMovil
        titulo={TITULO}
        etiqueta="Paso"
        alPintar={pintarPista}
        paneles={FRASES.map((f, i) => ({
          clave: f,
          media: (
            <div className="relative h-full w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={nombre("v", TRAMOS[i][1])} alt="" width={720} height={1280} loading="lazy" decoding="async" className="block h-full w-full object-cover" />
              <canvas data-i={i} width={720} height={1280} aria-hidden className="pdm-cv absolute inset-0 h-full w-full object-cover" />
            </div>
          ),
          pie: (
            <div className="min-h-[7.4rem]">
              <h3 className="font-display text-[clamp(2.2rem,10vw,3.2rem)] font-medium leading-[1] tracking-[-0.02em]">{PASOS[i]}</h3>
              <p className="mt-2 max-w-[78%] text-[16px] leading-snug text-white/90">{pegar(f)}</p>
              {i === FRASES.length - 1 && <p className="mt-2 max-w-[78%] text-[13px] leading-snug text-white/60">{pegar(NOTA)}</p>}
            </div>
          ),
        }))}
      />

      <div className="relative hidden h-svh min-h-[340px] ancho:block ancho:motion-reduce:hidden">
        {/* la película. Pantalla parada: a pantalla completa. Apaisada: a sangre, corrida a la
            izquierda, con los bordes fundidos en el negro donde va el texto */}
        <div className="pd-pelicula absolute inset-0 ancho:inset-auto ancho:left-[-17vw] ancho:top-1/2 ancho:aspect-video ancho:w-[106vw] ancho:[transform:translateY(-50%)] ancho:[mask-image:linear-gradient(to_right,transparent,#000_12%,#000_83%,transparent),linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)] ancho:[mask-composite:intersect] ancho:[-webkit-mask-composite:source-in]">
          <canvas
            ref={lienzo}
            width={720}
            height={1280}
            className="block h-full w-full object-cover"
            role="img"
            aria-label="Una Sprinter Furgón en un estudio oscuro: la carrocería se vuelve transparente y deja ver el motor y los dos ejes"
          />
        </div>

        {/* el texto. Parada: título arriba y frases abajo, sobre el piso del estudio. Apaisada: a la derecha */}
        <div className="absolute inset-0 flex flex-col justify-between px-6 pb-[clamp(1.25rem,5svh,3rem)] pt-[calc(var(--escena-top)+clamp(1.25rem,5svh,3rem))] md:px-12 ancho:left-[70%] ancho:right-12 ancho:justify-center ancho:px-0 ancho:pb-0 ancho:pt-[var(--escena-top)]">
          <h2 className="pd-entra font-display text-[min(clamp(2.6rem,1.2rem+7vw,6.4rem),9svh)] font-medium leading-[1] tracking-[-0.02em] ancho:text-[min(clamp(2.1rem,1rem+3vw,5.2rem),13svh)]">
            {TITULO}
          </h2>
          <div className="ancho:mt-[clamp(0.6rem,2.5svh,1.75rem)]">
            {/* los tres pasos quedan a la vista; el que corresponde al cuadro se marca (ref. Video Synced Steps) */}
            <div aria-hidden className="pd-entra h-[3px] w-full bg-white/15">
              <span className="pd-avance block h-full origin-left bg-mb-blue [transform:scaleX(0)]" />
            </div>
            <ol className="pd-entra mt-[clamp(0.5rem,1.8svh,1.1rem)] grid gap-y-[clamp(0.2rem,0.9svh,0.6rem)] text-[17px] leading-snug ancho:text-[min(clamp(1rem,0.85rem+0.45vw,1.3rem),max(16px,4.4svh))]">
              {FRASES.map((f, i) => (
                <li key={f} data-activo={i === 0} className="pd-frase font-medium text-white/45 transition-colors duration-500 data-[activo=true]:font-semibold data-[activo=true]:text-white">
                  <span aria-hidden className="mr-2.5 inline-block h-2 w-2 -translate-y-[0.1em] bg-current align-middle [li[data-activo=true]>&]:bg-mb-blue" />
                  {pegar(f)}
                </li>
              ))}
            </ol>
            <p className="pd-entra mt-[clamp(0.5rem,2svh,1.75rem)] text-[15px] leading-snug text-white/70">{pegar(NOTA)}</p>
          </div>
        </div>
      </div>

      {/* ── con movimiento reducido: el último cuadro, fijo, y las frases ── */}
      <div className="mx-auto hidden w-full max-w-[1600px] px-6 pb-16 pt-[calc(var(--escena-top)+1.5rem)] motion-reduce:block md:px-12">
        <h2 className="font-display text-[clamp(2rem,1.2rem+4.4vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.02em]">{TITULO}</h2>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={nombre("d", CUADROS - 1)}
          alt="Una Sprinter Furgón con la carrocería transparente: se ven el motor y los dos ejes"
          width={1600}
          height={900}
          loading="lazy"
          className="mt-5 block h-auto w-full max-w-[1100px]"
        />
        <p className="mt-5 text-[17px] leading-relaxed text-white/90">{pegar(FRASES.join(" "))}</p>
        <p className="mt-3 text-[15px] leading-snug text-white/70">{pegar(NOTA)}</p>
      </div>
    </section>
  );
}
