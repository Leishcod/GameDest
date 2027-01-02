-- DestLanes: Tabla de partidas 1v1 en tiempo real
-- Ejecuta este script en el SQL Editor de tu proyecto de Supabase.

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  status text not null check (status in ('WAITING', 'PLAYING', 'FINISHED')),
  is_public boolean not null default false,
  p1_name text not null,
  p2_name text,
  p1_token text not null,
  p2_token text,
  p1_ultimate_id text not null,
  p2_ultimate_id text,
  p1_deck jsonb not null,
  p2_deck jsonb,
  state jsonb,
  last_event jsonb,
  version integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_matches_code on public.matches (code);
create index if not exists idx_matches_public_waiting
  on public.matches (status, is_public, created_at desc)
  where status = 'WAITING' and is_public = true;

-- Seguridad: RLS activado sin políticas públicas directas.
-- Todo el acceso a la tabla pasa por los API Routes de Next.js con SUPABASE_SERVICE_ROLE_KEY,
-- garantizando que nunca se filtren tokens ni las cartas ocultas de la mano del rival.
alter table public.matches enable row level security;
