import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/use-current-user";
import { PageHeader } from "@/lib/page-header";

function idade(dob: string | null) {
  if (!dob) return "—";
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AthleteFormDialog, type AthleteData } from "@/components/athlete-form-dialog";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/atletas/$id")({
  head: () => ({ meta: [{ title: "Atleta — Salesianos" }] }),
  component: AthleteDetail,
});

function AthleteDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { isAdmin, isStaff, canAccessTeam, loading: userLoading } = useCurrentUser();
  const [athlete, setAthlete] = useState<AthleteData & { teams?: { nome: string } | null } | null>(null);
  const [attendance, setAttendance] = useState<{ status: string }[]>([]);
  const [injuries, setInjuries] = useState<{ id: string; descricao: string; data_inicio: string; data_fim: string | null }[]>([]);
  const [edit, setEdit] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("athletes").select("*, teams(nome)").eq("id", id).maybeSingle();
    setAthlete(data as any);
    const [{ data: att }, { data: inj }] = await Promise.all([
      supabase.from("attendance").select("status").eq("athlete_id", id),
      supabase.from("injuries").select("id, descricao, data_inicio, data_fim").eq("athlete_id", id).order("data_inicio", { ascending: false }),
    ]);
    setAttendance((att ?? []) as any);
    setInjuries((inj ?? []) as any);
  };

  useEffect(() => {
    void load();
  }, [id]);

  useEffect(() => {
    if (!athlete || userLoading) return;
    if (!isAdmin && !isStaff && !canAccessTeam(athlete.team_id)) {
      setUnauthorized(true);
    } else {
      setUnauthorized(false);
    }
  }, [athlete, userLoading, isAdmin, isStaff, canAccessTeam]);

  if (unauthorized) {
    return <p className="text-muted-foreground">Não tem permissão para ver este atleta.</p>;
  }

  if (!athlete) return <p className="text-muted-foreground">A carregar…</p>;

  const total = attendance.length;
  const present = attendance.filter((a) => a.status === "presente").length;
  const pct = total ? Math.round((present / total) * 100) : 0;

  const remove = async () => {
    if (!confirm("Eliminar este atleta?")) return;
    const { error } = await supabase.from("athletes").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Atleta eliminado");
    navigate({ to: "/atletas" });
  };

  return (
    <div>
      <div className="mb-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/atletas">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Link>
        </Button>
      </div>
      <PageHeader
        title={athlete.nome_completo}
        description={athlete.teams?.nome ?? "Sem equipa"}
        actions={
          <>
            <Button variant="outline" onClick={() => setEdit(true)}>
              <Pencil className="h-4 w-4" /> Editar
            </Button>
            <Button variant="destructive" onClick={remove}>
              <Trash2 className="h-4 w-4" /> Eliminar
            </Button>
          </>
        }
      />
      <div className="grid gap-4 md:grid-cols-3 mb-4">
        <Card className="md:col-span-1">
          <CardContent className="p-4 flex flex-col items-center text-center">
            <Avatar className="h-24 w-24 mb-3">
              {athlete.foto_url && <AvatarImage src={athlete.foto_url} />}
              <AvatarFallback>{athlete.nome_completo.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="font-semibold">{athlete.nome_completo}</div>
            <div className="text-sm text-muted-foreground">
              {athlete.posicao ?? "—"} · nº {athlete.numero_atleta ?? "—"}
            </div>
            <Badge className="mt-2" variant={athlete.ativo ? "default" : "secondary"}>
              {athlete.ativo ? "Ativo" : "Inativo"}
            </Badge>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Assiduidade</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pct}%</div>
            <div className="text-sm text-muted-foreground">
              {present} presenças em {total} registos
            </div>
          </CardContent>
        </Card>
      </div>
      <Tabs defaultValue="dados">
        <TabsList>
          <TabsTrigger value="dados">Dados</TabsTrigger>
          <TabsTrigger value="medico">Médico</TabsTrigger>
          <TabsTrigger value="lesoes">Lesões</TabsTrigger>
        </TabsList>
        <TabsContent value="dados">
          <Card>
            <CardContent className="p-4 grid gap-3 md:grid-cols-2 text-sm">
              <Info label="Data de nascimento" value={athlete.data_nascimento} />
              <Info label="Idade" value={athlete.data_nascimento ? idade(athlete.data_nascimento) : "—"} />
              <Info label="Altura" value={athlete.altura_cm ? `${athlete.altura_cm} cm` : "—"} />
              <Info label="Peso" value={athlete.peso_kg ? `${athlete.peso_kg} kg` : "—"} />
              <Info label="Mão dominante" value={athlete.mao_dominante} />
              <Info label="Contacto" value={athlete.contacto_atleta} />
              <Info label="Email" value={athlete.email} />
              <Info label="Encarregado" value={athlete.encarregado_nome} />
              <Info label="Email encarregado" value={athlete.encarregado_email} />
              <Info label="Contacto encarregado" value={athlete.encarregado_contacto} />
              <Info label="Data de entrada" value={athlete.data_entrada} />
              <Info label="Observações" value={athlete.observacoes} full />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="medico">
          <Card>
            <CardContent className="p-4 grid gap-3 text-sm">
              <Info label="Estado médico" value={athlete.estado_medico} />
              <Info label="Alergias" value={athlete.alergias} />
              <Info label="Lesões atuais" value={athlete.lesoes_atuais} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="lesoes">
          <Card>
            <CardContent className="p-4">
              {injuries.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sem registos de lesões.</p>
              ) : (
                <ul className="space-y-2">
                  {injuries.map((i) => (
                    <li key={i.id} className="border-b pb-2 text-sm">
                      <div className="font-medium">{i.descricao}</div>
                      <div className="text-xs text-muted-foreground">
                        {i.data_inicio} → {i.data_fim ?? "em curso"}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      <AthleteFormDialog
        open={edit}
        onOpenChange={setEdit}
        initial={{ ...athlete, id }}
        onSaved={() => {
          setEdit(false);
          void load();
        }}
      />
    </div>
  );
}

function Info({ label, value, full }: { label: string; value?: string | number | null; full?: boolean }) {
  return (
    <div className={full ? "md:col-span-2" : ""}>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-medium">{value ? String(value) : "—"}</div>
    </div>
  );
}