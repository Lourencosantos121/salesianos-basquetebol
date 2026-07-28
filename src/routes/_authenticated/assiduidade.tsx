import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/use-current-user";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { useTeams } from "@/lib/teams";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/assiduidade")({
  head: () => ({ meta: [{ title: "Assiduidade — Salesianos" }] }),
  component: Assiduidade,
});

type Status = "presente" | "justificada" | "injustificada" | "lesionado";

type TrainingSession = {
  id: string;
  titulo: string;
  data: string;
};

type Athlete = {
  id: string;
  nome_completo: string;
  numero_atleta: number | null;
};

function Assiduidade() {
  const { isAdmin, isStaff, teamIds } = useCurrentUser();
  const teams = useTeams();
  const [teamId, setTeamId] = useState("");
  const [month, setMonth] = useState(() => format(new Date(), "yyyy-MM"));
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, Status>>({});

  const allowedTeamIds = isAdmin || isStaff ? undefined : teamIds;
  const filteredTeams = teams.filter((team) => !allowedTeamIds || allowedTeamIds.includes(team.id));

  useEffect(() => {
    if (!teamId) {
      setSessions([]);
      setAthletes([]);
      setAttendanceMap({});
      return;
    }
    if (allowedTeamIds && !allowedTeamIds.includes(teamId)) {
      setSessions([]);
      setAthletes([]);
      setAttendanceMap({});
      return;
    }

    const start = new Date(`${month}-01T00:00:00`);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);

    void (async () => {
      const [{ data: sessionData }, { data: athleteData }] = await Promise.all([
        supabase
          .from("training_sessions")
          .select("id, objetivos, data")
          .eq("team_id", teamId)
          .gte("data", start.toISOString())
          .lt("data", end.toISOString())
          .order("data", { ascending: true })
          .limit(20),
        supabase
          .from("athletes")
          .select("id, nome_completo, numero_atleta")
          .eq("team_id", teamId)
          .eq("ativo", true)
          .order("nome_completo"),
      ]);

      const sessionsList = (sessionData ?? [])
        .map((row: any) => ({
          id: row.id,
          titulo: row.objetivos ?? "Treino",
          data: row.data,
        }))
        .slice(0, 20);
      setSessions(sessionsList);
      setAthletes((athleteData ?? []) as Athlete[]);

      const attendanceRows: Record<string, Status> = {};
      if (sessionsList.length > 0) {
        const { data: attendanceData } = await supabase
          .from("attendance")
          .select("athlete_id, training_session_id, status")
          .in("training_session_id", sessionsList.map((session) => session.id));
        (attendanceData ?? []).forEach((item: any) => {
          const key = `${item.athlete_id}-${item.training_session_id}`;
          attendanceRows[key] = item.status;
        });
      }
      setAttendanceMap(attendanceRows);
    })();
  }, [teamId, month, allowedTeamIds]);

  const updateStatus = async (athleteId: string, sessionId: string, status: Status) => {
    if (!teamId || !sessionId) return;
    if (allowedTeamIds && !allowedTeamIds.includes(teamId)) {
      return toast.error("Não tem permissão para registar assiduidade nesta equipa.");
    }

    const key = `${athleteId}-${sessionId}`;
    setAttendanceMap((prev) => ({ ...prev, [key]: status }));

    const { error } = await supabase
      .from("attendance")
      .upsert(
        {
          athlete_id: athleteId,
          training_session_id: sessionId,
          team_id: teamId,
          status,
        },
        { onConflict: "training_session_id,athlete_id" },
      );

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Registo atualizado");
  };

  const athleteStats = useMemo(() => {
    return athletes.map((athlete) => {
      const stats = { presente: 0, justificada: 0, injustificada: 0, lesionado: 0 };
      sessions.forEach((session) => {
        const status = attendanceMap[`${athlete.id}-${session.id}`] ?? "injustificada";
        stats[status] += 1;
      });
      const total = sessions.length;
      const present = stats.presente;
      const percent = total ? Math.round((present / total) * 100) : 0;
      const faltaPct = total ? Math.round(((stats.injustificada + stats.lesionado) / total) * 100) : 0;
      return {
        ...athlete,
        total,
        percent,
        faltaPct,
        stats,
      };
    });
  }, [athletes, attendanceMap, sessions]);

  const averageAttendance = useMemo(() => {
    if (!sessions.length || athletes.length === 0) return 0;
    const totalCells = athletes.length * sessions.length;
    const presentCount = athletes.reduce((sum, athlete) => {
      return (
        sum +
        sessions.reduce((sessionSum, session) => {
          const status = attendanceMap[`${athlete.id}-${session.id}`] ?? "injustificada";
          return sessionSum + (status === "presente" ? 1 : 0);
        }, 0)
      );
    }, 0);
    return Math.round((presentCount / totalCells) * 100);
  }, [athletes, attendanceMap, sessions]);

  const alerts = athleteStats.filter((item) => item.total > 0 && item.faltaPct >= 30).slice(0, 5);

  return (
    <div>
      <PageHeader
        title="Assiduidade"
        description="Registar assiduidade como numa folha de Excel, com estados e percentagens por atleta e equipa."
      />

      <Card className="mb-4">
        <CardContent className="p-4 grid gap-3 md:grid-cols-4">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Equipa</div>
            <Select value={teamId} onValueChange={(value) => setTeamId(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Escolher equipa" />
              </SelectTrigger>
              <SelectContent>
                {filteredTeams.map((team) => (
                  <SelectItem key={team.id} value={team.id}>
                    {team.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Mês</div>
            <Input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            />
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Sessões</div>
            <div className="mt-2 font-semibold">{sessions.length}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Assiduidade média</div>
            <div className="mt-2 font-semibold">{averageAttendance}%</div>
          </div>
        </CardContent>
      </Card>

      {teamId && (
        <div className="grid gap-4 xl:grid-cols-[1fr_320px] mb-4">
          <Card>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Atleta</TableHead>
                    {sessions.map((session) => (
                      <TableHead key={session.id} className="whitespace-nowrap">
                        {format(parseISO(session.data), "d MMM")}
                      </TableHead>
                    ))}
                    <TableHead>Presenças</TableHead>
                    <TableHead>%</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {athleteStats.map((athlete) => (
                    <TableRow key={athlete.id}>
                      <TableCell>{athlete.numero_atleta ? `${athlete.numero_atleta}. ` : ""}{athlete.nome_completo}</TableCell>
                      {sessions.map((session) => {
                        const key = `${athlete.id}-${session.id}`;
                        const value = attendanceMap[key] ?? "injustificada";
                        return (
                          <TableCell key={key}>
                            <Select
                              value={value}
                              onValueChange={(nextValue) => updateStatus(athlete.id, session.id, nextValue as Status)}
                            >
                              <SelectTrigger className="w-[160px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="presente">Presente</SelectItem>
                                <SelectItem value="justificada">Justificada</SelectItem>
                                <SelectItem value="injustificada">Injustificada</SelectItem>
                                <SelectItem value="lesionado">Lesionado</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        );
                      })}
                      <TableCell>{athlete.total}</TableCell>
                      <TableCell>{athlete.percent}%</TableCell>
                    </TableRow>
                  ))}
                  {athleteStats.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4 + sessions.length} className="text-center text-muted-foreground py-8">
                        Seleciona uma equipa para carregar uma tabela de presença.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardContent>
                <div className="text-sm text-muted-foreground uppercase tracking-wide">Ranking de assiduidade</div>
                <div className="mt-3 space-y-2">
                  {athleteStats.slice(0, 5).map((athlete, index) => (
                    <div key={athlete.id} className="flex items-center justify-between">
                      <span>{index + 1}. {athlete.nome_completo}</span>
                      <span className="font-semibold">{athlete.percent}%</span>
                    </div>
                  ))}
                  {athleteStats.length === 0 && <p className="text-sm text-muted-foreground">Sem registos.</p>}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <div className="text-sm text-muted-foreground uppercase tracking-wide">Alertas de baixa assiduidade</div>
                <div className="mt-3 space-y-2">
                  {alerts.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nenhum atleta abaixo de 75%.</p>
                  ) : (
                    alerts.map((athlete) => (
                      <div key={athlete.id} className="flex items-center justify-between">
                        <span>{athlete.nome_completo}</span>
                        <span className="font-semibold text-destructive">{athlete.faltaPct}%</span>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
