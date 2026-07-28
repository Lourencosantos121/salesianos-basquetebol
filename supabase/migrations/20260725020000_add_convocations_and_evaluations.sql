-- Create convocation status and extend game convocations
CREATE TYPE IF NOT EXISTS public.convocation_status AS ENUM ('convocado', 'ausente', 'lesionado');

ALTER TABLE public.game_convocations
  ADD COLUMN IF NOT EXISTS status public.convocation_status NOT NULL DEFAULT 'convocado',
  ADD COLUMN IF NOT EXISTS observacoes TEXT;

-- Athlete evaluations and quarterly performance history
CREATE TABLE IF NOT EXISTS public.athlete_evaluations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athletes(id) ON DELETE CASCADE,
  epoca TEXT NOT NULL,
  data_avaliacao DATE NOT NULL DEFAULT CURRENT_DATE,
  tecnica INT NOT NULL CHECK (tecnica BETWEEN 1 AND 5),
  tatica INT NOT NULL CHECK (tatica BETWEEN 1 AND 5),
  fisica INT NOT NULL CHECK (fisica BETWEEN 1 AND 5),
  atitude INT NOT NULL CHECK (atitude BETWEEN 1 AND 5),
  assiduidade INT NOT NULL CHECK (assiduidade BETWEEN 1 AND 5),
  potencial INT NOT NULL CHECK (potencial BETWEEN 1 AND 5),
  observacoes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.athlete_evaluations TO authenticated;
GRANT ALL ON public.athlete_evaluations TO service_role;
ALTER TABLE public.athlete_evaluations ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_evaluations_athlete ON public.athlete_evaluations(athlete_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_epoca ON public.athlete_evaluations(epoca);

CREATE POLICY IF NOT EXISTS "athlete_evaluations_select" ON public.athlete_evaluations
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.athletes a
      WHERE a.id = athlete_id
        AND (
          public.is_staff(auth.uid())
          OR (a.team_id IS NOT NULL AND public.is_team_coach(auth.uid(), a.team_id))
        )
    )
  );

CREATE POLICY IF NOT EXISTS "athlete_evaluations_manage" ON public.athlete_evaluations
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.athletes a
      WHERE a.id = athlete_id
        AND (
          public.is_staff(auth.uid())
          OR (a.team_id IS NOT NULL AND public.is_team_coach(auth.uid(), a.team_id))
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.athletes a
      WHERE a.id = athlete_id
        AND (
          public.is_staff(auth.uid())
          OR (a.team_id IS NOT NULL AND public.is_team_coach(auth.uid(), a.team_id))
        )
    )
  );
