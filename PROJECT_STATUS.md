# ScholarAI - Project Status Report

**Report date:** December 18, 2026  
**Workspace:** `D:\Hack`

## 1. Project Summary

ScholarAI is an Expo/React Native scholarship platform organized as:

```text
D:\Hack
├── frontend/   React Native + Expo Router + Supabase client
├── backend/    Express API + Supabase SQL/RLS/Storage + Gemini integration
├── ml/         FastAPI weighted recommendation service
└── README.md
```

The project is an MVP-integrated prototype. Authentication, role routing, profile persistence, scholarship discovery, document storage, applications, admin CRUD, chatbot retrieval, and recommendations are implemented in source code. Supabase deployment and live end-to-end account testing remain required.

## 2. Frontend Implementation

### Authentication and session handling

Implemented:

- Student login
- Student registration
- Forgot-password screen
- Separate administrator login
- Persistent Supabase session storage
- Automatic session restoration
- Auth state subscriptions
- Student/admin route guards
- Logout from the student profile screen

Relevant files:

- `frontend/app/(auth)/login.tsx`
- `frontend/app/(auth)/register.tsx`
- `frontend/app/(auth)/forgot-password.tsx`
- `frontend/app/(auth)/admin-login.tsx`
- `frontend/hooks/useSession.tsx`
- `frontend/services/auth.service.ts`
- `frontend/services/supabase.ts`

The dashboard and route layouts now load the authenticated profile instead of using a random or hardcoded student name.

### Student screens

Implemented:

- Dashboard
- Scholarship discovery
- Applications
- Documents
- Profile
- Chatbot
- Bottom-tab navigation

Relevant files:

- `frontend/app/(student)/index.tsx`
- `frontend/app/(student)/discover.tsx`
- `frontend/app/(student)/applications.tsx`
- `frontend/app/(student)/documents.tsx`
- `frontend/app/(student)/profile.tsx`
- `frontend/app/(student)/chatbot.tsx`

### Profile management

The profile screen is connected to `profiles` and `student_details` and supports:

- Full name
- Phone
- Gender:
  - Female
  - Male
  - Transgender
  - Prefer not to say
  - Other
- Institution
- Degree
- CGPA
- Annual family income

The student dashboard calculates a basic profile-completion percentage from these fields.

### Scholarship discovery

Discovery now loads active scholarships from Supabase. It supports:

- Name search
- Category filters
- Database loading and error states
- Gender-aware rule eligibility checks
- Database application draft creation
- Duplicate prevention through the `(student_id, scholarship_id)` uniqueness constraint

It no longer uses the original mock scholarship array as the primary discovery data source.

### Applications

The applications screen loads actual applications with scholarship names and amounts. Draft applications can be submitted and receive:

- `Submitted` status
- Submission timestamp
- Submitted snapshot

### Documents

The document screen is connected to private Supabase Storage:

- PDF/JPG/PNG selection
- Upload to `student-documents`
- Metadata insertion into `student_documents`
- Signed preview URLs
- Document deletion from Storage and PostgreSQL
- Verification status display

### Chatbot

The chatbot screen is connected to the Express backend:

- Authenticated chat requests
- Backend JWT validation
- Chat history retrieval
- Clear chat
- Loading and error states
- Source list support

The frontend no longer depends on the original local demo answers.

### Admin screens

The admin interface includes:

- Database-derived dashboard counts
- Scholarship list, search, add, edit, activate/deactivate, and delete
- Application list
- Request-document status
- Approve status
- Reject status with a rejection reason
- Role guard preventing students from entering admin routes

## 3. Backend Implementation

Relevant files:

- `backend/src/index.ts`
- `backend/supabase/migrations/001_initial_schema.sql`
- `backend/supabase/migrations/002_auth_profile_trigger.sql`
- `backend/supabase/migrations/003_scholarship_gender_and_history.sql`
- `backend/supabase/seed.sql`
- `backend/supabase/functions/scholarship-chat/index.ts`

### Express endpoints

