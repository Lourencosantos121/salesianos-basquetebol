-- Add email field for the athlete's guardian
ALTER TABLE public.athletes
ADD COLUMN IF NOT EXISTS encarregado_email TEXT;
