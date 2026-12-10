# Content to replace before launch

All of the content below is **fictional placeholder data**. Replace it **from the dashboard** (`solo-dashboard`), not in code.
`src/data/fallback.json` is only used when the site is built without Supabase.

| What | Dashboard screen | Notes |
|---|---|---|
| Company address, phone, WhatsApp, email | Settings | Fictional Al Yasmin, Riyadh address and `+966 50 000 0000` |
| CR number and VAT number | Settings | Fictional: CR `1010784521`, VAT `311045872600003` |
| Social media links | Settings | All set to `#` |
| Projects (6) | Content → Projects | Fictional clients and results; upload real cover images |
| Stats (4) | Content → Stats | Numbers are placeholders |
| Testimonials (3) | Content → Testimonials | **Must be real client quotes, with permission** |
| Client logos (6) | Content → Client logos | Fictional names shown as text |
| Team (4) | Content → Team | Fictional names; add real photos |
| Packages | Content → Packages | Add "starting from" prices if wanted |
| Privacy policy | Code: `src/views/PrivacyView.astro` | Have it reviewed against PDPL by a legal advisor |
| Domain | `SITE_URL` variable | Replace `solo-agency.example` |
| Client logos and project covers | Content → Projects / Client logos | Fictional brands designed by `scripts/generate-client-art.mjs` (`public/clients/`) |
| Package prices, discounts, gifts, offer end date | Content → Packages | Example prices only; the offer ends 2027-01-31 |
| "Free audit" offer | Content → Sections → offer | Only keep it if you will actually provide the audit |
