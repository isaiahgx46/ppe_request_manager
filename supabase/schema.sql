create table if not exists public.companies (
  company_id uuid primary key default gen_random_uuid(),
  company_name text not null check (length(trim(company_name)) between 1 and 150),
  company_code text not null unique check (
    company_code = lower(trim(company_code))
    and company_code ~ '^[a-z0-9][a-z0-9_-]{0,39}$'
  ),
  created_at timestamptz not null default now()
);

create table if not exists public.company_members (
  company_id uuid not null references public.companies(company_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('worker', 'supervisor', 'safety_manager', 'project_manager')),
  created_at timestamptz not null default now(),
  primary key (company_id, user_id, role)
);

alter table public.company_members
  drop constraint if exists company_members_pkey;
alter table public.company_members
  add constraint company_members_pkey primary key (company_id, user_id, role);
alter table public.company_members
  drop constraint if exists company_members_role_check;
alter table public.company_members
  add constraint company_members_role_check check (
    role in ('worker', 'supervisor', 'safety_manager', 'project_manager')
  );

create table if not exists public.employee_profiles (
  company_id uuid not null references public.companies(company_id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  employee_name text not null check (length(trim(employee_name)) between 1 and 120),
  default_size text not null check (length(trim(default_size)) between 1 and 250),
  updated_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

create table if not exists public.requests (
  request_id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies(company_id) on delete cascade,
  submitted_by uuid references auth.users(id) on delete set null,
  employee_name text not null check (length(trim(employee_name)) between 1 and 120),
  employee_email text,
  ppe_type text not null check (
    ppe_type in ('Hard Hat', 'Safety Glasses', 'Gloves', 'Vest', 'Hearing Protection', 'Other')
  ),
  quantity integer not null check (quantity > 0),
  condition_description text not null check (length(trim(condition_description)) > 0),
  size_info text not null check (length(trim(size_info)) > 0),
  reason text not null check (length(trim(reason)) > 0),
  urgency text not null check (urgency in ('Low', 'Normal', 'High', 'Urgent')),
  task_performed text not null check (length(trim(task_performed)) > 0),
  taken_from_stock boolean not null,
  photo_path text not null,
  status text not null default 'Pending' check (
    status in ('Pending', 'Approved', 'Denied', 'Fulfilled', 'Approved For Order', 'Awaiting Delivery', 'Completed')
  ),
  created_at timestamptz not null default now()
);

alter table public.requests
  add column if not exists company_id uuid references public.companies(company_id) on delete cascade;
alter table public.requests
  add column if not exists submitted_by uuid references auth.users(id) on delete set null;
alter table public.requests
  add column if not exists employee_email text;

create index if not exists requests_company_created_at_idx
  on public.requests (company_id, created_at desc);
create index if not exists requests_submitter_idx
  on public.requests (submitted_by, request_id);

create table if not exists public.request_status_history (
  history_id bigint generated always as identity primary key,
  request_id uuid not null references public.requests(request_id) on delete cascade,
  status text not null check (
    status in ('Pending', 'Approved', 'Denied', 'Fulfilled', 'Approved For Order', 'Awaiting Delivery', 'Completed')
  ),
  changed_at timestamptz not null default now()
);

alter table public.requests
  drop constraint if exists requests_status_check;
alter table public.requests
  add constraint requests_status_check check (
    status in ('Pending', 'Approved', 'Denied', 'Fulfilled', 'Approved For Order', 'Awaiting Delivery', 'Completed')
  );

alter table public.request_status_history
  drop constraint if exists request_status_history_status_check;
alter table public.request_status_history
  add constraint request_status_history_status_check check (
    status in ('Pending', 'Approved', 'Denied', 'Fulfilled', 'Approved For Order', 'Awaiting Delivery', 'Completed')
  );

create index if not exists request_status_history_request_time_idx
  on public.request_status_history (request_id, changed_at, history_id);

alter table public.requests enable row level security;
alter table public.request_status_history enable row level security;
alter table public.companies enable row level security;
alter table public.company_members enable row level security;
alter table public.employee_profiles enable row level security;

create or replace function public.set_request_submitter()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.submitted_by := auth.uid();
  return new;
end;
$$;

revoke all on function public.set_request_submitter() from public, anon, authenticated;
drop trigger if exists requests_set_submitter on public.requests;
create trigger requests_set_submitter
  before insert on public.requests
  for each row
  execute function public.set_request_submitter();

create or replace function public.user_has_company_role(p_company_id uuid, p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.company_members m
    where m.company_id = p_company_id
      and m.user_id = auth.uid()
      and (p_roles is null or m.role = any(p_roles))
  );
$$;

revoke all on function public.user_has_company_role(uuid, text[]) from public;
grant execute on function public.user_has_company_role(uuid, text[]) to authenticated;

create or replace function public.get_company_context(p_company_code text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'company_id', c.company_id,
    'company_name', c.company_name,
    'roles', array_agg(distinct m.role order by m.role),
    'profile', case
      when p.user_id is null then null
      else jsonb_build_object(
        'employee_name', p.employee_name,
        'default_size', p.default_size
      )
    end
  )
  from public.companies c
  join public.company_members m on m.company_id = c.company_id
  left join public.employee_profiles p
    on p.company_id = c.company_id
    and p.user_id = m.user_id
  where c.company_code = lower(trim(p_company_code))
    and m.user_id = auth.uid()
  group by c.company_id, c.company_name, p.user_id, p.employee_name, p.default_size;
$$;

revoke all on function public.get_company_context(text) from public;
grant execute on function public.get_company_context(text) to authenticated;

create or replace function public.get_kji_company_context()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  matching_company_count integer;
  company_context jsonb;
begin
  select count(*)
  into matching_company_count
  from public.companies
  where lower(trim(company_name)) = 'kji construction';

  if matching_company_count <> 1 then
    raise exception 'KJI Construction must exist exactly once in the companies table.';
  end if;

  select jsonb_build_object(
    'company_id', c.company_id,
    'company_name', c.company_name,
    'roles', array_agg(distinct m.role order by m.role),
    'profile', case
      when p.user_id is null then null
      else jsonb_build_object(
        'employee_name', p.employee_name,
        'default_size', p.default_size
      )
    end
  )
  into company_context
  from public.companies c
  join public.company_members m on m.company_id = c.company_id
  left join public.employee_profiles p
    on p.company_id = c.company_id
    and p.user_id = m.user_id
  where lower(trim(c.company_name)) = 'kji construction'
    and m.user_id = auth.uid()
  group by c.company_id, c.company_name, p.user_id, p.employee_name, p.default_size;

  if company_context is null then
    raise exception 'This account does not have a KJI Construction membership.';
  end if;

  return company_context;
end;
$$;

revoke all on function public.get_kji_company_context() from public, anon;
grant execute on function public.get_kji_company_context() to authenticated;

create or replace function public.save_employee_profile(
  p_company_id uuid,
  p_employee_name text,
  p_default_size text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.user_has_company_role(
    p_company_id,
    array['worker', 'supervisor', 'safety_manager', 'project_manager']
  ) then
    raise exception 'Company membership required';
  end if;

  insert into public.employee_profiles (company_id, user_id, employee_name, default_size)
  values (
    p_company_id,
    auth.uid(),
    trim(p_employee_name),
    trim(p_default_size)
  )
  on conflict (company_id, user_id) do update
  set employee_name = excluded.employee_name,
      default_size = excluded.default_size,
      updated_at = now();

  return jsonb_build_object(
    'employee_name', trim(p_employee_name),
    'default_size', trim(p_default_size)
  );
end;
$$;

revoke all on function public.save_employee_profile(uuid, text, text) from public;
grant execute on function public.save_employee_profile(uuid, text, text) to authenticated;

create or replace function public.add_company_worker_from_signup()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  signup_account_type text;
  signup_company_code text;
  signup_company_id uuid;
  signup_company_name text;
  signup_employee_name text;
  signup_default_size text;
begin
  signup_account_type := lower(trim(coalesce(new.raw_user_meta_data ->> 'account_type', '')));
  signup_company_code := lower(trim(coalesce(new.raw_user_meta_data ->> 'company_code', '')));

  if signup_account_type = 'company_setup' then
    signup_company_name := trim(coalesce(new.raw_user_meta_data ->> 'company_name', ''));
    signup_employee_name := trim(coalesce(new.raw_user_meta_data ->> 'employee_name', ''));
    signup_default_size := trim(coalesce(new.raw_user_meta_data ->> 'default_size', ''));
    if length(signup_company_name) not between 1 and 150
      or signup_company_code !~ '^[a-z0-9][a-z0-9_-]{0,39}$'
      or length(signup_employee_name) not between 1 and 120
      or length(signup_default_size) not between 1 and 250 then
      raise exception 'Valid company and manager details are required';
    end if;

    begin
      insert into public.companies (company_name, company_code)
      values (signup_company_name, signup_company_code)
      returning company_id into signup_company_id;
    exception when unique_violation then
      raise exception 'Company access code is already in use. Choose a different code.';
    end;

    insert into public.company_members (company_id, user_id, role)
    values (signup_company_id, new.id, 'project_manager');

    insert into public.employee_profiles (company_id, user_id, employee_name, default_size)
    values (signup_company_id, new.id, signup_employee_name, signup_default_size);
    return new;
  end if;

  if signup_company_code = '' then
    return new;
  end if;

  select c.company_id
  into signup_company_id
  from public.companies c
  where c.company_code = signup_company_code;

  if signup_company_id is null then
    raise exception 'Invalid company code';
  end if;

  signup_employee_name := trim(coalesce(new.raw_user_meta_data ->> 'employee_name', ''));
  signup_default_size := trim(coalesce(new.raw_user_meta_data ->> 'default_size', ''));
  if length(signup_employee_name) not between 1 and 120
    or length(signup_default_size) not between 1 and 250 then
    raise exception 'Employee name and standard PPE size are required';
  end if;

  insert into public.company_members (company_id, user_id, role)
  values (signup_company_id, new.id, 'worker')
  on conflict (company_id, user_id, role) do nothing;

  insert into public.employee_profiles (company_id, user_id, employee_name, default_size)
  values (signup_company_id, new.id, signup_employee_name, signup_default_size)
  on conflict (company_id, user_id) do update
  set employee_name = excluded.employee_name,
      default_size = excluded.default_size,
      updated_at = now();

  return new;
end;
$$;

revoke all on function public.add_company_worker_from_signup() from public, anon, authenticated;
drop trigger if exists add_company_worker_after_signup on auth.users;
create trigger add_company_worker_after_signup
  after insert on auth.users
  for each row
  execute function public.add_company_worker_from_signup();

create or replace function public.can_upload_request_photo(p_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  company_id_text text;
begin
  if p_name !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$' then
    return false;
  end if;

  company_id_text := split_part(p_name, '/', 1);
  return public.user_has_company_role(company_id_text::uuid, array['worker']);
end;
$$;

revoke all on function public.can_upload_request_photo(text) from public;
grant execute on function public.can_upload_request_photo(text) to authenticated;

drop policy if exists "Workers can submit pending PPE requests" on public.requests;
drop policy if exists "Company workers can submit pending PPE requests" on public.requests;
create policy "Company workers can submit pending PPE requests"
  on public.requests
  for insert
  to authenticated
  with check (
    status = 'Pending'
    and company_id is not null
    and submitted_by = auth.uid()
    and public.user_has_company_role(company_id, array['worker'])
    and photo_path = company_id::text || '/' || request_id::text || '.' || lower(split_part(photo_path, '.', 2))
    and photo_path ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$'
  );

drop policy if exists "Company managers can view requests" on public.requests;
create policy "Company managers can view requests"
  on public.requests
  for select
  to authenticated
  using (
    public.user_has_company_role(
      company_id,
      array['supervisor', 'safety_manager', 'project_manager']
    )
  );

grant select on public.requests to authenticated;
grant select on public.companies, public.company_members, public.request_status_history to service_role;
grant select, insert on public.requests to service_role;

create or replace function public.get_manager_request_details(p_company_id uuid, p_request_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  target_request public.requests;
  employee_email text;
  status_history jsonb;
begin
  if not public.user_has_company_role(
    p_company_id,
    array['supervisor', 'safety_manager', 'project_manager']
  ) then
    raise exception 'Manager access is required to view request details.';
  end if;

  select r.*
  into target_request
  from public.requests r
  where r.request_id = p_request_id
    and r.company_id = p_company_id;

  if not found then
    raise exception 'Request not found for this company.';
  end if;

  employee_email := nullif(trim(target_request.employee_email), '');
  if employee_email is null and target_request.submitted_by is not null then
    select u.email
    into employee_email
    from auth.users u
    where u.id = target_request.submitted_by;
  end if;

  select coalesce(
    jsonb_agg(
      jsonb_build_object('status', h.status, 'changed_at', h.changed_at)
      order by h.changed_at, h.history_id
    ),
    '[]'::jsonb
  )
  into status_history
  from public.request_status_history h
  where h.request_id = p_request_id;

  return jsonb_build_object(
    'employee_email', employee_email,
    'status_history', status_history
  );
end;
$$;

revoke all on function public.get_manager_request_details(uuid, uuid) from public, anon;
grant execute on function public.get_manager_request_details(uuid, uuid) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ppe-request-photos',
  'ppe-request-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Workers can upload PPE request photos" on storage.objects;
drop policy if exists "Company workers can upload PPE request photos" on storage.objects;
create policy "Company workers can upload PPE request photos"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'ppe-request-photos'
    and public.can_upload_request_photo(name)
  );

insert into public.request_status_history (request_id, status, changed_at)
select r.request_id, r.status, r.created_at
from public.requests r
where not exists (
  select 1
  from public.request_status_history h
  where h.request_id = r.request_id
    and h.status = r.status
    and h.changed_at = r.created_at
);

create or replace function public.record_request_status_change()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.request_status_history (request_id, status, changed_at)
    values (new.request_id, new.status, new.created_at);
  elsif new.status is distinct from old.status then
    insert into public.request_status_history (request_id, status)
    values (new.request_id, new.status);
  end if;
  return new;
end;
$$;

revoke all on function public.record_request_status_change() from public, anon, authenticated;
drop trigger if exists requests_record_status_change on public.requests;
create trigger requests_record_status_change
  after insert or update of status on public.requests
  for each row
  execute function public.record_request_status_change();

drop function if exists public.track_request(uuid);
create or replace function public.track_request(p_request_id uuid, p_company_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'request_id', r.request_id,
    'submitted_at', r.created_at,
    'ppe_type', r.ppe_type,
    'quantity', r.quantity,
    'status', r.status,
    'status_history', coalesce(
      (
        select jsonb_agg(
          jsonb_build_object('status', h.status, 'changed_at', h.changed_at)
          order by h.changed_at, h.history_id
        )
        from public.request_status_history h
        where h.request_id = r.request_id
      ),
      '[]'::jsonb
    )
  )
  from public.requests r
  where r.request_id = p_request_id
    and r.company_id = p_company_id
    and public.user_has_company_role(
      p_company_id,
      array['worker', 'supervisor', 'safety_manager', 'project_manager']
    );
$$;

revoke all on function public.track_request(uuid, uuid) from public;
grant execute on function public.track_request(uuid, uuid) to authenticated;

create table if not exists public.ppe_inventory (
  inventory_id bigint generated always as identity primary key,
  company_id uuid not null references public.companies(company_id) on delete cascade,
  ppe_type text not null check (
    ppe_type in ('Hard Hat', 'Safety Glasses', 'Gloves', 'Vest', 'Hearing Protection', 'Other')
  ),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  minimum_threshold integer not null default 0 check (minimum_threshold >= 0),
  planning_lead_time_days integer not null default 14 check (planning_lead_time_days >= 0),
  safety_stock_quantity integer not null default 0 check (safety_stock_quantity >= 0),
  location text not null default '',
  updated_at timestamptz not null default now(),
  unique (company_id, ppe_type)
);

create table if not exists public.stock_transactions (
  transaction_id bigint generated always as identity primary key,
  company_id uuid not null references public.companies(company_id) on delete cascade,
  ppe_type text not null check (
    ppe_type in ('Hard Hat', 'Safety Glasses', 'Gloves', 'Vest', 'Hearing Protection', 'Other')
  ),
  quantity integer not null check (quantity > 0),
  action text not null check (action in ('restock', 'issue', 'adjustment')),
  request_id uuid references public.requests(request_id) on delete set null,
  recorded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists stock_transactions_company_item_time_idx
  on public.stock_transactions (company_id, ppe_type, created_at);

alter table public.stock_transactions
  drop constraint if exists stock_transactions_action_check;
alter table public.stock_transactions
  add constraint stock_transactions_action_check check (
    action in ('restock', 'issue', 'adjustment')
  );

alter table public.ppe_inventory enable row level security;
alter table public.stock_transactions enable row level security;

drop policy if exists "Company managers can view inventory" on public.ppe_inventory;
create policy "Company managers can view inventory"
  on public.ppe_inventory
  for select
  to authenticated
  using (
    public.user_has_company_role(
      company_id,
      array['supervisor', 'safety_manager', 'project_manager']
    )
  );
grant select on public.ppe_inventory to authenticated;

drop policy if exists "Company managers can view stock transactions" on public.stock_transactions;
create policy "Company managers can view stock transactions"
  on public.stock_transactions
  for select
  to authenticated
  using (
    public.user_has_company_role(
      company_id,
      array['supervisor', 'safety_manager', 'project_manager']
    )
  );

drop policy if exists "Company managers can view request photos" on storage.objects;
create policy "Company managers can view request photos"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'ppe-request-photos'
    and case
      when split_part(name, '/', 1) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        then public.user_has_company_role(
          split_part(name, '/', 1)::uuid,
          array['supervisor', 'safety_manager', 'project_manager']
        )
      else false
    end
  );

create or replace function public.save_inventory_item(
  p_company_id uuid,
  p_ppe_type text,
  p_stock_quantity integer,
  p_minimum_threshold integer,
  p_planning_lead_time_days integer,
  p_safety_stock_quantity integer,
  p_location text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  saved_item public.ppe_inventory;
  previous_stock integer;
begin
  if not public.user_has_company_role(p_company_id, array['safety_manager', 'project_manager']) then
    raise exception 'Safety manager or project manager access required';
  end if;

  select i.stock_quantity
  into previous_stock
  from public.ppe_inventory i
  where i.company_id = p_company_id
    and i.ppe_type = p_ppe_type
  for update;
  if not found then
    previous_stock := 0;
  end if;

  insert into public.ppe_inventory (
    company_id,
    ppe_type,
    stock_quantity,
    minimum_threshold,
    planning_lead_time_days,
    safety_stock_quantity,
    location
  )
  values (
    p_company_id,
    p_ppe_type,
    p_stock_quantity,
    p_minimum_threshold,
    p_planning_lead_time_days,
    p_safety_stock_quantity,
    coalesce(trim(p_location), '')
  )
  on conflict (company_id, ppe_type) do update
  set stock_quantity = excluded.stock_quantity,
      minimum_threshold = excluded.minimum_threshold,
      planning_lead_time_days = excluded.planning_lead_time_days,
      safety_stock_quantity = excluded.safety_stock_quantity,
      location = excluded.location,
      updated_at = now()
  returning * into saved_item;

  if previous_stock <> saved_item.stock_quantity then
    insert into public.stock_transactions (
      company_id,
      ppe_type,
      quantity,
      action,
      recorded_by
    )
    values (
      p_company_id,
      p_ppe_type,
      abs(saved_item.stock_quantity - previous_stock),
      'adjustment',
      auth.uid()
    );
  end if;

  return jsonb_build_object(
    'ppe_type', saved_item.ppe_type,
    'stock_quantity', saved_item.stock_quantity,
    'minimum_threshold', saved_item.minimum_threshold,
    'planning_lead_time_days', saved_item.planning_lead_time_days,
    'safety_stock_quantity', saved_item.safety_stock_quantity,
    'location', saved_item.location
  );
end;
$$;

revoke all on function public.save_inventory_item(uuid, text, integer, integer, integer, integer, text) from public;
grant execute on function public.save_inventory_item(uuid, text, integer, integer, integer, integer, text) to authenticated;

create or replace function public.record_stock_delivery(
  p_company_id uuid,
  p_ppe_type text,
  p_quantity integer
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  updated_stock integer;
begin
  if not public.user_has_company_role(p_company_id, array['safety_manager', 'project_manager']) then
    raise exception 'Safety manager or project manager access required';
  end if;
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Delivery quantity must be greater than zero';
  end if;

  update public.ppe_inventory
  set stock_quantity = stock_quantity + p_quantity,
      updated_at = now()
  where company_id = p_company_id
    and ppe_type = p_ppe_type
  returning stock_quantity into updated_stock;

  if not found then
    raise exception 'Create an inventory item before recording a delivery';
  end if;

  insert into public.stock_transactions (company_id, ppe_type, quantity, action, recorded_by)
  values (p_company_id, p_ppe_type, p_quantity, 'restock', auth.uid());

  return jsonb_build_object('ppe_type', p_ppe_type, 'stock_quantity', updated_stock);
end;
$$;

revoke all on function public.record_stock_delivery(uuid, text, integer) from public;
grant execute on function public.record_stock_delivery(uuid, text, integer) to authenticated;

create or replace function public.update_request_workflow(
  p_company_id uuid,
  p_request_id uuid,
  p_action text
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_request public.requests;
  current_stock integer;
  next_status text;
begin
  if not public.user_has_company_role(
    p_company_id,
    array['supervisor', 'safety_manager', 'project_manager']
  ) then
    raise exception 'Company manager access required';
  end if;

  select *
  into target_request
  from public.requests r
  where r.request_id = p_request_id
    and r.company_id = p_company_id
  for update;

  if not found then
    raise exception 'Request was not found for this company';
  end if;

  if p_action = 'approve' and target_request.status = 'Pending' then
    next_status := 'Approved';
  elsif p_action = 'deny' and target_request.status = 'Pending' then
    next_status := 'Denied';
  elsif p_action = 'approve_for_order' and target_request.status = 'Approved' then
    next_status := 'Approved For Order';
  elsif p_action = 'mark_awaiting_delivery' and target_request.status = 'Approved For Order' then
    next_status := 'Awaiting Delivery';
  elsif p_action = 'fulfill_from_stock' and target_request.status = 'Approved' then
    select i.stock_quantity
    into current_stock
    from public.ppe_inventory i
    where i.company_id = p_company_id
      and i.ppe_type = target_request.ppe_type
    for update;

    if not found or current_stock < target_request.quantity then
      raise exception 'Not enough inventory. Approve this request for order instead.';
    end if;

    update public.ppe_inventory
    set stock_quantity = stock_quantity - target_request.quantity,
        updated_at = now()
    where company_id = p_company_id
      and ppe_type = target_request.ppe_type;

    insert into public.stock_transactions (
      company_id,
      ppe_type,
      quantity,
      action,
      request_id,
      recorded_by
    )
    values (
      p_company_id,
      target_request.ppe_type,
      target_request.quantity,
      'issue',
      target_request.request_id,
      auth.uid()
    );
    next_status := 'Fulfilled';
  elsif p_action = 'complete' and target_request.status = 'Fulfilled' then
    next_status := 'Completed';
  elsif p_action = 'receive_order' and target_request.status = 'Awaiting Delivery' then
    insert into public.ppe_inventory (company_id, ppe_type)
    values (p_company_id, target_request.ppe_type)
    on conflict (company_id, ppe_type) do nothing;

    update public.ppe_inventory
    set stock_quantity = stock_quantity + target_request.quantity,
        updated_at = now()
    where company_id = p_company_id
      and ppe_type = target_request.ppe_type;
    insert into public.stock_transactions (
      company_id,
      ppe_type,
      quantity,
      action,
      request_id,
      recorded_by
    )
    values (
      p_company_id,
      target_request.ppe_type,
      target_request.quantity,
      'restock',
      target_request.request_id,
      auth.uid()
    );

    update public.ppe_inventory
    set stock_quantity = stock_quantity - target_request.quantity,
        updated_at = now()
    where company_id = p_company_id
      and ppe_type = target_request.ppe_type;
    insert into public.stock_transactions (
      company_id,
      ppe_type,
      quantity,
      action,
      request_id,
      recorded_by
    )
    values (
      p_company_id,
      target_request.ppe_type,
      target_request.quantity,
      'issue',
      target_request.request_id,
      auth.uid()
    );
    next_status := 'Completed';
  else
    raise exception 'Action is not valid for the request current status';
  end if;

  update public.requests
  set status = next_status
  where request_id = target_request.request_id;

  return jsonb_build_object(
    'request_id', target_request.request_id,
    'status', next_status
  );
end;
$$;

revoke all on function public.update_request_workflow(uuid, uuid, text) from public;
grant execute on function public.update_request_workflow(uuid, uuid, text) to authenticated;

create or replace function public.get_company_reports(p_company_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  report jsonb;
begin
  if not public.user_has_company_role(p_company_id, array['safety_manager', 'project_manager']) then
    raise exception 'Safety manager or project manager access required';
  end if;

  with request_counts as (
    select
      count(*) as total_requests,
      count(*) filter (where status = 'Pending') as pending_requests,
      count(*) filter (where status = 'Approved') as approved_requests,
      count(*) filter (where status = 'Fulfilled') as fulfilled_requests,
      count(*) filter (where status = 'Approved For Order') as approved_for_order_requests,
      count(*) filter (where status = 'Awaiting Delivery') as awaiting_delivery_requests,
      count(*) filter (where status = 'Denied') as denied_requests,
      count(*) filter (where status = 'Completed') as completed_requests
    from public.requests
    where company_id = p_company_id
  ),
  requested as (
    select ppe_type, count(*) as request_count
    from public.requests
    where company_id = p_company_id
    group by ppe_type
  ),
  usage as (
    select
      t.ppe_type,
      coalesce(sum(t.quantity) filter (
        where t.created_at >= date_trunc('day', now()) and t.created_at <= now()
      ), 0) as daily_usage,
      coalesce(sum(t.quantity) filter (
        where t.created_at >= date_trunc('week', now()) and t.created_at <= now()
      ), 0) as weekly_usage,
      coalesce(sum(t.quantity) filter (
        where t.created_at >= date_trunc('month', now()) and t.created_at <= now()
      ), 0) as monthly_usage,
      coalesce(
        sum(t.quantity)::numeric
        / greatest((current_date - min(t.created_at::date)) + 1, 1),
        0
      ) as average_daily_usage,
      coalesce(sum(t.quantity), 0) as total_issued
    from public.stock_transactions t
    where t.company_id = p_company_id
      and t.action = 'issue'
      and exists (
        select 1
        from public.requests r
        where r.request_id = t.request_id
          and r.company_id = p_company_id
          and r.status = 'Completed'
      )
    group by t.ppe_type
  ),
  inventory_report as (
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'ppe_type', i.ppe_type,
          'stock_quantity', i.stock_quantity,
          'minimum_threshold', i.minimum_threshold,
          'location', i.location,
          'daily_usage', coalesce(u.daily_usage, 0),
          'weekly_usage', coalesce(u.weekly_usage, 0),
          'monthly_usage', coalesce(u.monthly_usage, 0),
          'average_daily_usage', round(coalesce(u.average_daily_usage, 0), 2),
          'estimated_days_remaining', case
            when coalesce(u.average_daily_usage, 0) > 0
              then round(i.stock_quantity / u.average_daily_usage, 1)
            else null
          end,
          'estimated_stockout_date', case
            when coalesce(u.average_daily_usage, 0) > 0
              then current_date + ceil(i.stock_quantity / u.average_daily_usage)::integer
            else null
          end,
          'recommended_order_date', case
            when i.stock_quantity <= i.minimum_threshold then current_date
            when coalesce(u.average_daily_usage, 0) > 0
              then current_date + greatest(
                0,
                floor(i.stock_quantity / u.average_daily_usage)::integer - i.planning_lead_time_days
              )
            else null
          end,
          'planning_lead_time_days', i.planning_lead_time_days,
          'safety_stock_quantity', i.safety_stock_quantity,
          'recommended_restock_quantity', greatest(
            0,
            ceil(
              coalesce(u.average_daily_usage, 0) * i.planning_lead_time_days
              + i.safety_stock_quantity
              - i.stock_quantity
            )::integer
          ),
          'restock_alert',
            i.stock_quantity <= i.minimum_threshold
            or (
              coalesce(u.average_daily_usage, 0) > 0
              and i.stock_quantity / u.average_daily_usage <= i.planning_lead_time_days
            )
        )
        order by i.ppe_type
      ),
      '[]'::jsonb
    ) as items
    from public.ppe_inventory i
    left join usage u on u.ppe_type = i.ppe_type
    where i.company_id = p_company_id
  ),
  request_frequency as (
    select coalesce(
      jsonb_agg(
        jsonb_build_object('ppe_type', ppe_type, 'request_count', request_count)
        order by request_count desc, ppe_type
      ),
      '[]'::jsonb
    ) as items
    from requested
  ),
  issued_frequency as (
    select coalesce(
      jsonb_agg(
        jsonb_build_object('ppe_type', ppe_type, 'quantity_issued', total_issued)
        order by total_issued desc, ppe_type
      ),
      '[]'::jsonb
    ) as items
    from usage
  )
  select jsonb_build_object(
    'request_counts', (select to_jsonb(rc) from request_counts rc),
    'request_frequency', (select rf.items from request_frequency rf),
    'issued_frequency', (select ins.items from issued_frequency ins),
    'inventory', (select ir.items from inventory_report ir)
  )
  into report;

  return report;
end;
$$;

revoke all on function public.get_company_reports(uuid) from public;
grant execute on function public.get_company_reports(uuid) to authenticated;

create or replace function public.get_manager_dashboard(p_company_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.user_has_company_role(
    p_company_id,
    array['supervisor', 'safety_manager', 'project_manager']
  ) then
    raise exception 'Company manager access required';
  end if;

  return jsonb_build_object(
    'request_counts', (
      select jsonb_build_object(
        'total_requests', count(*),
        'pending_requests', count(*) filter (where status = 'Pending'),
        'approved_requests', count(*) filter (where status = 'Approved'),
        'denied_requests', count(*) filter (where status = 'Denied')
      )
      from public.requests
      where company_id = p_company_id
    ),
    'inventory', (
      select coalesce(
        jsonb_agg(
          jsonb_build_object(
            'ppe_type', ppe_type,
            'stock_quantity', stock_quantity,
            'minimum_threshold', minimum_threshold,
            'location', location,
            'low_stock', stock_quantity <= minimum_threshold
          )
          order by ppe_type
        ),
        '[]'::jsonb
      )
      from public.ppe_inventory
      where company_id = p_company_id
    )
  );
end;
$$;

revoke all on function public.get_manager_dashboard(uuid) from public;
grant execute on function public.get_manager_dashboard(uuid) to authenticated;
