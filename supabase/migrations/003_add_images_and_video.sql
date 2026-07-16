-- Her care - Migration 003: Images, Hospital Hotlines, and Motivational Video Settings

-- 1. Update doctors table
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS image TEXT;

-- 2. Update hospitals table
ALTER TABLE public.hospitals ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE public.hospitals ADD COLUMN IF NOT EXISTS hotline TEXT;

-- 3. Create video_settings table
CREATE TABLE IF NOT EXISTS public.video_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    youtube_url TEXT NOT NULL DEFAULT 'https://www.youtube.com/watch?v=kYJv-Yn4eYc',
    title TEXT DEFAULT 'Hope and Healing Journey',
    description TEXT DEFAULT 'Real recovery stories show that you are not alone in your journey. Modern treatments and early detections are changing lives every day.',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.video_settings ENABLE ROW LEVEL SECURITY;

-- 5. Drop old policies if they exist
DROP POLICY IF EXISTS "Allow public read access on video_settings" ON public.video_settings;
DROP POLICY IF EXISTS "Admins can manage video_settings" ON public.video_settings;

-- 6. Create policies
CREATE POLICY "Allow public read access on video_settings" ON public.video_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage video_settings" ON public.video_settings FOR ALL USING (public.is_admin());

-- 7. Seed default video settings if not present
INSERT INTO public.video_settings (id, youtube_url, title, description)
VALUES (1, 'https://www.youtube.com/watch?v=kYJv-Yn4eYc', 'Hope and Healing Journey', 'Real recovery stories show that you are not alone in your journey. Modern treatments and early detections are changing lives every day.')
ON CONFLICT (id) DO NOTHING;
