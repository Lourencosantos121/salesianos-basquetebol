import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/planeamento")({
  head: () => ({ meta: [{ title: "Planeamento — Salesianos" }] }),
  component: () => (
    <div>
      <PageHeader title="Planeamento técnico" description="Plano anual, macrociclos e microciclos por escalão" />
      <Card><CardContent className="p-8 text-center text-muted-foreground">Módulo em preparação. Disponível na Fase 2.</CardContent></Card>
    </div>
  ),
});
