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

notify pgrst, 'reload schema';
