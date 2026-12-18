# Audit and preservation checklist

The checkout already pointed at [Lychee-Dev2025/lychy](https://github.com/Lychee-Dev2025/lychy). On 18 December 2026, the remote default and local main were at fc51b0e. The existing work in progress was saved separately before the cinematic redesign. The baseline included that work, the original commit and the deployed page at [lychy.vercel.app](https://lychy.vercel.app/). The deployed site was inspected at 1440 × 900, 768 × 1024 and 390 × 844.

The deployed centered hero left substantial empty space and its technology list had limited contrast. The navigation lacked search and a clear position indicator. The original code used a styling CDN, scattered component styles, multiple font requests and large source images. The local work in progress had already moved to local fonts, responsive WebPs, prerendering, a consolidated project catalog, accessible dialogs and a server-only chatbot endpoint. This redesign builds on those improvements.

| Check | Result |
| --- | --- |
| Brand | The production favicon, source PNG, public PNG and built file share SHA-256 `c515a0f1cb97ff6e8af6603bcd1cab34581fd9476b658f791b8b1cde85baff8e`. The logo uses contain sizing without filters or recoloring. |
| Navigation | The single-page home, services, projects, about and contact anchors remain. Process, testimonials, the skip link and individual service targets are addressable. The footer retains the project action, email and social destinations. |
| Offer | The original positioning and technology list remain. Copy has been edited for clarity. App and web development, UI/UX, graphic design, maintenance with 24/7 support and SEO retain their contact actions. |
| Portfolio | Al Mehdi Online School, Nova Prep, FreightPower, Eventoury, Pet Care Companions and Karak Chai retain their images, descriptions and Behance destinations. Karak Chai links to the agency profile. |
| Process and company | Four stages, six values including rapid MVP delivery, Islamabad location, worldwide service, 25+ projects, 15+ happy customers and 2+ years remain. |
| Testimonials | The original four names, roles, companies, quotes and ratings are kept in testimonials-data.ts. There is no autoplay. |
| External checks | GitHub, LinkedIn and Instagram responded with HTTP 200. Behance returned HTTP 403 for all six URLs from the test environment. All six hrefs were matched to the existing site. |
| Forms | The original JSX submitted to [Web3Forms](https://docs.web3forms.com/getting-started/api-reference). EmailJS was listed but unused. Both original environment variable names work. The legacy malformed fallback was removed. With no identifier a visitor can open a prefilled email draft. |
| Chat | The browser calls a same-origin Vercel function. The server calls [Gemini](https://ai.google.dev/api/generate-content) after request validation and rate limiting. Offline FAQs are labeled. Messages stay in memory across panel closes. |

## Operational notes

The original source referenced a frontend Gemini key, logged part of the key and permitted build-time injection of secrets. Revoke any credentials used that way and remove them from the client environment and old public builds. No private keys are required for browser tests.

The server validates origins and conversation order, limits payload and response length, and fails closed when the provider or rate limiter is unavailable. Web3Forms uses a public form identifier and a honeypot. Verify recipient settings, permitted domains and provider budgets before a production release.
