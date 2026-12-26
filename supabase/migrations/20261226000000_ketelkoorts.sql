-- Alleen de server (service role) mag bij deze tabellen: ze bevatten geheime spelersleutels.
create table if not exists public.ketel_rooms (
  code text primary key,
  version integer not null default 1,
  state jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists ketel_rooms_updated on public.ketel_rooms (updated_at);

create table if not exists public.ketel_ratings (
  key text primary key,
  rating integer not null default 1000,
  games integer not null default 0,
  wins integer not null default 0,
  peak integer not null default 1000
);

alter table public.ketel_rooms enable row level security;
alter table public.ketel_ratings enable row level security;
revoke all on public.ketel_rooms, public.ketel_ratings from public, anon, authenticated;
grant select, insert, update, delete on public.ketel_rooms, public.ketel_ratings to service_role;

-- Bewaart een kamer alleen als niemand anders hem intussen wijzigde.
-- De ratings gaan in dezelfde transactie mee, dus een pot telt precies één keer.
create or replace function public.ketel_save(p_code text, p_version integer, p_state jsonb, p_results jsonb)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
  update public.ketel_rooms set state = p_state, version = version + 1, updated_at = now()
    where code = p_code and version = p_version;
  if not found then return false; end if;
  insert into public.ketel_ratings as r (key, rating, games, wins, peak)
    select x.key, greatest(100, 1000 + x.delta), 1, x.win, greatest(1000, 1000 + x.delta)
    from jsonb_to_recordset(p_results) as x(key text, delta integer, win integer)
    order by x.key
  on conflict (key) do update set
    rating = greatest(100, r.rating + excluded.rating - 1000),
    games = r.games + 1,
    wins = r.wins + excluded.wins,
    peak = greatest(r.peak, r.rating + excluded.rating - 1000);
  return true;
end $$;
revoke all on function public.ketel_save(text, integer, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.ketel_save(text, integer, jsonb, jsonb) to service_role;
