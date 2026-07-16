-- Create articles table
CREATE TABLE IF NOT EXISTS public.articles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    icon TEXT DEFAULT 'fa-solid fa-file-medical',
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create doctors table
CREATE TABLE IF NOT EXISTS public.doctors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    hospital TEXT NOT NULL,
    contact TEXT,
    image TEXT,
    auth_id UUID,
    visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS auth_id UUID;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS visible BOOLEAN DEFAULT true;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS image TEXT;

-- Create hospitals table
CREATE TABLE IF NOT EXISTS public.hospitals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    location TEXT NOT NULL,
    details TEXT,
    image TEXT,
    hotline TEXT,
    visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.hospitals ADD COLUMN IF NOT EXISTS visible BOOLEAN DEFAULT true;
ALTER TABLE public.hospitals ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE public.hospitals ADD COLUMN IF NOT EXISTS hotline TEXT;

-- Create stories table
CREATE TABLE IF NOT EXISTS public.stories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    author_name TEXT NOT NULL,
    content TEXT NOT NULL,
    condition TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create video settings table
CREATE TABLE IF NOT EXISTS public.video_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    youtube_url TEXT NOT NULL DEFAULT 'https://www.youtube.com/watch?v=kYJv-Yn4eYc',
    title TEXT DEFAULT 'Hope and Healing Journey',
    description TEXT DEFAULT 'Real recovery stories show that you are not alone in your journey. Modern treatments and early detections are changing lives every day.',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS (Row Level Security)
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.video_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access to all
DROP POLICY IF EXISTS "Allow public read access on articles" ON public.articles;
DROP POLICY IF EXISTS "Allow public read access on doctors" ON public.doctors;
DROP POLICY IF EXISTS "Allow public read access on hospitals" ON public.hospitals;
DROP POLICY IF EXISTS "Allow public read access on stories" ON public.stories;
DROP POLICY IF EXISTS "Allow public read access on video_settings" ON public.video_settings;

CREATE POLICY "Allow public read access on articles" ON public.articles FOR SELECT USING (true);
CREATE POLICY "Allow public read access on doctors" ON public.doctors FOR SELECT USING (true);
CREATE POLICY "Allow public read access on hospitals" ON public.hospitals FOR SELECT USING (true);
CREATE POLICY "Allow public read access on stories" ON public.stories FOR SELECT USING (true);
CREATE POLICY "Allow public read access on video_settings" ON public.video_settings FOR SELECT USING (true);

-- Function to check if a user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop old insecure policies if they exist
DROP POLICY IF EXISTS "Allow auth to all articles" ON public.articles;
DROP POLICY IF EXISTS "Allow auth to all doctors" ON public.doctors;
DROP POLICY IF EXISTS "Allow auth to all hospitals" ON public.hospitals;
DROP POLICY IF EXISTS "Allow auth to all stories" ON public.stories;

-- Drop the new secure policies just in case they are re-running the script
DROP POLICY IF EXISTS "Admins can manage articles" ON public.articles;
DROP POLICY IF EXISTS "Admins can manage doctors" ON public.doctors;
DROP POLICY IF EXISTS "Admins can manage hospitals" ON public.hospitals;
DROP POLICY IF EXISTS "Admins can manage stories" ON public.stories;
DROP POLICY IF EXISTS "Admins can manage video_settings" ON public.video_settings;

-- Allow ONLY admins to insert/update/delete.
CREATE POLICY "Admins can manage articles" ON public.articles FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage doctors" ON public.doctors FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage hospitals" ON public.hospitals FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage stories" ON public.stories FOR ALL USING (public.is_admin());
CREATE POLICY "Admins can manage video_settings" ON public.video_settings FOR ALL USING (public.is_admin());




-- Allow anyone to submit stories (status defaults to pending)
DROP POLICY IF EXISTS "Allow public insert on stories" ON public.stories;
CREATE POLICY "Allow public insert on stories" ON public.stories FOR INSERT WITH CHECK (true);

-- Insert some mock data
INSERT INTO public.articles (title, content, icon, category) VALUES 
('Fibroids & Cysts', 'Learn about the most common non-cancerous growths, their symptoms, and treatment options.', 'fa-solid fa-virus', 'Awareness'),
('Endometriosis', 'Understanding the pain, heavy periods, and how to manage endometriosis effectively.', 'fa-solid fa-droplet', 'Awareness'),
('Lifestyle & Diet Tips', 'Discover foods and habits that promote a healthy uterus and balance hormones.', 'fa-solid fa-apple-whole', 'Health Tips');

INSERT INTO public.doctors (name, specialty, hospital) VALUES 
('Dr. Farhana Rahman', 'Gynecologist', 'Dhaka Medical College Hospital'),
('Dr. Salma Begum', 'Uterine Surgery', 'Square Hospitals, Dhaka');

INSERT INTO public.hospitals (name, location, details) VALUES 
('Apollo Hospitals', 'Dhaka', '24/7 Maternity & Emergency');

