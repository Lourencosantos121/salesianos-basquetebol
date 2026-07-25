import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTeams } from "@/lib/teams";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/assiduidade")({
  head: () => ({ meta: [{ title: "Assiduidade — Salesianos" }] }),
  component: Assiduidade,
});

type Status = "presente" | "justificada" | "injustificada" | "lesionado";

function Assiduidade() {
  const teams = useTeams();
  const [teamId, setTeamId] = useState("");
  const [sessions, setSessions] = useState<{ id: string; titulo: string; starts_at: string }[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [athletes, setAthletes] = useState<{ id: string; nome_completo: string; numero_atleta: number | null }[]>([]);
  const [marks, setMarks] = useState<Record<string, Status>>({});
  const [attendanceRows, setAttendanceRows] = useState<
    { athlete_id: string; status: Status; athletes: { nome_completo: string } | null }[]
  >([]);

  useEffect(() => {
    if (!teamId) return;
    void (async () => {
      const { data } = await supabase
        .from("training_sessions")
        .select("id, event_id, events:event_id(titulo, starts_at, team_id)")
        .order("created_at", { ascending: false })
        .limit(50);
      const filtered = (data ?? [])
        .filter((s: any) => s.events && s.events.team_id === teamId)
        .map((s: any) => ({ id: s.id, titulo: s.events.titulo, starts_at: s.events.starts_at }));
      setSessions(filtered);
      setSessionId("");
      setMarks({});
    })();
  }, [teamId]);

  useEffect(() => {
    if (!teamId) return;
    void (async () => {
      const { data } = await supabase
        .from("athletes")
        .select("id, nome_completo, numero_atleta")
        .eq("team_id", teamId)
        .eq("ativo", true)
        .order("nome_completo");
      setAthletes((data ?? []) as any);
      const { data: attendance } = await supabase
        .from("attendance")
        .select("athlete_id, status, athletes:athlete_id(nome_completo)")
        .eq("team_id", teamId);
      setAttendanceRows((attendance ?? []) as any);
    })();
  }, [teamId]);

  useEffect(() => {
    if (!sessionId) return;
    void (async () => {
      const { data } = await supabase.from("attendance").select("athlete_id, status").eq("training_session_id", sessionId);
      const m: Record<string, Status> = {};
      for (const r of data ?? []) m[(r as any).athlete_id] = (r as any).status;
      setMarks(m);
    })();
  }, [sessionId]);

  const teamSummary = useMemo(() => {
    const totals = new Map<
      string,
      {
        nome: string;
        total: number;
        presente: number;
        justificada: number;
        injustificada: number;
        lesionado: number;
      }
    >();

    for (const row of attendanceRows) {
      const athleteId = row.athlete_id;
      const current = totals.get(athleteId) ?? {
        nome: row.athletes?.nome_completo ?? "—",
        total: 0,
        presente: 0,
        justificada: 0,
        injustificada: 0,
        lesionado: 0,
      };
      current.total += 1;
      current[row.status] += 1;
      totals.set(athleteId, current);
    }

    return Array.from(totals.values())
      .map((item) => ({
        ...item,
        pct: item.total ? Math.round((item.presente / item.total) * 100) : 0,
        faltaPct: item.total ? Math.round(((item.injustificada + item.lesionado) / item.total) * 100) : 0,
      }))
      .sort((a, b) => b.pct - a.pct);
  }, [attendanceRows]);

  const averageAttendance = useMemo(() => {
    if (!attendanceRows.length) return 0;
    const present = attendanceRows.filter((row) => row.status === "presente").length;
    return Math.round((present / attendanceRows.length) * 100);
  }, [attendanceRows]);

  const alerts = useMemo(
    () => teamSummary.filter((athlete) => athlete.total >= 3 && athlete.faltaPct >= 30).slice(0, 5),
    [teamSummary],
  );

  const save = async () => {
    if (!sessionId || !teamId) return toast.error("Escolhe equipa e sessão");
    const rows = athletes.map((a) => ({
      training_session_id: sessionId,
      team_id: teamId,
      athlete_id: a.id,
      status: (marks[a.id] ?? "injustificada") as Status,
    }));
    const { error } = await supabase.from("attendance").upsert(rows, { onConflict: "training_session_id,athlete_id" });
    if (error) return toast.error(error.message);
    toast.success("Assiduidade guardada");
  };

  return (
    <div>
      <PageHeader
        title="Assiduidade"
        description="Registar presenças e monitorizar a frequência das equipas"
        actions={<Button onClick={save} disabled={!sessionId}>Guardar</Button>}
      />

      <Card className="mb-4">
        <CardContent className="p-4 grid gap-3 md:grid-cols-3">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Equipa</div>
            <div className="mt-1 font-semibold">{teams.find((t) => t.id === teamId)?.nome ?? "—"}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Assiduidade média</div>
            <div className="mt-1 font-semibold">{averageAttendance}%</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Sessões registadas</div>
            <div className="mt-1 font-semibold">{sessions.length}</div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-4 grid gap-3 md:grid-cols-2">
          <Select
            value={teamId}
            onValueChange={(value) => {
              setTeamId(value);
              setSessionId("");
              setMarks({});
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Escolher equipa" />
            </SelectTrigger>
            <SelectContent>
              {teams.map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sessionId} onValueChange={setSessionId} disabled={!teamId}>
            <SelectTrigger>
              <SelectValue placeholder="Escolher sessão" />
            </SelectTrigger>
            <SelectContent>
              {sessions.map((e) => (
                <SelectItem key={e.id} value={e.id}>
                  {format(parseISO(e.starts_at), "d MMM HH:mm", { locale: pt })} — {e.titulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {teamId && (
        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Atleta</TableHead>
                    <TableHead>Presenças</TableHead>
                    <TableHead>%</TableHead>
                    <TableHead>Alerta</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamSummary.map((athlete) => (
                    <TableRow key={athlete.nome}>
                      <TableCell>{athlete.nome}</TableCell>
                      <TableCell>{athlete.total}</TableCell>
                      <TableCell>{athlete.pct}%</TableCell>
                      <TableCell>{athlete.faltaPct >= 30 ? `${athlete.faltaPct}%` : "—"}</TableCell>
                    </TableRow>
                  ))}
                  {teamSummary.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                        Nenhum registo de assiduidade.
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
                <div className="text-sm text-muted-foreground uppercase tracking-wide">Ranking</div>
                {teamSummary.slice(0, 5).map((athlete, index) => (
                  <div key={athlete.nome} className="flex items-center justify-between py-2 border-b last:border-b-0">
                    <span>{index + 1}. {athlete.nome}</span>
                    <span className="font-semibold">{athlete.pct}%</span>
                  </div>
                ))}
                {teamSummary.length === 0 && <p className="text-sm text-muted-foreground">Sem dados para ranking.</p>}
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <div className="text-sm text-muted-foreground uppercase tracking-wide">Alertas de baixa assiduidade</div>
                {alerts.length === 0 ? (
                  <p className="text-sm text-muted-foreground mt-3">Nenhum atleta com assiduidade baixa.</p>
                ) : (
                  <div className="space-y-2 mt-3">
                    {alerts.map((athlete) => (
                      <div key={athlete.nome} className="flex items-center justify-between">
                        <span>{athlete.nome}</span>
                        <span className="font-semibold">{athlete.faltaPct}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {sessionId && (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Atleta</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {athletes.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.numero_atleta ? `${a.numero_atleta}. ` : ""}{a.nome_completo}</TableCell>
                    <TableCell>
                      <Select value={marks[a.id] ?? "injustificada"} onValueChange={(v) => setMarks((m) => ({ ...m, [a.id]: v as Status }))}>
                        <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="presente">Presente</SelectItem>
                          <SelectItem value="justificada">Justificada</SelectItem>
                          <SelectItem value="injustificada">Injustificada</SelectItem>
                          <SelectItem value="lesionado">Lesionado</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
