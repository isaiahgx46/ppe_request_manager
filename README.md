# PPE Request Manager

A KJI Construction web app for employees to submit and track PPE replacement requests, and for Project Managers to review approvals, manage employee accounts and inventory, and inspect usage and restocking forecasts.

## Open the published site

The app is published at [https://isaiahgx46.github.io/ppe_request_manager/](https://isaiahgx46.github.io/ppe_request_manager/) after the first successful GitHub Pages deployment. To enable it, open the repository's **Settings → Pages**, choose **GitHub Actions** under **Build and deployment → Source**, then run the **Deploy to GitHub Pages** workflow from the **Actions** tab if it has not deployed automatically. Future pushes to `main` publish automatically.

The URL can be opened directly in any browser; appearing in Google search results is not guaranteed. Sign-in and shared data require valid Supabase settings. For the hosted app, add the `SUPABASE_URL` and `SUPABASE_ANON_KEY` repository Actions secrets as described below.

## Set up shared storage

The app uses Supabase so submitted requests can be stored in a shared database rather than only in one browser.

1. Use your team's existing Supabase project or create one.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql), then run [`supabase/migrations/20261208153000_kji_single_company_access.sql`](./supabase/migrations/20261208153000_kji_single_company_access.sql). The migration requires exactly one company named KJI Construction.
3. For the hosted app, add repository secrets named `SUPABASE_URL` and `SUPABASE_ANON_KEY` under **Settings → Secrets and variables → Actions**. Use the Project URL and anon/public key from the Supabase project settings. The Pages workflow inserts these values into the deployed `config.js`; without both secrets, hosted sign-in remains unavailable.
4. For local development, copy the Project URL and anon/public key into `config.js`.
5. Configure and deploy both Edge Functions as described below.
6. Serve the project folder over HTTP (for example, run `python -m http.server 8000` from the project root and open `http://localhost:8000`) or host the files on a static web host. Do not open the page directly as a `file://` URL.

Only the Supabase **anon/public** key belongs in this browser app. It is included in the deployed JavaScript and is not a secret; database access must be protected by the configured policies. Never put a service-role key in `config.js` or GitHub Actions secrets. Employees and Project Managers use separate sign-in choices and individual email/password accounts. The app resolves membership against KJI Construction; employees do not enter a company code or complete email verification. Worker tracking uses the request ID as a private lookup token and returns only PPE type, quantity, status, submission time, and status history. Keep that ID private.

If sign-in returns HTTP 429, Supabase is rate-limiting authentication requests. The app observes `Retry-After` when provided, otherwise waits one minute before allowing another sign-in attempt in the current page session. It does not retry automatically or bypass the project limit. If the error continues, wait before trying again and have a project administrator review **Authentication → Rate Limits** in the Supabase dashboard.

The app saves the Supabase session and chosen login type for the current browser tab, refreshes it before protected requests when it is near expiry, and restores the signed-in workspace on page reload. Closing the tab ends that saved browser session.

### KJI employee access

The welcome page offers **Employee sign in** and **Project Manager / Admin sign in**. KJI Project Managers create employee accounts from the **Employees** tab by entering the employee's name, email, standard PPE size, and an initial password. Accounts are active immediately without verification email. The Project Manager must share the initial password privately. There is no public signup, company setup, role picker, or employee company code.

The KJI company must exist exactly once in `public.companies`, and employee and Project Manager memberships must be present in `public.company_members`. Create or promote Project Manager accounts through a trusted Supabase admin workflow; do not expose service-role credentials in the browser.

### Configure automatic request emails

The app stores each request in Supabase first. After a successful save, a Supabase Edge Function emails the worker and the KJI Project Managers. Project Managers can also open the complete request, including the attached photo and status history, in the app.

1. Verify a sender address or domain in [Resend](https://resend.com/).
2. Install and sign in to the [Supabase CLI](https://supabase.com/docs/guides/cli), link it to the project, then deploy the function:

   ```sh
   supabase functions deploy send-request-notification
   supabase functions deploy create-kji-employee
   ```

3. Store the Resend credentials as Supabase secrets (replace the values with your own):

   ```sh
   supabase secrets set RESEND_API_KEY=re_your_key RESEND_FROM_EMAIL="PPE Request Manager <notifications@your-verified-domain.com>"
   ```

   Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to the Edge Function. Keep the service-role and Resend keys in Supabase; never put them in `config.js` or browser code.

The function verifies the signed-in user and only sends a notification for that user's own request. It looks up company manager email addresses on the server. If email delivery fails, the request remains saved and visible to managers; the worker sees a separate error and can retry. Email retries use the same request ID as the provider's idempotency key.

## How to submit a request

Sign in through **Employee sign in** using your KJI email and password. Your saved employee name and standard PPE size are prefilled; you can edit either for this request. Your email is part of your personal profile and comes from your sign-in account. Complete every required field, attach a JPG, PNG, or WebP photo no larger than 5 MB, and select **Submit request**. A successful submission displays its unique request ID and Pending status. The request is available internally to Project Managers and triggers an email notification to you and the KJI Project Managers. Select **Print or save request as PDF** to generate a print-ready receipt.

Use **My profile** to view your account email and update the employee name and standard PPE size used for future requests.

## Track a request

Select **Track request**, enter the request ID shown after submission, and select **Track request** again. The page shows the current status, PPE type, quantity, submission time, and status history for the selected company. It does not show the employee name, request explanation, or photo.

## Manager workflow

After signing in through **Project Manager / Admin sign in**, Project Managers land on a KJI dashboard with request totals, inventory levels, and alerts for items at or below their minimum stock threshold. Use **Employees** to create employee accounts. Open **Requests** and select **View submitted form** to see every submitted field, the employee's account email, the attached PPE photo, and status history. Project Managers can approve or deny pending requests. Approved requests can be fulfilled from available stock or approved for ordering. Ordered requests move through **Approved For Order**, **Awaiting Delivery**, and **Completed**; receiving an ordered item records the delivery and issuance.

Project Managers can also maintain stock quantities, thresholds, planning lead times, safety-stock levels, and locations. Use **Record an incoming delivery** to add received stock. **Reports** summarizes request totals and frequency, daily/weekly/monthly issued quantities, estimated days of stock remaining, low-stock alerts, and advisory restocking recommendations. The system never places orders automatically.

## Validation

- Submitting with required fields missing is blocked by browser form validation.
- The photo must be a non-empty JPG, PNG, or WebP file no larger than 5 MB.
- Employee account creation is available only to an authenticated KJI Project Manager through the server-side `create-kji-employee` function. It creates a confirmed Worker account and profile; the initial password is set by the Project Manager.
- The profile displays the signed-in account email and saves employee name and standard PPE size for later requests.
- Employee and Project Manager sign-in choices require the matching KJI membership; the KJI context RPC and database policies enforce company and role access.
- The notification function sends request emails only to the requesting worker and KJI Project Managers.
- The database enforces a unique request ID and starts each request as Pending.
- The manager dashboard is limited to the signed-in employee's company and displays request totals, inventory levels, and threshold-based low-stock alerts.
- Workers can retrieve limited request details and status history using a valid request ID.
- Workflow functions validate request-state transitions and apply stock changes and issuance records atomically.
- Inventory constraints prevent negative stock; restocking alerts trigger at or below the minimum threshold or when forecast coverage is shorter than planning lead time.
- Each new request is saved internally before an automatic email is attempted. Email delivery errors do not undo the request, and the worker can retry the notification.
- The notification function verifies the worker's account, sends to that worker and KJI Project Managers, and includes the submitted form fields with a time-limited photo link.
- Browser UI flows have been checked with mocked Supabase responses. Live sign-in, storage, and database behavior still require a configured Supabase project.

## Resources

- [Supabase documentation](https://supabase.com/docs)
- [Supabase Auth documentation](https://supabase.com/docs/guides/auth)

## Team

See the team responsibilities in [`spec.md`](./spec.md).
