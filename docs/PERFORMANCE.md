# Verification on 18 December 2026

## Local production build

The prerendered Vite production frontend was measured in Chrome 136 with Lighthouse 13.6.0 on Windows. Mobile used Lighthouse’s default simulation. Desktop used 1440 × 900, 40ms round trip, 10,240 Kbps and 1× CPU. See the [machine-readable summary](performance/summary.json). Reproduce with `npm run build` and `npm run perf`.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 93 | 100 | 100 | 100 | 2.92 s | 0.00091 | 58 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.62 s | 0.00001 | 0 ms |

All four score targets and the layout stability target were met in this run. Mobile LCP exceeded the 2.5s target. These lab measurements vary with the device and network. Field INP requires [real interaction data](https://web.dev/articles/vitals) after release.

The initial JavaScript bundle is about 116 kB gzipped. The optional WebGL worker is 4.33 kB before compression. The still images weigh about 54 and 188 kB. Moving graphics initialization off the main thread on supporting browsers removed the long desktop startup task observed during testing.

## Checks

- TypeScript, ESLint, production build, prerendering and the Node API test suite passed. The production npm audit returned zero known vulnerabilities. Node 23.10.0 emitted a development-only engine warning for an ESLint dependency. Use the LTS versions in the README.
- All 28 Playwright tests passed in Chrome. The viewport sweep used 320, 360, 375, 390, 430, 768, 1024, 1440 and 1920px widths, repeated section scrolling, image decoding, overflow and console checks.
- Coverage includes original favicon bytes, intro dismissal and repeat visits, active navigation and back history, touch menu and search, keyboard dialog focus, orbital rendering and fallback, motion preferences, the image skeleton, card tilt, local favorites and the six project destinations.
- Contact and chat tests exercised service routing, validation, duplicate prevention, pending and retry states, chat memory, keyboard and pointer clearing, offline FAQs and email alternatives. Provider calls were simulated. No live email or real Gemini generation was tested.
- Automated axe checks covered the landing page and dialogs. Device tests used viewport and touch emulation in Chrome. No physical iOS or Android device, production field metrics or comprehensive assistive-technology certification is claimed.
- Local screenshots are generated in docs/screenshots. Large screenshots and detailed Lighthouse trace files stay outside source control.
