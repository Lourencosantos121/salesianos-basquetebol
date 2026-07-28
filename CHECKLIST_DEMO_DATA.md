# 🎯 Checklist: Dados de Demonstração

## 📥 1. Carregar Dados (Escolha UM método)

### Método A: Supabase Dashboard (Recomendado)
- [ ] Acesso a https://app.supabase.com
- [ ] Projeto selecionado
- [ ] SQL Editor aberto
- [ ] Ficheiro `20260725024800_seed_demo_data.sql` copiado
- [ ] SQL colado no editor
- [ ] Query executada (Ctrl+Enter)
- [ ] Confirmação de sucesso recebida

### Método B: Terminal
- [ ] Variáveis de ambiente configuradas (.env.local)
- [ ] Terminal aberto na pasta do projeto
- [ ] Comando executado: `npm run seed`
- [ ] Script concluído com sucesso

---

## ✅ 2. Validação Inicial

- [ ] Página recarregada no navegador (F5)
- [ ] Sessão mantida (não foi redirecionado para login)
- [ ] Nenhum erro no console (F12 → Console)

---

## 🏀 3. Verificação por Módulo

### Dashboard
- [ ] **Total de Atletas:** Mostra 15
- [ ] **Total de Equipas:** Mostra 5
- [ ] **Próximos Treinos:** Listar alguns treinos
- [ ] **Próximos Jogos:** Listar alguns jogos
- [ ] **KPIs Adicionais:** Mostrar dados de convocações/avaliações

### Atletas (Módulo Principal)
- [ ] **Listagem:** 15 atletas visíveis
- [ ] **Filtro:** Filtrar por equipa funciona
- [ ] **Perfil:** Abrir perfil de um atleta
  - [ ] Nome, número, posição
  - [ ] Altura, peso, mão dominante
  - [ ] Data de nascimento, idade calculada
  - [ ] Email, contacto
  - [ ] Encarregado de educação
  - [ ] Estado médico (alguns com alergias)
  - [ ] Lesões (alguns em recuperação)

### Equipas
- [ ] **Listagem:** 5 equipas (Sub-10 a Sub-18)
- [ ] **Roster:** Cada equipa tem 3 atletas
- [ ] **Número de Atletas:** Mostra contagem correta
- [ ] **Calendário:** Treinos e jogos da equipa

### Treinos (Treinos)
- [ ] **Listagem:** 10 treinos visíveis
- [ ] **Filtro por Equipa:** Cada equipa tem 2 treinos
- [ ] **Detalhes:** Data, hora, duração
- [ ] **Conteúdos:** Mostrar conteúdos do treino
- [ ] **Objetivos:** Mostrar objetivos do treino

### Jogos
- [ ] **Listagem:** 5 jogos visíveis
- [ ] **Detalhes:** Adversário, competição, local, hora
- [ ] **Datas Futuras:** Todos têm datas agendadas
- [ ] **Estados:** Sem resultado (a ser preenchido)

### Assiduidade
- [ ] **Matriz:** Atletas nas linhas, treinos nas colunas
- [ ] **Filtro por Equipa:** Selecionar equipa funciona
- [ ] **Filtro por Mês:** Selecionar mês funciona
- [ ] **Estados Visíveis:**
  - [ ] Presente (✓)
  - [ ] Justificada (J)
  - [ ] Injustificada (X)
  - [ ] Lesionado (L)
- [ ] **Edição:** Clicar numa célula permite editar
- [ ] **Auto-save:** Mudança é guardada automaticamente
- [ ] **Percentagens:** Mostram cálculos corretos
- [ ] **Ranking:** Top 3 de assiduidade
- [ ] **Alertas:** Destacar < 75% em vermelho

### Convocações
- [ ] **Seleção de Jogo:** Dropdown mostra 5 jogos
- [ ] **Seleção de Equipa:** Filtra atletas da equipa
- [ ] **Lista de Atletas:** 3 atletas por equipa
- [ ] **Checkboxes:** Convocação individual
- [ ] **Status:** Mudança entre convocado/ausente/lesionado
- [ ] **Guardar:** Botão "Guardar Seleção" funciona
- [ ] **Persistência:** Recarregar (F5) mantém dados

### Avaliações
- [ ] **Seleção de Atleta:** 15 atletas listados
- [ ] **Formulário:** Campos 1-5 em 6 dimensões
  - [ ] Técnica
  - [ ] Tática
  - [ ] Física
  - [ ] Atitude
  - [ ] Assiduidade
  - [ ] Potencial
- [ ] **Guardar:** Botão funciona
- [ ] **Histórico:** Mostra avaliações anteriores
- [ ] **Gráfico:** Mostrar progressão em gráfico

### Relatórios
- [ ] **Botão Exportar PDF:** Visível
- [ ] **Clique:** Abre diálogo de impressão
- [ ] **Salvar PDF:** Consegue salvar localmente
- [ ] **Conteúdo PDF:** Contém dados da plataforma

---

## 🔐 4. Teste de Permissões

### Se é Administrador
- [ ] **Acesso Completo:** Todos os módulos visíveis
- [ ] **Utilizadores:** Pode ver página de utilizadores
- [ ] **Editar Funções:** Pode mudar papéis de outros
- [ ] **Todas Equipas:** Pode ver dados de todas equipas

### Se é Coordenador
- [ ] **Todos Módulos:** Acesso a todos
- [ ] **Todas Equipas:** Ver dados de todas equipas
- [ ] **Restrição:** Não pode editar utilizadores

