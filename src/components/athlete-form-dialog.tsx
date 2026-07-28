import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTeams } from "@/lib/teams";
import { toast } from "sonner";

export type AthleteData = {
  id?: string;
  nome_completo: string;
  foto_url?: string | null;
  data_nascimento?: string | null;
  numero_atleta?: number | null;
  team_id?: string | null;
  posicao?: string | null;
  altura_cm?: number | null;
  peso_kg?: number | null;
  mao_dominante?: "direita" | "esquerda" | "ambidestro" | null;
  contacto_atleta?: string | null;
  encarregado_nome?: string | null;
  encarregado_contacto?: string | null;
  encarregado_email?: string | null;
  email?: string | null;
  data_entrada?: string | null;
  observacoes?: string | null;
  estado_medico?: string | null;
  alergias?: string | null;
  lesoes_atuais?: string | null;
  ativo?: boolean;
};

export function AthleteFormDialog({
  open,
  onOpenChange,
  initial,
  onSaved,
  allowedTeamIds: _allowedTeamIds,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: AthleteData;
  onSaved: () => void;
}) {
  const teams = useTeams();
  const [form, setForm] = useState<AthleteData>({ nome_completo: "", ativo: true });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial ?? { nome_completo: "", ativo: true });
      setPhotoFile(null);
    }
  }, [open, initial]);

  const set = <K extends keyof AthleteData>(k: K, v: AthleteData[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const uploadPhoto = async (): Promise<string | null> => {
    if (!photoFile) return form.foto_url ?? null;
    const fileName = `${form.id ?? crypto.randomUUID()}-${photoFile.name}`;
    const { data, error } = await supabase.storage
      .from("athlete-photos")
      .upload(fileName, photoFile, { upsert: true });
    if (error) {
      toast.error("Falha no upload da fotografia", { description: error.message });
      return null;
    }
    const { data: urlData } = supabase.storage.from("athlete-photos").getPublicUrl(fileName);
    return urlData.publicUrl;
  };

  const save = async () => {
    if (!form.nome_completo.trim()) return toast.error("Nome obrigatório");
    if (allowedTeamIds && !form.team_id) {
      return toast.error("Escolhe uma equipa autorizada para este atleta.");
    }
    if (allowedTeamIds && form.team_id && !allowedTeamIds.includes(form.team_id)) {
      setSaving(false);
      return toast.error("Não tem permissão para atribuir atletas a essa equipa.");
    }

    setSaving(true);
    const payload = { ...form };
    if (photoFile) {
      const publicUrl = await uploadPhoto();
      if (publicUrl) {
        payload.foto_url = publicUrl;
      }
    }
    if (payload.altura_cm === ("" as unknown as number)) payload.altura_cm = null;
    if (payload.peso_kg === ("" as unknown as number)) payload.peso_kg = null;
    if (payload.numero_atleta === ("" as unknown as number)) payload.numero_atleta = null;
    const res = form.id
      ? await supabase.from("athletes").update(payload).eq("id", form.id)
      : await supabase.from("athletes").insert(payload);
    setSaving(false);
    if (res.error) return toast.error("Erro a guardar", { description: res.error.message });
    toast.success("Atleta guardado");
    onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{form.id ? "Editar atleta" : "Novo atleta"}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Nome completo *" className="md:col-span-2">
            <Input
              value={form.nome_completo}
              onChange={(e) => set("nome_completo", e.target.value)}
            />
          </Field>
          <Field label="Fotografia">
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            />
            <div className="mt-2 text-xs text-muted-foreground">
              Se já tiver uma URL, cole aqui em baixo.
            </div>
            <Input
              value={form.foto_url ?? ""}
              placeholder="URL da fotografia"
              onChange={(e) => set("foto_url", e.target.value)}
            />
          </Field>
          <Field label="Equipa">
            <Select
              value={form.team_id ?? ""}
              onValueChange={(v) => set("team_id", v || null)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecionar" />
              </SelectTrigger>
              <SelectContent>
                {teams
                  .filter((t) => !allowedTeamIds || allowedTeamIds.includes(t.id))
                  .map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.nome}
                    </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Data de nascimento">
            <Input
              type="date"
              value={form.data_nascimento ?? ""}
              onChange={(e) => set("data_nascimento", e.target.value)}
            />
          </Field>
          <Field label="Número de atleta">
            <Input
              type="number"
              value={form.numero_atleta ?? ""}
              onChange={(e) =>
                set("numero_atleta", e.target.value ? Number(e.target.value) : null)
              }
            />
          </Field>
          <Field label="Posição">
            <Input value={form.posicao ?? ""} onChange={(e) => set("posicao", e.target.value)} />
          </Field>
          <Field label="Altura (cm)">
            <Input
              type="number"
              value={form.altura_cm ?? ""}
              onChange={(e) =>
                set("altura_cm", e.target.value ? Number(e.target.value) : null)
              }
            />
          </Field>
          <Field label="Peso (kg)">
            <Input
              type="number"
              step="0.1"
              value={form.peso_kg ?? ""}
              onChange={(e) => set("peso_kg", e.target.value ? Number(e.target.value) : null)}
            />
          </Field>
          <Field label="Mão dominante">
            <Select
              value={form.mao_dominante ?? ""}
              onValueChange={(v) => set("mao_dominante", (v as AthleteData["mao_dominante"]) || null)}
            >
              <SelectTrigger>
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="direita">Direita</SelectItem>
                <SelectItem value="esquerda">Esquerda</SelectItem>
                <SelectItem value="ambidestro">Ambidestro</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Contacto do atleta">
            <Input
              value={form.contacto_atleta ?? ""}
              onChange={(e) => set("contacto_atleta", e.target.value)}
            />
          </Field>
          <Field label="Email">
            <Input
              type="email"
              value={form.email ?? ""}
              onChange={(e) => set("email", e.target.value)}
            />
          </Field>
          <Field label="Nome do encarregado de educação">
            <Input
              value={form.encarregado_nome ?? ""}
              onChange={(e) => set("encarregado_nome", e.target.value)}
            />
          </Field>
          <Field label="Contacto do encarregado">
            <Input
              value={form.encarregado_contacto ?? ""}
              onChange={(e) => set("encarregado_contacto", e.target.value)}
            />
          </Field>
          <Field label="Email do encarregado">
            <Input
              type="email"
              value={form.encarregado_email ?? ""}
              onChange={(e) => set("encarregado_email", e.target.value)}
            />
          </Field>
          <Field label="Data de entrada no clube">
            <Input
              type="date"
              value={form.data_entrada ?? ""}
              onChange={(e) => set("data_entrada", e.target.value)}
            />
          </Field>
          <Field label="Estado médico" className="md:col-span-2">
            <Input
              value={form.estado_medico ?? ""}
              onChange={(e) => set("estado_medico", e.target.value)}
            />
          </Field>
          <Field label="Alergias" className="md:col-span-2">
            <Textarea
              rows={2}
              value={form.alergias ?? ""}
              onChange={(e) => set("alergias", e.target.value)}
            />
          </Field>
          <Field label="Lesões atuais" className="md:col-span-2">
            <Textarea
              rows={2}
              value={form.lesoes_atuais ?? ""}
              onChange={(e) => set("lesoes_atuais", e.target.value)}
            />
          </Field>
          <Field label="Observações" className="md:col-span-2">
            <Textarea
              rows={3}
              value={form.observacoes ?? ""}
              onChange={(e) => set("observacoes", e.target.value)}
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={save} disabled={saving}>
            Guardar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="text-xs">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}