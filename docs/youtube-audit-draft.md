# YouTube API Services: Audit and Quota Extension Form (DRAFT)

Fill the bracketed parts and check every answer against the current form before submitting.
Do not submit claims that are not true for your setup.

**API Project / Project number:** [GOOGLE CLOUD PROJECT NUMBER]
**Contact email:** [YOUR EMAIL]
**Channel:** [CHANNEL URL] ("Fans of SRK", a fan page, not affiliated with Shah Rukh Khan)

## What the application does
A small self-owned tool uploads our own finished videos (short Bangla explainer videos with original, code-generated graphics and AI-free narration from a licensed text-to-speech voice) to our own YouTube channel with a title, description, hashtags and a publish time. It uses `videos.insert` only. It does not read, scrape or store data about other YouTube users, does not comment, subscribe, like or message, and does not manipulate views or engagement.

## Who uses it
Only the channel owner. There is no public sign-in, no third-party users and no data collected from the public.

## OAuth scopes
`https://www.googleapis.com/auth/youtube.upload` (and `youtube.readonly` only if analytics reading is added later). The refresh token is stored in an encrypted GitHub Actions secret and is never committed or logged.

## Data handling
No personal data of other people is collected or stored. Uploaded content is the owner's own. The owner can revoke access any time from their Google Account permissions page.

## Content and policy compliance
- All videos are reviewed and approved by a person before upload.
- Stories use public, sourced facts. Sources are linked in descriptions.
- Videos use original graphics and a licensed synthetic narrator. No cloned voices, no impersonation, no official branding. Every video states "Fan page, not affiliated with Shah Rukh Khan".
- We follow the YouTube API Services Terms of Service and Developer Policies, and the Community Guidelines.

## Quota
Expected use: a handful of uploads per day, well within the default `videos.insert` quota. The audit is requested so that API-uploaded videos can be public instead of locked private.

## Required links (add yours)
- Privacy policy URL: [SITE_URL]/privacy/ (published on the site; set `contact_email` in brand/brand.json first)
- Terms of service URL: [IF ANY]
- Screencast of the OAuth consent flow and an upload: [RECORD AND LINK]
