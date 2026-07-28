-- Grant the authenticated user the administrador role in a safe way.
-- This insert only runs if the user does not already have the administrador role.
INSERT INTO public.user_roles (id, user_id, role)
SELECT '22648079-36cb-456d-9581-74008b5a70eb', '4d7ad4a8f-8d4c-4e4b-95f2-3ef8f9daa142', 'administrador'
WHERE NOT EXISTS (
  SELECT 1
  FROM public.user_roles
  WHERE user_id = '4d7ad4a8f-8d4c-4e4b-95f2-3ef8f9daa142'
    AND role = 'administrador'
);
