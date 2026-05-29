# Phase 1 — curl reference

Run these in **Git Bash / WSL** (real `curl`). Server must be up (`npm run start:dev`) with MongoDB running.

```bash
BASE=http://localhost:8000
```

---

## 1.1 Check username availability (public)

```bash
curl -s "$BASE/auth/check-username?username=rahul_sharma"
```

---

## 1.2 Signup (public) — keeps OTP, returns { email }, no tokens

```bash
curl -s -X POST "$BASE/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Rahul Sharma",
    "username": "rahul_sharma",
    "email": "rahul@gmail.com",
    "password": "abc123",
    "class": 9,
    "school_name": "DPS Noida",
    "city": "Noida"
  }'
```

## Verify OTP (check the email inbox for the 6-digit code)

```bash
OTP=123456
curl -s -X POST "$BASE/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"rahul@gmail.com\",\"otp\":\"$OTP\"}"
```

Copy `access_token` and `refresh_token` from the response:

```bash
ACCESS=eyJ...        # paste access_token
REFRESH=abc123...    # paste refresh_token
```

## Resend OTP (if it expired)

```bash
curl -s -X POST "$BASE/auth/resend-otp" \
  -H "Content-Type: application/json" \
  -d '{"email":"rahul@gmail.com"}'
```

---

## 1.3 Login (public) — only works after the email is verified

```bash
curl -s -X POST "$BASE/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"rahul@gmail.com","password":"abc123"}'
```

---

## 1.4 Google OAuth (public) — needs GOOGLE_CLIENT_ID + a real id_token

```bash
curl -s -X POST "$BASE/auth/google" \
  -H "Content-Type: application/json" \
  -d '{"id_token":"PASTE_GOOGLE_ID_TOKEN"}'
```

---

## 1.5 Refresh token (public) — old refresh token is invalidated

```bash
curl -s -X POST "$BASE/auth/refresh" \
  -H "Content-Type: application/json" \
  -d "{\"refresh_token\":\"$REFRESH\"}"
```

---

## 1.6 Get current user (Bearer)

```bash
curl -s "$BASE/auth/me" -H "Authorization: Bearer $ACCESS"
```

---

## 1.7 Logout (Bearer + refresh_token in body)

```bash
curl -s -X POST "$BASE/auth/logout" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d "{\"refresh_token\":\"$REFRESH\"}"
```

---

## 1.8 Forgot password (public) — always 200, emails a reset link

```bash
curl -s -X POST "$BASE/auth/forgot-password" \
  -H "Content-Type: application/json" \
  -d '{"email":"rahul@gmail.com"}'
```

## 1.9 Reset password (public) — token comes from the reset email link

```bash
RESET_TOKEN=PASTE_FROM_EMAIL_LINK
curl -s -X POST "$BASE/auth/reset-password" \
  -H "Content-Type: application/json" \
  -d "{\"token\":\"$RESET_TOKEN\",\"password\":\"newpass123\"}"
```

---

## 2.1 Update profile (Bearer) — send only changed fields

```bash
curl -s -X PATCH "$BASE/profile/me" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{"city":"Delhi","class":10}'
```

## 2.2 Complete profile (Bearer) — for Google users

```bash
curl -s -X POST "$BASE/profile/complete" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "rahul_sharma",
    "class": 9,
    "school_name": "DPS Noida",
    "city": "Noida"
  }'
```

---

## 3.1 Practice params (Bearer)

```bash
curl -s "$BASE/topics?class=9" -H "Authorization: Bearer $ACCESS"

curl -s "$BASE/questions?topic_id=TOPIC_ID&mode=foundation" -H "Authorization: Bearer $ACCESS"
curl -s "$BASE/questions?topic_id=TOPIC_ID&mode=competitive" -H "Authorization: Bearer $ACCESS"
```

---

## 4.1 Mock-paper blueprints (Bearer) — list available papers

```bash
curl -s "$BASE/tests/blueprints" -H "Authorization: Bearer $ACCESS"
```

Returns the 7 mock-paper blueprints (CBSE C9/C10 Math + Science, JEE Main / JEE Adv / NEET foundation). Each lists `id`, `name`, `exam_pattern`, `class_level`, `total_questions`, `total_marks`, `duration_minutes`.

## 4.2 Start a blueprint-driven mock paper (Bearer)

```bash
curl -s -X POST "$BASE/tests" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{"blueprint_id":"cbse-c10-science"}'
```

When `blueprint_id` is provided, the server loads `data/mock_blueprints/<id>.json`, picks questions per its section spec, and returns the paper. **Anti-repeat is enforced**: the same student calling start twice with the same blueprint gets entirely fresh questions until the user has exhausted the pool.

Available `blueprint_id` values:

- `cbse-c9-math`, `cbse-c9-science`
- `cbse-c10-math`, `cbse-c10-science`
- `jee-main-foundation` (90 Q, +4/−1)
- `neet-foundation` (200 Q, +4/−1)
- `jee-adv-foundation` (54 Q, +3/−1)

CBSE blueprints pull from the regular bank (`status='approved'`); JEE/NEET blueprints pull from the competitive tier (`status='competitive'`).

## 4.3 Start a custom mock (legacy CBSE-Math weightage)

Backwards-compatible — when `blueprint_id` is omitted, the original code path runs (subject+class_level+num_questions with the hardcoded CBSE_MATH_BLUEPRINT for class-10 math, mixed pool otherwise).

```bash
curl -s -X POST "$BASE/tests" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{"subject":"math","class_level":10,"num_questions":30}'
```

## 4.4 Submit a mock paper (Bearer)

```bash
TEST_ID=...  # from start response
curl -s -X POST "$BASE/tests/$TEST_ID/submit" \
  -H "Authorization: Bearer $ACCESS" \
  -H "Content-Type: application/json" \
  -d '{
    "answers": [
      {"template_id":"qja_xxx","selected_label":"A"},
      {"template_id":"qja_yyy","selected_label":"C"}
    ]
  }'
```

## 4.5 Get a mock-paper result (Bearer)

```bash
curl -s "$BASE/tests/$TEST_ID" -H "Authorization: Bearer $ACCESS"
```

## 4.6 List my mock papers (Bearer)

```bash
curl -s "$BASE/tests" -H "Authorization: Bearer $ACCESS"
```

---

## Error-shape checks (optional)

```bash
# 422 validation — missing/invalid fields
curl -s -X POST "$BASE/auth/signup" -H "Content-Type: application/json" -d '{"email":"bad"}'

# 401 unauthorized — no token
curl -s "$BASE/auth/me"

# 409 conflict — duplicate username at signup (re-run 1.2 after verifying)
```
