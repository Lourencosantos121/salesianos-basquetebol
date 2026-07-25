import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

export const Route = createFileRoute("/_authenticated/equipas/$id")({
  head: () => ({ meta: [{ title: "Equipa — Salesianos" }] }),
  component: EquipaDetail,
});

function EquipaDetail() {
  const { id } = Route.useParams();
  const [team, setTeam] = useState<{ nome: string; escalao: string; epoca: string } | null>(null);
  const [athletes, setAthletes] = useState<{ id: string; nome_completo: string; numero_atleta: number | null; posicao: string | null }[]>([]);
  const [coaches, setCoaches] = useState<{ profiles: { nome: string; email: string | null } | null }[]>([]);
  const [events, setEvents] = useState<{ id: string; titulo: string; tipo: string; starts_at: string; local: string | null }[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<{ total: number; present: number } | null>(null);
  const [activeInjuries, setActiveInjuries] = useState<number>(0);

  useEffect(() => {
    void (async () => {
      const [{ data: t }, { data: a }, { data: c }, { data: e }, { data: att }] = await Promise.all([
        supabase.from("teams").select("nome, escalao, epoca").eq("id", id).maybeSingle(),
        supabase.from("athletes").select("id, nome_completo, numero_atleta, posicao").eq("team_id", id).order("nome_completo"),
        supabase.from("team_coaches").select("profiles:user_id(nome, email)").eq("team_id", id),
        supabase.from("events").select("id, titulo, tipo, starts_at, local").eq("team_id", id).gte("starts_at", new Date().toISOString()).order("starts_at").limit(20),
        supabase.from("attendance").select("status").eq("team_id", id),
      ]);
      setTeam(t as any);
      setAthletes((a ?? []) as any);
      setCoaches((c ?? []) as any);
      setEvents((e ?? []) as any);
      const attendanceRows = (att ?? []) as { status: string }[];
      const total = attendanceRows.length;
      const present = attendanceRows.filter((row) => row.status === "presente").length;
      setAttendanceSummary(total ? { total, present } : null);

      const athleteIds = (a ?? []).map((athlete: any) => athlete.id);
      if (athleteIds.length) {
        const { data: injuries } = await supabase
          .from("injuries")
          .select("id")
          .in("athlete_id", athleteIds)
          .is("data_fim", null);
        setActiveInjuries((injuries ?? []).length);
      } else {
        setActiveInjuries(0);
      }
    })();
  }, [id]);

  if (!team) return <p className="text-muted-foreground">A carregar…</p>;

  return (
    <div>
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/equipas"><ArrowLeft className="h-4 w-4" /> Voltar</Link>
        </Button>
      </div>
      <PageHeader title={team.nome} description={`Época ${team.epoca}`} />
      <div className="grid gap-4 md:grid-cols-4 mb-4">
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Atletas</div><div className="text-2xl font-bold">{athletes.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Treinadores</div><div className="text-2xl font-bold">{coaches.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Próximos eventos</div><div className="text-2xl font-bold">{events.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Lesões ativas</div><div className="text-2xl font-bold">{activeInjuries}</div></CardContent></Card>
      </div>
      <div className="grid gap-4 md:grid-cols-3 mb-4">
        <Card><CardContent className="p-4"><div className="text-xs text-muted-foreground">Assiduidade</div><div className="text-2xl font-bold">{attendanceSummary ? `${Math.round((attendanceSummary.present / attendanceSummary.total) * 100)}%` : "—"}</div></CardContent></Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Atletas</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader><TableRow><TableHead>Nº</TableHead><TableHead>Nome</TableHead><TableHead>Posição</TableHead></TableRow></TableHeader>
              <TableBody>
                {athletes.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.numero_atleta ?? "—"}</TableCell>
                    <TableCell><Link to="/atletas/$id" params={{ id: a.id }} className="hover:underline">{a.nome_completo}</Link></TableCell>
                    <TableCell>{a.posicao ?? "—"}</TableCell>
                  </TableRow>
                ))}
                {athletes.length === 0 && <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-4">Sem atletas.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Treinadores responsáveis</CardTitle></CardHeader>
            <CardContent>
              {coaches.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem treinadores atribuídos.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {coaches.map((c, i) => (
                    <li key={i}>
                      <span className="font-medium">{c.profiles?.nome ?? "—"}</span>
                      <div className="text-muted-foreground text-xs">
                        {i === 0 ? "Treinador principal" : "Treinador adjunto"}
                        {c.profiles?.email ? ` · ${c.profiles.email}` : ""}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Calendário</CardTitle></CardHeader>
            <CardContent>
              {events.length === 0 ? <p className="text-sm text-muted-foreground">Sem eventos.</p> : (
                <ul className="space-y-2 text-sm">
                  {events.map((e) => (
                    <li key={e.id} className="flex justify-between border-b pb-1">
                      <span>{e.titulo} <span className="text-xs text-muted-foreground">({e.tipo})</span></span>
                      <span className="text-xs text-muted-foreground">{format(new Date(e.starts_at), "d MMM HH:mm", { locale: pt })}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}