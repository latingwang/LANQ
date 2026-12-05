# PCDOCK Official Website V1.0

Bilingual Chinese/English brand website preview. Approved direction: Govee-inspired scene-led marketing + Apple-inspired product storytelling, white-dominant visual system, existing PCDOCK logo, independent brand site with Taobao and JD search entry points.

## Run locally

Requires Node.js 20 or later.

```bash
npm test
npm start
```

Open http://localhost:4173.

## Included
- Responsive bilingual site: Home, Brand & Product Hub, Products, Product detail (PCDOCK 3/4/5), Scenes, Companion, Support and Business.
- Chinese / English language switch with persisted preference.
- Existing PCDOCK logo and selected existing product/software imagery.
- Direct link to the owner-confirmed PCDOCK Taobao official store (https://pcdock.taobao.com); JD.com remains a platform search link until its official store URL is supplied. LANQ brand website: https://lanq.com/.
- Node.js inquiry endpoint with input validation, consent requirement, honeypot, payload limit, in-memory rate limit and local JSONL persistence.
- GitHub Actions smoke/API tests.

## Important production limitations
- The inquiry endpoint stores leads outside the public website directory on the local server disk only. It does not send email or connect to a CRM. A durable production database, email/CRM integration, retention policy and privacy/legal review are required before public launch.
- The Taobao destination and LANQ brand website were supplied and confirmed by the owner. JD.com remains a search link until the owner supplies its official store URL.
- The white product photo is an actual PCDOCK product photo but its exact model/SKU attribution is not confirmed; the site labels it accordingly.
- Scene artwork is a concept image. The Companion screenshot is a development screenshot. Neither is used as proof of final retail features or compatibility.
- PCDOCK 4 content is labelled as a design baseline and must be checked against final retail SKU documentation. PCDOCK 5 is labelled as a structure concept, not an available retail product.
- No checkout, payment, account system, production deployment or public release is included.

## Security notes
- Do not commit `data/inquiries.jsonl` or `.env`.
- The in-memory rate limit resets on server restart and is not a substitute for an edge/WAF rate limiter.
- For production, add HTTPS, CSRF/origin controls as appropriate, persistent database controls, access control for lead records, deletion/retention workflows, monitoring and privacy review.

## Lighting product detail and validation
- Four independent product routes now include benefits, installation steps, ordering checks and FAQs, with historical media labelled as references.
- PCDOCK 5 and invalid model IDs do not show purchase actions. Store-level links do not imply SKU-level verification.
- Product configuration links prefill the enquiry form only; no form is submitted without user action.
- Static routes are allowlisted; documentation, tests and server files are not public.
- Browser validation: CI runs a pinned Playwright Chromium test against the actual Node server; see the exact workflow run for status. Browser checks are not real hardware lighting or payment verification.
