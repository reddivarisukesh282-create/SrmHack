CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'company' CHECK (role IN ('doctor', 'company')),
  verification_id TEXT,
  is_verified BOOLEAN DEFAULT false,
  wallet_address TEXT,
  rep_score INTEGER DEFAULT 100,
  rep_completed INTEGER DEFAULT 0,
  rep_rejected INTEGER DEFAULT 0,
  total_earnings TEXT DEFAULT '0',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- TASKS TABLE
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  image_hash TEXT DEFAULT '',
  reward TEXT NOT NULL,
  reward_display TEXT DEFAULT '0',
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in-progress', 'completed', 'cancelled')),
  created_by UUID REFERENCES public.users(id) NOT NULL,
  assigned_to UUID REFERENCES public.users(id),
  on_chain_task_id INTEGER,
  category TEXT DEFAULT 'xray' CHECK (category IN ('xray', 'mri', 'ct-scan', 'ultrasound', 'pathology', 'other')),
  annotation_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ANNOTATIONS TABLE
CREATE TABLE IF NOT EXISTS public.annotations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  doctor_address UUID REFERENCES public.users(id) NOT NULL,
  annotations JSONB DEFAULT '[]'::jsonb,
  annotation_hash TEXT DEFAULT '',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  tx_hash TEXT,
  feedback TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);
