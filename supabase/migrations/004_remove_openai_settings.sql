-- Her care - Migration 004: Remove OpenAI Chat configuration and setup
DROP FUNCTION IF EXISTS public.save_ai_settings(TEXT, BOOLEAN, TEXT, TEXT, TEXT);
DROP FUNCTION IF EXISTS public.get_ai_settings_status();
DROP TABLE IF EXISTS public.ai_settings CASCADE;
