create table if not exists public.requests (
  request_id uuid primary key default gen_random_uuid(),
  employee_name text not null check (length(trim(employee_name)) between 1 and 120),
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

create table if not exists public.request_status_history (
  history_id bigint generated always as identity primary key,
  request_id uuid not null references public.requests(request_id) on delete cascade,
  status text not null check (
    status in ('Pending', 'Approved', 'Denied', 'Fulfilled', 'Approved For Order', 'Awaiting Delivery', 'Completed')
  ),
  changed_at timestamptz not null default now()
);

create index if not exists request_status_history_request_time_idx
  on public.request_status_history (request_id, changed_at, history_id);

alter table public.requests enable row level security;
alter table public.request_status_history enable row level security;

drop policy if exists "Workers can submit pending PPE requests" on public.requests;
create policy "Workers can submit pending PPE requests"
  on public.requests
  for insert
  to anon
  with check (
    status = 'Pending'
    and photo_path = request_id::text || '.' || lower(split_part(photo_path, '.', 2))
    and photo_path ~ '^[0-9a-f-]{36}\.(jpg|jpeg|png|webp)$'
  );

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
create policy "Workers can upload PPE request photos"
  on storage.objects
  for insert
  to anon
  with check (
    bucket_id = 'ppe-request-photos'
    and name ~ '^[0-9a-f-]{36}\.(jpg|png|webp)$'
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

create or replace function public.track_request(p_request_id uuid)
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
  where r.request_id = p_request_id;
$$;

revoke all on function public.track_request(uuid) from public;
grant execute on function public.track_request(uuid) to anon;
