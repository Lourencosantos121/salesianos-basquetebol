
-- ===== ENUMS =====
CREATE TYPE public.app_role AS ENUM ('coordenador', 'treinador', 'diretor_tecnico');
CREATE TYPE public.attendance_status AS ENUM ('presente', 'justificada', 'injustificada', 'lesionado');
CREATE TYPE public.event_type AS ENUM ('treino', 'jogo', 'torneio', 'reuniao', 'atividade');
CREATE TYPE public.dominant_hand AS ENUM ('direita', 'esquerda', 'ambidestro');

-- ===== UPDATED_AT HELPER =====
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;$$;

-- ===== PROFILES =====
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL DEFAULT '',
  email TEXT,
  telefone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ===== USER ROLES =====
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id
    AND role IN ('coordenador','diretor_tecnico'));
$$;

-- ===== TEAMS =====
CREATE TABLE public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL UNIQUE,
  escalao TEXT NOT NULL,
  epoca TEXT NOT NULL DEFAULT '2025/2026',
  descricao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.teams TO authenticated;
GRANT ALL ON public.teams TO service_role;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER teams_updated BEFORE UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ===== TEAM COACHES =====
CREATE TABLE public.team_coaches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (team_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.team_coaches TO authenticated;
GRANT ALL ON public.team_coaches TO service_role;
ALTER TABLE public.team_coaches ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_team_coach(_user_id UUID, _team_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.team_coaches WHERE user_id = _user_id AND team_id = _team_id);
$$;

CREATE OR REPLACE FUNCTION public.can_access_team(_user_id UUID, _team_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_staff(_user_id) OR public.is_team_coach(_user_id, _team_id);
$$;

-- ===== ATHLETES =====
CREATE TABLE public.athletes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  nome_completo TEXT NOT NULL,
  foto_url TEXT,
  data_nascimento DATE,
  numero_atleta INT,
  posicao TEXT,
  altura_cm INT,
  peso_kg NUMERIC(5,2),
  mao_dominante public.dominant_hand,
  contacto_atleta TEXT,
  encarregado_nome TEXT,
  encarregado_contacto TEXT,
  email TEXT,
  data_entrada DATE,
  observacoes TEXT,
  estado_medico TEXT,
  alergias TEXT,
  lesoes_atuais TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.athletes TO authenticated;
GRANT ALL ON public.athletes TO service_role;
ALTER TABLE public.athletes ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER athletes_updated BEFORE UPDATE ON public.athletes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_athletes_team ON public.athletes(team_id);

-- ===== EVENTS (calendário central) =====
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
  tipo public.event_type NOT NULL,
  titulo TEXT NOT NULL,
  descricao TEXT,
  local TEXT,
  responsavel TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO authenticated;
GRANT ALL ON public.events TO service_role;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER events_updated BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_events_team ON public.events(team_id);
CREATE INDEX idx_events_starts ON public.events(starts_at);

-- ===== TRAINING SESSIONS =====
CREATE TABLE public.training_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  data TIMESTAMPTZ NOT NULL,
  local TEXT,
  objetivos TEXT,
  observacoes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.training_sessions TO authenticated;
GRANT ALL ON public.training_sessions TO service_role;
ALTER TABLE public.training_sessions ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER training_updated BEFORE UPDATE ON public.training_sessions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_training_team ON public.training_sessions(team_id);

-- ===== GAMES =====
CREATE TABLE public.games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  adversario TEXT NOT NULL,
  data TIMESTAMPTZ NOT NULL,
  local TEXT,
  competicao TEXT,
  resultado_casa INT,
  resultado_fora INT,
  casa_fora TEXT DEFAULT 'casa',
  observacoes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.games TO authenticated;
GRANT ALL ON public.games TO service_role;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER games_updated BEFORE UPDATE ON public.games FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_games_team ON public.games(team_id);

-- ===== GAME CONVOCATIONS =====
CREATE TABLE public.game_convocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  athlete_id UUID NOT NULL REFERENCES public.athletes(id) ON DELETE CASCADE,
  UNIQUE (game_id, athlete_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.game_convocations TO authenticated;
GRANT ALL ON public.game_convocations TO service_role;
ALTER TABLE public.game_convocations ENABLE ROW LEVEL SECURITY;

-- ===== ATTENDANCE =====
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athletes(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  training_session_id UUID REFERENCES public.training_sessions(id) ON DELETE CASCADE,
  game_id UUID REFERENCES public.games(id) ON DELETE CASCADE,
  status public.attendance_status NOT NULL,
  observacoes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_attendance_athlete ON public.attendance(athlete_id);
CREATE INDEX idx_attendance_session ON public.attendance(training_session_id);

-- ===== INJURIES =====
CREATE TABLE public.injuries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID NOT NULL REFERENCES public.athletes(id) ON DELETE CASCADE,
  descricao TEXT NOT NULL,
  data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  data_fim DATE,
  tempo_paragem_dias INT,
  restricoes TEXT,
  observacoes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.injuries TO authenticated;
GRANT ALL ON public.injuries TO service_role;
ALTER TABLE public.injuries ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER injuries_updated BEFORE UPDATE ON public.injuries FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ===== DOCUMENTS =====
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id UUID REFERENCES public.athletes(id) ON DELETE CASCADE,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  tipo TEXT,
  url TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.documents TO authenticated;
GRANT ALL ON public.documents TO service_role;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- ===== TECHNICAL PLANS =====
CREATE TABLE public.technical_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  periodo TEXT NOT NULL,
  data_inicio DATE,
  data_fim DATE,
  objetivos TEXT,
  conteudos_tecnicos TEXT,
  conteudos_taticos TEXT,
  condicao_fisica TEXT,
  observacoes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.technical_plans TO authenticated;
GRANT ALL ON public.technical_plans TO service_role;
ALTER TABLE public.technical_plans ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER plans_updated BEFORE UPDATE ON public.technical_plans FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ===== RLS POLICIES =====

-- profiles: users can see all profiles of authenticated users, edit only own
CREATE POLICY "profiles_select_all" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own_or_coord" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id OR public.has_role(auth.uid(), 'coordenador'));
CREATE POLICY "profiles_delete_coord" ON public.profiles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'coordenador'));

-- user_roles: read authenticated, manage only coordenador
CREATE POLICY "roles_select_auth" ON public.user_roles FOR SELECT TO authenticated USING (true);
CREATE POLICY "roles_manage_coord" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'coordenador'))
  WITH CHECK (public.has_role(auth.uid(), 'coordenador'));

