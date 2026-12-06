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

alter table public.requests enable row level security;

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
