# Setup checklist

Never paste API keys or tokens into chat. Everything secret goes in
**Repo → Settings → Secrets and variables → Actions**.

## 1. Accounts (you)
- [ ] Facebook page, Instagram and YouTube channel named **Fans of SRK**. Bio: "Fan page, not affiliated with Shah Rukh Khan".
- [ ] ElevenLabs paid plan (commercial licence needed for monetised videos). Pick ONE neutral narrator voice. Never clone SRK or his family.
- [ ] Buffer or Metricool account (scheduling, already approved by YouTube/Meta).
- [ ] Domain (for example fansofsrk.com) and a Cloudflare account.
- [ ] Google Cloud project with YouTube Data API v3, then submit the audit form (see `youtube-audit-draft.md`). Until it is approved, API uploads from a new project stay private, so schedule through Buffer/Metricool.

## 2. Repo settings (you)
- [x] Workflows are active in `.github/workflows/`.
- [x] Settings → Actions → General → **Allow GitHub Actions to create and approve pull requests** is on (nightly drafts need it). Workflows ask for the write permissions they need themselves, so the default can stay read-only.
- [ ] Revoke the fine-grained token that was pasted in chat earlier (GitHub → Settings → Developer settings).

## 3. Secrets and variables
| Name | Kind | Used by |
|---|---|---|
| `ANTHROPIC_API_KEY` | secret | nightly research |
| `ELEVENLABS_API_KEY` | secret | narration |
| `ELEVENLABS_VOICE_ID` | variable | narration |
| `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | secrets | site deploy |
| `CF_PAGES_PROJECT` | variable | site deploy (Pages project name) |
| `SITE_URL` | variable | canonical URL, e.g. `https://fansofsrk.com` |

Optional: `ELEVENLABS_MODEL` (default `eleven_v3`; `eleven_v4` also speaks Bangla). The script checks the model list and tells you what is available.

ElevenLabs key permissions: **Text to Speech** is required; **Models: read** is optional (without it the model check is skipped). Use a paid plan's key for anything you publish: free-plan audio is not licensed for commercial use.

Contact for the privacy page: set `contact_email` in `brand/brand.json` (empty = "message our Facebook page"). The YouTube audit needs a working contact.
Every step that needs a secret is skipped with a message when the secret is missing.

## 4. Review rules for every script
1. Open each source link and confirm the claim, the year and any quote word for word.
2. Read `review_notes` in the JSON: they list what the drafter was unsure about.
3. Test pronunciation of names in ElevenLabs before the first batch.
4. Only then set `"status": "approved"`.

## 5. Not automated yet (on purpose)
- Posting. Use Buffer/Metricool with the files from the Publish artifacts. Direct Meta Graph API / YouTube Data API posting comes after the audit and after release week.
- Browser automation of YouTube Studio is against YouTube's rules; don't.
- A native app. Use the PWA ("Add to Home Screen") for now.
