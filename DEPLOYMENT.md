# Deploying to Vercel (Hobby team)

## Why a deploy was blocked

On **Vercel Hobby**, automatic Git deploys only run when the **commit author** is the **owner** of the Vercel team (`chefdidenko-5961s-projects`). Pushes authored by **Camora2026** are blocked until you use one of the fixes below.

The GitHub repo is **public**, so after a fresh Git connection Vercel should also allow collaborator commits—but the project must be re-linked if it was connected while the repo was still private.

## Fix 1 — Reconnect Git (try this first)

1. [GitHub repo](https://github.com/theosoprojects/incomelinebookkeeping) → **Settings** → confirm **Visibility** is **Public**.
2. Vercel → **incomelinebookkeeping** → **Settings** → **Git** → **Disconnect**, then connect `theosoprojects/incomelinebookkeeping` again.
3. **Deployments** → open the latest commit → **Redeploy**, or push any new commit to `main`.

## Fix 2 — Owner triggers a deploy (no Pro plan)

On a machine logged into GitHub as the **Vercel team owner**, with `git` email set to that owner’s **verified GitHub email**:

```bash
git pull origin main
git commit --allow-empty -m "chore: trigger Vercel production deploy"
git push origin main
```

Vercel deploys this commit because the author matches the Hobby team owner.

## Fix 3 — GitHub Actions (agency pushes, client’s Vercel)

Works for every push to `main`, regardless of commit author.

1. Vercel (team owner) → **Account Settings** → **Tokens** → create a token.
2. Vercel → **incomelinebookkeeping** → **Settings** → **General** → copy **Project ID** and **Team / Org ID**.
3. GitHub → **theosoprojects/incomelinebookkeeping** → **Settings** → **Secrets and variables** → **Actions** → add:

   | Secret | Value |
   |--------|--------|
   | `VERCEL_TOKEN` | token from step 1 |
   | `VERCEL_ORG_ID` | Team ID from step 2 |
   | `VERCEL_PROJECT_ID` | Project ID from step 2 |

4. Push to `main` or run **Actions** → **Vercel production deploy** → **Run workflow**.

Optional: Vercel → **Settings** → **Git** → turn off automatic production deploys if you only want Actions (avoids duplicate “Blocked” entries).

## Contact form email

By default the form posts in the browser to **FormSubmit** (`info@incomeline.ca`). The first successful submit sends a **one-time activation link** to that inbox — open it so later messages are delivered.

**Formspree (optional, preferred):** create a form at [formspree.io](https://formspree.io) for `info@incomeline.ca`, then set the form ID in `js/form-config.js` (`formspreeId`). Alternatively set Vercel env `FORMSPREE_FORM_ID` and keep `data-endpoint="/api/contact"` for server-side relay on production only.