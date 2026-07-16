-- Run in Supabase SQL Editor after creating an admin user in Authentication.
-- Replace the UUID with your user's id from auth.users.

update public.profiles
set role = 'admin'
where id = 'b08fc492-3de0-481b-99c0-c38832f9b4d3';
