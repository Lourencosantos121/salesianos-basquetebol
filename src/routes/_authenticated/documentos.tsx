import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/lib/page-header";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/documentos")({
  head: () => ({ meta: [{ title: "Documentos — Salesianos" }] }),
  component: () => (
    <div>
      <PageHeader title="Documentos" description="Fichas médicas, autorizações e documentos oficiais" />
      <Card><CardContent className="p-8 text-center text-muted-foreground">Módulo em preparação. Disponível na Fase 2.</CardContent></Card>
    </div>
  ),
});