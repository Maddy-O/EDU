# Rankbyte — Full Launch Checklist

> Status legend: [ ] Not started · [~] In progress · [x] Done

---

## 1. AUTH & ONBOARDING

### Frontend
- [ ] Google Sign-In as primary CTA on both login and register screens
- [ ] Email/password as secondary option below Google
- [ ] Register screen collects: name, email, password, class (9/10) — no separate complete-profile screen
- [ ] OTP verification screen (email-based, auto-submit on last digit)
- [ ] Resend OTP with 60s cooldown timer
- [ ] Forgot password → OTP → reset password (3-screen flow)
- [ ] "Complete Profile" screen for Google sign-up users (school, city, board)
- [ ] Board selector: CBSE / ICSE / State Board (with state picker for State Board)
- [ ] Class selector: 9 / 10
- [ ] Form validation with Zod — all fields, real-time errors
- [ ] "Remember me" / persistent login via SecureStore tokens
- [ ] Splash/loading screen while bootstrap checks token validity
- [ ] Deep link handling for email verification links

### Backend
- [ ] POST /auth/register — email + password + name + class
- [ ] POST /auth/login — returns access + refresh tokens
- [ ] POST /auth/google — Google OAuth token exchange
- [ ] POST /auth/verify-email — OTP validation
- [ ] POST /auth/resend-otp — rate limited (3 per hour)
- [ ] POST /auth/forgot-password — sends OTP
- [ ] POST /auth/reset-password — validates OTP + sets new password
- [ ] POST /auth/refresh — refresh token → new access token
- [ ] POST /auth/logout — invalidate refresh token
- [ ] PATCH /users/me/profile — update school, city, board, class
- [ ] JWT access token (15 min expiry) + refresh token (30 days)
- [ ] Bcrypt password hashing
- [ ] Google OAuth 2.0 integration (server-side token verification)
- [ ] Email sending service (OTP emails) — Resend / SendGrid
- [ ] Rate limiting on all auth endpoints

---

## 2. HOME SCREEN

### Frontend
- [ ] Personalized greeting: "Good morning, Riya 👋"
- [ ] Rank card: current rank, weekly change (↑/↓ N spots), total XP
- [ ] Stats row: streak (flame icon), total questions solved, avg accuracy %
- [ ] Daily Challenge widget: subject tag, estimated time, streak multiplier badge
- [ ] "Continue where you left off" card — last topic with % complete
- [ ] Leaderboard teaser: top 3 from same school/class with avatars
- [ ] Weak Topics section: auto-flagged topics where accuracy < 60%
- [ ] Loading skeleton for all data sections
- [ ] Pull-to-refresh
- [ ] Empty state for new users (no streak, no weak topics yet)
- [ ] Pro upgrade banner for free users (contextual, dismissable)

### Backend
- [ ] GET /home/summary — rank, XP, streak, solved count, accuracy
- [ ] GET /home/daily-challenge — single question (rotates daily, same for all users)
- [ ] GET /home/continue — last accessed topic + chapter + progress
- [ ] GET /home/weak-topics — topics with accuracy < 60%, min 5 attempts
- [ ] GET /home/leaderboard-preview — top 3 from user's school + class
- [ ] Daily challenge: cron job to assign question at midnight IST

---

## 3. LEARN TAB (Knowledge Flow)

### Frontend
- [ ] Tab renamed to "Learn" with book icon
- [ ] Subject selection screen: Math, Science (Physics/Chem/Bio split for Class 10)
- [ ] Subject cards show: total topics, % completed, last accessed
- [ ] Chapter list screen: chapters with completion % bar and topic count
- [ ] Locked chapters for free users (first 2 chapters free per subject)
- [ ] Topic list screen: topics with Easy/Medium/Hard badge + completion tick
- [ ] Weak topic flag (red dot) on topic cards
- [ ] Mode selection ON topic screen (not separate screen): Learn card + Compete card
  - Learn: "With explanations after each answer"
  - Compete: "Timed · Counts toward rank"
- [ ] Quiz screen: 5 questions at a time, progress bar (Q 1 of 5)
- [ ] Question card: question text, 4 MCQ options, submit button
- [ ] Learn mode: show correct answer + explanation immediately after each answer
- [ ] Compete mode: no explanation during quiz, reveal only on results
- [ ] Results screen: score card, XP earned, accuracy, review wrong answers
- [ ] "Next 5 Questions" or "Try Again" CTA on results
- [ ] Topic completion celebration (confetti / animation) on first 100% attempt

