
The user is asking what to do before making SakiConnect public, and whether any API connections are needed. Let me think about the current state:

**What's built (Phase 1 complete):**
- Lovable Cloud (database, storage, auth infrastructure) is enabled
- Database schema with RLS, storage buckets created
- Homepage with hero, how-it-works, featured grids, testimonials, FAQ, footer
- Design system (Emerald Trust palette)
- 14 routes scaffolded — but `/auth`, `/properties`, `/marketplace`, `/dashboard`, `/verify`, `/admin`, `/list-property`, `/post-marketplace` etc. are still **PageScaffold "coming soon" stubs**

**What's NOT built yet:**
- Authentication (no signup/login form exists — `/auth` is a placeholder)
- Real properties/marketplace pages reading from DB
- Listing creation forms with image upload
- Verification flow
- Admin approval UI
- Real-time chat / inbox
- Favorites
- Paystack (10% fee) — placeholder per original spec

**APIs needed?**
- Lovable AI: only if we add AI features (not in current spec) — no key required
- Google OAuth: optional, configured in Cloud auth settings (no code-side key)
- Paystack: needed for the 10% platform fee — requires PAYSTACK_SECRET_KEY secret
- Phone OTP: requires SMS provider config in Cloud (Twilio etc.) — extra cost
- Email auth: works out of the box, no key needed

So the honest answer: the site is NOT ready to publish yet — most pages are placeholders. The user needs to decide what's the MVP for launch. They don't need any external API right now to ship a basic version (auth + listings + browsing all work on Lovable Cloud alone). Paystack only needed when they actually want to collect fees. Google OAuth is a config toggle, not code.

I'll lay out a recommended pre-launch checklist and clarify the API question, then propose phased build order. Keep it concise.
