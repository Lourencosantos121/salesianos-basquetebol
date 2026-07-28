import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";

export type AppRole = "administrador" | "coordenador" | "treinador" | "diretor_tecnico";

export interface CurrentUser {
  user: User | null;
  roles: AppRole[];
  teamIds: string[];
  loading: boolean;
  isStaff: boolean;
  isCoach: boolean;
  isCoordenador: boolean;
  isAdmin: boolean;
  nome: string;
  canAccessTeam: (teamId?: string | null) => boolean;
  refresh: () => Promise<void>;
}

export function useCurrentUser(): CurrentUser {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [nome, setNome] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    const u = userData.user ?? null;
    setUser(u);
    if (!u) {
      setRoles([]);
      setTeamIds([]);
      setNome("");
      setLoading(false);
      return;
    }
    const [{ data: r }, { data: t }, { data: p }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", u.id),
      supabase.from("team_coaches").select("team_id").eq("user_id", u.id),
      supabase.from("profiles").select("nome").eq("id", u.id).maybeSingle(),
    ]);
    setRoles((r ?? []).map((x: { role: AppRole }) => x.role));
    setTeamIds((t ?? []).map((x: { team_id: string }) => x.team_id));
    setNome(p?.nome ?? u.email ?? "");
    setLoading(false);
  };

  useEffect(() => {
    load();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") load();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const isAdmin = roles.includes("administrador");
  const isCoordenador = roles.includes("coordenador");
  const isCoach = roles.includes("treinador");
  const isStaff = isAdmin || isCoordenador || roles.includes("diretor_tecnico");
  const canAccessTeam = (teamId?: string | null) => {
    if (!teamId) return false;
    return isAdmin || isStaff || teamIds.includes(teamId);
  };

  return { user, roles, teamIds, loading, isStaff, isCoach, isCoordenador, isAdmin, canAccessTeam, nome, refresh: load };
}