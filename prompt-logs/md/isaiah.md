# Isaiah Garcia Prompt Log

## 2026-12-09

Date Time
2026-12-09 11:18 AM America/Denver

Prompt:
    this error: "Request could not be submitted: The KJI Construction company could not be verified."

Summary of response:
> Added scoped service-role grants for Edge Function company/request access and server-side logging for company lookup errors.

Files changed:
> README.md, supabase/schema.sql, supabase/migrations/20261209112000_grant_service_role_request_access.sql, supabase/functions/submit-kji-request/index.ts, supabase/functions/track-kji-request/index.ts, supabase/functions/send-request-notification/index.ts, prompt-logs/md/isaiah.md

## 2026-12-09

Date Time
2026-12-09 11:11 AM America/Denver

Prompt:
    how do i install the supabase cli on mac

Summary of response:
> Recommended installing the Supabase CLI with Homebrew, verifying it, then logging in and deploying the project's Edge Functions from the repository root.

Files changed:
> prompt-logs/md/isaiah.md

## 2026-12-09

Date Time
2026-12-09 11:07 AM America/Denver

Prompt:
    i added to the supabase but can you deploy the edge fuctions from teh repository root ?

Summary of response:
> Attempted to deploy from the repository root but could not proceed because the environment has no Supabase CLI or Node/npm/npx, no linked project, and no Supabase access token.

Files changed:
> prompt-logs/md/isaiah.md

## 2026-12-09

Date Time
2026-12-09 11:02 AM America/Denver

Prompt:
    Dashboard, inventory and reports work from the Project Manager view, but employee request submission says "Failed to fetch" and the Project Manager Requests tab reports "permission denied for table requests".

Summary of response:
> Confirmed the public submit-kji-request Edge Function is not deployed to the configured Supabase project and added the missing authenticated SELECT grant for requests, retaining the existing manager-only RLS policy.

Files changed:
> README.md, supabase/schema.sql, supabase/migrations/20261209110000_grant_requests_select.sql, prompt-logs/md/isaiah.md

## 2026-12-08

Date Time
2026-12-08 4:24 PM America/Denver

Prompt:
    "Failed to fetch" error when project manager attempts to add an employee

Summary of response:
> Checked the configured Supabase Edge Function endpoint and confirmed it returns NOT_FOUND because create-kji-employee has not been deployed.

Files changed:
> prompt-logs/md/isaiah.md

## 2026-12-08

Date Time
2026-12-08 8:45 PM America/Denver

Prompt:
    the following error is popping up when trying to sign in to a company: "Could not find the function public.get_company_context(p_company_code) in the schema cache"

Summary of response:
> Confirmed the browser RPC call matches the function defined in the repository schema, added a Supabase migration to install the function and refresh PostgREST's schema cache, and documented how to apply it.

Files changed:
> README.md, supabase/migrations/20261208000000_get_company_context.sql, prompt-logs/md/isaiah.md

## 2026-12-04

Prompt
Remind me how to create the GitHub repository and connect it to Visual Studio Code for my project.

Result
Created the repository, connected VS Code to GitHub, and published the project repository

## 2026-12-05

Prompt
Review the PPE Request Manager specification and point out the main application screens and features.

Result
Defined the Home Screen, Submit Request Screen, Request Tracking Screen, Approval Screen, Inventory Screen, and Reports Screen.

Prompt
To be most effective, how should a PPE request move through the approval workflow

Result
Made the request status process of Pending, Approved, Fulfilled, Awaiting Delivery, and Completed.

## 2026-12-07

Date Time
2026-12-07 8:40 PM America/Denver

Prompt:
    i want to pull the 6 things they are adding and push my two changes

Summary of response:
> Read spec.md, merged the six commits from origin/main with my two local commits, and pushed the combined history.

Files changed:
> prompt-logs/md/isaiah.md

Prompt
Check our Submit Request Screen section, this was under my responsibilities, what else should I add to be more efficient.

Result
Suggested addying features to show validation messages specifically stating if it is invalid and some sort of preview shown for the user.