-- teams: all authenticated can read; only staff can manage
CREATE POLICY "teams_select_auth" ON public.teams FOR SELECT TO authenticated USING (true);
CREATE POLICY "teams_manage_staff" ON public.teams FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- team_coaches: read all authenticated; manage staff
CREATE POLICY "coaches_select_auth" ON public.team_coaches FOR SELECT TO authenticated USING (true);
CREATE POLICY "coaches_manage_staff" ON public.team_coaches FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()));

-- athletes: staff full; coach only own teams
CREATE POLICY "athletes_select" ON public.athletes FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id)));
CREATE POLICY "athletes_insert" ON public.athletes FOR INSERT TO authenticated
  WITH CHECK (public.is_staff(auth.uid()) OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id)));
CREATE POLICY "athletes_update" ON public.athletes FOR UPDATE TO authenticated
  USING (public.is_staff(auth.uid()) OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id)));
CREATE POLICY "athletes_delete" ON public.athletes FOR DELETE TO authenticated
  USING (public.is_staff(auth.uid()));

-- events
CREATE POLICY "events_select" ON public.events FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()) OR team_id IS NULL OR public.is_team_coach(auth.uid(), team_id));
CREATE POLICY "events_manage" ON public.events FOR ALL TO authenticated
  USING (public.is_staff(auth.uid()) OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id)))
  WITH CHECK (public.is_staff(auth.uid()) OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id)));

-- training_sessions
CREATE POLICY "training_select" ON public.training_sessions FOR SELECT TO authenticated
  USING (public.can_access_team(auth.uid(), team_id));