The backend implements:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Service health |
| GET | `/scholarships` | Active scholarship records |
| GET | `/admin/stats` | Database-derived admin counts |
| POST | `/chat` | Authenticated RAG chatbot request |
| GET | `/chat/history` | Authenticated chat history |
| DELETE | `/chat/history` | Clear authenticated chat history |
| POST | `/recommendations` | Authenticated recommendation proxy |

The Express chatbot and recommendation endpoints retrieve the JWT from the Authorization header and validate it through Supabase.

Private Supabase credentials remain in backend environment variables. They are not referenced by the frontend.

## 4. Supabase Database

### Tables

The initial migration creates:

- `profiles`
- `student_details`
- `scholarships`
- `student_documents`
- `applications`
- `application_documents`
- `saved_scholarships`
- `chatbot_messages`
- `notifications`

Migration 003 additionally creates:

- `application_status_history`
- `document_verification_results`

### Security

The migrations enable RLS on user and application data. Policies separate student ownership from administrator access.

The private `student-documents` storage bucket and storage path policy are included.

Admin promotion must be performed outside public registration.

### Migration status

Migration files are now intended to be rerunnable:

1. `001_initial_schema.sql`
   - Creates enum types and core tables.
   - Drops and recreates project RLS policies.
   - Uses conditional enum creation.

2. `002_auth_profile_trigger.sql`
   - Adds the gender column.
   - Creates a trigger for future `auth.users` registrations.
   - Backfills existing authentication users into `profiles`.
   - Creates missing `student_details` rows.

3. `003_scholarship_gender_and_history.sql`
   - Adds gender eligibility and scholarship verification fields.
   - Adds application history.
   - Adds document verification results.

4. `seed.sql`
   - Contains the curated seed set.
   - Uses UPSERT behavior and should not delete existing scholarship records.

The exact migration order is:

```text
001_initial_schema.sql
002_auth_profile_trigger.sql
003_scholarship_gender_and_history.sql
seed.sql
```

## 5. Authentication and Existing-User Repair

The auth trigger only runs for new authentication users. Existing users such as a user already present before migration 002 require a backfill.

Migration 002 now includes the backfill:

```sql
insert into public.profiles (id, full_name, email, role)
select ...
on conflict (id) do update ...

insert into public.student_details (student_id)
select au.id
from auth.users au
on conflict (student_id) do nothing;
```

Existing profile roles are not changed by the backfill.

### Administrator setup

For `pazhanivel680@gmail.com`, create or verify the Supabase Auth user, run migrations 001-003, and promote the profile:

```sql
update public.profiles
set role = 'admin', updated_at = now()
where email = 'pazhanivel680@gmail.com';
```

Verify:

```sql
select
  au.id,
  au.email,
  au.email_confirmed_at,
  p.full_name,
  p.role
from auth.users au
left join public.profiles p on p.id = au.id
where au.email = 'pazhanivel680@gmail.com';
```

Expected result:

- `email_confirmed_at` is populated if email confirmation is complete.
- `full_name` is populated.
- `role` is `admin`.

## 6. Gender and Eligibility

Gender eligibility is stored on scholarship records using:

- `All genders`
- `Women only`
- `Men only`
- `Transgender-specific`
- `Other officially defined eligibility`

Student gender choices are stored in `student_details.gender`.

The rule-based eligibility engine:

- Marks a women-only scholarship as passed for a female student.
- Marks it ineligible for a male student.
- Treats missing or `Prefer not to say` gender as incomplete rather than eligible.
- Applies no gender requirement for all-gender scholarships.

The FastAPI recommender repeats mandatory gender filtering and excludes gender-ineligible scholarships from ranked results.

The recommender is transparent and rule-based. It is not a trained machine learning model.

## 7. Scholarship Seed

The seed script contains a curated Indian scholarship collection and uses official/public provider URLs where available.

Unverified or unavailable fields are stored as null or date-not-verified instead of invented values.

Key seed fields include:

