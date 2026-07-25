-- Add a dedicated contents field for training sessions
ALTER TABLE public.training_sessions
ADD COLUMN IF NOT EXISTS conteudos TEXT;
