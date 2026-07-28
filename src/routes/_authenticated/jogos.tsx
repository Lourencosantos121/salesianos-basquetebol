import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";

export const Route = createFileRoute("/_authenticated/jogos")({
  head: () => ({ meta: [{ title: "Jogos — Salesianos" }] }),
  component: Jogos,
});

function Jogos() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("games")
        .select(`
          id,
          adversario,
          competicao,
          casa_fora,
          local,
          observacoes,
          resultado_casa,
          resultado_fora,
          events:event_id(titulo, starts_at, teams(nome)),
          convocations:game_convocations(athletes:athlete_id(nome_completo, numero_atleta, posicao), status, observacoes)
        `)
        .order("created_at", { ascending: false });      setRows(data ?? []);
    })();
  }, []);
  return (
    <div>
      <PageHeader title="Jogos" description="Registo de jogos, resultados e convocados" />
      <div className="space-y-2">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Sem jogos registados.</p>}
        {rows.map((g) => {
          const done = g.resultado_casa !== null && g.resultado_fora !== null;
          const win = done
            ? g.casa_fora === "casa"
              ? g.resultado_casa > g.resultado_fora
              : g.resultado_casa < g.resultado_fora
            : false;
          return (
            <Card key={g.id}>
              <CardContent className="p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <Badge variant="outline">{g.competicao ?? "Amigável"}</Badge>
                      <Badge variant="secondary">{g.casa_fora}</Badge>
                      <span className="font-semibold">Salesianos vs {g.adversario}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {g.events?.teams?.nome ?? "Clube"} · {g.events?.starts_at && format(parseISO(g.events.starts_at), "d MMM, HH:mm", { locale: pt })}
                      {g.local && ` · ${g.local}`}
                    </div>
                    {g.observacoes && <div className="mt-2 text-sm text-muted-foreground">Observações: {g.observacoes}</div>}
                  </div>
                  <div className="text-right">
                    {done ? (
                      <div className={`text-2xl font-bold ${win ? "text-primary" : "text-destructive"}`}>
                        {g.resultado_casa} – {g.resultado_fora}
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">Por jogar</span>
                    )}
                    <div className="text-xs text-muted-foreground mt-1">
                      {g.convocations?.length ?? 0} convocados
                    </div>
                  </div>
                </div>
                {g.convocations?.length ? (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {g.convocations.map((conv: any, index: number) => (
                      <div key={index} className="rounded-lg border border-border p-3 text-sm">
                        <div className="font-medium">{conv.athletes?.numero_atleta ? `${conv.athletes.numero_atleta}. ` : ""}{conv.athletes?.nome_completo ?? "—"}</div>
                        <div className="text-muted-foreground text-xs">{conv.athletes?.posicao ?? "—"}</div>
                        {conv.status && conv.status !== "convocado" ? (
                          <div className="text-xs text-destructive mt-1">{conv.status}</div>
                        ) : null}
                        {conv.observacoes ? (
                          <div className="text-xs text-muted-foreground mt-1">{conv.observacoes}</div>
                        ) : null}
                      </div>
                    ))}                  </div>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}