# Mesa — landing page showcase

A single-page marketing site for "Mesa", an AI mastering service for independent musicians. Mesa is a made-up product: this repository is a front-end showcase, so there is no backend, the pricing and testimonials are placeholder copy, and the final "Try it free" button links nowhere.

The point of the project is the page itself: a hero with a small WebGL scene, scroll-triggered section reveals, a few hand-built interactive details, and a static, cacheable build with sensible security headers.

## What is on the page

- **Hero**: headline, two draggable knobs, and a 3D equalizer (32 animated bars with bloom and sparkles) rendered with React Three Fiber.
- **Signal chain**: five feature cards that fade in on scroll, each with a glow that follows the cursor.
- **Before / after**: two SVG waveforms animated with `requestAnimationFrame`, plus a one-off sweep line when the block scrolls into view.
- **Testimonials**: three quotes that rotate every five seconds, with dots to pick one.
- **Pricing**, **call to action**, **footer**: static content. The pricing cards reuse the cursor glow.
- A scroll progress bar fixed to the top of the viewport.
- A site icon and the Open Graph image are generated in code with `next/og` (`src/app/icon.tsx`, `src/app/opengraph-image.tsx`).

## Stack

- Next.js 16 (App Router) and React 19
- TypeScript in strict mode
- Tailwind CSS 4
- Motion (`motion/react`) for entrance and scroll animations
- three.js with `@react-three/fiber`, `@react-three/drei` and `@react-three/postprocessing`
- ESLint with `eslint-config-next`

## Project layout

```
next.config.ts               security headers (CSP, frame, referrer, permissions)
src/app/
  layout.tsx                 fonts, metadata, MotionProvider, scroll progress bar
  page.tsx                   section order
  globals.css                colour tokens, Tailwind theme mapping, keyframes
  icon.tsx                   generated site icon
  opengraph-image.tsx        generated social card
src/components/
  sections/                  one file per page section
  three/hero-scene.tsx       the WebGL scene
  three/scene-boundary.tsx   error boundary around the scene
  knob.tsx                   draggable / keyboard-operable dial
  glow-card.tsx              cursor-following glow wrapper
  scroll-progress.tsx        top progress bar
  motion-provider.tsx        global Motion config (reduced motion)
src/lib/
  theme.ts                   palette as JS constants
  motion.ts                  shared easing curve
```

`page.tsx`, the pricing section, the call to action and the footer are server components. Only the pieces that animate or handle input are client components.

## Running it locally

You need Node.js 20.9 or newer (the minimum for Next.js 16) and npm.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

For a production build:

```bash
npm run build
npm run start
```

The fonts (Fraunces, Inter, IBM Plex Mono) are loaded through `next/font/google`, which downloads them at build time, so the first build needs network access.

## Checks

```bash
npm run lint     # ESLint
npm run build    # also type-checks the project
```

There are no automated tests and no test runner is configured. The page has no data layer or business logic; the code that would be worth covering first is the small pure helpers (knob angle clamping, waveform point generation, colour interpolation in the Open Graph image) and the testimonial rotation timer.

## Design decisions worth noticing

- **The 3D scene is isolated.** It is loaded with `next/dynamic` and `ssr: false`, so three.js stays out of the server render and ships in its own chunk. It sits inside an error boundary and is hidden from assistive technology; if it fails, the rest of the page still renders.
- **High-frequency updates bypass React state.** The knob rotation, the glow position (CSS custom properties) and the waveform points are written straight to the DOM through refs, so dragging or animating does not re-render components on every pointer move or frame.
- **One palette, two representations.** Colours live as CSS custom properties in `globals.css` and are mapped into Tailwind with `@theme inline`. `src/lib/theme.ts` repeats them as constants because `next/og` and three.js cannot read CSS variables. The two files have to be kept in sync by hand.
- **Static output over a strict CSP.** `next.config.ts` sets a Content-Security-Policy, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy`. The CSP allows `'unsafe-inline'` instead of using nonces, because nonces would force dynamic rendering. The reasoning and the upgrade path are written down in that file.
- **Reduced motion is respected.** With the OS "reduce motion" setting on, the CSS loops stop, Motion skips transform animations, the waveforms and the 3D scene are drawn as a still frame, and the testimonials stop rotating on their own.
- **The knobs work without a mouse.** They are exposed as sliders and respond to the arrow keys, Home and End.

## Known limitations

- No automated tests (see above).
- The call-to-action button is a placeholder (`href="#"`).
- The testimonial dots are small touch targets.
- `public/` still contains the default `create-next-app` SVGs, which the page does not use.
