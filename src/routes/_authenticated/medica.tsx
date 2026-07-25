import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/medica")({
  head: () => ({ meta: [{ title: "Área médica — Salesianos" }] }),
  component: Medica,
});

function Medica() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("injuries")
        .select("id, descricao, data_inicio, data_fim, tempo_paragem_dias, restricoes, observacoes, athletes:athlete_id(nome_completo, teams(nome))")
        .order("data_inicio", { ascending: false });
      setRows(data ?? []);
    })();
  }, []);
  return (
    <div>
      <PageHeader title="Área médica" description="Lesões e acompanhamento" />
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Atleta</TableHead>
                <TableHead>Equipa</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Início</TableHead>
                <TableHead>Previsto regresso</TableHead>
                <TableHead>Restrições</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const returnDate = r.data_fim ||
                  (r.data_inicio && r.tempo_paragem_dias
                    ? format(new Date(new Date(r.data_inicio).getTime() + r.tempo_paragem_dias * 24 * 60 * 60 * 1000), "dd/MM/yyyy")
                    : null);
                return (
                  <TableRow key={r.id}>
                    <TableCell>{r.athletes?.nome_completo}</TableCell>
                    <TableCell>{r.athletes?.teams?.nome ?? "—"}</TableCell>
                    <TableCell>{r.descricao}</TableCell>
                    <TableCell>{r.data_inicio ? format(new Date(r.data_inicio), "dd/MM/yyyy") : "—"}</TableCell>
                    <TableCell>{returnDate ?? "—"}</TableCell>
                    <TableCell>{r.restricoes ?? "—"}</TableCell>
                  </TableRow>
                );
              })}
              {rows.length === 0 && <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">Sem registos.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}