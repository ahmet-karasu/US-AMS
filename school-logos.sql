-- Applied to the US-AMS production database for v1.2. Do not rerun there.
alter table public.schools add column logo_data text;
alter table public.schools add constraint schools_logo_data_format check (logo_data is null or (length(logo_data) <= 100000 and logo_data ~ '^data:image/(png|webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$'));
comment on column public.schools.logo_data is 'School logo raster data URL, max 100000 characters. PDF logos are rasterized client-side. Existing school RLS applies.';
