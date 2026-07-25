import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useCurrentUser, type AppRole } from "@/lib/use-current-user";
import { useServerFn } from "@tanstack/react-start";
import { createUserFn, deleteUserFn, setUserRolesFn, setUserTeamsFn } from "@/lib/users.functions";
import { toast } from "sonner";
import { Trash2, UserPlus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/utilizadores")({
  head: () => ({ meta: [{ title: "Utilizadores — Salesianos" }] }),
  component: Utilizadores,
});

const ROLE_LABELS: Record<AppRole, string> = {
  administrador: "Administrador",
  coordenador: "Coordenador",
  diretor_tecnico: "Diretor Técnico",
  treinador: "Treinador",
};
const ALL_ROLES: AppRole[] = ["administrador", "coordenador", "diretor_tecnico", "treinador"];

type Row = { id: string; nome: string | null; email: string; ativo: boolean; roles: AppRole[]; teamIds: string[] };
type Team = { id: string; nome: string; escalao: string };

function Utilizadores() {
  const { isAdmin, isCoordenador, loading, user } = useCurrentUser();
  const [rows, setRows] = useState<Row[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [openCreate, setOpenCreate] = useState(false);

  const load = useCallback(async () => {
    const [{ data: profs }, { data: roles }, { data: tc }, { data: ts }] = await Promise.all([
      supabase.from("profiles").select("id, nome, email, ativo").order("nome"),
      supabase.from("user_roles").select("user_id, role"),
      supabase.from("team_coaches").select("user_id, team_id"),
      supabase.from("teams").select("id, nome, escalao").order("escalao"),
    ]);
    const roleMap = new Map<string, AppRole[]>();
    for (const r of roles ?? []) {
      const arr = roleMap.get((r as any).user_id) ?? [];
      arr.push((r as any).role);
      roleMap.set((r as any).user_id, arr);
    }
    const teamMap = new Map<string, string[]>();
    for (const t of tc ?? []) {
      const arr = teamMap.get((t as any).user_id) ?? [];
      arr.push((t as any).team_id);
      teamMap.set((t as any).user_id, arr);
    }
    setRows((profs ?? []).map((p: any) => ({
      ...p, roles: roleMap.get(p.id) ?? [], teamIds: teamMap.get(p.id) ?? [],
    })));
    setTeams((ts ?? []) as unknown as Team[]);
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (loading) return null;
  if (!isAdmin && !isCoordenador) return <Navigate to="/dashboard" />;

  return (
    <div>
      <PageHeader
        title="Utilizadores"
        description="Gestão de contas, funções e equipas atribuídas"
        actions={
          isAdmin && (
            <Dialog open={openCreate} onOpenChange={setOpenCreate}>
              <DialogTrigger asChild>
                <Button><UserPlus className="h-4 w-4 mr-2" />Novo utilizador</Button>
              </DialogTrigger>
              <CreateUserDialog teams={teams} onDone={() => { setOpenCreate(false); void load(); }} />
            </Dialog>
          )
        }
      />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Funções</TableHead>
                <TableHead>Equipas</TableHead>
                <TableHead className="w-40 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(u => (
                <UserRow
                  key={u.id}
                  row={u}
                  teams={teams}
                  canEdit={isAdmin}
                  isSelf={u.id === user?.id}
                  onChanged={load}
                />
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center text-sm text-muted-foreground py-8">Sem utilizadores.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {!isAdmin && (
        <p className="text-xs text-muted-foreground mt-3">
          Apenas administradores podem criar, editar funções ou remover utilizadores.
        </p>
      )}
    </div>
  );
}

function UserRow({ row, teams, canEdit, isSelf, onChanged }: {
  row: Row; teams: Team[]; canEdit: boolean; isSelf: boolean; onChanged: () => void;
}) {
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleteUser = useServerFn(deleteUserFn);

  const handleDelete = async () => {
    try {
      await deleteUser({ data: { userId: row.id } });
      toast.success("Utilizador removido");
      onChanged();
    } catch (e: any) {
      toast.error("Não foi possível remover", { description: e.message });
    }
  };

  const teamsById = new Map(teams.map(t => [t.id, t]));
  return (
    <TableRow>
      <TableCell className="font-medium">{row.nome ?? "—"}{isSelf && <Badge variant="outline" className="ml-2">Você</Badge>}</TableCell>
      <TableCell className="text-sm">{row.email}</TableCell>
      <TableCell className="space-x-1">
        {row.roles.map(r => <Badge key={r} variant={r === "administrador" ? "default" : "secondary"}>{ROLE_LABELS[r]}</Badge>)}
        {row.roles.length === 0 && <span className="text-xs text-muted-foreground">Sem função</span>}
      </TableCell>
      <TableCell className="text-xs">
        {row.teamIds.length === 0
          ? <span className="text-muted-foreground">—</span>
          : row.teamIds.map(id => teamsById.get(id)?.nome ?? "?").join(", ")}
      </TableCell>
      <TableCell className="text-right space-x-1">
        {canEdit && (
          <>
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">Editar</Button>
              </DialogTrigger>
              <EditUserDialog row={row} teams={teams} onDone={() => { setEditOpen(false); onChanged(); }} />
            </Dialog>
            {!isSelf && (
              <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Remover utilizador?</AlertDialogTitle>
                    <AlertDialogDescription>
                      A conta de <strong>{row.nome ?? row.email}</strong> será eliminada permanentemente.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Remover</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </>
        )}
      </TableCell>
    </TableRow>
  );
}

function CreateUserDialog({ teams, onDone }: { teams: Team[]; onDone: () => void }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roles, setRoles] = useState<AppRole[]>(["treinador"]);
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const create = useServerFn(createUserFn);

  const toggle = <T,>(arr: T[], v: T) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await create({ data: { nome, email, password, roles, teamIds } });
      toast.success("Utilizador criado");
      onDone();
    } catch (err: any) {
      toast.error("Falha ao criar", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Novo utilizador</DialogTitle>
        <DialogDescription>Crie uma conta e atribua funções e equipas.</DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div><Label>Nome</Label><Input value={nome} onChange={e => setNome(e.target.value)} required /></div>
        <div><Label>Email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
        <div><Label>Palavra-passe temporária</Label><Input type="text" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required /></div>
        <div>
          <Label>Funções</Label>
          <div className="grid grid-cols-2 gap-2 mt-1">
            {ALL_ROLES.map(r => (
              <label key={r} className="flex items-center gap-2 text-sm">
                <Checkbox checked={roles.includes(r)} onCheckedChange={() => setRoles(a => toggle(a, r))} />
                {ROLE_LABELS[r]}
              </label>
            ))}
          </div>
        </div>
        {roles.includes("treinador") && (
          <div>
            <Label>Equipas atribuídas</Label>
            <div className="grid grid-cols-2 gap-2 mt-1 max-h-48 overflow-auto border rounded p-2">
              {teams.map(t => (
                <label key={t.id} className="flex items-center gap-2 text-sm">
                  <Checkbox checked={teamIds.includes(t.id)} onCheckedChange={() => setTeamIds(a => toggle(a, t.id))} />
                  {t.nome}
                </label>
              ))}
            </div>
          </div>
        )}
        <DialogFooter>
          <Button type="submit" disabled={saving}>Criar</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function EditUserDialog({ row, teams, onDone }: { row: Row; teams: Team[]; onDone: () => void }) {
  const [roles, setRoles] = useState<AppRole[]>(row.roles);
  const [teamIds, setTeamIds] = useState<string[]>(row.teamIds);
  const [saving, setSaving] = useState(false);
  const setRolesFn = useServerFn(setUserRolesFn);
  const setTeamsFn = useServerFn(setUserTeamsFn);
  const toggle = <T,>(arr: T[], v: T) => arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setRolesFn({ data: { userId: row.id, roles } });
      await setTeamsFn({ data: { userId: row.id, teamIds } });
      toast.success("Alterações guardadas");
      onDone();
    } catch (err: any) {
      toast.error("Falha ao guardar", { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Editar {row.nome ?? row.email}</DialogTitle>
        <DialogDescription>Ajuste funções e equipas atribuídas.</DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <Label>Funções</Label>
          <div className="grid grid-cols-2 gap-2 mt-1">
            {ALL_ROLES.map(r => (
              <label key={r} className="flex items-center gap-2 text-sm">
                <Checkbox checked={roles.includes(r)} onCheckedChange={() => setRoles(a => toggle(a, r))} />
                {ROLE_LABELS[r]}
              </label>
            ))}
          </div>
        </div>
        <div>
          <Label>Equipas atribuídas</Label>
          <div className="grid grid-cols-2 gap-2 mt-1 max-h-48 overflow-auto border rounded p-2">
            {teams.map(t => (
              <label key={t.id} className="flex items-center gap-2 text-sm">
                <Checkbox checked={teamIds.includes(t.id)} onCheckedChange={() => setTeamIds(a => toggle(a, t.id))} />
                {t.nome}
              </label>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" disabled={saving}>Guardar</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}