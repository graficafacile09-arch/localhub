-- Memoria Gastronomica Verificata di Pino: una scheda per ogni prodotto del catalogo.
-- Tabella dedicata: nessuna colonna aggiunta a `prodotti`, quindi nessun impatto
-- sulle query del catalogo, del carrello e del merchant.
-- Lettura e scrittura solo lato server (service role): nessuna policy pubblica.

begin;

create table if not exists public.pino_memoria_prodotti (
  prodotto_id             bigint primary key references public.prodotti(id) on delete cascade,
  nome                    text not null,
  natura_reale            text not null,
  come_si_gusta           text not null,
  abbinamenti_consigliati jsonb not null default '{}'::jsonb,
  fonte                   text not null default 'catalogo + ricerca e verifica incrociata',
  verificata_il           timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index if not exists pino_memoria_prodotti_nome_idx
  on public.pino_memoria_prodotti (lower(nome));

alter table public.pino_memoria_prodotti enable row level security;

-- Il codice server usa createAdminSupabaseClient (chiave service_role).
grant select, insert, update, delete on public.pino_memoria_prodotti to service_role;

commit;
