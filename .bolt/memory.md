# Project memory

## Product intent & audience

- CampusEvents / "ITSA EVENTS": college fest event management site (student/organizer audience).
- Full-screen 3D hero landing + dashboard sections below (stats, analytics, upcoming events, activities, category distribution).
- Database now tracks per-event volunteers and club/organizing heads, surfaced in hero stat cards and event detail modal.

## Brand personality & voice

- Energetic, tech-festival vibe; polished and production-worthy, not corporate. Hero tagline: "Every fest. One stage."

## Visual design & UX direction

- Identity: deep near-black (slate-950) background; glassmorphism cards (white 5%, soft borders, backdrop blur); cyan → emerald accent system; amber/rose reserved for warnings/status badges; **no purple hues**.
- Typography: Inter; bold white headings, muted slate-400 body.
- Shape: everything rounded — 2xl/3xl corners, pill buttons.
- Hero 3D centerpiece: perspective floor grid (rotated plane with fading mask), slowly drifting glowing gradient orbs (CSS keyframes), orbiting rings with glowing dots at differing speeds, floating glass stat cards (Live Events, Registrations, Volunteers, Club Heads) with mouse-driven tilt/parallax at different depths; auto-drift instead of mouse-tracking on touch/mobile.
- Glowing shimmer CTA button (cyan→emerald).
- Motion patterns: hover lift with colored glow shadows, modals pop in with scale/spring animation (close via outside click or Escape), scroll-triggered fade-slide section reveals, animated capacity bars, count-up numbers.

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react, `@/` alias; no extra UI/icon packages (per `.bolt/prompt`).
- Backend: Supabase; schema extended with volunteers and club-heads fields per event. Seed data (12 events, 182 registrations, 10 activities) remains. Env vars/secure storage only — never record keys in memory.
- Event cards are clickable, opening a detail modal (venue, date, time, registrations, volunteers, heads, seats-filled bar).

## Open questions & assumptions

- Seed data is placeholder; real ingestion flows unknown.
- No auth/roles — single-view assumption unless user requests admin/student separation.
- Event CRUD, registration forms, exports unconfirmed.
- Hero stat-card layout may overlap headline on some screen sizes; user hasn't confirmed it looks right — check in next turn.