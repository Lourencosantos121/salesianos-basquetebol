import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Role = "administrador" | "coordenador" | "treinador" | "diretor_tecnico";

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase.rpc("is_admin", { _user_id: userId }).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Apenas administradores podem executar esta ação.");
}

export const setUserRolesFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { userId: string; roles: Role[] }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    await context.supabase.from("user_roles").delete().eq("user_id", data.userId);
    if (data.roles.length) {
      const { error } = await context.supabase
        .from("user_roles")
        .insert(data.roles.map((r) => ({ user_id: data.userId, role: r })));
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

export const setUserTeamsFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { userId: string; teamIds: string[] }) => d)
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    await context.supabase.from("team_coaches").delete().eq("user_id", data.userId);
    if (data.teamIds.length) {
      const { error } = await context.supabase
        .from("team_coaches")
        .insert(data.teamIds.map((team_id) => ({ user_id: data.userId, team_id })));
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });