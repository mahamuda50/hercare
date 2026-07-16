-- Her care - Migration 002: Appointments and Doctor details

-- 1. Add fields to doctors if they don't exist
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS bio TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS availability TEXT DEFAULT 'Mon-Fri: 9am - 5pm';
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS image TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS contact TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS login_email TEXT;
ALTER TABLE public.doctors ADD COLUMN IF NOT EXISTS login_password TEXT DEFAULT 'doctor123';



-- 5. Policies for doctors table (allow doctors to manage/update their own profile)
DROP POLICY IF EXISTS "Doctors can update own profile" ON public.doctors;
CREATE POLICY "Doctors can update own profile" 
  ON public.doctors 
  FOR UPDATE 
  USING (auth_id = auth.uid() OR auth_id IS NULL) 
  WITH CHECK (auth_id = auth.uid());
