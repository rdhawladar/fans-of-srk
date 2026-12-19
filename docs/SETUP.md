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
- [ ] **Activate the workflows.** They are in `ci-workflows/` because the token used for the first push could not write `.github/workflows` (GitHub requires the `workflow` scope for that). Move the three files to `.github/workflows/`: on github.com open each file, click the pencil, change the path at the top from `ci-workflows/x.yml` to `.github/workflows/x.yml`, commit. Or `git mv ci-workflows .github/workflows` on your computer and push.
- [ ] Settings → Actions → General → Workflow permissions: **Read and write**, and tick **Allow GitHub Actions to create and approve pull requests** (nightly drafts need this).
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

Optional: `ELEVENLABS_MODEL` (default `eleven_v3`; the script checks the model list and tells you what is available).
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
