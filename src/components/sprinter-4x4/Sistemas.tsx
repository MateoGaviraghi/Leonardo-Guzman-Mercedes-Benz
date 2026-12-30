"use client";

// Escena 3 de la página Sprinter 4x4 · Los dos sistemas (plan de la entrada 64; referencia
// elegida por Mateo: Hispano Suiza Carmen Boulogne, el vehículo recortado con sus datos en
// números grandes al costado).
// Idea: la diferencia entre los dos sistemas se ve como un cambio de estado en el mismo
// cuadro. La escena queda quieta mientras bajás: primero «Tracción permanente»; después la
// Sprinter cambia, los números cuentan hasta los nuevos y la franja de reparto pasa de
// «33 % adelante / 67 % atrás» a «atrás siempre, adelante cuando hace falta».
// Todo se muestra solo: no hay nada que tocar (D-090). Ningún texto pisa un vehículo (D-093).
// Datos: OQ-026, sin precios. Las fotos de estudio son Sprinter sin el kit 4x4.
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { pegar } from "@/lib/texto";
import PistaMovil, { APAISADA } from "./PistaMovil";

gsap.registerPlugin(useGSAP, ScrollTrigger);
if (typeof window !== "undefined") ScrollTrigger.config({ ignoreMobileResize: true });

const SISTEMAS = [
  {
    palabra: "permanente",
    frase: ["Las cuatro ruedas empujan todo el tiempo.", "Para el que anda por ripio y barro todos los días."],
    cv: 170,
    nm: 400,
    viene: "Viene en Furgón y Chasis.",
    foto: "/sprinter-4x4/recortes/furgon.webp",
    ancho: 1225,
    alto: 778,
    alt: "Sprinter Furgón",
    adelante: "33 % adelante",
    atras: "67 % atrás",
  },
  {
    palabra: "a demanda",
    frase: ["Empujan las de atrás, y las de adelante se suman cuando hace falta.", "Para el que hace asfalto y cada tanto un camino feo."],
    cv: 190,
    nm: 450,
    viene: "Viene en Furgón, Chasis y Combi.",
    foto: "/sprinter-4x4/recortes/combi.webp",
    ancho: 1215,
    alto: 802,
    alt: "Sprinter Combi",
    adelante: "Adelante: cuando hace falta",
    atras: "Atrás: siempre",
  },
] as const;

/** dos textos en el mismo lugar: el primero se va, el segundo entra (`sis-a` / `sis-b`) */
function Par({ children, className = "" }: { children: [React.ReactNode, React.ReactNode]; className?: string }) {
  return (
    <span className={`grid ${className}`}>
      <span className="sis-a col-start-1 row-start-1">{children[0]}</span>
      <span className="sis-b col-start-1 row-start-1 motion-reduce:hidden">{children[1]}</span>
    </span>
  );
}

/** en la pista (pantalla parada): los números cuentan mientras su pantalla llega */
function contarPista(raiz: HTMLElement, llegada: number[]) {
  raiz.querySelectorAll<HTMLElement>(".sism-num").forEach((el) => {
    const texto = String(Math.round(Number(el.dataset.n) * (llegada[Number(el.dataset.i)] ?? 1)));
    if (el.textContent !== texto) el.textContent = texto;
  });
}

