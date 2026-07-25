import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/_authenticated/equipas")({
  head: () => ({ meta: [{ title: "Equipas — Salesianos" }] }),
  component: EquipasPage,
});

type Row = { id: string; nome: string; escalao: string; epoca: string; count: number };

function EquipasPage() {
  const [rows, setRows] = useState<Row[]>([]);
  useEffect(() => {
    void (async () => {
      const { data: teams } = await supabase.from("teams").select("id, nome, escalao, epoca").order("nome");
      const list: Row[] = [];
      for (const t of teams ?? []) {
        const { count } = await supabase
          .from("athletes")
          .select("*", { count: "exact", head: true })
          .eq("team_id", t.id)
          .eq("ativo", true);
        list.push({ ...(t as any), count: count ?? 0 });
      }
      setRows(list);
    })();
  }, []);

  return (
    <div>
      <PageHeader title="Equipas" description="Escalões do clube" />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {rows.map((t) => (
          <Link key={t.id} to="/equipas/$id" params={{ id: t.id }}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-md bg-primary text-primary-foreground grid place-items-center">
                    <Shield className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="font-semibold">{t.nome}</div>
                    <div className="text-xs text-muted-foreground">Época {t.epoca}</div>
                  </div>
                </div>
                <div className="text-sm">
                  <span className="font-bold text-2xl">{t.count}</span>
                  <span className="text-muted-foreground ml-1">atletas</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}