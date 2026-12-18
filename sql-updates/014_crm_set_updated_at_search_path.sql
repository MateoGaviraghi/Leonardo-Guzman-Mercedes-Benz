-- 014 — search_path fijo en crm_set_updated_at (2026-12-18).
-- Aviso del asesor de Supabase «function_search_path_mutable» (auditoría de código,
-- entrada 50 del WORKLOG). La función solo usa NOW(), que vive en pg_catalog, así que
-- con search_path vacío hace lo mismo y nadie puede colarle otra función con ese nombre.
-- Idempotente. Aplicado en Supabase mjvhcqkpkfsfytiijfzh el 2026-12-18.

ALTER FUNCTION public.crm_set_updated_at() SET search_path = '';
