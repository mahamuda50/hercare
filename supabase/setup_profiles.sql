-- Create a table for public profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT DEFAULT 'user'
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
DROP POLICY IF EXISTS "Users can read their own profile." ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile." ON public.profiles;

CREATE POLICY "Users can read their own profile." ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile." ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile." ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Trigger to automatically create a profile for new users
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
DECLARE
  assigned_role TEXT;
BEGIN
  -- Check if the system passed a role during signup (e.g. 'doctor')
  assigned_role := COALESCE(new.raw_user_meta_data->>'role', 'user');
  
  -- Security: Never allow someone to become an admin via signup
  IF assigned_role = 'admin' THEN
    assigned_role := 'user';
  END IF;

  INSERT INTO public.profiles (id, role)
  VALUES (new.id, assigned_role);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Only create trigger if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
  END IF;
END
$$;

-- IMPORTANT: Run this AFTER creating your admin user in the Auth dashboard.
-- Find your user's UUID in the Auth > Users table and replace the UUID below.
-- If the trigger hasn't run because you created the user before this script, insert manually:
-- INSERT INTO public.profiles (id, role) VALUES ('YOUR-UUID-HERE', 'admin');

-- UPDATE public.profiles SET role = 'admin' WHERE id = 'YOUR-UUID-HERE';
