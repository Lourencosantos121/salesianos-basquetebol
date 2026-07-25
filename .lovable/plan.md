# Plataforma Basquetebol Salesianos do Estoril

Aplicação privada de gestão do clube (treinadores, coordenadores, direção técnica), em Português de Portugal, com design moderno inspirado nas cores azul escuro / branco / amarelo.

Dada a dimensão, proponho entregar em **fases**. Esta primeira iteração cobre a fundação completa e os módulos essenciais para a plataforma ser utilizável desde o início. As restantes fases ficam preparadas na estrutura (rotas, tabelas, permissões) para crescer sem refactor.

## Fase 1 — Fundação (esta entrega)

**Design system & layout**
- Tema com tokens semânticos (azul escuro `#0B2447`, amarelo `#F5C518`, branco), tipografia moderna, componentes shadcn customizados.
- Layout com menu lateral (sidebar) responsivo, topbar com utilizador e logout.
- Dashboard com KPIs (próximos treinos/jogos, nº atletas, assiduidade média, alertas, últimas atualizações).

**Backend (Lovable Cloud)**
- Ativação do Lovable Cloud (Supabase gerido).
- Autenticação email/password (login obrigatório, sem signup público — só coordenadores criam utilizadores).
- Tabelas: `profiles`, `user_roles` (enum: coordenador, treinador, diretor_tecnico), `teams`, `team_coaches`, `athletes`, `events` (treinos/jogos/torneios/reuniões/atividades), `attendance`, `training_sessions`, `games`, `injuries`, `documents`, `technical_plans`.
- RLS por perfil: coordenador e diretor técnico vêem tudo; treinador só vê equipas atribuídas via `team_coaches`. Só coordenador cria/elimina utilizadores.
- Função `has_role` (SECURITY DEFINER) para evitar recursão.
- Seed inicial das 5 equipas: Sub-10, Sub-12, Sub-14, Sub-16, Sub-18.

**Módulos funcionais nesta fase**
1. **Autenticação** — página `/auth`, gate `_authenticated`.
2. **Dashboard** — indicadores principais.
3. **Atletas** — CRUD completo com todos os campos pedidos, foto (storage), pesquisa rápida, filtros por equipa.
4. **Equipas** — lista de equipas, detalhe com atletas, treinadores, estatísticas básicas, calendário da equipa.
5. **Calendário** — vista mensal/lista com todos os tipos de evento.
6. **Jogos** — CRUD com convocados.
7. **Treinos** — CRUD com objetivos e observações.
8. **Assiduidade** — registo por sessão (presente / justificada / injustificada / lesionado), histórico por atleta, % presenças, alertas.
9. **Utilizadores** (só coordenador) — criar/eliminar, atribuir perfil e equipas.

## Fase 2 (planeada, estrutura pronta)
- Planeamento Técnico semanal/mensal (UI completa).
- Área Médica avançada (lesões, restrições, histórico).
- Documentos (upload por atleta).
- Relatórios exportáveis (PDF/CSV).
- Rankings de assiduidade e alertas automáticos avançados.

## Fase 3 (futuro, não implementado agora)
- App para atletas e encarregados.
- Notificações automáticas (email/push).
- Upload de vídeos e análise de desempenho.
- Estatísticas avançadas de jogo.

## Detalhes técnicos

- **Stack:** TanStack Start + React 19, Tailwind v4, shadcn, Lovable Cloud (Supabase).
- **Rotas** sob `src/routes/_authenticated/`: `/dashboard`, `/atletas`, `/atletas/$id`, `/equipas`, `/equipas/$id`, `/calendario`, `/jogos`, `/jogos/$id`, `/treinos`, `/treinos/$id`, `/assiduidade`, `/planeamento`, `/medica`, `/documentos`, `/relatorios`, `/utilizadores`. Página pública `/auth`. `/` redireciona para `/dashboard` ou `/auth`.
- **Servidor:** consultas via `createServerFn` com `requireSupabaseAuth`; RLS garante restrição por equipa.
- **Storage:** buckets `athlete-photos` e `documents` com RLS.
- **Primeiro utilizador coordenador:** como não há signup público, a fase 1 inclui um ecrã de *bootstrap* que permite promover o primeiro utilizador registado a coordenador (desativado depois de existir pelo menos um coordenador). Instruções ficam visíveis no primeiro arranque.

## Confirmações antes de avançar

1. Posso ativar o **Lovable Cloud** (backend gerido)? É necessário para autenticação, base de dados e storage.
2. Confirma que o **registo público fica desativado** e que o primeiro coordenador é criado via ecrã de bootstrap inicial?
3. Avanço com esta **Fase 1** completa nesta entrega e deixo Fases 2/3 como próximos passos, correto?

Assim que aprovares, começo pela fundação (design system + Cloud + auth + schema) e depois construo os módulos por ordem.