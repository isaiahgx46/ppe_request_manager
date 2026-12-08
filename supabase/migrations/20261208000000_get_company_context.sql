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

notify pgrst, 'reload schema';
