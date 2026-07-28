-- Grant administrators explicit staff-like privileges and update RLS policies for user management.

CREATE OR REPLACE FUNCTION public.is_staff(_user_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id
    AND role IN ('administrador','coordenador','diretor_tecnico'));
$$;

CREATE OR REPLACE FUNCTION public.can_access_team(_user_id UUID, _team_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_staff(_user_id) OR public.is_team_coach(_user_id, _team_id);
$$;

ALTER POLICY "roles_manage_coord" ON public.user_roles
  USING (public.has_role(auth.uid(), 'coordenador') OR public.has_role(auth.uid(), 'administrador'))
  WITH CHECK (public.has_role(auth.uid(), 'coordenador') OR public.has_role(auth.uid(), 'administrador'));

ALTER POLICY "profiles_update_own_or_coord" ON public.profiles
  USING (auth.uid() = id OR public.is_staff(auth.uid()));

ALTER POLICY "profiles_delete_coord" ON public.profiles
  USING (public.is_staff(auth.uid()));
