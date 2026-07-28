import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { useCurrentUser } from "@/lib/use-current-user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useTeams } from "@/lib/teams";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Search } from "lucide-react";
import { AthleteFormDialog } from "@/components/athlete-form-dialog";

export const Route = createFileRoute("/_authenticated/atletas")({
  head: () => ({ meta: [{ title: "Atletas — Salesianos" }] }),
  component: AtletasPage,
});

type Athlete = {
  id: string;
  nome_completo: string;
  foto_url: string | null;
  numero_atleta: number | null;
  posicao: string | null;
  data_nascimento: string | null;
  team_id: string | null;
  ativo: boolean;
  teams: { nome: string } | null;
};

function idade(dob: string | null) {
  if (!dob) return "—";
  const d = new Date(dob);
  const diff = Date.now() - d.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

function AtletasPage() {
  const [rows, setRows] = useState<Athlete[]>([]);
  const [q, setQ] = useState("");
  const [teamFilter, setTeamFilter] = useState<string>("todas");
  const [open, setOpen] = useState(false);
  const teams = useTeams();
  const { isAdmin, isStaff, teamIds } = useCurrentUser();

  const load = async () => {
    const query = supabase
      .from("athletes")
      .select(
        "id, nome_completo, foto_url, numero_atleta, posicao, data_nascimento, team_id, ativo, teams(nome)",
      )
      .order("nome_completo");

    const { data } = isAdmin || isStaff
      ? await query
      : teamIds.length > 0
        ? await query.in("team_id", teamIds)
        : { data: [] };

    setRows((data ?? []) as unknown as Athlete[]);
  };

  useEffect(() => {
    void load();
  }, [isAdmin, isStaff, teamIds.join(",")]);

  const filtered = useMemo(
    () =>
      rows
        .filter((r) => isAdmin || isStaff || teamIds.includes(r.team_id ?? ""))
        .filter(
          (r) =>
            (teamFilter === "todas" || r.team_id === teamFilter) &&
            r.nome_completo.toLowerCase().includes(q.toLowerCase()),
        ),
    [rows, q, teamFilter, isAdmin, isStaff, teamIds],
  );

  return (
    <div>
      <PageHeader
        title="Atletas"
        description="Consultar, criar e editar atletas do clube."
        actions={
          (isAdmin || isStaff || teamIds.length > 0) ? (
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> Novo atleta
            </Button>
          ) : null
        }
      />
      <Card className="mb-4">
        <CardContent className="p-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Pesquisar por nome…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Select value={teamFilter} onValueChange={setTeamFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as equipas</SelectItem>
              {teams
                .filter((t) => isAdmin || isStaff || teamIds.includes(t.id))
                .map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.nome}
                  </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Atleta</TableHead>
                <TableHead>Nº</TableHead>
                <TableHead>Equipa</TableHead>
                <TableHead>Posição</TableHead>
                <TableHead>Idade</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((a) => (
                <TableRow key={a.id} className="cursor-pointer">
                  <TableCell>
                    <Link
                      to="/atletas/$id"
                      params={{ id: a.id }}
                      className="flex items-center gap-3 hover:underline"
                    >
                      <Avatar className="h-8 w-8">
                        {a.foto_url && <AvatarImage src={a.foto_url} />}
                        <AvatarFallback>{a.nome_completo.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{a.nome_completo}</span>
                    </Link>
                  </TableCell>
                  <TableCell>{a.numero_atleta ?? "—"}</TableCell>
                  <TableCell>{a.teams?.nome ?? "—"}</TableCell>
                  <TableCell>{a.posicao ?? "—"}</TableCell>
                  <TableCell>{idade(a.data_nascimento)}</TableCell>
                  <TableCell>
                    <Badge variant={a.ativo ? "default" : "secondary"}>
                      {a.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    Sem atletas.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <AthleteFormDialog
        open={open}
        onOpenChange={setOpen}
        allowedTeamIds={isAdmin || isStaff ? undefined : teamIds}
        onSaved={() => {
          setOpen(false);
          void load();
        }}
      />
    </div>
  );
}