export default function Sistemas() {
  const sec = useRef<HTMLElement>(null);
  const cv = useRef<HTMLSpanElement>(null);
  const nm = useRef<HTMLSpanElement>(null);
  const [a, b] = SISTEMAS;

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const s = sec.current!;
      const mm = gsap.matchMedia();
      mm.add(APAISADA, () => {
      const num: { cv: number; nm: number } = { cv: a.cv, nm: a.nm };
      const escribir = () => {
        cv.current!.textContent = String(Math.round(num.cv));
        nm.current!.textContent = String(Math.round(num.nm));
      };

      // ── el cambio de un sistema al otro, calculado a mano desde el avance del scroll ──
      // (una sola fuente de verdad: con varios tweens encadenados el estado final quedaba a
      // mitad de camino al convivir con otras escenas, G-088)
      const T = 0.36; // hasta acá se lee el primero
      const D = 0.3; // lo que dura el cambio
      const q = (sel: string) => Array.from(s.querySelectorAll<HTMLElement>(sel));
      const piezas = {
        palabraA: q(".sis-palabra-a"),
        palabraB: q(".sis-palabra-b"),
        a: q(".sis-a"),
        b: q(".sis-b"),
        autoA: q(".sis-auto-a"),
        autoB: q(".sis-auto-b"),
        atras: q(".sis-lleno-atras"),
        adelante: q(".sis-lleno-adelante"),
        espera: q(".sis-espera"),
        pasos: q(".sis-paso"),
        avance: q(".sis-avance"),
      };
      const tramo = (k: number, desde: number, hasta: number) => gsap.utils.clamp(0, 1, (k - desde) / (hasta - desde));
      const suave = gsap.parseEase("power2.inOut");
      const ver = (els: HTMLElement[], o: number) =>
        els.forEach((el) => {
          el.style.opacity = String(o);
          el.style.visibility = o <= 0.001 ? "hidden" : "visible";
        });
      const estado = { p: 0 };
      const pintar = () => {
        const k = suave(tramo(estado.p, T, T + D));
        piezas.palabraA.forEach((el) => (el.style.transform = `translate3d(0, ${-115 * k}%, 0)`));
        piezas.palabraB.forEach((el) => (el.style.transform = `translate3d(0, ${115 * (1 - k)}%, 0)`));
        ver(piezas.a, 1 - tramo(k, 0, 0.45));
        ver(piezas.b, tramo(k, 0.55, 1));
        const sale = tramo(k, 0, 0.6);
        const entra = tramo(k, 0.3, 1);
        piezas.autoA.forEach((el) => (el.style.transform = `translate3d(${-16 * sale}%, 0, 0)`));
        piezas.autoB.forEach((el) => (el.style.transform = `translate3d(${16 * (1 - entra)}%, 0, 0)`));
        ver(piezas.autoA, 1 - sale);
        ver(piezas.autoB, entra);
        num.cv = a.cv + (b.cv - a.cv) * k;
        num.nm = a.nm + (b.nm - a.nm) * k;
        if (entradaLista) escribir();
        // la franja: atrás pasa a empujar todo; adelante queda en espera
        piezas.atras.forEach((el) => (el.style.transform = `scaleX(${1 + (1 / 0.67 - 1) * k})`));
        piezas.adelante.forEach((el) => (el.style.opacity = String(1 - tramo(k, 0, 0.5))));
        piezas.espera.forEach((el) => (el.style.opacity = String(tramo(k, 0.5, 1))));
        piezas.pasos.forEach((el, i) => (el.dataset.activo = String(i === (k < 0.5 ? 0 : 1))));
        piezas.avance.forEach((el) => (el.style.transform = `scaleX(${estado.p})`));
      };
      let entradaLista = false;
      pintar();

      // ── entrada, cuando la escena ya se ve ──
      gsap.set(".sis-entra", { autoAlpha: 0, y: 26 });
      gsap.set(".sis-escena", { autoAlpha: 0, scale: 0.88, transformOrigin: "50% 100%" });
      gsap.set(".sis-franja", { scaleX: 0, transformOrigin: "0% 50%" });
      const conteo = { cv: 0, nm: 0 };
      gsap
        .timeline({ defaults: { ease: "expo.out" }, scrollTrigger: { trigger: s, start: "top 65%", once: true } })
        .to(".sis-entra", { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08 }, 0)
        .to(".sis-escena", { autoAlpha: 1, scale: 1, duration: 1.8 }, 0.1)
        .to(".sis-franja", { scaleX: 1, duration: 1.5, ease: "expo.inOut" }, 0.5)
        .to(
          conteo,
          {
            cv: a.cv,
            nm: a.nm,
            duration: 1.6,
            ease: "power2.out",
            onUpdate: () => {
              cv.current!.textContent = String(Math.round(conteo.cv));
              nm.current!.textContent = String(Math.round(conteo.nm));
            },
            onComplete: () => {
              entradaLista = true;
              escribir();
            },
          },
          0.3,
        );

      // ── atado al scroll: de permanente a «a demanda», en el mismo cuadro ──
      gsap.to(estado, {
        p: 1,
        ease: "none",
        onUpdate: pintar,
        scrollTrigger: { trigger: s, start: "top top", end: "+=140%", pin: true, scrub: 0.9, anticipatePin: 1, onRefresh: pintar },
      });
      });
      return () => mm.revert();
    },
    { scope: sec },
  );

  return (
    <section ref={sec} aria-label="Los dos sistemas de tracción" className="relative overflow-hidden bg-mb-black text-white ancho:h-svh ancho:min-h-[340px] motion-reduce:h-auto">
      {/* pantalla parada (celular): la pista. Cada sistema es una pantalla con todo lo suyo */}
      <PistaMovil
        titulo="Dos sistemas de tracción."
        etiqueta="Sistema"
        alPintar={contarPista}
        paneles={SISTEMAS.map((v, n) => ({
          clave: v.palabra,
          media: (
            <div className="w-full">
              <div className="relative mx-auto w-full" style={{ maxWidth: "min(100%, calc((100cqh - 4.5rem) * 1.55))" }}>
                <span aria-hidden className="pointer-events-none absolute bottom-[-3%] left-[3%] h-[24%] w-[94%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.15),rgba(255,255,255,0))]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={v.foto} alt={v.alt} width={v.ancho} height={v.alto} loading="lazy" className="relative block h-auto w-full" />
              </div>
              <div className="relative mt-3 h-[10px] bg-white/[0.1]">
                <span className={`absolute inset-y-0 left-0 w-[calc(33%-2px)] ${n === 0 ? "bg-white" : "bg-white/30"}`} />
                <span className="absolute inset-y-0 right-0 w-[67%] bg-white" />
              </div>
              <div className="mt-2 flex justify-between gap-6 text-[14px] leading-snug text-white/90">
                <span>{pegar(v.adelante)}</span>
                <span className="text-right">{pegar(v.atras)}</span>
              </div>
            </div>
          ),
          pie: (
            <div>
              <h3 className="whitespace-nowrap font-display text-[clamp(1.9rem,8.6vw,2.8rem)] font-medium leading-[1] tracking-[-0.02em]">
                Tracción <span className="text-mb-blue">{v.palabra}</span>
              </h3>
              <p className="mt-2 text-[16px] font-semibold leading-snug text-white">{pegar(v.frase[0])}</p>
              <p className="mt-1 text-[15px] leading-snug text-white/70">{pegar(v.frase[1])}</p>
              <dl className="mt-3 flex gap-8">
                <div>
                  <dd className="sism-num font-display text-[2.9rem] font-medium leading-[0.9] tracking-[-0.03em] tabular-nums" data-i={n} data-n={v.cv}>{v.cv}</dd>
                  <dt className="mt-1 text-[14px] text-white/75">caballos (CV)</dt>
                </div>
                <div>
                  <dd className="sism-num font-display text-[2.9rem] font-medium leading-[0.9] tracking-[-0.03em] tabular-nums" data-i={n} data-n={v.nm}>{v.nm}</dd>
                  <dt className="mt-1 text-[14px] text-white/75">de par motor (Nm)</dt>
                </div>
              </dl>
              <p className="mt-2 text-[15px] leading-snug text-white/85">{pegar(v.viene)}</p>
            </div>
          ),
        }))}
      />

      <div className="mx-auto hidden h-full w-full ancho:grid motion-reduce:grid max-w-[1600px] grid-cols-[minmax(0,1fr)] content-center gap-y-[clamp(0.75rem,2.4svh,1.5rem)] px-6 pb-[clamp(0.75rem,3svh,3rem)] pt-[calc(var(--escena-top)+0.75rem)] md:px-12 ancho:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] ancho:gap-x-[clamp(2rem,4vw,5rem)] ancho:pb-[clamp(1.5rem,5svh,3rem)] ancho:pt-[calc(var(--escena-top)+clamp(0.5rem,3svh,2rem))]">
        {/* qué sistema es */}
        <div className="[container-type:inline-size] ancho:self-center">
          {/* en cuál de los dos sistemas estás, y cuánto falta (ref. Video Synced Steps) */}
          <ol className="sis-entra flex gap-6 text-[16px] font-semibold" aria-label="Los dos sistemas">
            <li className={`sis-paso opacity-45 transition-[opacity,color] duration-500 data-[activo=true]:text-mb-blue data-[activo=true]:opacity-100`} data-activo="true">Permanente</li>
            <li className={`sis-paso opacity-45 transition-[opacity,color] duration-500 data-[activo=true]:text-mb-blue data-[activo=true]:opacity-100`} data-activo="false">A demanda</li>
          </ol>
          <div aria-hidden className="sis-entra mt-2 h-[3px] w-full bg-white/15">
            <span className="sis-avance block h-full origin-left bg-mb-blue [transform:scaleX(0)]" />
          </div>
          <h2 className="sis-entra mt-[clamp(0.6rem,2.4svh,1.5rem)] flex items-baseline gap-[0.24em] whitespace-nowrap font-display text-[min(10.2cqw,8.5svh)] font-medium leading-[1] tracking-[-0.02em]">
            <span>Tracción</span>
            <span className="grid overflow-hidden pb-[0.14em] text-mb-blue">
              <span className="sis-palabra-a col-start-1 row-start-1">{a.palabra}</span>
              <span className="sis-palabra-b col-start-1 row-start-1 motion-reduce:hidden">{b.palabra}</span>
            </span>
          </h2>
          <p className="sis-entra mt-[clamp(0.5rem,2svh,1.5rem)] text-[16px] leading-snug text-white/90 ancho:leading-relaxed ancho:text-[clamp(1.05rem,0.85rem+0.5vw,1.35rem)]">
            <Par>
              <>
                <span className="block font-semibold text-white">{pegar(a.frase[0])}</span>
                <span className="block text-[15px] text-white/65">{pegar(a.frase[1])}</span>
              </>
              <>
                <span className="block font-semibold text-white">{pegar(b.frase[0])}</span>
                <span className="block text-[15px] text-white/65">{pegar(b.frase[1])}</span>
              </>
            </Par>
          </p>

          {/* los números; en pantallas muy bajas, con «viene en…» al lado en vez de debajo */}
          <div className="ancho:[@media(max-height:560px)]:flex ancho:[@media(max-height:560px)]:items-end ancho:[@media(max-height:560px)]:gap-8">
          <dl className="sis-entra mt-[clamp(0.6rem,2.6svh,2.75rem)] flex gap-[clamp(2rem,5vw,4.5rem)] ancho:[@media(max-height:560px)]:gap-6">
            <div>
              <dd className="font-display text-[min(clamp(3rem,1.6rem+5.2vw,7.4rem),8svh)] ancho:text-[min(clamp(2.4rem,1.6rem+5.2vw,7.4rem),11svh)] font-medium leading-[0.9] tracking-[-0.03em] tabular-nums">
                <span ref={cv}>{a.cv}</span>
              </dd>
              <dt className="mt-1 text-[15px] text-white/75 ancho:mt-2 ancho:text-[16px]">caballos (CV)</dt>
            </div>
            <div>
              <dd className="font-display text-[min(clamp(3rem,1.6rem+5.2vw,7.4rem),8svh)] ancho:text-[min(clamp(2.4rem,1.6rem+5.2vw,7.4rem),11svh)] font-medium leading-[0.9] tracking-[-0.03em] tabular-nums">
                <span ref={nm}>{a.nm}</span>
              </dd>
              <dt className="mt-1 text-[15px] text-white/75 ancho:mt-2 ancho:text-[16px]">de par motor (Nm)</dt>
            </div>
          </dl>
          <p className="sis-entra mt-[clamp(0.5rem,2svh,2rem)] text-[16px] leading-snug text-white/85 ancho:leading-relaxed ancho:text-[clamp(1rem,0.85rem+0.35vw,1.2rem)]">
            <Par>
              <>{pegar(a.viene)}</>
              <>{pegar(b.viene)}</>
            </Par>
            <span className="block text-white/70">{pegar("Las dos, con caja automática.")}</span>
          </p>
          </div>
        </div>

        {/* el vehículo y cómo reparte la fuerza */}
        <div className="sis-escena row-start-2 ancho:row-start-auto ancho:self-center">
          <div className="relative mx-auto w-full max-w-[min(100%,40svh)] ancho:max-w-[min(100%,96svh)]">
            <span aria-hidden className="pointer-events-none absolute left-1/2 top-[-22%] h-[130%] w-[130%] bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgba(255,255,255,0.09),rgba(255,255,255,0)_70%)] [translate:-50%_0]" />
            <span aria-hidden className="pointer-events-none absolute bottom-[-3%] left-[3%] h-[24%] w-[94%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,255,255,0.15),rgba(255,255,255,0))]" />
            <div className="grid">
              {SISTEMAS.map((v, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={v.foto}
                  src={v.foto}
                  alt={v.alt}
                  width={v.ancho}
                  height={v.alto}
                  loading="lazy"
                  className={`${i === 0 ? "sis-auto-a" : "sis-auto-b motion-reduce:hidden"} relative col-start-1 row-start-1 block h-auto w-full self-end`}
                />
              ))}
            </div>
          </div>

          {/* la franja de reparto: adelante a la izquierda (la trompa), atrás a la derecha */}
          <div className="mx-auto mt-[clamp(0.5rem,2svh,2rem)] w-full ancho:max-w-[min(100%,96svh)]">
            <div className="sis-franja relative h-[10px] bg-white/[0.1]">
              <span className="sis-lleno sis-lleno-adelante absolute inset-y-0 left-0 w-[calc(33%-2px)] origin-left bg-white" />
              <span className="sis-lleno sis-lleno-atras absolute inset-y-0 right-0 w-[67%] origin-right bg-white" />
              {/* «a demanda»: el tramo de adelante queda atenuado, en espera */}
              <span className="sis-espera absolute inset-y-0 left-0 w-[33%] bg-mb-black/65 opacity-0 motion-reduce:hidden" />
            </div>
            <div className="mt-2 flex justify-between gap-6 text-[15px] ancho:mt-3 leading-snug text-white/90 ancho:text-[16px]">
              <Par>
                <>{pegar(a.adelante)}</>
                <>{pegar(b.adelante)}</>
              </Par>
              <Par className="text-right">
                <>{pegar(a.atras)}</>
                <>{pegar(b.atras)}</>
              </Par>
            </div>
          </div>
        </div>
      </div>

      {/* con movimiento reducido no hay recorrido: el segundo sistema va escrito debajo */}
      <div className="mx-auto hidden w-full max-w-[1600px] px-6 pb-16 motion-reduce:block md:px-12">
        <h3 className="font-display text-[clamp(1.8rem,1.1rem+2.4vw,3.2rem)] font-medium leading-[1.04] tracking-[-0.015em]">Tracción {b.palabra}</h3>
        <p className="mt-3 text-[17px] leading-relaxed text-white/90">
          {pegar(`${b.frase[0]} ${b.frase[1]} ${b.cv} CV y ${b.nm} Nm. ${b.viene}`)}
        </p>
      </div>
    </section>
  );
}
