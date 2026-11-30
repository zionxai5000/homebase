# HomeBase

A working prototype of HomeBase, a faith-and-family, parent-led education app. Parents teach. The app keeps the week, the lesson, and a Texas homeschool record in one calm place. Isolated families can look at sample micro-school pods of 5 to 20 around Dallas.

This is a prototype. The Hale family is made up. The lessons are samples. HomeBase Academy is not open. Nothing here is a state filing, a transcript, or a real enrollment.

Tagline: **Learn. Grow. Thrive.**

## Run it

Requires Node.js 22. Next.js telemetry is turned off in the npm scripts.

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

On the front porch, choose **Open the sample house**. On this computer that opens the made-up Hale house for the local viewer only. A signed-in person can open only their own house. Typing someone else's email does not open their records. No mail is sent.

```bash
npm run lint
npm run build
npm start
```

`npm start` also listens on port 4317.

## What you can click

- Front porch, sample sign-in, and a family onboarding form (name, age or grade, learning style, approach).
- Whole-house dashboard: every child, the next school day, and what is still open.
- A weekly plan per child and a lesson player. Each sample lesson has an ID, objectives, a YouTube slot, a worksheet, a quiz, and a Wisdom & Character tie-in.
- Curriculum Architect and Parent Coach.
- Texas-style records: attendance, subjects (including reading, spelling, grammar, mathematics, and good citizenship), portfolio notes or photos, and a PDF plus a printable page.
- Pod finder for demo gatherings around Dallas, with a join request that stays on this machine.
- A daily worship and wisdom card tied to the week’s lessons.
- The $29 Texas Starter Kit page, with Stripe checkout disabled and labeled coming soon.
- A waitlist form that only writes a local row.

The app is one responsive codebase and installs as a PWA (manifest, icons, and an offline shell). A later store wrapper can use the same web app.

## Demo mode and a real model

With no key, the architect and the coach use built-in replies. That path costs nothing.

To use an OpenAI-compatible model, copy `.env.example` to `.env.local`:

```bash
LLM_API_KEY=your-key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

`LLM_BASE_URL` can point at any service that speaks the chat-completions API. If the call fails, the app falls back to the built-in reply and says so. Do not commit a real key.

## Data

SQLite lives at `data/homebase.db` (created on first run, not committed). Uploads live in `data/uploads/`. The schema is plain SQL in `lib/db.ts`: text ids, no SQLite-only column types in the tables themselves. A Postgres port would reuse those tables and swap the small driver in `lib/db.ts`. Booleans are stored as 0 and 1.

Deleting `data/homebase.db` resets the sample house. The seed version is checked on startup; a newer seed replaces the file.

## What is real here, and what is stubbed

Works in the prototype:

- Local accounts, child profiles, plans, lesson completion, quizzes, attendance, subject notes, portfolio uploads, PDF export, pod requests, and the waitlist.
- Eight original sample lessons. The videos are other teachers’ public YouTube lessons, loaded only after you press play (`youtube-nocookie`).
- PWA install metadata and an offline fallback page. Authenticated HTML is not cached, so one family’s records are not stored in the service worker for the next person.

Stubbed on purpose:

- Payments. The Stripe button is disabled.
- Email. Nothing is sent, including magic links.
- Real pods, real teachers, accreditation, AP, IB, and TEFA. The Academy is described as not open.
- A hosted database, password reset, and multi-device sync.
- Legal review. The privacy page is a plain COPPA-minded note, not a production policy.

## Privacy

No analytics, ads, or tracking scripts. Child profiles are created by a parent. See `/privacy`. Do not put real children’s records on a public server without a reviewed policy, access control, and a breach plan.

## Brand

Headings use Fredoka. Body text uses Nunito. The palette is the HomeBase green `#0C7C37`, gold `#F9B82D`, sky `#2BA9E0`, blossom `#EF5DA8`, apricot `#F79420`, and violet `#9B5DE5`, on a warm paper background.

## Deploy

This is a Node server, not a static export. A free Node host with a writable disk (for the SQLite file) can run `npm run build` and `npm start`. Do not deploy this prototype publicly with real family data.

## Public preview (GitHub Pages)

`scripts/build-pages.sh /homebase` builds a static, sample-data-only copy into `site-export/` for
https://zionxai5000.github.io/homebase/. See `REPUBLISH.md` for publishing and for turning on auto-deploy.
