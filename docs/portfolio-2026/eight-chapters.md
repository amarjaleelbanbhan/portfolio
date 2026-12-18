# Eight chapters of Amar Jaleel’s portfolio

The starting point was the 213-file source tree of amarjaleelbanbhan/portfolio at 8aec409. The original primary navigation defined the eight chapters. I kept the Next.js Pages Router, typed registry, résumé print flow, project records, admin paths and server endpoints.

## What felt generic or got in the way

| Observation | Change |
| --- | --- |
| The simulated login blocked the first look at the work. | The visitor arrives at the mountain ridge with a direct path to Work and Contact. |
| The typing headline, stacked badges and glowing panels all competed with the person. | A steady name and one sentence carry the introduction. Warm whites, moss, deep charcoal and rust pick up the light in the landscape. |
| The early landscape study looked like a still poster. | A wind-driven scarf, rotating cloud shell, inclined debris field and a small relay move at different depths. The relay leads to the offline messaging project. |
| Only the ends of the chapter track had legible numbers. | All eight positions have their own link, visible number, accessible name and focus state. The footer repeats the track with the current location. |
| The workflow was easy to overlook after the first redesign. | The drawing is now the default. Scroll in either direction, play one pass or take over the sequence by hand. The original orbit view is still selectable. |
| Home and Work originally exceeded 10,000 pixels at laptop width. | Start with one project or exercise, then let readers open the details or jump to a named case study. |
| The skills board repeated blue boxes and showed too many relationships at once. | The selected tool sits at the centre of a rotating wireframe. Nearby tools come from the strongest shared records. All tools and evidence remain in the index. |
| The same appearance carried into client work. | Studio switches to a daylight drafting surface. The selected service carries into the project brief. |
| The research and assistant counts disagreed with the records. | Read totals from the content registry and retain its verification date. |
| Contact could throw a reference error on a valid submission. | Both intake routes use the shared Supabase helpers. Regression tests use mocked responses. |

## A route through the work

| Chapter | Try this |
| --- | --- |
| Home | Move the pointer across the sky or scroll with a finger. Select the satellite to follow a Bluetooth message. Switch to Security to step through VeriPatch. |
| Work | Change vertex E, reduce a compiler expression, then search for VeriPatch. Follow the case study back to its expanded entry. |
| Research | Compare the first reading to the recheck. Removing the conflict leaves the score unchanged. The experiment page explains why that matters. |
| Open Source | Select a dated point, drag the range control or step through the pull requests. Hollow points are open at the last check. |
| Skills | Select TypeScript. Follow a connection or an evidence link. Try the optional cube and physics playground. |
| About | Read the four decisions and follow them back to their projects. The original portrait, education and credential links remain. |
| Studio | Pick a service, compare the three concept studies and follow the selection to the brief. |
| Contact | Try the form, or play Catch a signal. Pausing motion makes the game self-paced. |

## Implementation and checks

The hero paints the original landscape first. A lightweight canvas draws lit geometry and two constrained fabric strips. The cloud renderer precomputes sphere intersections and samples a periodic texture. Motion pauses off screen or in a background tab. The heavier React Three Fiber scene loads on request. Project diagrams are illustrations. The studio examples are concepts. No new outcome, client or performance claim is implied.

Use Node 24 with `npm ci`, `npm run validate:content`, `npm run lint` and `npm run build`. Validation includes the nine tests in `scripts/test-journey.mjs`. The form and chat tests stub external requests. Use an isolated backend for live intake tests.

The browser review covered 22 public routes at 320, 390, 768 and 1366 CSS pixels, plus keyboard and simulated touch checks. Accessibility checks used axe-core’s WCAG 2.0 and 2.1 A and AA rule sets on default views. The orbit was checked with software WebGL and its SVG alternative. These checks do not establish physical device frame rates, full screen reader compatibility, external service availability or delivery to a live inbox.
