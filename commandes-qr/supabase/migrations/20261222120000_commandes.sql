create table public.commandes (
  ref text primary key check (ref ~ '^[A-Z2-9]{4,8}$'),
  cle text not null,
  nom text not null check (char_length(nom) between 1 and 60),
  lieu text not null check (char_length(lieu) between 1 and 60),
  jour date not null,
  paiement text not null,
  mot text,
  lignes jsonb not null,
  total integer not null check (total > 0),
  recu_le timestamptz not null default now(),
  importe_le timestamptz,
  annule_le timestamptz,
  raison text,
  tardif boolean not null default false,
  annulation_lue_le timestamptz
);
alter table public.commandes enable row level security;
revoke all on public.commandes from anon, authenticated;
create index commandes_recu_idx on public.commandes (recu_le);
comment on table public.commandes is 'Commandes de la page client Matin Gourmand. Ecrites uniquement par la fonction commande.';
