import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { isPublicVehicle } from "@/lib/vehicles/hidden";
import VehicleDetailView from "./VehicleDetailView";

// Las fichas se arman al publicar (TD-021): una por cada auto de Supabase. Un id
// que no está en la lista da 404 de verdad (antes daba 200 por el streaming de
// loading.tsx, G-083). Un auto nuevo o un dato cambiado se ven al volver a
// publicar, igual que las fotos (D-080).
export const dynamicParams = false;

export async function generateStaticParams() {
  const { data, error } = await supabase.from("vehicles").select("id");
  if (error) throw new Error(`No se pudo leer la lista de autos: ${error.message}`);
  return (data ?? []).map(({ id }) => ({ id }));
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Oculto (lib/vehicles/hidden): un link viejo aterriza en la gama del inicio (el
  // catálogo ya no existe), no en el 404 por defecto de Next.
  if (!isPublicVehicle(id)) {
    redirect("/#gama");
  }

  return <VehicleDetailView id={id} />;
}
