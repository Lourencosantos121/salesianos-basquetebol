import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/use-current-user";
import { PageHeader } from "@/lib/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTeams } from "@/lib/teams";
import { Plus } from "lucide-react";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/calendario")({
  head: () => ({ meta: [{ title: "Calendário — Salesianos" }] }),
  component: Calendario,
});

type Ev = { id: string; titulo: string; tipo: string; starts_at: string; ends_at: string | null; local: string | null; team_id: string | null; teams: { nome: string } | null };

function Calendario() {
  const { isAdmin, isStaff, teamIds } = useCurrentUser();
  const [events, setEvents] = useState<Ev[]>([]);
  const [open, setOpen] = useState(false);
  const [teamFilter, setTeamFilter] = useState("todas");
  const teams = useTeams();
  const allowedTeamIds = isAdmin || isStaff ? undefined : teamIds;

  const load = async () => {
    const query = supabase.from("events").select("id, titulo, tipo, starts_at, ends_at, local, team_id, teams(nome)").order("starts_at");
    const { data } = allowedTeamIds && allowedTeamIds.length > 0
      ? await query.in("team_id", allowedTeamIds)
      : isAdmin || isStaff
        ? await query
        : { data: [] };
    setEvents((data ?? []) as any);
  };
  useEffect(() => { void load(); }, [allowedTeamIds?.join(","), isAdmin, isStaff]);

  const grouped = useMemo(() => {
    const filt = events.filter(e => teamFilter === "todas" || e.team_id === teamFilter);
    const map = new Map<string, Ev[]>();
    for (const e of filt) {
      const k = format(parseISO(e.starts_at), "yyyy-MM-dd");
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(e);
    }
    return Array.from(map.entries());
  }, [events, teamFilter]);

  return (
    <div>
      <PageHeader
        title="Calendário"
        description="Treinos, jogos e eventos do clube"
        actions={
          <Button onClick={() => setOpen(true)} disabled={!!allowedTeamIds && allowedTeamIds.length === 0}>
            <Plus className="h-4 w-4" /> Novo evento
          </Button>
        }
      />
      <Card className="mb-4">
        <CardContent className="p-4">
          <Select value={teamFilter} onValueChange={setTeamFilter}>
            <SelectTrigger className="w-[220px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as equipas</SelectItem>
              {teams
                .filter((t) => !allowedTeamIds || allowedTeamIds.includes(t.id))
                .map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      <div className="space-y-4">
        {grouped.length === 0 && <p className="text-muted-foreground text-sm">Sem eventos.</p>}
        {grouped.map(([day, evs]) => (
          <div key={day}>
            <div className="text-sm font-semibold text-muted-foreground mb-2 uppercase">
              {format(parseISO(day), "EEEE, d 'de' MMMM", { locale: pt })}
            </div>
            <div className="space-y-2">
              {evs.map(e => (
                <Card key={e.id}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={e.tipo === "jogo" ? "default" : "secondary"}>{e.tipo}</Badge>
                        <span className="font-medium">{e.titulo}</span>
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {format(parseISO(e.starts_at), "HH:mm")}
                        {e.ends_at && ` – ${format(parseISO(e.ends_at), "HH:mm")}`}
                        {e.local && ` · ${e.local}`}
                        {e.teams && ` · ${e.teams.nome}`}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
      <EventDialog open={open} onOpenChange={setOpen} allowedTeamIds={allowedTeamIds} onSaved={() => { setOpen(false); void load(); }} />
    </div>
  );
}

function EventDialog({ open, onOpenChange, onSaved, allowedTeamIds }: { open: boolean; onOpenChange: (v: boolean) => void; onSaved: () => void; allowedTeamIds?: string[] }) {
  const teams = useTeams();
  const [form, setForm] = useState({ titulo: "", tipo: "treino", team_id: "", starts_at: "", ends_at: "", local: "", descricao: "" });
  useEffect(() => { if (open) setForm({ titulo: "", tipo: "treino", team_id: "", starts_at: "", ends_at: "", local: "", descricao: "" }); }, [open]);
  const save = async () => {
    if (!form.titulo || !form.starts_at) return toast.error("Título e data obrigatórios");
    if (allowedTeamIds && form.team_id && !allowedTeamIds.includes(form.team_id)) {
      return toast.error("Não tem permissão para criar eventos para essa equipa.");
    }

    const payload: any = { ...form, team_id: form.team_id || null, ends_at: form.ends_at || null };
    const { error } = await supabase.from("events").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Evento criado");
    onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>Novo evento</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div><Label>Título</Label><Input value={form.titulo} onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))} /></div>
          <div><Label>Tipo</Label>
            <Select value={form.tipo} onValueChange={v => setForm(f => ({ ...f, tipo: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="treino">Treino</SelectItem>
                <SelectItem value="jogo">Jogo</SelectItem>
                <SelectItem value="torneio">Torneio</SelectItem>
                <SelectItem value="reuniao">Reunião</SelectItem>
                <SelectItem value="outro">Outro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Equipa</Label>
            <Select value={form.team_id} onValueChange={v => setForm(f => ({ ...f, team_id: v }))}>
              <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
              <SelectContent>
                {teams
                  .filter((t) => !allowedTeamIds || allowedTeamIds.includes(t.id))
                  .map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Início</Label><Input type="datetime-local" value={form.starts_at} onChange={e => setForm(f => ({ ...f, starts_at: e.target.value }))} /></div>
            <div><Label>Fim</Label><Input type="datetime-local" value={form.ends_at} onChange={e => setForm(f => ({ ...f, ends_at: e.target.value }))} /></div>
          </div>
          <div><Label>Local</Label><Input value={form.local} onChange={e => setForm(f => ({ ...f, local: e.target.value }))} /></div>
          <div><Label>Descrição</Label><Textarea value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} /></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={save}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}