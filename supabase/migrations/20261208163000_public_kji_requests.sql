alter table public.requests
  add column if not exists employee_email text;

update public.requests r
set employee_email = u.email
from auth.users u
where r.employee_email is null
  and r.submitted_by = u.id;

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

notify pgrst, 'reload schema';
