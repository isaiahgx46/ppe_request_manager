# PPE Request Manager

A multi-company web app for construction teams to submit and track PPE replacement requests, review approvals, manage inventory, and inspect usage and restocking forecasts. Each employee signs in with an individual account and receives only the roles assigned by their company.

## Set up shared storage

The app uses Supabase so submitted requests can be stored in a shared database rather than only in one browser.

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy the project URL and anon/public key from the Supabase project settings into `config.js`.
4. Serve the project folder over HTTP (for example, run `python -m http.server 8000` from the project root and open `http://localhost:8000`) or host the files on a static web host. Do not open the page directly as a `file://` URL.

If you already applied an earlier version of the schema, run the updated SQL file again to add company memberships, employee profiles, request workflows, inventory, and reports.
Requests created before company sign-in was added have no company assignment; a project administrator must assign them before they can be used with the company-scoped app.

Only the Supabase **anon/public** key belongs in this browser app. Never put a service-role key in `config.js`. Each person signs in with an individual Supabase Auth email and password after entering their company code. Company membership and database policies enforce access. Worker tracking uses the request ID as a private lookup token and returns only PPE type, quantity, status, submission time, and status history. Keep that ID private.

### Set up a company and its users

Only a project administrator should create companies and assign elevated roles. The company access code lets a new employee register as a **Worker**; it does not grant manager permissions. Share it only with employees.

1. Add a company in the Supabase SQL Editor:

   ```sql
   insert into public.companies (company_name, company_code)
   values ('Northstar Construction', 'northstar');
   ```

2. Give employees the company code. They can select **Create an account** in the app and provide their name, standard PPE size or measurements, email, and password. Supabase adds the account as a Worker and saves the standard details to that employee's company profile. If email confirmation is enabled, they must confirm their email before signing in.
3. Assign additional company roles to existing employee accounts with their Supabase Auth user ID:

   ```sql
   insert into public.company_members (company_id, user_id, role)
   select company_id, 'REPLACE-WITH-AUTH-USER-UUID'::uuid, 'supervisor'
   from public.companies
   where company_code = 'northstar';
   ```

   Valid roles are `worker`, `supervisor`, `safety_manager`, and `project_manager`. A person with multiple assigned roles can select among them after signing in.

## How to submit a request

Sign in with your company code and individual account, then select **Worker** if your account has multiple roles. Your saved employee name and standard PPE size are prefilled; you can edit either for this request. Complete every required field, attach a JPG, PNG, or WebP photo no larger than 5 MB, and select **Submit request**. A successful submission displays its unique request ID and Pending status. Select **Print or save request as PDF** to generate a print-ready receipt; attach the saved PDF when emailing your supervisor.

Use **My profile** to update the employee name and standard PPE size used for future requests.
Automatic email delivery is not configured. Sending email securely requires a server-side provider and supervisor email addresses; do not put email-provider credentials in this public app.

## Track a request

Select **Track request**, enter the request ID shown after submission, and select **Track request** again. The page shows the current status, PPE type, quantity, submission time, and status history for the selected company. It does not show the employee name, request explanation, or photo.

## Manager workflow

After signing in, select an assigned management role to open its workspace. Supervisors, safety managers, and project managers can review requests and approve or deny pending requests. Approved requests can be fulfilled from available stock or approved for ordering. Ordered requests move through **Approved For Order**, **Awaiting Delivery**, and **Completed**; receiving an ordered item records the delivery and issuance.

Safety managers and project managers can also maintain stock quantities, thresholds, planning lead times, safety-stock levels, and locations. Use **Record an incoming delivery** to add received stock. **Reports** summarizes request totals and frequency, daily/weekly/monthly issued quantities, estimated days of stock remaining, low-stock alerts, and advisory restocking recommendations. The system never places orders automatically.

## Validation

- Submitting with required fields missing is blocked by browser form validation.
- The photo must be a non-empty JPG, PNG, or WebP file no larger than 5 MB.
- Account creation requires a valid company code and creates a Worker membership only. Elevated roles must be assigned by an administrator.
- Profile changes are saved to the signed-in employee's company profile and are used to prefill later requests.
- Role selection exposes only memberships returned by the company authorization function; database policies and workflow functions re-check company and role access.
- Sign-in and shared requests require Supabase configuration and a company membership.
- The database enforces a unique request ID and starts each request as Pending.
- Workers can retrieve limited request details and status history using a valid request ID.
- Workflow functions validate request-state transitions and apply stock changes and issuance records atomically.
- Inventory constraints prevent negative stock; restocking alerts trigger at or below the minimum threshold or when forecast coverage is shorter than planning lead time.
- Workers can print or save a receipt as PDF after submission; emailing it to the supervisor is currently a manual step.
- Browser UI flows have been checked with mocked Supabase responses. Live sign-in, storage, and database behavior still require a configured Supabase project.

## Resources

- [Supabase documentation](https://supabase.com/docs)
- [Supabase Auth documentation](https://supabase.com/docs/guides/auth)

## Team

See the team responsibilities in [`spec.md`](./spec.md).