- Name and provider
- Category and scholarship type
- Award amount
- Minimum CGPA
- Maximum family income
- Gender eligibility
- Eligible courses
- Eligible academic years
- Eligible states
- Eligible institutions
- Community criteria
- Disability eligibility
- Required documents
- Opening and deadline dates
- Official source URL
- Official application URL
- Last verified date
- Active status
- Seed status

Existing administrator edits are protected for seed records when the seed script is rerun, except seed metadata fields continue to maintain the intended seed behavior.

## 8. Recommendation Integration

The architecture is:

```text
React Native
  -> Express authenticated endpoint
  -> FastAPI recommendation service
  -> Express
  -> React Native
```

The Express `/recommendations` endpoint:

- Validates the student JWT.
- Loads the authenticated profile and student details.
- Loads active scholarships.
- Sends profile and scholarship data to FastAPI.
- Returns ranking and factor explanations.

The student dashboard calls `/recommendations` and refreshes its list on profile/session changes.

## 9. Chatbot Integration

The chatbot uses backend retrieval over:

- Active scholarship records
- The authenticated student's profile and application context where authorized

The backend:

- Validates the JWT.
- Checks that the profile role is `student`.
- Retrieves authorized Supabase context.
- Sends context to Gemini from the server.
- Returns answer, scholarship names, and source URLs.
- Persists user and assistant messages only for the authenticated student.

Gemini credentials remain server-side.

## 10. Verification Completed

| Check | Result |
|---|---|
| Frontend TypeScript compilation | Passed |
| Backend TypeScript build | Passed |
| ML Python syntax compilation | Passed |
| Express health endpoint | Passed |
| ML health endpoint | Passed |
| Expo Metro/web response | Passed |
| Expo dependency compatibility | Passed |
| Women-only recommendation filtering | Passed |

The ML gender test confirmed that a male student was excluded from a women-only recommendation and only a gender-neutral scholarship was returned.

## 11. Known Remaining Work

The following work still requires live Supabase and runtime testing:

1. Deploy migrations and seed data.
2. Backfill existing auth users.
3. Promote the real admin account.
4. Test student registration from a clean account.
5. Test login session restoration after app restart.
6. Test role guards with real student and admin sessions.
7. Test RLS with separate student and admin sessions.
8. Test Storage signed URLs and private document access.
9. Test document replacement and verification.
10. Test application document attachment and submit behavior.
11. Test application status-history writes.
12. Test admin application review for real rows.
13. Test scholarship CRUD through the real database.
14. Test saved scholarships and notifications.
15. Test Gemini chatbot with a real API key.
16. Test Express-to-FastAPI networking on a phone.
17. Add automated test suites.
18. Add more complete admin student management and analytics.

## 12. Known Source-Level Risks

- RLS operations should be tested with real authenticated sessions; SQL Editor execution can hide permission issues.
- Some frontend Supabase queries assume migration 003 columns already exist.
- The profile session guard can block access until `profiles` and `student_details` rows exist.
- The backend currently uses the Supabase service-role client for some operations and must remain server-side.
- The backend chat fallback does not call Gemini when no key is configured.
- The seed script contains 15 curated entries, but every live deadline and award must still be verified from the official source before production use.
- Admin application review should add status-history records and enforce a server-side transition workflow.
- ML and Express services must be reachable on the phone/network where required.

## 13. Environment and Running

Frontend:

```powershell
cd D:\Hack\frontend
npx expo start --clear
```

Backend:

```powershell
cd D:\Hack\backend
npm run dev
```

ML:

```powershell
cd D:\Hack\ml
.\venv\Scripts\Activate.ps1
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

## 14. Overall Assessment

ScholarAI now has a substantial MVP implementation beyond static mock screens:

- Real Supabase authentication and profile architecture
- Role-separated login and route guards
- Database-backed discovery and admin CRUD
- Private document storage
- Database-backed applications
- Gender-aware eligibility and recommendation filtering
- Authenticated Gemini chat history
- Express-to-FastAPI recommendation integration

The next milestone is successful Supabase deployment and live end-to-end testing from real student and administrator accounts.
