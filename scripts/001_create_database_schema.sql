-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  date_of_birth DATE,
  diagnosis_type TEXT CHECK (diagnosis_type IN ('crohns', 'colitis', 'both')),
  diagnosis_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Symptom tracking
CREATE TABLE IF NOT EXISTS public.symptom_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  pain_level INTEGER CHECK (pain_level >= 0 AND pain_level <= 10),
  bowel_movements INTEGER,
  blood_present BOOLEAN,
  fatigue_level INTEGER CHECK (fatigue_level >= 0 AND fatigue_level <= 10),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Diet tracking with color system (Green/Yellow/White)
CREATE TABLE IF NOT EXISTS public.diet_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  log_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  meal_type TEXT CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
  food_items TEXT NOT NULL,
  diet_color TEXT CHECK (diet_color IN ('green', 'yellow', 'white')),
  reaction TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Medication and infusion tracking
CREATE TABLE IF NOT EXISTS public.medications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  medication_name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  infusion_schedule_days INTEGER, -- e.g., 56 for every 8 weeks
  last_infusion_date DATE,
  next_infusion_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Lab results and inflammatory markers
CREATE TABLE IF NOT EXISTS public.lab_results (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  test_date DATE NOT NULL,
  crp_level DECIMAL(10, 2), -- C-Reactive Protein
  fecal_calprotectin DECIMAL(10, 2),
  hemoglobin DECIMAL(10, 2),
  esr DECIMAL(10, 2), -- Erythrocyte Sedimentation Rate
  albumin DECIMAL(10, 2),
  white_blood_cell_count DECIMAL(10, 2),
  notes TEXT,
  uploaded_file_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Food tolerance tracking
CREATE TABLE IF NOT EXISTS public.food_tolerances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  food_name TEXT NOT NULL,
  tolerance_level TEXT CHECK (tolerance_level IN ('safe', 'caution', 'avoid')),
  notes TEXT,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- Community forum posts
CREATE TABLE IF NOT EXISTS public.forum_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT CHECK (category IN ('general', 'diet', 'medication', 'surgery', 'coping', 'travel')),
  is_moderated BOOLEAN DEFAULT FALSE,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Forum comments
CREATE TABLE IF NOT EXISTS public.forum_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID NOT NULL REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_tolerances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.forum_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for symptom_logs
CREATE POLICY "Users can view their own symptom logs" ON public.symptom_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own symptom logs" ON public.symptom_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own symptom logs" ON public.symptom_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own symptom logs" ON public.symptom_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for diet_logs
CREATE POLICY "Users can view their own diet logs" ON public.diet_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own diet logs" ON public.diet_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own diet logs" ON public.diet_logs
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own diet logs" ON public.diet_logs
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for medications
CREATE POLICY "Users can view their own medications" ON public.medications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own medications" ON public.medications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own medications" ON public.medications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own medications" ON public.medications
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for lab_results
CREATE POLICY "Users can view their own lab results" ON public.lab_results
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own lab results" ON public.lab_results
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own lab results" ON public.lab_results
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own lab results" ON public.lab_results
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for food_tolerances
CREATE POLICY "Users can view their own food tolerances" ON public.food_tolerances
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own food tolerances" ON public.food_tolerances
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own food tolerances" ON public.food_tolerances
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own food tolerances" ON public.food_tolerances
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for forum_posts (public read, users can manage own)
CREATE POLICY "Anyone can view approved forum posts" ON public.forum_posts
  FOR SELECT USING (is_approved = TRUE);

CREATE POLICY "Users can insert their own forum posts" ON public.forum_posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own forum posts" ON public.forum_posts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own forum posts" ON public.forum_posts
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for forum_comments
CREATE POLICY "Anyone can view approved comments" ON public.forum_comments
  FOR SELECT USING (is_approved = TRUE);

CREATE POLICY "Users can insert their own comments" ON public.forum_comments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments" ON public.forum_comments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments" ON public.forum_comments
  FOR DELETE USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_symptom_logs_user_date ON public.symptom_logs(user_id, log_date DESC);
CREATE INDEX idx_diet_logs_user_date ON public.diet_logs(user_id, log_date DESC);
CREATE INDEX idx_lab_results_user_date ON public.lab_results(user_id, test_date DESC);
CREATE INDEX idx_forum_posts_category ON public.forum_posts(category);
CREATE INDEX idx_forum_comments_post ON public.forum_comments(post_id);
