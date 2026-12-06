# PPE Request Manager

A web app for construction workers to submit PPE replacement requests for supervisor review. The first feature provides request submission with required-field validation, photo upload, a unique request ID, and an initial Pending status.

## Set up shared storage

The app uses Supabase so submitted requests can be stored in a shared database rather than only in one browser.

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
3. Copy the project URL and anon/public key from the Supabase project settings into `config.js`.
4. Serve the project folder over HTTP (for example, run `python -m http.server 8000` from the project root and open `http://localhost:8000`) or host the files on a static web host. Do not open the page directly as a `file://` URL.

If you already applied an earlier version of the schema, run the updated SQL file again to add request status history and the tracking function.

Only the Supabase **anon/public** key belongs in this browser app. Never put a service-role key in `config.js`. Row-level security lets workers submit pending requests without granting the browser direct table reads. Worker tracking uses the request ID as a private lookup token and returns only PPE type, quantity, status, submission time, and status history. Keep that ID private. Supervisor review and request decisions still require a later authenticated feature.

## How to submit a request

Complete every required field, attach a JPG, PNG, or WebP photo no larger than 5 MB, and select **Submit request**. A successful submission displays its unique request ID and Pending status.

## Track a request

Select **Track request**, enter the request ID shown after submission, and select **Track request** again. The page shows the current status, PPE type, quantity, submission time, and status history. It does not show the employee name, request explanation, or photo.

## Validation

- Submitting with required fields missing is blocked by browser form validation.
- The photo must be a non-empty JPG, PNG, or WebP file no larger than 5 MB.
- A request cannot be submitted until Supabase is configured.
- The database enforces a unique request ID and starts each request as Pending.
- Workers can retrieve limited request details and status history using a valid request ID.

## Team

See the team responsibilities in [`spec.md`](./spec.md).
