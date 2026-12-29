"use client";

// Escena 6 de la página Sprinter 4x4 · El video oficial y el contacto (plan de la entrada 64).
// - En el celular la foto ocupa la mitad de arriba y el texto va debajo, sobre negro.
// - Una sola pantalla: el cuadro del video a sangre (el Chasis 4x4 en la nieve, a la
//   izquierda) y, en la mitad calma de la derecha, el título, el botón para verlo y el
//   WhatsApp de Leonardo. Ningún texto pisa el vehículo (D-093).
// - El video es el oficial de Mercedes-Benz Vans en YouTube: se inserta con `youtube-nocookie`
//   y recién se pide cuando la persona toca «Ver el video» (antes, cero pedidos a YouTube).
//   No se descarga ni se dice que es de una prueba propia.
// - Sin sección de cierre aparte (D-078): el contacto vive acá.
// La tarjeta de video y el cierre de la versión 1 se rechazaron (D-089): esto es una pantalla
// entera con la foto como protagonista, no una tarjeta.
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";
import { BotonCromo } from "@/components/ui/BotonCromo";
import { waLink } from "@/lib/site";
import { pegar } from "@/lib/texto";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const VIDEO = "https://www.youtube-nocookie.com/embed/uWpQ5kJkdRs?autoplay=1&rel=0&playsinline=1";
// tres fotos oficiales de Mercedes-Benz Vans, cuadradas, que se muestran enteras
const FOTOS = [
  { src: "/sprinter-4x4/curva.webp", alt: "Sprinter Combi 4x4 tomando una curva en un camino de montaña nevado" },
  { src: "/sprinter-4x4/agua.webp", alt: "Sprinter Chasis 4x4 cruzando un arroyo entre la nieve" },
  { src: "/sprinter-4x4/subida.webp", alt: "Sprinter 4x4 subiendo por un camino nevado" },
] as const;
const MENSAJE = "Hola Leonardo. Vi la Sprinter 4x4 en tu página y quiero consultar.";

export default function Video() {
  const sec = useRef<HTMLElement>(null);
  const [viendo, setViendo] = useState(false);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const s = sec.current!;
      // la foto se asienta mientras la pantalla llega
      gsap.fromTo(".vd-img", { scale: 1.18 }, { scale: 1, ease: "none", stagger: 0.06, scrollTrigger: { trigger: s, start: "top bottom", end: "top 12%", scrub: 0.9 } });
      // el texto entra cuando la pantalla ya se ve
      gsap.set(".vd-sube", { yPercent: 115 });
      gsap.set(".vd-entra", { opacity: 0, y: 24 });
      gsap
        .timeline({ defaults: { ease: "expo.out" }, scrollTrigger: { trigger: s, start: "top 55%", once: true } })
        .to(".vd-sube", { yPercent: 0, duration: 1.4, stagger: 0.1 }, 0)
        .to(".vd-entra", { opacity: 1, y: 0, duration: 1.1, stagger: 0.09 }, 0.35);
    },
    { scope: sec },
  );

  return (
    <section ref={sec} aria-label="El video de la Sprinter 4x4" className="relative h-svh min-h-[340px] overflow-hidden bg-mb-black text-white">
      {!viendo && (
        <div className="mx-auto flex h-full w-full max-w-[1600px] flex-col justify-center gap-y-[clamp(0.9rem,3svh,2rem)] px-6 pb-[clamp(1rem,3svh,2rem)] pt-[calc(var(--escena-top)+0.75rem)] md:px-12">
          {/* las tres fotos oficiales, enteras: ninguna va recortada (D-098) */}
          <div className="vd-fotos mx-auto grid w-full max-w-[46svh] grid-cols-[repeat(2,minmax(0,1fr))] ancho:max-w-none gap-[clamp(0.4rem,1vw,1rem)] ancho:mx-auto ancho:w-[min(100%,calc((100svh-var(--escena-top)-clamp(13.5rem,42svh,16rem))*3.06))] ancho:grid-cols-[repeat(3,minmax(0,1fr))]">
            {FOTOS.map((f, i) => (
              <div key={f.src} className={`vd-foto overflow-hidden bg-white/[0.06] ${i === 0 ? "col-span-2 ancho:col-span-1" : "[@media(max-height:739px)]:hidden ancho:[@media(max-height:739px)]:block"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.src} alt={f.alt} width={740} height={740} loading="lazy" decoding="async" className="vd-img block aspect-square h-auto w-full object-cover will-change-transform" />
              </div>
            ))}
          </div>

          <div className="ancho:flex ancho:items-end ancho:justify-between ancho:gap-10">
            <div className="ancho:shrink-0">
              <h2 className="overflow-hidden whitespace-nowrap pb-[0.12em] font-display text-[min(clamp(2.4rem,1.4rem+5vw,5.2rem),8svh)] font-medium leading-[0.95] tracking-[-0.025em] ancho:text-[min(clamp(2.2rem,1.2rem+3.4vw,5.2rem),10svh)]">
                <span className="vd-sube block">
                  Mirala <span className="text-mb-blue">andar.</span>
                </span>
              </h2>
              <p className="vd-entra mt-[clamp(0.3rem,1.2svh,0.9rem)] text-[16px] leading-snug text-white/75 ancho:text-[clamp(1rem,0.9rem+0.35vw,1.25rem)]">
                {pegar("El video oficial de Mercedes-Benz Vans, en 30 segundos.")}
              </p>
            </div>
            <div className="vd-entra mt-[clamp(0.8rem,2.4svh,1.5rem)] flex flex-wrap items-center gap-x-4 gap-y-3 ancho:mt-0 ancho:justify-end">
              <button
                type="button"
                onClick={() => setViendo(true)}
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-white py-1.5 pl-1.5 pr-6 text-[16px] font-semibold text-[#0b0b0d] transition-transform duration-[160ms] ease-out active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                <span aria-hidden className="grid h-9 w-9 place-items-center rounded-full bg-[#0b0b0d] transition-transform duration-700 ease-[var(--ease-primary)] [@media(hover:hover)]:group-hover:scale-110">
                  <svg viewBox="0 0 12 14" className="ml-0.5 h-3 w-3 fill-white">
                    <path d="M0 0v14l12-7z" />
                  </svg>
                </span>
                Ver el video
              </button>
              <BotonCromo href={waLink(MENSAJE)} externo tono="verde">
                <span className="flex items-center gap-2.5">
                  <WhatsAppIcon className="h-4 w-4" />
                  Escribime
                </span>
              </BotonCromo>
              <p className="w-full text-[15px] leading-snug text-white/75 ancho:text-right">
                <span className="font-semibold text-white">{pegar("Precio, plazos y cuál te conviene.")}</span> {pegar("Leonardo Guzmán · Automotores Mega SA")}
              </p>
            </div>
          </div>
        </div>
      )}

      {viendo && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-mb-black px-0 pt-[var(--escena-top)] ancho:px-12">
          <div className="relative aspect-video w-full max-w-[min(100%,calc((100svh-var(--escena-top)-5rem)*16/9))]">
            <iframe
              src={VIDEO}
              title="Video oficial de la Mercedes-Benz Sprinter 4x4"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
          <button
            type="button"
            onClick={() => setViendo(false)}
            className="mt-3 inline-flex min-h-11 items-center px-4 text-[16px] text-white/90 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Cerrar el video
          </button>
        </div>
      )}
    </section>
  );
}