### Backend
- [ ] GET /subjects — list of subjects for user's class
- [ ] GET /subjects/:id/chapters — chapters with user's completion %
- [ ] GET /chapters/:id/topics — topics with user's accuracy + attempt count
- [ ] GET /topics/:id/questions?mode=foundation|competitive&batch=1 — 5 questions
- [ ] POST /practice/submit — { topicId, mode, answers[], timeTaken }
- [ ] Response: score, XP earned, correct answers, explanations
- [ ] XP calculation logic: compete mode earns 2x XP vs learn mode
- [ ] Batch pagination: questions split into groups of 5, no repeats in session
- [ ] POST /practice/complete-topic — marks topic done, triggers achievement check

---

## 4. TEST TAB (Mock Tests)

### Frontend
- [ ] Tab named "Test" with clipboard icon
- [ ] Two sub-types on screen: Chapter Test | Full Mock
- [ ] Chapter Test setup: select subject → select chapter → confirm (shows Q count + time)
- [ ] Full Mock setup: select subject → select board (CBSE/ICSE) → confirm (full paper format)
- [ ] Test screen: all questions scrollable (not one-by-one) — like real exam
- [ ] Question navigator grid: tap any Q number to jump, color coded (answered/skipped/flagged)
- [ ] Flag question button (bookmark icon) for review before submit
- [ ] Countdown timer (top right), turns red at < 5 min
- [ ] Auto-submit when timer hits 0
- [ ] Confirm dialog before manual submit ("3 questions unanswered, submit anyway?")
- [ ] Results screen: total score, %, section-wise breakdown
- [ ] Review screen: every question with your answer, correct answer, explanation
- [ ] Performance breakdown: topic-wise %, avg time per question, comparison vs peers
- [ ] Save/share result card (image) for WhatsApp sharing
- [ ] History screen: past mock test attempts with scores and dates

### Backend
- [ ] GET /mock-tests — list of available chapter tests + full mocks by subject/class
- [ ] GET /mock-tests/:id/questions — full question set for the test
- [ ] POST /mock-tests/:id/submit — answers + time per question
- [ ] Response: score, topic breakdown, percentile vs other students
- [ ] GET /mock-tests/history — user's past attempts
- [ ] Question paper generation: randomized but balanced by topic coverage
- [ ] Percentile calculation: real-time vs other users who took same test

---

## 5. LEADERBOARD / RANK TAB

### Frontend
- [ ] Tab named "Rank" with trophy icon
- [ ] Filter bar: Weekly | All-time toggle + National | City | School scope
- [ ] Class filter: Class 9 | Class 10 (separate boards)
- [ ] Board filter: CBSE | ICSE | State Board
- [ ] Top 3 podium display (1st, 2nd, 3rd with avatar + XP)
- [ ] Scrollable list from rank 4 onwards
- [ ] Highlighted row for current user (even if rank 500)
- [ ] Each row: rank, avatar, name, school (truncated), XP score, weekly change
- [ ] "Your Rank" sticky card at bottom if user not in visible range
- [ ] Rank update frequency label: "Updates every hour"
- [ ] Empty state: "Complete your first practice to appear on the board"
- [ ] Pull-to-refresh

### Backend
- [ ] GET /leaderboard?scope=national|city|school&period=weekly|alltime&class=9|10&board=cbse|icse|state
- [ ] Returns: ranked list with user's own rank always included
- [ ] XP aggregation: weekly XP resets every Monday midnight IST
- [ ] Leaderboard cache: Redis, refresh every 15 minutes
- [ ] Rank history stored per user per week (for "↑/↓ N spots" delta)

---

## 6. PROFILE TAB

### Frontend
- [ ] Avatar (initials-based default, tap to upload photo)
- [ ] Name, class, school, city, board displayed
- [ ] Edit Profile screen: update all fields + avatar
- [ ] Stats section: total XP, total questions, best subject, longest streak, time spent
- [ ] Badges section: grid of earned badges, locked badges shown greyed out
  - Earned badge: name + date earned
  - Locked badge: name + "Solve 50 questions" hint
