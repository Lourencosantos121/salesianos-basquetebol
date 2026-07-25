import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Team = { id: string; nome: string; escalao: string; epoca: string };

export function useTeams() {
  const [teams, setTeams] = useState<Team[]>([]);
  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from("teams").select("id, nome, escalao, epoca").order("nome");
      setTeams((data ?? []) as Team[]);
    })();
  }, []);
  return teams;
}