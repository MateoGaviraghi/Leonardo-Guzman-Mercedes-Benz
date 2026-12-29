import type { Metadata } from "next";
import Portada from "@/components/sprinter-4x4/Portada";
import PorDentro from "@/components/sprinter-4x4/PorDentro";
import Sistemas from "@/components/sprinter-4x4/Sistemas";
import Carrocerias from "@/components/sprinter-4x4/Carrocerias";
import Fabrica from "@/components/sprinter-4x4/Fabrica";
import Video from "@/components/sprinter-4x4/Video";

// Página propia de la Sprinter 4x4: el link para los posteos de Leonardo, sin mandar a nadie a
// la página de Mercedes. Se arma escena por escena (D-091: cada pantalla con su protagonista,
// a la altura del inicio sin copiarlo); la versión 1 y dos prototipos se rechazaron (D-089,
// D-090). Fotos y video: oficiales de Mercedes-Benz Vans, no de una prueba de Leonardo:
// ningún texto puede decir lo contrario.
const titulo = "Sprinter 4x4 en Paraná | Leonardo Guzmán, Automotores Mega";
const descripcion =
  "Sprinter con tracción 4x4 permanente o a demanda, caja automática y 3 años de garantía sin límite de kilometraje. Consultá por WhatsApp con Leonardo Guzmán.";
const imagen = {
  url: "/sprinter-4x4/og.jpg",
  width: 1200,
  height: 630,
  alt: "Tres Mercedes-Benz Sprinter 4x4 en la nieve",
};

export const metadata: Metadata = {
  title: titulo,
  description: descripcion,
  alternates: { canonical: "/sprinter-4x4" },
  openGraph: { title: titulo, description: descripcion, images: [imagen], type: "website", url: "/sprinter-4x4" },
  twitter: { card: "summary_large_image", title: titulo, description: descripcion, images: [imagen.url] },
};

export default function Sprinter4x4Page() {
  return (
    <div className="-mt-20 bg-mb-black [--escena-top:var(--nav-h)] [@media(pointer:coarse)]:[--escena-top:0.5rem]">
      <Portada />
      <PorDentro />
      <Sistemas />
      <Carrocerias />
      <Fabrica />
      <Video />
    </div>
  );
}
