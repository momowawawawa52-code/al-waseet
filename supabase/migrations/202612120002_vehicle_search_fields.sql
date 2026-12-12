-- Structured fields for passenger cars, commercial vehicles and transport equipment.
-- Staged migration only: this file is not applied to the connected production database.
alter table public.opportunities
  add column if not exists vehicle_type text,
  add column if not exists vehicle_make text,
  add column if not exists vehicle_model text,
  add column if not exists vehicle_class text,
  add column if not exists manufacture_year integer,
  add column if not exists vehicle_condition text,
  add column if not exists asking_price numeric(14,2),
  add column if not exists odometer_km integer,
  add column if not exists payload_tons numeric(10,2),
  add column if not exists axles integer,
  add column if not exists passenger_capacity integer,
  add column if not exists transmission text,
  add column if not exists fuel_type text,
  add column if not exists usage_type text;

alter table public.opportunities
  add constraint opportunities_vehicle_year_check check (manufacture_year is null or manufacture_year between 1950 and 2100) not valid,
  add constraint opportunities_vehicle_condition_check check (vehicle_condition is null or vehicle_condition in ('new','used')) not valid,
  add constraint opportunities_vehicle_price_check check (asking_price is null or asking_price >= 0) not valid,
  add constraint opportunities_vehicle_odometer_check check (odometer_km is null or odometer_km >= 0) not valid,
  add constraint opportunities_vehicle_payload_check check (payload_tons is null or payload_tons >= 0) not valid,
  add constraint opportunities_vehicle_axles_check check (axles is null or axles between 1 and 12) not valid,
  add constraint opportunities_vehicle_passengers_check check (passenger_capacity is null or passenger_capacity between 1 and 500) not valid;

create index if not exists opportunities_vehicle_facets_idx
  on public.opportunities (vehicle_type, vehicle_make, vehicle_model, manufacture_year, vehicle_condition)
  where vehicle_type is not null or vehicle_make is not null;
