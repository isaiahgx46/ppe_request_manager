# PPE Request Manager

A multi-company web app for construction teams to submit and track PPE replacement requests, review approvals, manage inventory, and inspect usage and restocking forecasts. Each employee signs in with an individual account and receives only the roles assigned by their company.

## Open the published site

The app is published at [https://isaiahgx46.github.io/ppe_request_manager/](https://isaiahgx46.github.io/ppe_request_manager/) after the first successful GitHub Pages deployment. To enable it, open the repository's **Settings → Pages**, choose **GitHub Actions** under **Build and deployment → Source**, then run the **Deploy to GitHub Pages** workflow from the **Actions** tab if it has not deployed automatically. Future pushes to `main` publish automatically.

The URL can be opened directly in any browser; appearing in Google search results is not guaranteed. Sign-in, company setup, and shared data require valid Supabase settings. For the hosted app, add the `SUPABASE_URL` and `SUPABASE_ANON_KEY` repository Actions secrets as described below.

## Set up shared storage

The app uses Supabase so submitted requests can be stored in a shared database rather than only in one browser.

1. Use your team's existing Supabase project or create one.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
3. For the hosted app, add repository secrets named `SUPABASE_URL` and `SUPABASE_ANON_KEY` under **Settings → Secrets and variables → Actions**. Use the Project URL and anon/public key from the Supabase project settings. The Pages workflow inserts these values into the deployed `config.js`; without both secrets, hosted sign-in and company setup remain unavailable.
4. For local development, copy the Project URL and anon/public key into `config.js`.
5. Configure and deploy the request email function as described below.
6. Serve the project folder over HTTP (for example, run `python -m http.server 8000` from the project root and open `http://localhost:8000`) or host the files on a static web host. Do not open the page directly as a `file://` URL.

To let users create accounts without any email confirmation, open **Authentication → Sign In / Providers → Email** in Supabase and turn off **Confirm email**. This is a Supabase project setting; the app cannot change it. Accounts created while confirmation was enabled may still need a project admin to confirm them manually under **Authentication → Users**. The app displays setup guidance if Supabase does not return a signed-in session after signup.

If you already applied an earlier version of the schema, run the updated SQL file again to add company memberships, employee profiles, request submitter ownership and manager detail access, request workflows, inventory, and reports.
Requests created before company sign-in was added have no company assignment; a project administrator must assign them before they can be used with the company-scoped app.

If company sign-in reports that `get_company_context(p_company_code)` is missing from the schema cache, run [`supabase/migrations/20261208000000_get_company_context.sql`](./supabase/migrations/20261208000000_get_company_context.sql) in the Supabase SQL Editor. It installs the RPC with the expected argument name, restores its authenticated execute grant, and asks PostgREST to reload its schema cache.

Only the Supabase **anon/public** key belongs in this browser app. It is included in the deployed JavaScript and is not a secret; database access must be protected by the configured policies. Never put a service-role key in `config.js` or GitHub Actions secrets. Each person signs in with an individual Supabase Auth email and password after entering their company code. Company membership and database policies enforce access. Worker tracking uses the request ID as a private lookup token and returns only PPE type, quantity, status, submission time, and status history. Keep that ID private.

If sign-in returns HTTP 429, Supabase is rate-limiting authentication requests. The app observes `Retry-After` when provided, otherwise waits one minute before allowing another sign-in attempt in the current page session. It does not retry automatically or bypass the project limit. If the error continues, wait before trying again and have a project administrator review **Authentication → Rate Limits** in the Supabase dashboard.

The app saves the Supabase session for the current browser tab, refreshes it before protected requests when it is near expiry, and restores the company on page reload. After a reload, select your company role again. Closing the tab ends that saved browser session.

### Set up a company and its users

The welcome page offers **Log in**, **Make an account**, and **Set up a company**. A company manager can create a workspace in the app by entering the company name, a company-chosen access code, their employee details, email, and password. The access code must be unique; use 1–40 letters, numbers, hyphens, or underscores, starting with a letter or number. It is saved in lowercase. The signup trigger creates the company, saves the manager's employee profile, and assigns the creator the **Project Manager** role. With **Confirm email** disabled in Supabase, signup signs the manager in immediately without an email verification step.

Company setup uses the code chosen by the company to create its employee join link. The app builds the QR code in the browser; it does not send the code to a QR-generation service. The QR link opens the app with that company code prefilled, and new accounts created with it join as **Workers**. Share the code or QR only with employees. For a hosted site, the app uses its current HTTPS address. When developing locally, set `publicAppUrl` in `config.js` to the company's deployed HTTPS app address to create a shareable link; a `file://` address cannot be used for employee onboarding.

Only a project administrator should assign elevated roles to other accounts. The company access code does not grant manager permissions. Administrators can continue to create a company directly in Supabase:

1. Add a company in the Supabase SQL Editor:

   ```sql
   insert into public.companies (company_name, company_code)
   values ('Northstar Construction', 'northstar');
   ```

2. Give employees the company code or QR link. They can select **Make an account** and provide their name, standard PPE size or measurements, email, and password. Supabase adds the account as a Worker and saves the standard details to that employee's company profile. The email in **My profile** is the employee's sign-in email and is not separately editable there. With **Confirm email** disabled in Supabase, signup does not require an email verification step.
3. Assign additional company roles to existing employee accounts with their Supabase Auth user ID:

   ```sql
   insert into public.company_members (company_id, user_id, role)
   select company_id, 'REPLACE-WITH-AUTH-USER-UUID'::uuid, 'supervisor'
   from public.companies
   where company_code = 'northstar';
   ```

   Valid roles are `worker`, `supervisor`, `safety_manager`, and `project_manager`. A person with multiple assigned roles can select among them after signing in.

### Configure automatic request emails

The app stores each request in Supabase first. After a successful save, a Supabase Edge Function emails the worker and that company's supervisors, safety managers, and project managers. Managers can also open the complete request, including the attached photo and status history, in the app.

1. Verify a sender address or domain in [Resend](https://resend.com/).
2. Install and sign in to the [Supabase CLI](https://supabase.com/docs/guides/cli), link it to the project, then deploy the function:

   ```sh
   supabase functions deploy send-request-notification
   ```

3. Store the Resend credentials as Supabase secrets (replace the values with your own):

   ```sh
   supabase secrets set RESEND_API_KEY=re_your_key RESEND_FROM_EMAIL="PPE Request Manager <notifications@your-verified-domain.com>"
   ```

   Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to the Edge Function. Keep the service-role and Resend keys in Supabase; never put them in `config.js` or browser code.

The function verifies the signed-in user and only sends a notification for that user's own request. It looks up company manager email addresses on the server. If email delivery fails, the request remains saved and visible to managers; the worker sees a separate error and can retry. Email retries use the same request ID as the provider's idempotency key.

## How to submit a request

Sign in with your company code and individual account, then select **Worker** if your account has multiple roles. Your saved employee name and standard PPE size are prefilled; you can edit either for this request. Your email is part of your personal profile and comes from your sign-in account. Complete every required field, attach a JPG, PNG, or WebP photo no larger than 5 MB, and select **Submit request**. A successful submission displays its unique request ID and Pending status. The request is available internally to company managers and triggers an email notification to you and your company's management team. Select **Print or save request as PDF** to generate a print-ready receipt.

Use **My profile** to view your account email and update the employee name and standard PPE size used for future requests.

## Track a request

Select **Track request**, enter the request ID shown after submission, and select **Track request** again. The page shows the current status, PPE type, quantity, submission time, and status history for the selected company. It does not show the employee name, request explanation, or photo.

## Manager workflow

After signing in, supervisors, safety managers, and project managers land on a company-scoped dashboard with request totals, inventory levels, and alerts for items at or below their minimum stock threshold. Open **Requests** and select **View submitted form** to see every submitted field, the employee's account email, the attached PPE photo, and status history. Managers can approve or deny pending requests. Approved requests can be fulfilled from available stock or approved for ordering. Ordered requests move through **Approved For Order**, **Awaiting Delivery**, and **Completed**; receiving an ordered item records the delivery and issuance.

Safety managers and project managers can also maintain stock quantities, thresholds, planning lead times, safety-stock levels, and locations. Use **Record an incoming delivery** to add received stock. **Reports** summarizes request totals and frequency, daily/weekly/monthly issued quantities, estimated days of stock remaining, low-stock alerts, and advisory restocking recommendations. The system never places orders automatically.

## Validation

- Submitting with required fields missing is blocked by browser form validation.
- The photo must be a non-empty JPG, PNG, or WebP file no larger than 5 MB.
- Account creation requires a valid company code and creates a Worker membership only. Elevated roles must be assigned by an administrator.
- Company setup validates the company-chosen unique code and first manager details, saves the manager profile, and assigns the creator Project Manager access. The employee join QR code is generated locally and its link prefills the chosen company code.
- The profile displays the signed-in account email and saves employee name and standard PPE size for later requests.
- Role selection exposes only memberships returned by the company authorization function; database policies and workflow functions re-check company and role access.
- Sign-in and shared requests require Supabase configuration and a company membership.
- The database enforces a unique request ID and starts each request as Pending.
- The manager dashboard is limited to the signed-in employee's company and displays request totals, inventory levels, and threshold-based low-stock alerts.
- Workers can retrieve limited request details and status history using a valid request ID.
- Workflow functions validate request-state transitions and apply stock changes and issuance records atomically.
- Inventory constraints prevent negative stock; restocking alerts trigger at or below the minimum threshold or when forecast coverage is shorter than planning lead time.
- Each new request is saved internally before an automatic email is attempted. Email delivery errors do not undo the request, and the worker can retry the notification.
- The notification function verifies the worker's account, sends to that worker and their company's assigned managers, and includes the submitted form fields with a time-limited photo link.
- Browser UI flows have been checked with mocked Supabase responses. Live sign-in, storage, and database behavior still require a configured Supabase project.

## Resources

- [Supabase documentation](https://supabase.com/docs)
- [Supabase Auth documentation](https://supabase.com/docs/guides/auth)

## Team

See the team responsibilities in [`spec.md`](./spec.md).
