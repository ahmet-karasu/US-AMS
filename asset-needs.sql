create table public.asset_needs (
 id uuid primary key default gen_random_uuid(),
 school_id uuid not null references public.schools(id),
 room_id uuid not null,
 catalog_id uuid not null references public.catalog(id),
 quantity integer not null check(quantity between 1 and 1000000),
 note text not null default '' check(length(note)<=2000),
 status text not null default 'pending' check(status in ('pending','fulfilled','cancelled')),
 asset_id uuid unique references public.assets(id),
 created_at timestamptz not null default now(),
 created_by uuid default auth.uid(),
 completed_at timestamptz,
 foreign key(room_id,school_id) references public.rooms(id,school_id),
 check ((status='pending' and asset_id is null and completed_at is null) or
 (status='fulfilled' and asset_id is not null and completed_at is not null) or
 (status='cancelled' and asset_id is null and completed_at is not null))
);
create index asset_needs_school_status_idx on public.asset_needs(school_id,status);
create index asset_needs_room_school_idx on public.asset_needs(room_id,school_id);
create index asset_needs_catalog_idx on public.asset_needs(catalog_id);
alter table public.asset_needs enable row level security;
revoke all on public.asset_needs from public,anon,authenticated;
grant select,insert on public.asset_needs to authenticated;
grant update(room_id,catalog_id,quantity,note,status) on public.asset_needs to authenticated;
create policy needs_read on public.asset_needs for select to authenticated using (private.can_school(school_id));
create policy needs_insert on public.asset_needs for insert to authenticated
 with check(private.can_school(school_id,true) and
 ((status='pending' and created_by=auth.uid() and
 exists(select 1 from public.rooms r where r.id=room_id and r.school_id=asset_needs.school_id and r.active) and
 exists(select 1 from public.catalog c where c.id=catalog_id and c.active)) or private.is_super()));
create policy needs_update on public.asset_needs for update to authenticated
 using(private.can_school(school_id,true) and status='pending')
 with check(private.can_school(school_id,true));
create function private.ams_need_change() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if old.status<>'pending' then raise exception 'Need already closed'; end if;
 if new.status='cancelled' then
  new.completed_at=now(); return new;
 end if;
 if not exists(select 1 from public.rooms r where r.id=new.room_id and r.school_id=new.school_id and r.active) then raise exception 'Room is not active'; end if;
 if not exists(select 1 from public.catalog c where c.id=new.catalog_id and c.active) then raise exception 'Catalog item is not active'; end if;
 if new.status='fulfilled' then
  insert into public.assets(school_id,room_id,catalog_id,quantity,status)
  values(new.school_id,new.room_id,new.catalog_id,new.quantity,'active') returning id into new.asset_id;
  new.completed_at=now();
 end if;
 return new;
end $$;
revoke all on function private.ams_need_change() from public,anon,authenticated;
create trigger ams_need_change before update on public.asset_needs for each row execute function private.ams_need_change();
create trigger audit_asset_needs after insert or update or delete on public.asset_needs for each row execute function private.audit_changes();
create or replace function private.ams_take_snapshot(p_kind text) returns uuid language plpgsql set search_path='' as $$
declare payload jsonb:='{}'::jsonb; tbl text; rows jsonb; sid uuid; bytes bigint; begin
perform pg_catalog.pg_advisory_xact_lock(721034921);
foreach tbl in array array['institutions','cities','schools','rooms','catalog','assets','inventory_import','room_photos','asset_events','asset_transfers','profiles','audit_log','asset_needs'] loop
execute format('select coalesce(jsonb_agg(to_jsonb(t)),''[]''::jsonb) from public.%I t',tbl) into rows;
payload=payload||jsonb_build_object(tbl,rows);
end loop;
bytes=octet_length(payload::text);
if bytes>8388608 then raise exception 'Snapshot exceeds 8 MiB limit; export externally before continuing'; end if;
insert into public.ams_backups(payload,size_bytes,kind,created_by) values(payload,bytes,p_kind,auth.uid()) returning id into sid;
delete from public.ams_backups where id in (select id from public.ams_backups order by created_at desc,id desc offset 4);
return sid;
end $$;
create or replace function public.ams_preview_backup(p_id uuid) returns jsonb language plpgsql set search_path='' as $$
declare b jsonb; tbl text; result jsonb:='{}'::jsonb; begin if not private.is_super() then raise exception 'Unauthorized'; end if;
select payload into strict b from public.ams_backups where id=p_id;
foreach tbl in array array['institutions','cities','schools','rooms','catalog','assets','inventory_import','room_photos','asset_events','asset_transfers','profiles','audit_log','asset_needs'] loop result=result||jsonb_build_object(tbl,coalesce(jsonb_array_length(b->tbl),0)); end loop;
return result; end $$;
create or replace function public.ams_restore_missing(p_id uuid) returns jsonb language plpgsql set search_path='' as $$
declare b jsonb; tbl text; n bigint; result jsonb:='{}'::jsonb; begin if not private.is_super() then raise exception 'Unauthorized'; end if;
perform pg_catalog.pg_advisory_xact_lock(721034921); select payload into strict b from public.ams_backups where id=p_id;
foreach tbl in array array['institutions','cities','schools','rooms','catalog','assets','asset_needs'] loop
execute format('insert into public.%I select * from jsonb_populate_recordset(null::public.%I,$1) on conflict do nothing',tbl,tbl) using coalesce(b->tbl,'[]'::jsonb);
get diagnostics n=row_count; result=result||jsonb_build_object(tbl,n); end loop; return result; end $$;
