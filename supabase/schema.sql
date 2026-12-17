-- =============================================================================
-- myMatch-UPC · Esquema de base de datos para Supabase (PostgreSQL)
-- =============================================================================
-- Cómo aplicar:
--   1. Supabase Dashboard → SQL Editor → pega este archivo completo y ejecútalo.
--   2. Luego ejecuta `supabase/seed.sql` (facultades, carreras e intereses).
--   3. Revisa la sección "AUTH" del README para configurar las URLs de redirección.
--
-- El script es idempotente: puedes volver a ejecutarlo sin borrar datos.
-- Seguridad: RLS habilitado en todas las tablas + funciones RPC `security definer`
-- para las operaciones que deben ser atómicas (solicitudes, respuestas, bloqueos).
-- =============================================================================

create extension if not exists pgcrypto;

-- =============================================================================
-- 0. CONFIGURACIÓN DE LA APLICACIÓN (dominios de correo permitidos)
-- =============================================================================

create table if not exists public.app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (key, value)
values ('allowed_email_domains', 'upc.edu.pe')
on conflict (key) do nothing;

alter table public.app_settings enable row level security;

drop policy if exists "app_settings_select_authenticated" on public.app_settings;
create policy "app_settings_select_authenticated"
  on public.app_settings for select to authenticated using (true);

revoke all on public.app_settings from anon;
revoke insert, update, delete on public.app_settings from authenticated;
grant select on public.app_settings to authenticated;

-- Devuelve la lista de dominios permitidos, separados por coma en app_settings.
create or replace function public.allowed_email_domains()
returns text[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    string_to_array(lower(coalesce((select value from public.app_settings where key = 'allowed_email_domains'), 'upc.edu.pe')), ','),
    array['upc.edu.pe']
  );
$$;

revoke all on function public.allowed_email_domains() from public;
grant execute on function public.allowed_email_domains() to authenticated;

-- =============================================================================
-- 1. CATÁLOGOS
-- =============================================================================

create table if not exists public.faculties (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.careers (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references public.faculties(id) on delete cascade,
  name text not null,
  slug text not null,
  created_at timestamptz not null default now(),
  unique (faculty_id, slug),
  unique (faculty_id, name)
);

create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  kind text not null check (kind in ('personal', 'academic')),
  created_at timestamptz not null default now()
);

-- =============================================================================
-- 2. PERFILES
-- =============================================================================

-- Datos públicos/editables del perfil. La fecha de nacimiento NO vive aquí,
-- sino en `profile_private` (solo la puede leer su dueño).
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 50),
  avatar_url text,
  faculty_id uuid references public.faculties(id) on delete set null,
  career_id uuid references public.careers(id) on delete set null,
  cycle smallint check (cycle between 1 and 12),
  campus text check (campus in ('Monterrico', 'San Isidro', 'Villa', 'Virtual', 'Otro')),
  bio text not null default '' check (char_length(bio) <= 500),
  connection_mode text not null default 'both' check (connection_mode in ('social', 'academic', 'both')),
  show_age boolean not null default true,
  is_discoverable boolean not null default true,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profile_interests (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  interest_id uuid not null references public.interests(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, interest_id)
);

-- Datos privados: la fecha de nacimiento solo es accesible para su dueño.
-- La edad pública se calcula con `public_age()` únicamente si `show_age = true`.
create table if not exists public.profile_private (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  birth_date date,
  updated_at timestamptz not null default now()
);

-- Valida que la carrera pertenezca a la facultad y actualiza `updated_at`.
create or replace function public.validate_profile()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.career_id is not null and new.faculty_id is not null then
    if not exists (
      select 1 from public.careers c where c.id = new.career_id and c.faculty_id = new.faculty_id
    ) then
      raise exception 'La carrera seleccionada no pertenece a la facultad indicada.'
        using errcode = 'check_violation';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_validate on public.profiles;
create trigger profiles_validate
  before insert or update on public.profiles
  for each row execute function public.validate_profile();

-- Crea automáticamente un perfil vacío cuando alguien se registra en Auth.
-- Solo ocurre para personas que se registran voluntariamente.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- 3. SOLICITUDES DE CONEXIÓN, CONEXIONES, BLOQUEOS Y REPORTES
-- =============================================================================

create table if not exists public.connection_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (sender_id <> receiver_id)
);