### Se é Treinador
- [ ] **Módulos Restritos:** Apenas módulos da sua equipa
- [ ] **Atletas:** Apenas atletas da sua equipa
- [ ] **Treinos:** Apenas treinos da sua equipa
- [ ] **Jogos:** Apenas jogos da sua equipa
- [ ] **Sem Acesso:** Não consegue ver outras equipas

---

## 🧪 5. Testes de Funcionalidade

### Teste de Edição na Assiduidade
1. [ ] Ir a **Assiduidade**
2. [ ] Selecionar uma **equipa** (ex: Sub-12)
3. [ ] Selecionar um **mês**
4. [ ] Clicar numa **célula vazia**
5. [ ] Aparecer **dropdown** com estados
6. [ ] Selecionar **"Presente"**
7. [ ] Célula **atualizar visualmente**
8. [ ] **Percentagem** ser recalculada
9. [ ] Recarregar (F5)
10. [ ] **Mudança persistir** ✓

### Teste de Convocação
1. [ ] Ir a **Convocações**
2. [ ] Selecionar **jogo "Sub-12 vs Sporting Lisboa"**
3. [ ] Aparece **lista com 3 atletas**
4. [ ] Clicar num **checkbox**
5. [ ] Atleta ser **selecionado/deseleccionado**
6. [ ] Mudar **status** para "Lesionado"
7. [ ] Clicar **"Guardar Seleção"**
8. [ ] Ver **mensagem de sucesso**
9. [ ] Recarregar (F5)
10. [ ] **Dados mantidos** ✓

### Teste de Avaliação
1. [ ] Ir a **Avaliações**
2. [ ] Selecionar um **atleta** (ex: João Silva)
3. [ ] Ver **formulário com 6 campos**
4. [ ] Preencher **escalas 1-5**
5. [ ] Clicar **"Guardar Avaliação"**
6. [ ] Ver **gráfico atualizar**
7. [ ] Selecionar outro **atleta**
8. [ ] Voltar para o **primeiro atleta**
9. [ ] **Avaliação anterior estar salva** ✓

---

## 🐛 6. Testes de Robustez

### Teste de Filtros
- [ ] **Filtro por Equipa:** Mostra apenas atletas dessa equipa
- [ ] **Filtro por Mês:** Treinos agendados no mês
- [ ] **Combinação Filtros:** Equipa + Mês funciona
- [ ] **Limpar Filtros:** Reset funciona

### Teste de Paginação (se aplicável)
- [ ] **Próxima Página:** Botão funciona
- [ ] **Página Anterior:** Botão funciona
- [ ] **Contagem:** Mostra total de registos

### Teste de Performance
- [ ] **Carregamento:** Páginas carregam < 2 segundos
- [ ] **Edição:** Mudanças aplicadas rapidamente
- [ ] **Múltiplos Abas:** Trocar entre abas é fluido

---

## 📊 7. Teste Visual

- [ ] **Cores Carregadas:** Design moderno visível
- [ ] **Logo:** Visível no header (se presente)
- [ ] **Responsive:** Aplicação adapta a diferentes tamanhos
- [ ] **Tablet (768px):** Layout ajusta
- [ ] **Telemóvel (360px):** Ainda usável
- [ ] **Ícones:** Carregam sem problemas
- [ ] **Gráficos:** Recharts renderizam
- [ ] **Tabelas:** Scroll horizontal em mobile

---

## 🌐 8. Teste de Navegação

- [ ] **Menu Lateral:** Todos itens presentes
- [ ] **Cliques:** Navegação sem erros
- [ ] **URLs:** Mudam conforme esperado
- [ ] **Botão Voltar:** Navegador volta funcionando
- [ ] **Breadcrumbs:** Se presentes, funcionam

---

## 💾 9. Teste de Persistência

- [ ] **Recarregar Página:** Dados mantêm
- [ ] **Fechar/Abrir Aba:** Sessão mantém
- [ ] **Logout/Login:** Dados ainda lá (se visível)
- [ ] **Storage:** LocalStorage/IndexedDB sincronizado

---

## 📱 10. Teste de Responsivo

### Desktop (1920x1080)
- [ ] Layout completo
- [ ] Todos elementos visíveis
- [ ] Sem overflow horizontal

### Tablet (768x1024)
- [ ] Layout adapta
- [ ] Texto legível
- [ ] Buttons toque > 44px

### Telemóvel (375x667)
- [ ] Menu colapsável
- [ ] Tabelas com scroll
- [ ] Formulários acessíveis

---

## 🎉 11. Conclusão

### Todos os Testes Passaram?
- [ ] Sim! 🎉

### Próximas Ações
- [ ] Testar com dados reais
- [ ] Convite de utilizadores
- [ ] Configuração de permissões
- [ ] Deploy em produção
- [ ] Formação de utilizadores

---

## 🆘 Problemas Encontrados

### Problema 1
- [ ] **Descrição:** _________________
- [ ] **Passos para Reproduzir:** _________________
- [ ] **Resultado Esperado:** _________________
- [ ] **Resultado Real:** _________________
- [ ] **Resolução:** _________________

### Problema 2
- [ ] **Descrição:** _________________
- [ ] **Passos para Reproduzir:** _________________
- [ ] **Resultado Esperado:** _________________
- [ ] **Resultado Real:** _________________
- [ ] **Resolução:** _________________

---

## ✅ Status Final

**Data de Teste:** _________________

**Testador:** _________________

**Resultado:**
- [ ] ✅ Todos os testes passaram - PRONTO PARA PRODUÇÃO
- [ ] ⚠️ Alguns problemas encontrados - REQUER CORREÇÃO
- [ ] ❌ Problemas críticos - BLOQUEAR PRODUÇÃO

**Assinatura:** _________________

---

**Gerado em:** 2026-07-25
**Versão:** 1.0
