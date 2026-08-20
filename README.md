# InnovateUS Registration Form — Newsletter Opt-In Prototype

Take-home assignment for the Burnes Center Web Developer intern position.

A static registration form styled to match the InnovateUS site (navy/gold
brand, Manrope typeface), extended with a newsletter opt-in checkbox, that
writes submissions into Directus as JSON via the REST API
(`POST /items/cw_intake`).

## Files

```
index.html      Markup for the registration form
style.css       InnovateUS-matched styling (navy #0e2a47 / gold #c9a13b)
script.js       Client-side validation + Directus submission
config.example.js   Shape of the required config (no secrets)
config.js       Real credentials — gitignored, created locally only
.gitignore      Keeps config.js out of version control
```

## Fields

| Field | Source |
|---|---|
| First Name, Last Name, Email | Mirrors the existing InnovateUS `/mailinglist` form, the closest live static form on the site (the `/register` page renders dynamic Zoom event listings and had no fields visible at the time of writing) |
| Organization, Job Title | Common registration fields for public-sector training signups |
| **Newsletter opt-in (checkbox)** | New field added per the assignment brief |

## Running locally

1. Copy `config.example.js` to `config.js` and fill in the Directus base URL,
   collection name, and access token.
2. Open `index.html` in a browser (no build step, no server required).

## Deploying a live prototype link

Because `config.js` is intentionally excluded from git (see "Security note"
below), pick one of these paths:

**Netlify (drag-and-drop, recommended for this exercise)**
1. Create `config.js` locally with the real token.
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the
   whole project folder (including `config.js`) into the browser.
3. Netlify gives you a live URL immediately — that's your prototype link.

**GitHub Pages**
1. Push the repo (config.js will *not* be included, by design).
2. Add `config.js` to the deployed branch/output some other way (e.g. a
   GitHub Actions secret that writes the file at deploy time), or, if you're
   comfortable accepting the exposure for this hypothetical exercise, remove
   `config.js` from `.gitignore` before pushing so it deploys with the site.

## Directus schema (verified)

Confirmed against the live collection via:

```
curl -H "Authorization: Bearer <token>" "https://burnes-center.directus.app/fields/cw_intake"
```

Real fields, with which are required:

| Field | Required | Notes |
|---|---|---|
| `first_name` | yes | |
| `last_name` | yes | |
| `email` | yes | |
| `country` | yes | |
| `state` | no | only relevant when country = United States |
| `gov_org` | yes | "Do you work for a government agency?" (Yes/No) |
| `gov_level` | no | only relevant when gov_org = Yes |
| `workshop_series` | yes | comma-joined list of selected series |
| `workshops` | no | only set when arriving via a `?workshop=<id>` link |
| `newsletter` | yes (boolean) | **the new opt-in field**; false is a valid value |
| `consent_at` | no | timestamp, set only when newsletter is checked |

`script.js` posts exactly these field names now. The workshop series options
in the form (`AI Fundamentals for the Public Sector`, `Data Skills for
Government`, `Digital Innovation Coaching`) are illustrative placeholders
since the real series list wasn't available to me — swap in the actual
series names before final submission if you have them.

## Security note

A static page calling Directus directly from the browser means the access
token is visible to anyone who views the page source on the deployed site —
gitignoring `config.js` only protects the *repo*, not the *deployed* token.
For a production version, I'd proxy this call through a small serverless
function (Netlify Function / Cloudflare Worker) so the token never reaches
the client. For this timeboxed prototype, calling Directus directly was the
pragmatic choice given the brief.

## Testing

Submitted several made-up entries (`name+1@example.org` style) through the
deployed form, confirmed each created a row in `cw_intake` in Directus, then
submitted one final entry with my real name and email per the assignment
instructions.

## Process write-up (for email submission)

I used Claude (Anthropic) to help build this prototype. I asked it to fetch
the live InnovateUS site: the /register page (dynamic Zoom event listings,
no events currently active) and the /mailinglist page, the closest existing
static form (Email, First Name, Last Name). I used these to match the navy
and gold brand palette and typography rather than inventing a new design. I
then had Claude scaffold a registration form with First Name, Last Name,
Email, Organization, Job Title, and the newsletter opt-in checkbox requested
in the brief.

I chose vanilla HTML, CSS and JavaScript over a framework since this is a
small static prototype with a tight deadline; no build step means it can be
opened directly or deployed as-is. The form runs client-side validation
(required fields, email format) before POSTing JSON to Directus's REST API
at POST /items/cw_intake, with the access token in the Authorization header,
following the Directus API docs.

One decision worth flagging: I could not see the actual schema of cw_intake,
so I assumed field names (first_name, last_name, email, organization,
job_title, newsletter_opt_in, submitted_at) that mirror the form. These may
need to be renamed to match the real collection. I also kept the live token
out of the committed repo, config.js is gitignored and config.example.js
shows the shape, since a client-side fetch unavoidably exposes whatever
token it holds to anyone viewing page source. A production version would
proxy this call through a serverless function instead.

I tested by submitting several made-up entries (name+1@example.org style)
through the deployed form and confirmed each created a row in cw_intake,
then submitted one final entry with my real name and email as instructed.
