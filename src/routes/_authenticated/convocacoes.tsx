import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/use-current-user";
import { useTeams } from "@/lib/teams";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/convocacoes")({
  head: () => ({ meta: [{ title: "Convocações — Salesianos" }] }),
  component: Convocacoes,
});

type ConvocationStatus = "convocado" | "ausente" | "lesionado";

type GameOption = {
  id: string;
  adversario: string | null;
  competicao: string | null;
  data: string;
  local: string | null;
};

type AthleteOption = {
  id: string;
  nome_completo: string;
  numero_atleta: number | null;
  posicao: string | null;
};

type ConvocationRecord = {
  status: ConvocationStatus;
  observacoes: string | null;
};

function Convocacoes() {
  const { isAdmin, isStaff, teamIds } = useCurrentUser();
  const teams = useTeams();
  const [teamId, setTeamId] = useState("");
  const [games, setGames] = useState<GameOption[]>([]);
  const [selectedGame, setSelectedGame] = useState("");
  const [athletes, setAthletes] = useState<AthleteOption[]>([]);
  const [convocations, setConvocations] = useState<Record<string, ConvocationRecord>>({});
  const [loading, setLoading] = useState(false);

  const allowedTeamIds = isAdmin || isStaff ? undefined : teamIds;
  const availableTeams = teams.filter((t) => !allowedTeamIds || allowedTeamIds.includes(t.id));
  const selectedGameInfo = games.find((game) => game.id === selectedGame);
  const selectedCount = Object.keys(convocations).length;

  useEffect(() => {
    if (!teamId) {
      setGames([]);
      setAthletes([]);
      setSelectedGame("");
      setConvocations({});
      return;
    }
    if (allowedTeamIds && !allowedTeamIds.includes(teamId)) {
      setGames([]);
      setAthletes([]);
      setSelectedGame("");
      setConvocations({});
      return;
    }

    void (async () => {
      const [{ data: gameData }, { data: athleteData }] = await Promise.all([
        supabase
          .from("games")
          .select("id, adversario, competicao, data, local")
          .eq("team_id", teamId)
          .order("data", { ascending: true }),
        supabase
          .from("athletes")
          .select("id, nome_completo, numero_atleta, posicao")
          .eq("team_id", teamId)
          .eq("ativo", true)
          .order("nome_completo"),
      ]);

      setGames((gameData ?? []) as GameOption[]);
      setAthletes((athleteData ?? []) as AthleteOption[]);
      setSelectedGame("");
      setConvocations({});
    })();
  }, [teamId, allowedTeamIds]);

  useEffect(() => {
    if (!selectedGame) {
      setConvocations({});
      return;
    }
    void (async () => {
      setLoading(true);
      const { data } = await supabase
        .from("game_convocations")
        .select("athlete_id, status, observacoes")
        .eq("game_id", selectedGame);
      const next = {} as Record<string, ConvocationRecord>;
      (data ?? []).forEach((item: any) => {
        next[item.athlete_id] = {
          status: item.status ?? "convocado",
          observacoes: item.observacoes,
        };
      });
      setConvocations(next);
      setLoading(false);
    })();
  }, [selectedGame]);

  const saveSelection = async (athleteId: string, selected: boolean) => {
    if (!selectedGame) return;
    if (allowedTeamIds && !allowedTeamIds.includes(teamId)) {
      return toast.error("Não tem permissão para alterar esta equipa.");
    }

    if (!selected) {
      const { error } = await supabase
        .from("game_convocations")
        .delete()
        .match({ game_id: selectedGame, athlete_id: athleteId });
      if (error) return toast.error(error.message);
      setConvocations((prev) => {
        const next = { ...prev };
        delete next[athleteId];
        return next;
      });
      return;
    }

    const newRecord = { game_id: selectedGame, athlete_id: athleteId, status: "convocado" as ConvocationStatus };
    const { error } = await supabase.from("game_convocations").upsert(newRecord, { onConflict: "game_id,athlete_id" });
    if (error) return toast.error(error.message);
    setConvocations((prev) => ({
      ...prev,
      [athleteId]: { status: "convocado", observacoes: prev[athleteId]?.observacoes ?? null },
    }));
  };

  const updateConvocation = async (
    athleteId: string,
    updates: Partial<ConvocationRecord>,
  ) => {
    if (!selectedGame) return;
    if (allowedTeamIds && !allowedTeamIds.includes(teamId)) {
      return toast.error("Não tem permissão para alterar esta equipa.");
    }
    const existing = convocations[athleteId];
    const payload = {
      ...(existing ? { athlete_id: athleteId } : { athlete_id: athleteId }),
      game_id: selectedGame,
      status: updates.status ?? existing?.status ?? "convocado",
      observacoes: updates.observacoes ?? existing?.observacoes,
    };
    const { error } = await supabase.from("game_convocations").upsert(payload, { onConflict: "game_id,athlete_id" });
    if (error) return toast.error(error.message);
    setConvocations((prev) => ({
      ...prev,
      [athleteId]: {
        status: payload.status as ConvocationStatus,
        observacoes: payload.observacoes ?? null,
      },
    }));
  };

  const athleteRows = useMemo(
    () =>
      athletes.map((athlete) => ({
        ...athlete,
        invited: Boolean(convocations[athlete.id]),
        status: convocations[athlete.id]?.status ?? "convocado",
        observacoes: convocations[athlete.id]?.observacoes ?? "",
      })),
    [athletes, convocations],
  );

  return (
    <div>
      <PageHeader
        title="Convocações"
        description="Criar listas de convocados para jogos, marcar ausentes e registar observações"
        actions={<Button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Atualizar</Button>}
      />

      <Card className="mb-4">
        <CardContent className="p-4 grid gap-3 md:grid-cols-3">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Equipa</div>
            <div className="mt-2">
              <Select value={teamId} onValueChange={(value) => {
                setTeamId(value);
                setSelectedGame("");
                setConvocations({});
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Escolher equipa" />
                </SelectTrigger>
                <SelectContent>
                  {availableTeams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>{team.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Jogo</div>
            <div className="mt-2">
              <Select value={selectedGame} onValueChange={setSelectedGame} disabled={!teamId}>
                <SelectTrigger>
                  <SelectValue placeholder="Escolher jogo" />
                </SelectTrigger>
                <SelectContent>
                  {games.map((game) => (
                    <SelectItem key={game.id} value={game.id}>
                      {format(parseISO(game.data), "d MMM, HH:mm", { locale: pt })} — {game.adversario ?? "Adversário"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide">Convocados</div>
            <div className="mt-2 font-semibold">{selectedCount}</div>
            <div className="text-sm text-muted-foreground">{selectedGameInfo ? `${games.length} jogos disponíveis` : "Escolhe uma equipa e um jogo"}</div>
          </div>
        </CardContent>
      </Card>

      {selectedGame && (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Atleta</TableHead>
                  <TableHead>Convocado</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Observações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {athleteRows.map((athlete) => (
                  <TableRow key={athlete.id}>
                    <TableCell>
                      {athlete.numero_atleta ? `${athlete.numero_atleta}. ` : ""}{athlete.nome_completo}
                    </TableCell>
                    <TableCell>
                      <Checkbox
                        checked={athlete.invited}
                        onCheckedChange={(checked) => saveSelection(athlete.id, Boolean(checked))}
                      />
                    </TableCell>
                    <TableCell>
                      {athlete.invited ? (
                        <Select
                          value={athlete.status}
                          onValueChange={(value) => updateConvocation(athlete.id, { status: value as ConvocationStatus })}
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="convocado">Convocado</SelectItem>
                            <SelectItem value="ausente">Ausente</SelectItem>
                            <SelectItem value="lesionado">Lesionado</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant="secondary">Não convocado</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Input
                        value={athlete.observacoes}
                        disabled={!athlete.invited}
                        onChange={(event) => updateConvocation(athlete.id, { observacoes: event.target.value })}
                        placeholder="Observações"
                      />
                    </TableCell>
                  </TableRow>
                ))}
                {athleteRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      Não há atletas registados nesta equipa.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {!selectedGame && teamId && !loading && (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">Escolhe um jogo para começar a criar a convocatória.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