-- Evita solicitudes pendientes duplicadas, incluso en direcciones opuestas.
create unique index if not exists connection_requests_pending_pair_idx
  on public.connection_requests (least(sender_id, receiver_id), greatest(sender_id, receiver_id))
  where status = 'pending';

create index if not exists connection_requests_receiver_idx on public.connection_requests (receiver_id, status);
create index if not exists connection_requests_sender_idx on public.connection_requests (sender_id, status);

-- Una conexión aceptada. `user_a < user_b` garantiza una única fila por pareja.
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (user_a < user_b),
  unique (user_a, user_b)
);

create table if not exists public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index if not exists blocks_blocked_idx on public.blocks (blocked_id);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('perfil_falso', 'acoso', 'contenido_inapropiado', 'spam', 'suplantacion', 'otro')),
  details text not null default '' check (char_length(details) <= 600),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  check (reporter_id <> reported_id)
);

create index if not exists reports_reported_idx on public.reports (reported_id, created_at desc);

create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 300),
  status text not null default 'pending' check (status in ('pending', 'processed', 'rejected')),
  created_at timestamptz not null default now()
);

create unique index if not exists account_deletion_pending_idx
  on public.account_deletion_requests (user_id)
  where status = 'pending';

-- =============================================================================
-- 4. FUNCIONES AUXILIARES Y RPC
-- =============================================================================

-- true si existe un bloqueo en cualquiera de las dos direcciones.
-- SECURITY DEFINER para poder consultarse desde políticas RLS sin exponer
-- quién bloqueó a quién.
create or replace function public.is_blocked_between(p_user_a uuid, p_user_b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.blocks b
    where (b.blocker_id = p_user_a and b.blocked_id = p_user_b)
       or (b.blocker_id = p_user_b and b.blocked_id = p_user_a)
  );
$$;

revoke all on function public.is_blocked_between(uuid, uuid) from public;
grant execute on function public.is_blocked_between(uuid, uuid) to authenticated;

