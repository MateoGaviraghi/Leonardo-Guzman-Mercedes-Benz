-- 015 — Las 4 Sprinter son diésel, no nafta (2026-12-28, OQ-019).
-- Fuente: fichas oficiales («Gasoil - Common-rail Direct Injection (CDI)»).
-- Idempotente. Aplicado en Supabase mjvhcqkpkfsfytiijfzh el 2026-12-28.

update public.vehicles set fuel_type = 'diesel'
where id in ('sprinter-furgon', 'sprinter-furgon-mixto', 'sprinter-combi', 'sprinter-chasis')
  and fuel_type = 'nafta';