CREATE POLICY "training_manage" ON public.training_sessions FOR ALL TO authenticated
  USING (public.can_access_team(auth.uid(), team_id))
  WITH CHECK (public.can_access_team(auth.uid(), team_id));

-- games
CREATE POLICY "games_select" ON public.games FOR SELECT TO authenticated
  USING (public.can_access_team(auth.uid(), team_id));
CREATE POLICY "games_manage" ON public.games FOR ALL TO authenticated
  USING (public.can_access_team(auth.uid(), team_id))
  WITH CHECK (public.can_access_team(auth.uid(), team_id));

-- game_convocations
CREATE POLICY "conv_select" ON public.game_convocations FOR SELECT TO authenticated USING (true);
CREATE POLICY "conv_manage" ON public.game_convocations FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.games g WHERE g.id = game_id AND public.can_access_team(auth.uid(), g.team_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.games g WHERE g.id = game_id AND public.can_access_team(auth.uid(), g.team_id)));

-- attendance
CREATE POLICY "att_select" ON public.attendance FOR SELECT TO authenticated
  USING (public.can_access_team(auth.uid(), team_id));
CREATE POLICY "att_manage" ON public.attendance FOR ALL TO authenticated
  USING (public.can_access_team(auth.uid(), team_id))
  WITH CHECK (public.can_access_team(auth.uid(), team_id));

-- injuries
CREATE POLICY "inj_select" ON public.injuries FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.athletes a WHERE a.id = athlete_id
    AND (public.is_staff(auth.uid()) OR (a.team_id IS NOT NULL AND public.is_team_coach(auth.uid(), a.team_id)))));
CREATE POLICY "inj_manage" ON public.injuries FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.athletes a WHERE a.id = athlete_id
    AND (public.is_staff(auth.uid()) OR (a.team_id IS NOT NULL AND public.is_team_coach(auth.uid(), a.team_id)))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.athletes a WHERE a.id = athlete_id
    AND (public.is_staff(auth.uid()) OR (a.team_id IS NOT NULL AND public.is_team_coach(auth.uid(), a.team_id)))));

-- documents
CREATE POLICY "docs_select" ON public.documents FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid())
    OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id))
    OR (athlete_id IS NOT NULL AND EXISTS (SELECT 1 FROM public.athletes a WHERE a.id = athlete_id
      AND a.team_id IS NOT NULL AND public.is_team_coach(auth.uid(), a.team_id))));
CREATE POLICY "docs_manage" ON public.documents FOR ALL TO authenticated
  USING (public.is_staff(auth.uid())
    OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id)))
  WITH CHECK (public.is_staff(auth.uid())
    OR (team_id IS NOT NULL AND public.is_team_coach(auth.uid(), team_id)));

-- technical_plans
CREATE POLICY "plans_select" ON public.technical_plans FOR SELECT TO authenticated
  USING (public.can_access_team(auth.uid(), team_id));
CREATE POLICY "plans_manage" ON public.technical_plans FOR ALL TO authenticated
  USING (public.can_access_team(auth.uid(), team_id))
  WITH CHECK (public.can_access_team(auth.uid(), team_id));

-- ===== TRIGGER: create profile on signup =====
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nome', split_part(NEW.email, '@', 1)), NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===== BOOTSTRAP: promote first user to coordenador =====
CREATE OR REPLACE FUNCTION public.claim_first_coordenador()
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid UUID := auth.uid();
BEGIN
  IF _uid IS NULL THEN RETURN FALSE; END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'coordenador') THEN
    RETURN FALSE;
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'coordenador')
  ON CONFLICT DO NOTHING;
  RETURN TRUE;
END;$$;

GRANT EXECUTE ON FUNCTION public.claim_first_coordenador() TO authenticated;

-- ===== SEED TEAMS =====
INSERT INTO public.teams (nome, escalao) VALUES
  ('Sub-10', 'Sub-10'),
  ('Sub-12', 'Sub-12'),
  ('Sub-14', 'Sub-14'),
  ('Sub-16', 'Sub-16'),
  ('Sub-18', 'Sub-18')
ON CONFLICT (nome) DO NOTHING;
