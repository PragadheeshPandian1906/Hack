# ScholarAI

ScholarAI is a mobile-first scholarship eligibility and application platform using:

- `frontend/`: React Native, Expo, TypeScript, Expo Router
- `backend/`: Node.js/Express API, Supabase SQL/RLS/Storage, Gemini Edge Function
- `ml/`: Python/FastAPI transparent weighted recommendation service

## Prerequisites

- Node.js 20+
- Python 3.10+
- Expo Go on Android
- A Supabase project

## 1. Configure Supabase

1. Create a Supabase project.
2. Run the migrations in order:
   - `001_initial_schema.sql`
   - `002_auth_profile_trigger.sql`
   - `003_scholarship_gender_and_history.sql`
3. Run `backend/supabase/seed.sql` once or after scholarship seed updates. It uses idempotent upserts and does not delete existing scholarship records.
4. Copy the project URL and anon key into `frontend/.env`.
5. Add server secrets to `backend/.env`; never place the service-role or Gemini key in the frontend.

### Verify and promote the administrator

Create `pazhanivel680@gmail.com` in Supabase **Authentication → Users → Add user**.
Then verify the account and profile:

```sql
select
  au.id as auth_id,
  au.email,
  au.email_confirmed_at,
  p.full_name,
  p.role
from auth.users au
left join public.profiles p on p.id = au.id
where au.email = 'pazhanivel680@gmail.com';
```

If a profile row exists, promote it securely:

```sql
update public.profiles
set role = 'admin', updated_at = now()
where email = 'pazhanivel680@gmail.com';
```

If no profile row exists, confirm migration `002_auth_profile_trigger.sql` ran successfully, then create the auth user again or use the profile trigger to initialize a new registration.

Create `frontend/.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_BACKEND_URL=http://192.168.1.100:4000
```

Create `backend/.env` from `.env.example`.

## 2. Run the frontend

```powershell
cd D:\Hack\frontend
npm install
npx expo start --clear
```

Scan the terminal QR code with Expo Go. Ensure the Android phone and computer are on the same Wi-Fi. If local connectivity fails:

```powershell
npx expo start --tunnel
```

Without Supabase credentials, the app stays in clearly separated demo mode and login can enter the student experience.

## 3. Run the backend

```powershell
cd D:\Hack\backend
npm install
npm run dev
```

The API is available at `http://localhost:4000`; use your computer LAN IP for a physical phone.

## 4. Run the recommendation service

```powershell
cd D:\Hack\ml
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

Test recommendations at `POST http://localhost:8000/recommend`.

## Security notes

- Admin promotion must be performed manually or by an authorized server-side process.
- The SQL migration uses RLS and private `student-documents` storage.
- The frontend never receives the service-role or Gemini secret.
- Eligibility is rule-based; the recommendation score is profile relevance, not an award probability.