INSERT INTO public.stories (author_name, content, condition, status) VALUES 
('Ayesha Begum', 'I ignored my heavy periods for years due to embarrassment. Finding the right doctor through this platform saved my life. Early detection is key!', 'Fibroid Survivor', 'approved'),
('Nusrat Jahan', 'The health tips and diet changes recommended here helped me manage my endometriosis pain significantly. I feel so much more confident now.', 'Endometriosis Warrior', 'approved'),
('Farhana Akter', 'After months of pelvic discomfort, I read the symptoms list here and went for a check-up. The cyst was removed laparoscopically and I recovered fully within a month!', 'Ovarian Cyst Recovery', 'approved'),
('Sadia Islam', 'I suffered from debilitating pelvic pain and heavy bleeding for over five years, being told it was just normal period pain. After discovering the awareness guides here and visiting the recommended specialist, I was diagnosed with adenomyosis. With the right treatment and lifestyle modifications, I have my life back!', 'Adenomyosis Fighter', 'approved');

-- =========================================================================
-- BLOOD DONATION SYSTEM SCHEMA
-- =========================================================================

-- Create donors table
CREATE TABLE IF NOT EXISTS public.donors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    blood_group TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    last_donation_date DATE,
    is_available BOOLEAN DEFAULT true,
    is_approved BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create donation requests table
CREATE TABLE IF NOT EXISTS public.donation_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    full_name TEXT NOT NULL,
    mobile_number TEXT NOT NULL,
    description TEXT NOT NULL,
    is_approved BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_requests ENABLE ROW LEVEL SECURITY;

-- Allow public read access to approved donors and approved requests
DROP POLICY IF EXISTS "Allow public read access on donors" ON public.donors;
CREATE POLICY "Allow public read access on donors" ON public.donors FOR SELECT USING (is_approved = true);

DROP POLICY IF EXISTS "Allow public read access on donation_requests" ON public.donation_requests;
CREATE POLICY "Allow public read access on donation_requests" ON public.donation_requests FOR SELECT USING (is_approved = true);

-- Allow public insert on donors (is_approved defaults to false)
DROP POLICY IF EXISTS "Allow public insert on donors" ON public.donors;
CREATE POLICY "Allow public insert on donors" ON public.donors FOR INSERT WITH CHECK (true);

-- Allow public insert on donation_requests (is_approved defaults to false)
DROP POLICY IF EXISTS "Allow public insert on donation_requests" ON public.donation_requests;
CREATE POLICY "Allow public insert on donation_requests" ON public.donation_requests FOR INSERT WITH CHECK (true);

-- Allow admins full access
DROP POLICY IF EXISTS "Admins can manage donors" ON public.donors;
CREATE POLICY "Admins can manage donors" ON public.donors FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can manage donation_requests" ON public.donation_requests;
CREATE POLICY "Admins can manage donation_requests" ON public.donation_requests FOR ALL USING (public.is_admin());

-- Insert some mock donors (A few approved, a few pending approval)
INSERT INTO public.donors (name, age, gender, blood_group, phone, address, last_donation_date, is_available, is_approved) VALUES
('Rahima Khatun', 24, 'Female', 'O+', '+8801711223344', 'Mirpur-10, Dhaka', '2026-02-15', true, true),
('Tania Sultana', 28, 'Female', 'A+', '+8801822334455', 'Dhanmondi, Dhaka', '2026-01-10', true, true),
('Maria Akter', 22, 'Female', 'B+', '+8801933445566', 'Uttara, Dhaka', NULL, true, true),
('Nusrat Sharmin', 26, 'Female', 'AB-', '+8801544556677', 'Gulshan, Dhaka', '2025-11-20', false, true),
('Tasnim Ara', 25, 'Female', 'O-', '+8801655667788', 'Banani, Dhaka', NULL, true, false),
('Fatima Zohra', 30, 'Female', 'A-', '+8801766778899', 'Mohammadpur, Dhaka', '2026-03-01', true, false);

-- Insert some mock donation requests (A few approved, a few pending approval)
INSERT INTO public.donation_requests (full_name, mobile_number, description, is_approved) VALUES
('Jahanara Begum', '+8801711229988', 'Urgent need of O+ blood for major uterine fibroid removal surgery at Dhaka Medical College Hospital tomorrow morning.', true),
('Karima Begum', '+8801822339988', 'Need A+ blood for a blood transfusion post-hysterectomy due to severe anemia. Squares Hospital, Dhaka.', true),
('Rina Paul', '+8801933449988', 'Emergency B+ blood requested for severe hemorrhage treatment during surgery. Enam Medical College, Savar.', false);

-- Seed default video settings if not present
INSERT INTO public.video_settings (id, youtube_url, title, description)
VALUES (1, 'https://www.youtube.com/watch?v=kYJv-Yn4eYc', 'Hope and Healing Journey', 'Real recovery stories show that you are not alone in your journey. Modern treatments and early detections are changing lives every day.')
ON CONFLICT (id) DO NOTHING;