-- ¿Puede el usuario autenticado ver este perfil? Se usa en la política RLS de
-- `profiles` (security definer para evitar recursión y no revelar bloqueos ajenos):
--   · perfil propio,
--   · perfiles que yo mismo bloqueé (para listarlos y desbloquearlos),
--   · perfiles sin bloqueo entre ambos que estén en Descubrir, o con los que
--     ya tenga una conexión o una solicitud (aunque luego se oculten de Descubrir).
create or replace function public.can_view_profile(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
    and (
      p_id = auth.uid()
      or exists (
        select 1 from public.blocks b
        where b.blocker_id = auth.uid() and b.blocked_id = p_id
      )
      or (
        not public.is_blocked_between(auth.uid(), p_id)
        and exists (
          select 1 from public.profiles p
          where p.id = p_id
            and p.onboarding_completed = true
            and (
              p.is_discoverable = true
              or exists (
                select 1 from public.connections c
                where c.user_a = least(auth.uid(), p_id)
                  and c.user_b = greatest(auth.uid(), p_id)
              )
              or exists (
                select 1 from public.connection_requests r
                where (r.sender_id = auth.uid() and r.receiver_id = p_id)
                   or (r.receiver_id = auth.uid() and r.sender_id = p_id)
              )
            )
        )
      )
    );
$$;

revoke all on function public.can_view_profile(uuid) from public;
grant execute on function public.can_view_profile(uuid) to authenticated;

-- Envía una solicitud de conexión validando duplicados, bloqueos y visibilidad.
create or replace function public.send_connection_request(p_receiver_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sender uuid := auth.uid();
  v_receiver public.profiles%rowtype;
  v_request_id uuid;
begin
  if v_sender is null then
    raise exception 'Debes iniciar sesión.' using errcode = '42501';
  end if;

  if p_receiver_id is null or p_receiver_id = v_sender then
    raise exception 'No puedes enviarte una solicitud a ti mismo.' using errcode = '22023';
  end if;

  select * into v_receiver from public.profiles where id = p_receiver_id;
  if not found or not v_receiver.onboarding_completed or not v_receiver.is_discoverable then
    raise exception 'Este perfil no está disponible para recibir solicitudes.' using errcode = '22023';
  end if;

  if public.is_blocked_between(v_sender, p_receiver_id) then
    raise exception 'No puedes enviar una solicitud a este perfil.' using errcode = '42501';
  end if;

  if exists (
    select 1 from public.connections c
    where c.user_a = least(v_sender, p_receiver_id)
      and c.user_b = greatest(v_sender, p_receiver_id)
  ) then
    raise exception 'Ya son conexiones.' using errcode = '23505';
  end if;

  if exists (
    select 1 from public.connection_requests r
    where r.status = 'pending'
      and ((r.sender_id = v_sender and r.receiver_id = p_receiver_id)
        or (r.sender_id = p_receiver_id and r.receiver_id = v_sender))
  ) then
    raise exception 'Ya existe una solicitud pendiente con esta persona.' using errcode = '23505';
  end if;

  insert into public.connection_requests (sender_id, receiver_id)
  values (v_sender, p_receiver_id)
  returning id into v_request_id;

  return v_request_id;
exception
  when unique_violation then
    raise exception 'Ya existe una solicitud pendiente con esta persona.' using errcode = '23505';
end;
$$;

revoke all on function public.send_connection_request(uuid) from public;
grant execute on function public.send_connection_request(uuid) to authenticated;

-- Acepta o rechaza una solicitud recibida. Si se acepta, crea la conexión
-- (una sola vez) en la misma transacción.
create or replace function public.respond_connection_request(p_request_id uuid, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_request public.connection_requests%rowtype;
  v_accept boolean := coalesce(p_accept, false);
begin
  if v_me is null then
    raise exception 'Debes iniciar sesión.' using errcode = '42501';
  end if;

  select * into v_request
  from public.connection_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'La solicitud ya no existe.' using errcode = 'P0002';
  end if;

  if v_request.receiver_id <> v_me then
    raise exception 'No puedes responder esta solicitud.' using errcode = '42501';
  end if;

  if v_request.status <> 'pending' then
    raise exception 'Esta solicitud ya fue respondida.' using errcode = '22023';
  end if;

  if public.is_blocked_between(v_request.sender_id, v_request.receiver_id) then
    raise exception 'No puedes responder esta solicitud.' using errcode = '42501';
  end if;

  update public.connection_requests
  set status = case when v_accept then 'accepted' else 'rejected' end,
      responded_at = now()
  where id = p_request_id;

  if v_accept then
    insert into public.connections (user_a, user_b)
    values (least(v_request.sender_id, v_request.receiver_id), greatest(v_request.sender_id, v_request.receiver_id))
    on conflict (user_a, user_b) do nothing;
  end if;
end;
$$;

revoke all on function public.respond_connection_request(uuid, boolean) from public;
grant execute on function public.respond_connection_request(uuid, boolean) to authenticated;

-- Bloquea a un usuario y cancela solicitudes pendientes en ambas direcciones.
create or replace function public.block_user(p_blocked_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
begin
  if v_me is null then
    raise exception 'Debes iniciar sesión.' using errcode = '42501';
  end if;

  if p_blocked_id is null or p_blocked_id = v_me then
    raise exception 'No puedes bloquearte a ti mismo.' using errcode = '22023';
  end if;

  if not exists (select 1 from public.profiles where id = p_blocked_id) then
    raise exception 'No encontramos ese perfil.' using errcode = 'P0002';
  end if;

  insert into public.blocks (blocker_id, blocked_id)
  values (v_me, p_blocked_id)
  on conflict (blocker_id, blocked_id) do nothing;

  update public.connection_requests
  set status = 'cancelled', responded_at = now()
  where status = 'pending'
    and ((sender_id = v_me and receiver_id = p_blocked_id)
      or (sender_id = p_blocked_id and receiver_id = v_me));
end;
$$;

revoke all on function public.block_user(uuid) from public;
grant execute on function public.block_user(uuid) to authenticated;

-- =============================================================================
-- 5. VISTA PÚBLICA DE TARJETAS (sin correo ni fecha de nacimiento)
-- =============================================================================

-- Edad pública de un perfil: solo si el dueño activó `show_age` y el perfil es
-- visible para quien consulta. La fecha de nacimiento nunca sale de la BD.
create or replace function public.public_age(p_profile_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p.show_age and pp.birth_date is not null
      then extract(year from age(current_date, pp.birth_date))::int
    else null
  end
  from public.profiles p
  join public.profile_private pp on pp.profile_id = p.id
  where p.id = p_profile_id
    and public.can_view_profile(p.id);
$$;

revoke all on function public.public_age(uuid) from public;
grant execute on function public.public_age(uuid) to authenticated;

-- `security_invoker = true` hace que se apliquen las políticas RLS de `profiles`
-- (función `can_view_profile`):
--   · perfil propio,
--   · perfiles visibles en Descubrir (completos y con is_discoverable = true),
--   · perfiles de personas con las que tengo una conexión o solicitud,
--   · perfiles que yo mismo bloqueé (para poder gestionarlos en Configuración).
-- Descubrir filtra además por `is_discoverable = true` en el cliente.
drop view if exists public.profile_cards;
create view public.profile_cards
with (security_invoker = true) as
select
  p.id,
  p.full_name,
  p.avatar_url,
  public.public_age(p.id) as age,
  p.faculty_id,
  p.career_id,
  p.cycle,
  p.campus,
  p.bio,
  p.connection_mode,
  p.is_discoverable,
  p.created_at
from public.profiles p
where p.onboarding_completed = true;

revoke all on public.profile_cards from anon;
grant select on public.profile_cards to authenticated;

-- =============================================================================
-- 6. ROW LEVEL SECURITY
-- =============================================================================

alter table public.faculties enable row level security;
alter table public.careers enable row level security;
alter table public.interests enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_interests enable row level security;
alter table public.profile_private enable row level security;
alter table public.connection_requests enable row level security;
alter table public.connections enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.account_deletion_requests enable row level security;

-- --- Catálogos: lectura pública, escritura solo desde el panel/service_role ---
drop policy if exists "faculties_read" on public.faculties;
create policy "faculties_read" on public.faculties for select to anon, authenticated using (true);

drop policy if exists "careers_read" on public.careers;
create policy "careers_read" on public.careers for select to anon, authenticated using (true);

drop policy if exists "interests_read" on public.interests;
create policy "interests_read" on public.interests for select to anon, authenticated using (true);

revoke all on public.faculties, public.careers, public.interests from anon, authenticated;
grant select on public.faculties, public.careers, public.interests to anon, authenticated;

-- --- Profiles ---
-- La visibilidad se decide con `public.can_view_profile(id)` (definida arriba).
drop policy if exists "profiles_select_visible" on public.profiles;
create policy "profiles_select_visible"
  on public.profiles for select to authenticated
  using (public.can_view_profile(id));

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Sin política de DELETE: las cuentas se eliminan desde el panel de administración.

-- --- Profile interests ---
drop policy if exists "profile_interests_select_visible" on public.profile_interests;
create policy "profile_interests_select_visible"
  on public.profile_interests for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = profile_id));

drop policy if exists "profile_interests_insert_own" on public.profile_interests;
create policy "profile_interests_insert_own"
  on public.profile_interests for insert to authenticated
  with check (profile_id = auth.uid());

drop policy if exists "profile_interests_delete_own" on public.profile_interests;
create policy "profile_interests_delete_own"
  on public.profile_interests for delete to authenticated
  using (profile_id = auth.uid());

-- --- Datos privados (fecha de nacimiento): solo su dueño ---
drop policy if exists "profile_private_select_own" on public.profile_private;
create policy "profile_private_select_own"
  on public.profile_private for select to authenticated
  using (profile_id = auth.uid());

drop policy if exists "profile_private_insert_own" on public.profile_private;
create policy "profile_private_insert_own"
  on public.profile_private for insert to authenticated
  with check (profile_id = auth.uid());

drop policy if exists "profile_private_update_own" on public.profile_private;
create policy "profile_private_update_own"
  on public.profile_private for update to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- --- Connection requests ---
-- No hay política de INSERT: las solicitudes solo pueden crearse con la función
-- `send_connection_request`, que valida bloqueos, duplicados y visibilidad.
drop policy if exists "requests_insert_own" on public.connection_requests;

drop policy if exists "requests_select_involved" on public.connection_requests;
create policy "requests_select_involved"
  on public.connection_requests for select to authenticated
  using (sender_id = auth.uid() or receiver_id = auth.uid());

-- Aceptar o rechazar no tiene política de UPDATE: solo lo hace la función
-- `respond_connection_request`, que crea la conexión en la misma transacción.

-- El emisor solo puede cancelar sus propias solicitudes pendientes.
drop policy if exists "requests_update_sender_cancel" on public.connection_requests;
create policy "requests_update_sender_cancel"
  on public.connection_requests for update to authenticated
  using (sender_id = auth.uid() and status = 'pending')
  with check (sender_id = auth.uid() and status = 'cancelled');

-- --- Connections (se crean únicamente mediante respond_connection_request) ---
drop policy if exists "connections_select_involved" on public.connections;
create policy "connections_select_involved"
  on public.connections for select to authenticated
  using (user_a = auth.uid() or user_b = auth.uid());

-- --- Blocks ---
-- No hay política de INSERT: bloquear solo se hace con `block_user`, que además
-- cancela las solicitudes pendientes en la misma transacción.
drop policy if exists "blocks_insert_own" on public.blocks;

drop policy if exists "blocks_select_own" on public.blocks;
create policy "blocks_select_own"
  on public.blocks for select to authenticated
  using (blocker_id = auth.uid());

-- Desbloquear sí es un DELETE directo sobre el propio bloqueo.
drop policy if exists "blocks_delete_own" on public.blocks;
create policy "blocks_delete_own"
  on public.blocks for delete to authenticated
  using (blocker_id = auth.uid());

-- --- Reports ---
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own"
  on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and reporter_id <> reported_id and status = 'open');

drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own"
  on public.reports for select to authenticated
  using (reporter_id = auth.uid());

-- --- Account deletion requests ---
drop policy if exists "deletion_insert_own" on public.account_deletion_requests;
create policy "deletion_insert_own"
  on public.account_deletion_requests for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');

drop policy if exists "deletion_select_own" on public.account_deletion_requests;
create policy "deletion_select_own"
  on public.account_deletion_requests for select to authenticated
  using (user_id = auth.uid());

-- --- Grants explícitos por tabla ---
-- Se revoca todo (incluidos los privilegios por defecto de Supabase) y se
-- concede solo lo necesario; las escrituras sensibles pasan por RPC.
revoke all on public.profiles, public.profile_interests, public.profile_private,
  public.connection_requests, public.connections, public.blocks, public.reports,
  public.account_deletion_requests
  from anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.profile_interests to authenticated;
grant select, insert, update on public.profile_private to authenticated;
grant select, update on public.connection_requests to authenticated;
grant select on public.connections to authenticated;
grant select, delete on public.blocks to authenticated;
grant select, insert on public.reports to authenticated;
grant select, insert on public.account_deletion_requests to authenticated;

-- =============================================================================
-- 7. VERIFICACIÓN DEL DOMINIO INSTITUCIONAL EN AUTH
-- =============================================================================

-- Bloquea en la base de datos cualquier registro con un dominio no permitido,
-- aunque alguien intente saltarse la validación del formulario.
create or replace function public.enforce_institutional_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_domain text := lower(split_part(coalesce(new.email, ''), '@', 2));
  v_allowed text;
begin
  if v_domain = '' then
    raise exception 'El correo no es válido.' using errcode = 'check_violation';
  end if;

  for v_allowed in
    select trim(domains.domain)
    from unnest(public.allowed_email_domains()) as domains(domain)
  loop
    if v_allowed <> '' and (v_domain = v_allowed or v_domain like '%.' || v_allowed) then
      return new;
    end if;
  end loop;

  raise exception 'Solo se permiten correos institucionales autorizados (por ejemplo, @upc.edu.pe).'
    using errcode = 'check_violation';
end;
$$;

drop trigger if exists enforce_institutional_email on auth.users;
create trigger enforce_institutional_email
  before insert or update of email on auth.users
  for each row execute function public.enforce_institutional_email();

-- Crea perfiles vacíos para cuentas de Auth que ya existían antes de aplicar el esquema.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- =============================================================================
-- 8. STORAGE: FOTOS DE PERFIL (bucket público "avatars")
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read"
  on storage.objects for select to public
  using (bucket_id = 'avatars');

drop policy if exists "avatars_insert_own_folder" on storage.objects;
create policy "avatars_insert_own_folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_update_own_folder" on storage.objects;
create policy "avatars_update_own_folder"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_delete_own_folder" on storage.objects;
create policy "avatars_delete_own_folder"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
