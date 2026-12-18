# Cinematic redesign

This branch is intended for a [Vercel preview](https://vercel.com/docs/deployments/environments). The production branch is main. The release does not require a framework migration or a change to the logo or favicon.

- First visit introduces the studio with a short canvas sequence. Anchor links and motion preferences bypass it.
- A refractive WebGL sphere responds to the pointer. Its still image comes from the same shader. No external model downloads are required.
- A compact glass navigation bar provides section tracking, mobile navigation and keyboard search.
- The portfolio combines real previews, filters, saved projects and keyboard-accessible overview dialogs. Illustrated services, an interactive process timeline, company values, testimonials and the closing contact panel share the same design tokens.
- The original form provider, direct email, social destinations and server-backed chat are retained. Configured and offline states have separate behavior.

## Before production

1. Review the [GitHub preview deployment](https://vercel.com/docs/git/vercel-for-github) and confirm the intended Vercel project and environment. Confirm Web3Forms and the server-only Gemini and Redis configuration as described in the README.
2. Verify a live assistant response and authorized test inquiry delivery with the recipient. Check the externally blocked Behance pages from an unrestricted browser.
3. Obtain production approval before merging. Once deployed, confirm content, links, metadata, logo bytes and the two integrations on the live domain. Monitor real-user performance.

See the [preservation checklist](AUDIT.md), [interaction map](DESIGN-SYSTEM.md), [configuration notes](CONTENT-NEEDED.md) and [verification results](PERFORMANCE.md).
