# PPE Request Manager

A KJI Construction web app where employees submit and track PPE replacement requests without accounts, and Project Managers sign in to review requests, manage inventory, and inspect usage and restocking forecasts.

## Open the published site

The app is published at [https://isaiahgx46.github.io/ppe_request_manager/](https://isaiahgx46.github.io/ppe_request_manager/) after the first successful GitHub Pages deployment. To enable it, open the repository's **Settings → Pages**, choose **GitHub Actions** under **Build and deployment → Source**, then run the **Deploy to GitHub Pages** workflow from the **Actions** tab if it has not deployed automatically. Future pushes to `main` publish automatically.

The URL can be opened directly in any browser; appearing in Google search results is not guaranteed. Sign-in and shared data require valid Supabase settings. For the hosted app, add the `SUPABASE_URL` and `SUPABASE_ANON_KEY` repository Actions secrets as described below.

## Set up shared storage

The app uses Supabase so submitted requests can be stored in a shared database rather than only in one browser.

1. Use your team's existing Supabase project or create one.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql), then run [`supabase/migrations/20261208153000_kji_single_company_access.sql`](./supabase/migrations/20261208153000_kji_single_company_access.sql), [`supabase/migrations/20261208163000_public_kji_requests.sql`](./supabase/migrations/20261208163000_public_kji_requests.sql), [`supabase/migrations/20261208170000_grant_inventory_select.sql`](./supabase/migrations/20261208170000_grant_inventory_select.sql), [`supabase/migrations/20261209110000_grant_requests_select.sql`](./supabase/migrations/20261209110000_grant_requests_select.sql), and [`supabase/migrations/20261209112000_grant_service_role_request_access.sql`](./supabase/migrations/20261209112000_grant_service_role_request_access.sql). These migrations require exactly one company named KJI Construction.
3. For the hosted app, add repository secrets named `SUPABASE_URL` and `SUPABASE_ANON_KEY` under **Settings → Secrets and variables → Actions**. Use the Project URL and anon/public key from the Supabase project settings. The Pages workflow inserts these values into the deployed `config.js`; without both secrets, shared requests and Project Manager sign-in remain unavailable.
4. For local development, copy the Project URL and anon/public key into `config.js`.
5. Configure and deploy the Edge Functions as described below.
6. Serve the project folder over HTTP (for example, run `python -m http.server 8000` from the project root and open `http://localhost:8000`) or host the files on a static web host. Do not open the page directly as a `file://` URL.

Only the Supabase **anon/public** key belongs in this browser app. It is included in the deployed JavaScript and is not a secret; database access must be protected by the configured policies. Never put a service-role key in `config.js` or GitHub Actions secrets. Employees do not create accounts or sign in. Project Managers sign in with their existing Supabase account, which must have a Project Manager membership for KJI Construction. Public request submissions use server-side Edge Functions and store employee name/email with the request. The generated request ID is a private lookup token; tracking returns only PPE type, quantity, status, submission time, and status history. Keep that ID private.

If sign-in returns HTTP 429, Supabase is rate-limiting authentication requests. The app observes `Retry-After` when provided, otherwise waits one minute before allowing another sign-in attempt in the current page session. It does not retry automatically or bypass the project limit. If the error continues, wait before trying again and have a project administrator review **Authentication → Rate Limits** in the Supabase dashboard.

The app saves the Project Manager's Supabase session for the current browser tab, refreshes it before protected requests when it is near expiry, and restores the signed-in workspace on page reload. Closing the tab ends that saved browser session.

### KJI access

The welcome page offers a public **Submit a PPE request** form and a separate **Project Manager sign in** option. Employees need no account, password, employee code, or email verification. Project Managers use their existing Supabase account; there is no public signup, company setup, or role picker.

The KJI company must exist exactly once in `public.companies`. Project Manager memberships must be present in `public.company_members`. Create or promote Project Manager accounts through a trusted Supabase admin workflow; do not expose service-role credentials in the browser.

### Configure automatic request emails

The public submission Edge Function saves each request and its photo in Supabase, then invokes a private notification Edge Function. Notification emails go only to KJI Project Managers. The employee email is included in the request details for managers; no confirmation email is sent to the employee. A delivery failure does not undo a saved request.

1. Verify a sender address or domain in [Resend](https://resend.com/).
2. Install and sign in to the [Supabase CLI](https://supabase.com/docs/guides/cli), link it to the project, then deploy the functions from the repository root:

   ```sh
   supabase functions deploy submit-kji-request
   supabase functions deploy track-kji-request
   supabase functions deploy send-request-notification
   ```

3. Store the Resend credentials as Supabase secrets (replace the values with your own):

   ```sh
   supabase secrets set RESEND_API_KEY=re_your_key RESEND_FROM_EMAIL="PPE Request Manager <notifications@your-verified-domain.com>"
   ```

   Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to the Edge Function. Keep the service-role and Resend keys in Supabase; never put them in `config.js` or browser code.

`submit-kji-request` and `track-kji-request` are public endpoints and are configured with JWT verification disabled in [`supabase/config.toml`](./supabase/config.toml). They validate input server-side and use the service-role key only inside Edge Functions. The service-role table grants support the functions' required company/request lookups and public request insert; never expose this key in browser code. Gateway JWT verification is also disabled for `send-request-notification`, but that function accepts calls only when the server-side service-role key is provided as its bearer token; the public submission function invokes it internally. It verifies the KJI request and sends to Project Managers only. Deploy the migrations before the functions. If the old `create-kji-employee` function was deployed, delete it from the Supabase project because employee accounts are no longer used.

If a public form submission reports **Failed to fetch**, check that `submit-kji-request` is deployed to the same Supabase project URL configured in `config.js`. A preflight request to an undeployed function returns `NOT_FOUND`; deploy the functions above, then retry. If the Project Manager **Requests** tab reports permission denied on `requests`, run the requests grant migration above. Its SELECT grant is still limited by the table's Project Manager RLS policy. If the inventory screen reports permission denied on `ppe_inventory`, run the inventory grant migration above; its SELECT grant is also limited by the table's Project Manager RLS policy.

## How to submit a request

Choose **Submit a PPE request** from the welcome page. Enter the employee name and email, PPE details, and attach a JPG, PNG, or WebP photo no larger than 5 MB. A successful submission displays a unique request ID and Pending status. Keep the ID private to track the request or print a receipt. KJI Project Managers receive the email notification.

## Track a request

Select **Track a request**, enter the request ID shown after submission, and select **Track request**. Tracking is public and shows only the current status, PPE type, quantity, submission time, and status history. It does not show the employee name, email, request explanation, or photo.

## Manager workflow

After signing in through **Project Manager sign in**, Project Managers land on a KJI dashboard with request totals, inventory levels, and alerts for items at or below their minimum stock threshold. Open **Requests** and select **View submitted form** to see every submitted field, the employee's supplied email, attached PPE photo, and status history. Project Managers can approve or deny pending requests. Approved requests can be fulfilled from available stock or approved for ordering. Ordered requests move through **Approved For Order**, **Awaiting Delivery**, and **Completed**; receiving an ordered item records the delivery and issuance.

Project Managers can also maintain stock quantities, thresholds, planning lead times, safety-stock levels, and locations. Use **Record an incoming delivery** to add received stock. **Reports** summarizes request totals and frequency, daily/weekly/monthly issued quantities, estimated days of stock remaining, low-stock alerts, and advisory restocking recommendations. The system never places orders automatically.

## Validation

- Submitting with required fields missing is blocked by browser form validation.
- The photo must be a non-empty JPG, PNG, or WebP file no larger than 5 MB.
- Public requests require employee name, a valid email address, all existing request details, and a non-empty JPG, PNG, or WebP photo no larger than 5 MB. The server validates fields and verifies the image file signature.
- Only Project Managers sign in, and the KJI context RPC and database policies enforce company and role access.
- Public tracking uses the request ID and returns no employee-identifying information, request explanation, or photo.
- The notification function sends request emails only to KJI Project Managers.
- The database enforces a unique request ID and starts each request as Pending.
- The manager dashboard is limited to KJI Construction and displays request totals, inventory levels, and threshold-based low-stock alerts.
- Employees can retrieve limited request details and status history using a valid request ID.
- Workflow functions validate request-state transitions and apply stock changes and issuance records atomically.
- Inventory constraints prevent negative stock; restocking alerts trigger at or below the minimum threshold or when forecast coverage is shorter than planning lead time.
- Each new request is saved internally before a Project Manager email is attempted. Email delivery errors do not undo the request.
- Browser UI flows have been checked with mocked Supabase responses. Live sign-in, storage, and database behavior still require a configured Supabase project.

## Resources

- [Supabase documentation](https://supabase.com/docs)
- [Supabase Auth documentation](https://supabase.com/docs/guides/auth)

## Team

See the team responsibilities in [`spec.md`](./spec.md).
