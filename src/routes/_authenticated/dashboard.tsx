import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/lib/page-header";
import { Users, Calendar, Trophy, AlertTriangle, Dumbbell, ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from "recharts";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Salesianos Basquetebol" }] }),
  component: Dashboard,
});

type EventRow = {
  id: string;
  titulo: string;
  tipo: string;
  starts_at: string;
  local: string | null;
  teams: { nome: string } | null;
};

function Dashboard() {
  const [athletes, setAthletes] = useState(0);
  const [teams, setTeams] = useState(0);
  const [nextTrainings, setNextTrainings] = useState<EventRow[]>([]);
  const [nextGames, setNextGames] = useState<EventRow[]>([]);
  const [attendance, setAttendance] = useState<number | null>(null);
  const [alerts, setAlerts] = useState<{ nome: string; taxa: number }[]>([]);
  const [injuries, setInjuries] = useState<{ id: string; descricao: string; athletes: { nome_completo: string; teams: { nome: string } | null } | null }[]>([]);
  const [athletesByTeam, setAthletesByTeam] = useState<{ team: string; count: number }[]>([]);
  const [attendanceByTeam, setAttendanceByTeam] = useState<{ team: string; percent: number }[]>([]);
  const [convocationsCount, setConvocationsCount] = useState(0);
  const [evaluationsCount, setEvaluationsCount] = useState(0);

  useEffect(() => {
    void (async () => {
      const [{ count: a }, { count: t }, ev, att, inj, athletesData, convCount, evalCount] = await Promise.all([
        supabase.from("athletes").select("*", { count: "exact", head: true }).eq("ativo", true),
        supabase.from("teams").select("*", { count: "exact", head: true }),
        supabase
          .from("events")
          .select("id, titulo, tipo, starts_at, local, teams(nome)")
          .gte("starts_at", new Date().toISOString())
          .order("starts_at")
          .limit(20),
        supabase
          .from("attendance")
          .select("status, athlete_id, team_id, athletes(nome_completo)")
          .limit(2000),
        supabase
          .from("injuries")
          .select("id, descricao, data_inicio, athlete_id, athletes:athlete_id(nome_completo, teams(nome))")
          .is("data_fim", null)
          .order("data_inicio", { ascending: true })
          .limit(5),
        supabase
          .from("athletes")
          .select("team_id, teams(nome)")
          .eq("ativo", true),
        supabase.from("game_convocations").select("id", { count: "exact", head: true }),
        supabase.from("athlete_evaluations").select("id", { count: "exact", head: true }),
      ]);

      setAthletes(a ?? 0);
      setTeams(t ?? 0);
      setInjuries((inj.data ?? []) as any);

      const events = (ev.data ?? []) as unknown as EventRow[];
      setNextTrainings(events.filter((e) => e.tipo === "treino").slice(0, 5));
      setNextGames(events.filter((e) => e.tipo === "jogo").slice(0, 5));

      const athletesRows = (athletesData.data ?? []) as { team_id: string | null; teams: { nome: string } | null }[];
      const teamCounts = new Map<string, number>();
      const teamNames = new Map<string, string>();
      athletesRows.forEach((row) => {
        const teamName = row.teams?.nome ?? "Sem equipa";
        if (row.team_id) teamNames.set(row.team_id, teamName);
        teamCounts.set(teamName, (teamCounts.get(teamName) ?? 0) + 1);
      });
      setAthletesByTeam([...teamCounts.entries()].map(([team, count]) => ({ team, count })));

      const rows = (att.data ?? []) as {
        status: string;
        athlete_id: string;
        team_id: string | null;
        athletes: { nome_completo: string } | null;
      }[];
      if (rows.length) {
        const total = rows.length;
        const present = rows.filter((r) => r.status === "presente").length;
        setAttendance(Math.round((present / total) * 100));
        const byAth = new Map<string, { nome: string; total: number; falta: number }>();
        const byTeam = new Map<string, { total: number; presente: number }>();
        rows.forEach((r) => {
          const cur = byAth.get(r.athlete_id) ?? {
            nome: r.athletes?.nome_completo ?? "—",
            total: 0,
            falta: 0,
          };
          cur.total++;
          if (r.status === "injustificada") cur.falta++;
          byAth.set(r.athlete_id, cur);

          const teamKey = r.team_id ?? "Sem equipa";
          const teamCurrent = byTeam.get(teamKey) ?? { total: 0, presente: 0 };
          teamCurrent.total++;
          if (r.status === "presente") teamCurrent.presente++;
          byTeam.set(teamKey, teamCurrent);
        });
        setAttendanceByTeam(
          [...byTeam.entries()].map(([teamId, data]) => ({
            team: teamNames.get(teamId) ?? teamId ?? "Sem equipa",
            percent: data.total ? Math.round((data.presente / data.total) * 100) : 0,
          })),
        );
        setConvocationsCount(convCount.count ?? 0);
        setEvaluationsCount(evalCount.count ?? 0);
        const flagged = [...byAth.values()]
          .filter((v) => v.total >= 3 && v.falta / v.total >= 0.3)
          .map((v) => ({ nome: v.nome, taxa: Math.round((v.falta / v.total) * 100) }))
          .sort((a, b) => b.taxa - a.taxa)
          .slice(0, 5);
        setAlerts(flagged);
      } else {
        setAttendance(0);
        setAttendanceByTeam([]);
        setConvocationsCount(convCount.count ?? 0);
        setEvaluationsCount(evalCount.count ?? 0);
      }
    })();
  }, []);

  return (
    <div>
      <PageHeader title="Dashboard" description="Visão geral do clube" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <Kpi label="Atletas ativos" value={athletes} icon={<Users className="h-5 w-5" />} />
        <Kpi label="Equipas" value={teams} icon={<Trophy className="h-5 w-5" />} />
        <Kpi
          label="Assiduidade média"
          value={attendance === null ? "—" : `${attendance}%`}
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
        <Kpi
          label="Alertas de faltas"
          value={alerts.length}
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <EventList
          title="Próximos treinos"
          icon={<Dumbbell className="h-4 w-4" />}
          rows={nextTrainings}
        />
        <EventList
          title="Próximos jogos"
          icon={<Trophy className="h-4 w-4" />}
          rows={nextGames}
        />
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Atletas com faltas frequentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {alerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem alertas.</p>
            ) : (
              <ul className="space-y-2">
                {alerts.map((a, i) => (
                  <li key={i} className="flex justify-between text-sm">
                    <span>{a.nome}</span>
                    <Badge variant="destructive">{a.taxa}% faltas</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Distribuição de atletas por escalão</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {athletesByTeam.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados suficientes.</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer>
                  <BarChart data={athletesByTeam} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="team" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#2563eb" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assiduidade por equipa</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {attendanceByTeam.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem dados suficientes.</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer>
                  <BarChart data={attendanceByTeam} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="team" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} unit="%" />
                    <Tooltip formatter={(value: number) => `${value}%`} />
                    <Bar dataKey="percent" fill="#10b981">
                      {attendanceByTeam.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.percent < 70 ? "#ef4444" : "#10b981"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Atletas lesionados</CardTitle>
          </CardHeader>
          <CardContent>
            {injuries.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem lesões ativas no momento.</p>
            ) : (
              <ul className="space-y-2">
                {injuries.map((injury) => (
                  <li key={injury.id} className="rounded-lg border border-border p-3">
                    <div className="font-medium">{injury.athletes?.nome_completo ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{injury.athletes?.teams?.nome ?? "Sem equipa"}</div>
                    <div className="text-sm mt-1">{injury.descricao}</div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Alertas importantes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border p-3">
                  <div className="text-xs text-muted-foreground uppercase">Assiduidade média</div>
                  <div className="mt-1 text-2xl font-semibold">{attendance === null ? "—" : `${attendance}%`}</div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <div className="text-xs text-muted-foreground uppercase">Equipas</div>
                  <div className="mt-1 text-2xl font-semibold">{teams}</div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <div className="text-xs text-muted-foreground uppercase">Convocações</div>
                  <div className="mt-1 text-2xl font-semibold">{convocationsCount}</div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <div className="text-xs text-muted-foreground uppercase">Avaliações</div>
                  <div className="mt-1 text-2xl font-semibold">{evaluationsCount}</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase">Principais preocupações</div>
                <ul className="mt-2 space-y-2 text-sm">
                  {alerts.length === 0 ? (
                    <li className="text-muted-foreground">Sem preocupações críticas.</li>
                  ) : (
                    alerts.map((alert, index) => (
                      <li key={index} className="flex items-center justify-between rounded-md border border-border p-2">
                        <span>{alert.nome}</span>
                        <span className="font-semibold text-destructive">{alert.taxa}%</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">{label}</div>
            <div className="text-2xl font-bold mt-1">{value}</div>
          </div>
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary grid place-items-center">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EventList({
  title,
  icon,
  rows,
}: {
  title: string;
  icon: React.ReactNode;
  rows: EventRow[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          {icon} {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <EventListInner rows={rows} />
      </CardContent>
    </Card>
  );
}

function EventListInner({ rows }: { rows: EventRow[] }) {
  if (rows.length === 0)
    return <p className="text-sm text-muted-foreground">Sem eventos agendados.</p>;
  return (
    <ul className="divide-y">
      {rows.map((r) => (
        <li key={r.id} className="py-2 flex justify-between gap-3 text-sm">
          <div>
            <div className="font-medium">{r.titulo}</div>
            <div className="text-xs text-muted-foreground">
              {r.teams?.nome ?? "Geral"} · {r.local ?? "—"}
            </div>
          </div>
          <div className="text-xs text-right text-muted-foreground shrink-0">
            {format(new Date(r.starts_at), "d MMM, HH:mm", { locale: pt })}
          </div>
        </li>
      ))}
    </ul>
  );
}