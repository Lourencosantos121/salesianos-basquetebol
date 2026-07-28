import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/use-current-user";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";

export const Route = createFileRoute("/_authenticated/treinos")({
  head: () => ({ meta: [{ title: "Treinos — Salesianos" }] }),
  component: Treinos,
});

function Treinos() {
  const { isAdmin, isStaff, teamIds } = useCurrentUser();
  const [rows, setRows] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, { total: number; presente: number; lesao: number }>>({});

  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("training_sessions")
        .select("id, objetivos, conteudos, observacoes, events:event_id(titulo, starts_at, team_id, teams(nome))")
        .order("events.starts_at", { ascending: false });
      const sessions = (data ?? []) as any[];
      const visible = isAdmin || isStaff
        ? sessions
        : sessions.filter((session) => teamIds.includes(session.events?.team_id));
      setRows(visible);

      const ids = visible.map((session) => session.id).filter(Boolean);
      if (ids.length === 0) {
        setAttendance({});
        return;
      }
      const { data: attendanceRows } = await supabase
        .from("attendance")
        .select("training_session_id, status")
        .in("training_session_id", ids);
      const counts: Record<string, { total: number; presente: number; lesao: number }> = {};
      for (const row of attendanceRows ?? []) {
        const sessionId = (row as any).training_session_id as string;
        const status = (row as any).status as string;
        const current = counts[sessionId] ?? { total: 0, presente: 0, lesao: 0 };
        current.total += 1;
        if (status === "presente") current.presente += 1;
        if (status === "lesionado") current.lesao += 1;
        counts[sessionId] = current;
      }
      setAttendance(counts);
    })();
  }, [isAdmin, isStaff, teamIds.join(",")]);

  return (
    <div>
      <PageHeader title="Treinos" description="Detalhes dos treinos, objetivos e presença" />
      <div className="space-y-3">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Sem planos de treino.</p>}
        {rows.map((t) => {
          const stats = attendance[t.id] ?? { total: 0, presente: 0, lesao: 0 };
          return (
            <Card key={t.id}>
              <CardContent className="p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-3">
                  <div>
                    <div className="font-medium text-lg">{t.events?.titulo ?? "Treino"}</div>
                    <div className="text-xs text-muted-foreground">
                      {t.events?.teams?.nome ?? "Clube"} · {t.events?.starts_at && format(parseISO(t.events.starts_at), "d MMM HH:mm", { locale: pt })}
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <div>{stats.total} registos</div>
                    <div>{stats.presente} presentes</div>
                    {stats.lesao ? <div>{stats.lesao} lesionados</div> : null}
                  </div>
                </div>
                {t.objetivos && <p className="text-sm"><span className="font-medium">Objetivos:</span> {t.objetivos}</p>}
                {t.conteudos && <p className="text-sm mt-2"><span className="font-medium">Conteúdos:</span> {t.conteudos}</p>}
                {t.observacoes && <p className="text-sm mt-2 text-muted-foreground"><span className="font-medium">Observações:</span> {t.observacoes}</p>}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
