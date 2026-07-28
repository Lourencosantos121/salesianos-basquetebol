import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/use-current-user";
import { useTeams } from "@/lib/teams";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { BarChart, Bar, CartesianGrid, Tooltip, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/avaliacoes")({
  head: () => ({ meta: [{ title: "Avaliações — Salesianos" }] }),
  component: Avaliacoes,
});

type AthleteOption = {
  id: string;
  nome_completo: string;
  team_id: string | null;
};

type EvaluationRecord = {
  id: string;
  athlete_id: string;
  epoca: string;
  data_avaliacao: string;
  tecnica: number;
  tatica: number;
  fisica: number;
  atitude: number;
  assiduidade: number;
  potencial: number;
  observacoes: string | null;
};

function Avaliacoes() {
  const { isAdmin, isStaff, teamIds } = useCurrentUser();
  const teams = useTeams();
  const [teamId, setTeamId] = useState("");
  const [athletes, setAthletes] = useState<AthleteOption[]>([]);
  const [selectedAthlete, setSelectedAthlete] = useState("");
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    athlete_id: "",
    epoca: `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`,
    data_avaliacao: new Date().toISOString().slice(0, 10),
    tecnica: 3,
    tatica: 3,
    fisica: 3,
    atitude: 3,
    assiduidade: 3,
    potencial: 3,
    observacoes: "",
  });

  const allowedTeamIds = isAdmin || isStaff ? undefined : teamIds;
  const availableTeams = teams.filter((t) => !allowedTeamIds || allowedTeamIds.includes(t.id));

  useEffect(() => {
    if (!teamId) {
      setAthletes([]);
      setSelectedAthlete("");
      setEvaluations([]);
      return;
    }
    if (allowedTeamIds && !allowedTeamIds.includes(teamId)) {
      setAthletes([]);
      setSelectedAthlete("");
      setEvaluations([]);
      return;
    }

    void (async () => {
      const { data } = await supabase
        .from("athletes")
        .select("id, nome_completo, team_id")
        .eq("team_id", teamId)
        .eq("ativo", true)
        .order("nome_completo");
      setAthletes((data ?? []) as AthleteOption[]);
      setSelectedAthlete("");
    })();
  }, [teamId, allowedTeamIds]);

  useEffect(() => {
    if (!selectedAthlete) {
      setEvaluations([]);
      return;
    }
    void (async () => {
      const { data } = await supabase
        .from("athlete_evaluations")
        .select("id, athlete_id, epoca, data_avaliacao, tecnica, tatica, fisica, atitude, assiduidade, potencial, observacoes")
        .eq("athlete_id", selectedAthlete)
        .order("data_avaliacao", { ascending: false })
        .limit(20);
      setEvaluations((data ?? []) as EvaluationRecord[]);
      setForm((current) => ({ ...current, athlete_id: selectedAthlete }));
    })();
  }, [selectedAthlete]);

  const athleteName = athletes.find((athlete) => athlete.id === selectedAthlete)?.nome_completo ?? "";

  const saveEvaluation = async () => {
    if (!selectedAthlete) return toast.error("Escolhe um atleta para registar a avaliação.");
    setSaving(true);
    const payload = {
      ...form,
      athlete_id: selectedAthlete,
    };
    const { error } = await supabase.from("athlete_evaluations").insert(payload);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Avaliação registada");
    setForm((current) => ({
      ...current,
      observacoes: "",
      data_avaliacao: new Date().toISOString().slice(0, 10),
    }));
    void (async () => {
      const { data } = await supabase
        .from("athlete_evaluations")
        .select("id, athlete_id, epoca, data_avaliacao, tecnica, tatica, fisica, atitude, assiduidade, potencial, observacoes")
        .eq("athlete_id", selectedAthlete)
        .order("data_avaliacao", { ascending: false })
        .limit(20);
      setEvaluations((data ?? []) as EvaluationRecord[]);
    })();
  };

  const chartData = useMemo(
    () =>
      evaluations
        .slice()
        .reverse()
        .map((evaluation) => ({
          ...evaluation,
          label: format(parseISO(evaluation.data_avaliacao), "dd MMM yyyy", { locale: pt }),
        })),
    [evaluations],
  );

  const recentEvaluations = evaluations.slice(0, 6);

  return (
    <div>
      <PageHeader
        title="Avaliações"
        description="Registar e consultar avaliações trimestrais de atletas"
      />

      <Card className="mb-4">
        <CardContent className="p-4 grid gap-3 md:grid-cols-3">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Equipa</div>
            <div className="mt-2">
              <Select value={teamId} onValueChange={(value) => setTeamId(value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Escolher equipa" />
                </SelectTrigger>
                <SelectContent>
                  {availableTeams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Atleta</div>
            <div className="mt-2">
              <Select value={selectedAthlete} onValueChange={(value) => setSelectedAthlete(value)} disabled={!teamId}>
                <SelectTrigger>
                  <SelectValue placeholder="Escolher atleta" />
                </SelectTrigger>
                <SelectContent>
                  {athletes.map((athlete) => (
                    <SelectItem key={athlete.id} value={athlete.id}>
                      {athlete.nome_completo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Avaliações registadas</div>
            <div className="mt-2 font-semibold">{evaluations.length}</div>
            <div className="text-sm text-muted-foreground">{selectedAthlete ? athleteName : "Escolhe um atleta"}</div>
          </div>
        </CardContent>
      </Card>

      {selectedAthlete ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <Card>
            <CardHeader>
              <CardTitle>Nova avaliação</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Época</div>
                  <Input
                    value={form.epoca}
                    onChange={(event) => setForm((current) => ({ ...current, epoca: event.target.value }))}
                  />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wide">Data</div>
                  <Input
                    type="date"
                    value={form.data_avaliacao}
                    onChange={(event) => setForm((current) => ({ ...current, data_avaliacao: event.target.value }))}
                  />
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {(["tecnica", "tatica", "fisica", "atitude", "assiduidade", "potencial"] as const).map((key) => (
                  <div key={key}>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">{key[0].toUpperCase() + key.slice(1)}</div>
                    <Select
                      value={String(form[key])}
                      onValueChange={(value) => setForm((current) => ({ ...current, [key]: Number(value) }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5].map((value) => (
                          <SelectItem key={value} value={String(value)}>{value}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">Observações</div>
                <Textarea
                  rows={4}
                  value={form.observacoes}
                  onChange={(event) => setForm((current) => ({ ...current, observacoes: event.target.value }))}
                />
              </div>
              <Button onClick={saveEvaluation} disabled={saving}>
                Guardar avaliação
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Histórico</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {recentEvaluations.length === 0 ? (
                <p className="text-sm text-muted-foreground">Ainda não existem avaliações.</p>
              ) : (
                recentEvaluations.map((evaluation) => (
                  <div key={evaluation.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold">{format(parseISO(evaluation.data_avaliacao), "dd MMM yyyy", { locale: pt })}</div>
                      <div className="text-sm text-muted-foreground">{evaluation.epoca}</div>
                    </div>
                    <div className="grid gap-2 grid-cols-2 text-sm mt-2">
                      <div>Técnica: {evaluation.tecnica}</div>
                      <div>Tática: {evaluation.tatica}</div>
                      <div>Física: {evaluation.fisica}</div>
                      <div>Atitude: {evaluation.atitude}</div>
                      <div>Assiduidade: {evaluation.assiduidade}</div>
                      <div>Potencial: {evaluation.potencial}</div>
                    </div>
                    {evaluation.observacoes ? <div className="mt-2 text-sm text-muted-foreground">{evaluation.observacoes}</div> : null}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">Escolhe um atleta para ver ou registar avaliações.</p>
          </CardContent>
        </Card>
      )}

      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Evolução por atleta</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[1, 5]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="tecnica" fill="#2563eb" />
                <Bar dataKey="tatica" fill="#10b981" />
                <Bar dataKey="fisica" fill="#f59e0b" />
                <Bar dataKey="atitude" fill="#8b5cf6" />
                <Bar dataKey="assiduidade" fill="#14b8a6" />
                <Bar dataKey="potencial" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
