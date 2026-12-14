-- Layisha: live driver locations for the dispatch map
-- Only the LATEST position per driver is kept (no movement history), and only
-- while the driver app is open. The driver app shows a notice while sharing.
-- Supabase keeps pgcrypto in the "extensions" schema.
set search_path = public, extensions;

create table driver_locations (
  driver_id uuid primary key references drivers(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  accuracy_m integer check (accuracy_m is null or accuracy_m between 0 and 100000),
  heading double precision,
  recorded_at timestamptz not null default now()
);

create index driver_locations_company_idx on driver_locations(company_id);

alter table driver_locations enable row level security;

-- Dispatchers of the company can see where their drivers are. Writes only through
-- driver_report_location() below.
create policy "logistics members read driver locations" on driver_locations
  for select using (is_logistics_member(company_id));

create or replace function driver_report_location(
  p_token text,
  p_lat double precision,
  p_lng double precision,
  p_accuracy_m integer default null,
  p_heading double precision default null
)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  me record;
begin
  select * into me from driver_from_token(p_token);
  if not found then
    return false;
  end if;

  -- Ignore obviously wrong readings (outside Southern Africa) instead of failing.
  if p_lat not between -35.5 and -8.0 or p_lng not between 10.0 and 41.0 then
    return false;
  end if;

  insert into driver_locations (driver_id, company_id, lat, lng, accuracy_m, heading, recorded_at)
  values (me.driver_id, me.company_id, p_lat, p_lng, p_accuracy_m, p_heading, now())
  on conflict (driver_id) do update
  set lat = excluded.lat,
      lng = excluded.lng,
      accuracy_m = excluded.accuracy_m,
      heading = excluded.heading,
      recorded_at = excluded.recorded_at,
      company_id = excluded.company_id;

  return true;
end;
$$;

revoke all on function driver_report_location(text, double precision, double precision, integer, double precision) from public;
grant execute on function driver_report_location(text, double precision, double precision, integer, double precision) to anon, authenticated;

-- A deactivated driver's last position is removed, so it never shows on the map.
create or replace function clear_location_on_deactivate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.active = false and old.active = true then
    delete from driver_locations where driver_id = new.id;
  end if;
  return new;
end;
$$;

create trigger drivers_clear_location after update of active on drivers
for each row execute function clear_location_on_deactivate();
