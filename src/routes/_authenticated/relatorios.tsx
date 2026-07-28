import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export const Route = createFileRoute("/_authenticated/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — Salesianos" }] }),
  component: Relatorios,
});

function Relatorios() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [injuries, setInjuries] = useState<any[]>([]);
  const [games, setGames] = useState<any[]>([]);
  const [trainings, setTrainings] = useState<any[]>([]);
  const [athletes, setAthletes] = useState<any[]>([]);

  useEffect(() => {
    void (async () => {
      const [attendanceResponse, injuriesResponse, gamesResponse, trainingsResponse, athletesResponse] = await Promise.all([
        supabase.from("attendance").select("team_id, status"),
        supabase.from("injuries").select("id, athlete_id, data_inicio, data_fim, restricoes, atletas:athlete_id(nome_completo)").order("data_inicio", { ascending: false }),
        supabase.from("games").select("id, team_id, adversario, competicao, data, hora, local, resultado, observacoes"),
        supabase.from("training_sessions").select("id, team_id, objetivos, conteudos, observacoes, data"),
        supabase.from("athletes").select("id, nome_completo, data_nascimento, team_id, posicao, maiso_dominante, altura, peso, teams(nome)").order("nome_completo"),
      ]);

      setAttendance(attendanceResponse.data ?? []);
      setInjuries(injuriesResponse.data ?? []);
      setGames(gamesResponse.data ?? []);
      setTrainings(trainingsResponse.data ?? []);
      setAthletes(athletesResponse.data ?? []);
    })();
  }, []);

  const attendanceByTeam = useMemo(() => {
    const counts = new Map<string, { team: string; total: number; present: number }>();
    attendance.forEach((row) => {
      const teamName = row.team_id ?? "Sem equipa";
      const current = counts.get(teamName) ?? { team: teamName, total: 0, present: 0 };
      current.total += 1;
      if (row.status === "presente") current.present += 1;
      counts.set(teamName, current);
    });
    return [...counts.values()].map((item) => ({ team: item.team, percent: item.total ? Math.round((item.present / item.total) * 100) : 0 }));
  }, [attendance]);

  const injuriesByStatus = useMemo(() => {
    const counts = new Map<string, number>();
    injuries.forEach((injury) => {
      const status = injury.restricoes ? "Com restrições" : "Sem restrições";
      counts.set(status, (counts.get(status) ?? 0) + 1);
    });
    return [...counts.entries()].map(([name, value]) => ({ name, value }));
  }, [injuries]);

  const athletesByTeam = useMemo(() => {
    const counts = new Map<string, number>();
    athletes.forEach((athlete) => {
      const teamName = athlete.teams?.nome ?? "Sem equipa";
      counts.set(teamName, (counts.get(teamName) ?? 0) + 1);
    });
    return [...counts.entries()].map(([team, count]) => ({ team, count }));
  }, [athletes]);

  const chartColors = ["#2563eb", "#10b981", "#f97316", "#ef4444", "#8b5cf6"];

  return (
    <div>
      <PageHeader
        title="Relatórios"
        description="Relatórios visuais para assiduidade, lesões, jogos, treinos e atletas"
        actions={<Button onClick={() => window.print()}>Exportar PDF</Button>}
      />
      <div className="grid gap-4 lg:grid-cols-2 mb-4">
        <Card>
          <CardHeader>
            <CardTitle>Assiduidade por equipa</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByTeam} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="team" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} unit="%" />
                <Tooltip formatter={(value) => `${value}%`} />
                <Bar dataKey="percent" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atletas por equipa</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={athletesByTeam} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="team" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Lesões com e sem restrições</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={injuriesByStatus} dataKey="value" nameKey="name" outerRadius={90} fill="#f97316" label>
                  {injuriesByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Resumo rápido</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg bg-muted p-4">
                <span>Total de atletas</span>
                <span className="font-semibold">{athletes.length}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-muted p-4">
                <span>Total de treinos</span>
                <span className="font-semibold">{trainings.length}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-muted p-4">
                <span>Total de jogos</span>
                <span className="font-semibold">{games.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Últimos jogos</CardTitle>
          </CardHeader>
          <CardContent>
            {games.slice(0, 4).map((game) => (
              <div key={game.id} className="mb-4 rounded-xl border border-border p-4">
                <div className="font-semibold text-slate-900">{game.adversario ?? "Adversário indefinido"}</div>
                <div className="text-sm text-muted-foreground">{game.competicao ?? "Competição"} • {game.data ?? "Data"} {game.hora ?? "Hora"}</div>
                <div className="mt-2 text-sm">Local: {game.local ?? "Não definido"}</div>
                <div className="mt-1 text-sm">Resultado: {game.resultado ?? "Pendente"}</div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Últimos treinos</CardTitle>
          </CardHeader>
          <CardContent>
            {trainings.slice(0, 4).map((training) => (
              <div key={training.id} className="mb-4 rounded-xl border border-border p-4">
                <div className="font-semibold text-slate-900">{training.objetivos ?? "Objetivos não definidos"}</div>
                <div className="text-sm text-muted-foreground">Conteúdos: {training.conteudos ?? "Não definidos"}</div>
                <div className="mt-2 text-sm">Observações: {training.observacoes ?? "Nenhuma"}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
