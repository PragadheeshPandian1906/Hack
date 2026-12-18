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
2. Run `backend/supabase/migrations/001_initial_schema.sql` in the Supabase SQL editor.
3. Optionally run `backend/supabase/seed.sql`.
4. Copy the project URL and anon key into `frontend/.env`.
5. Add server secrets to `backend/.env`; never place the service-role or Gemini key in the frontend.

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