- [ ] Current plan: Free / Pro with renewal date if Pro
- [ ] Subscription upgrade CTA for free users
- [ ] Settings: notification preferences, dark/light mode toggle
- [ ] Help & Support: FAQ accordion + WhatsApp chat link
- [ ] Privacy Policy and Terms of Service links
- [ ] Logout button (with confirmation dialog)
- [ ] Delete Account option (in settings, requires password confirm)

### Backend
- [ ] GET /users/me — full profile + stats
- [ ] PATCH /users/me — update name, school, city, class, board, avatar URL
- [ ] POST /users/me/avatar — image upload → CDN URL
- [ ] GET /users/me/badges — earned + available badges
- [ ] GET /users/me/stats — XP, streak, questions, accuracy, time
- [ ] DELETE /users/me — soft delete account, 30-day recovery window

---

## 7. BADGES & REWARDS SYSTEM

### Frontend
- [ ] Badge awarded toast/animation on unlock (full-screen celebration for rare badges)
- [ ] Rewards section inside Profile (not a separate tab)
- [ ] Goodies: voucher codes, discount offers (partner tie-ups)
- [ ] Redeem screen: list of redeemable rewards with XP cost
- [ ] Redemption history

### Backend
- [ ] Badge definitions table: id, name, description, icon, trigger condition
- [ ] Achievement evaluation engine: runs after every practice/test submission
  - Trigger conditions: streak milestones, accuracy milestones, topics completed, rank achieved
- [ ] POST /rewards/redeem — deduct XP, issue voucher code
- [ ] GET /rewards — list of available rewards with XP cost
- [ ] GET /rewards/history — user's redemption history
- [ ] Voucher code generation + validation system

---

## 8. NOTIFICATIONS

### Frontend
- [ ] Push notification permission request (after first practice, not on launch)
- [ ] Notification settings in Profile: daily reminder time picker, toggle types
- [ ] In-app notification center (bell icon on Home) — past 7 days
- [ ] Deep link routing from notification tap → correct screen

### Backend
- [ ] Expo Push Notification integration (FCM for Android, APNs for iOS)
- [ ] Store device push tokens per user
- [ ] Notification types:
  - Daily reminder ("Your 7-day streak is at risk!")
  - Rank change alert ("You moved up 5 spots!")
  - New badge earned
  - Weekly leaderboard reset ("New week, fresh start!")
  - Daily challenge available
- [ ] Cron jobs for scheduled notifications (daily at user's preferred time)
- [ ] Unsubscribe / per-type opt-out stored in DB

---

## 9. SUBSCRIPTION / PAYMENTS

### Frontend
- [ ] Pro plan paywall screen: feature comparison table (Free vs Pro)
- [ ] Pricing display: monthly + annual (annual with % savings badge)
- [ ] Payment flow: Razorpay SDK integration (UPI, cards, net banking)
- [ ] Success screen after payment with confetti
- [ ] Restore purchase option (for reinstalls)
- [ ] Plan status in Profile: next billing date, cancel option

### Backend
- [ ] Razorpay integration: create order → verify payment signature
- [ ] POST /subscriptions/create-order — creates Razorpay order
- [ ] POST /subscriptions/verify — verifies payment + activates Pro
- [ ] Webhook handler for Razorpay: handle payment success/failure/refund
- [ ] User plan field: free | pro + expiry date
- [ ] Auto-expiry: cron checks expired subs daily, downgrades to free
- [ ] Pro features gated in API: return 403 with `upgrade_required: true`
- [ ] Invoice generation + email delivery after payment

---

## 10. CONTENT & QUESTION BANK

- [ ] Define question schema: question text, options[4], correct index, explanation, subject, chapter, topic, class, board, difficulty, mode (foundation/competitive/both)
- [ ] Admin panel (internal) or CMS to add/edit/delete questions
- [ ] Minimum question count before launch:
  - Class 9 Math: 500+ questions across all chapters
  - Class 9 Science: 500+ questions
  - Class 10 Math: 500+ questions
  - Class 10 Science: 500+ questions
  - Total target: 2000+ questions at launch
- [ ] Questions reviewed by subject matter expert before publish
- [ ] CBSE alignment: mapped to NCERT chapter structure
- [ ] ICSE alignment: mapped to ICSE syllabus structure
- [ ] Difficulty distribution per topic: ~40% Easy, 40% Medium, 20% Hard
- [ ] No duplicate questions in same session (server-side deduplication)
- [ ] Questions support LaTeX/math symbols (if needed — plan for it early)
- [ ] Image support in questions (diagrams for Science/Geometry)

---

## 11. DATABASE

- [ ] Choose DB: PostgreSQL (recommended — relational, suits leaderboard + content)
- [ ] Schema design:
  - users, user_sessions, user_stats, user_badges
  - subjects, chapters, topics, questions, question_options
  - practice_attempts, practice_answers
  - mock_tests, mock_test_questions, mock_test_attempts
  - badges, badge_definitions
  - subscriptions, payments
  - notifications, push_tokens
  - leaderboard_snapshots (weekly)
- [ ] Indexes: user_id on all attempt tables, (user_id + topic_id) for weak topic queries
- [ ] Database migrations managed with a tool (Prisma / Drizzle / Flyway)
- [ ] Soft deletes on users, questions (never hard delete)
- [ ] Audit log for payment records (never delete)
- [ ] Backup: automated daily backups, 30-day retention

---

## 12. BACKEND INFRASTRUCTURE

- [ ] Choose runtime: Node.js + Fastify or Express (or NestJS for structure)
- [ ] Hosting: Railway / Render / AWS EC2 (start cheap, scale later)
- [ ] Redis: leaderboard cache, OTP storage, rate limiting, session cache
- [ ] File/image storage: AWS S3 or Cloudflare R2 (for avatars, question images)
- [ ] CDN for static assets: Cloudflare
- [ ] Environment config: .env with NODE_ENV, DB_URL, JWT_SECRET, RAZORPAY_KEY, etc.
- [ ] Health check endpoint: GET /health
- [ ] API versioning: /api/v1/...
- [ ] Request logging: Morgan or Pino (structured JSON logs)
- [ ] Error monitoring: Sentry (backend)
- [ ] Horizontal scalability: stateless API (tokens in DB, no server-side sessions)

---

## 13. FRONTEND INFRASTRUCTURE

- [ ] Error monitoring: Sentry for React Native
- [ ] Analytics: PostHog or Mixpanel (event tracking)
  - Key events: login, first_practice, topic_complete, mock_submitted, subscribe, share_result
- [ ] Crash reporting: Sentry auto-captures JS crashes
- [ ] OTA updates: Expo EAS Update (push JS fixes without app store review)
- [ ] Feature flags: for gradual rollout of new features (simple: remote config from your API)
- [ ] App update prompt: force update screen when breaking API version deployed
- [ ] Deep linking configured: rankbyte://home, rankbyte://practice/:topicId, etc.
- [ ] Universal links (for email verification links opening the app)

---

## 14. TESTING

### Frontend
- [ ] TypeScript strict mode — zero type errors (npx tsc --noEmit passes)
- [ ] Component tests for all ui/ components (Jest + React Native Testing Library)
- [ ] Auth flow tested end-to-end on real device (Android + iOS)
- [ ] Practice flow tested: subject → chapter → topic → quiz → results
- [ ] Mock test flow: setup → timer → submit → review
- [ ] Payment flow tested with Razorpay test mode
- [ ] Push notifications tested on physical device
- [ ] Deep links tested
- [ ] Offline state: graceful error states when no internet
- [ ] Tested on small screen (375px — iPhone SE) and large (430px — iPhone 15 Plus)
- [ ] Tested on Android (low-end device — 3GB RAM minimum)
- [ ] Accessibility: font size scaling, screen reader labels

### Backend
- [ ] Unit tests for XP calculation, badge trigger logic, percentile calculation
- [ ] Integration tests for all auth endpoints
- [ ] Integration tests for practice submit + XP award flow
- [ ] Load test: leaderboard endpoint under 500 concurrent users
- [ ] API contract tests: ensure response shapes match frontend types

---

## 15. SECURITY

- [ ] All endpoints require auth (except /auth/* and /health)
- [ ] Input validation on all POST/PATCH endpoints (Zod or Joi server-side)
- [ ] SQL injection prevention (use ORM parameterized queries — never raw string concat)
- [ ] Rate limiting: auth endpoints (5 req/min), API (100 req/min per user)
- [ ] HTTPS enforced on all endpoints (no HTTP fallback)
- [ ] Secrets in environment variables, never in code
- [ ] JWT secret is long (64+ chars), rotated if leaked
- [ ] Razorpay webhook signature verification (reject unverified webhooks)
- [ ] CORS: restrict to app bundle ID / known origins
- [ ] User can only access their own data (row-level checks in every query)
- [ ] No sensitive data (passwords, tokens) in logs
- [ ] Expo SecureStore for token storage (not AsyncStorage)
- [ ] Google OAuth — server-side token verification (never trust client-side only)

---

## 16. LEGAL & COMPLIANCE (India)

- [ ] Privacy Policy written and hosted (mandatory for Google Play)
- [ ] Terms of Service written and hosted
- [ ] Data localisation: understand if user data must stay in India (for student PII)
- [ ] COPPA equivalent (India): if users under 13 can sign up — add parental consent flow
- [ ] Refund policy for subscriptions (Razorpay + Play Store requirements)
- [ ] App Store / Play Store age rating: set to 4+ (educational)
- [ ] GDPR compliance if any EU users expected (cookie notice, data export, delete)
- [ ] Google Play Data Safety form — accurately declare what data is collected

---

## 17. APP STORE SUBMISSION

### Android (Google Play)
- [ ] App icon: 512x512 PNG, no alpha
- [ ] Feature graphic: 1024x500 PNG
- [ ] Screenshots: min 4, phone + 7" tablet sizes
- [ ] Short description (80 chars)
- [ ] Full description (4000 chars max)
- [ ] Content rating questionnaire completed
- [ ] Privacy policy URL filled in
- [ ] Data safety section completed
- [ ] Release type: Internal → Closed Testing → Open Testing → Production
- [ ] Signing key generated and stored safely (never lose this)
- [ ] EAS Build: eas build -p android --profile production
- [ ] AAB format (not APK) for Play Store

### iOS (App Store) — Future
- [ ] Apple Developer Account ($99/year)
- [ ] App Store Connect listing setup
- [ ] Screenshots for iPhone 6.7" and 6.5"
- [ ] App Privacy labels filled
- [ ] TestFlight for beta testing
- [ ] EAS Build: eas build -p ios --profile production

---

## 18. LAUNCH PREP

- [ ] Beta test with 20-30 real students (Class 9/10) — collect feedback
- [ ] Fix all P0 bugs from beta (crash, data loss, payment failure)
- [ ] Onboarding flow tested with someone who has never seen the app
- [ ] Server load tested for expected launch traffic (start with 500 users/day estimate)
- [ ] Monitoring dashboards live: API latency, error rate, DB connections
- [ ] On-call process defined: who gets paged if server goes down
- [ ] Rollback plan: if critical bug post-launch, how to push a fix fast (EAS Update for JS bugs)
- [ ] Support channel live: WhatsApp number or email for user issues
- [ ] Social presence: Instagram / Twitter handle created (for student audience)
- [ ] App store listing live 2-3 days before launch (review takes 1-3 days for Play Store)

---

## 19. POST-LAUNCH METRICS TO TRACK (Week 1)

- [ ] Day 1 / Day 7 / Day 30 retention (target: D7 > 30%)
- [ ] Avg questions per session
- [ ] Funnel: Install → Register → First Practice → Second Session
- [ ] Crash-free rate (target: > 99.5%)
- [ ] Leaderboard engagement rate (% of users who view it)
- [ ] Free → Pro conversion rate
- [ ] Most/least used subjects and topics (informs content priority)

---

## SUMMARY COUNTS

| Area | Total Items |
|---|---|
| Auth | 28 |
| Home | 18 |
| Learn | 22 |
| Test/Mock | 20 |
| Leaderboard | 16 |
| Profile | 20 |
| Badges/Rewards | 12 |
| Notifications | 14 |
| Payments | 14 |
| Content | 14 |
| Database | 14 |
| Backend Infra | 14 |
| Frontend Infra | 10 |
| Testing | 22 |
| Security | 16 |
| Legal | 10 |
| App Store | 18 |
| Launch Prep | 14 |
| **Total** | **296** |
