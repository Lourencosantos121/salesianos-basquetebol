# 🚀 Guia Passo-a-Passo: Carregar Dados de Demonstração

Este guia mostra como carregar os dados de demonstração na plataforma Basquetebol Salesianos do Estoril.

## 🎯 Objetivo

Após este procedimento, terá:
- **5 equipas** (Sub-10 até Sub-18)
- **15 atletas** com dados realistas
- **10 treinos** para cada equipa
- **5 jogos** agendados
- **Registos de assiduidade**, convocações e avaliações

Isto permite testar **todos os módulos** da aplicação.

---

## 📋 Método 1: Via Supabase Dashboard (Mais Simples)

### Passo 1: Aceda ao Supabase

1. Abra [https://app.supabase.com](https://app.supabase.com) no navegador
2. Inicie sessão com as suas credenciais
3. Selecione o seu projeto (Basquetebol Salesianos do Estoril)

### Passo 2: Abra o SQL Editor

1. No menu lateral esquerdo, clique em **"SQL Editor"**
2. Clique no botão azul **"New Query"**
3. Uma nova aba será aberta com um editor SQL vazio

### Passo 3: Copie o SQL de Demonstração

1. Navegue para a pasta do projeto: `supabase/migrations/`
2. Abra o ficheiro: **`20260725024800_seed_demo_data.sql`**
3. Selecione **todo o conteúdo** (Ctrl+A ou Cmd+A)
4. Copie o texto (Ctrl+C ou Cmd+C)

### Passo 4: Cole no Supabase

1. Volte à aba do Supabase SQL Editor
2. Clique na área de texto do editor (a grande área branca)
3. Cole o SQL (Ctrl+V ou Cmd+V)

**Deve ver todo o código SQL no editor.**

### Passo 5: Execute a Query

1. Clique no botão azul **"Run"** (canto superior direito)
2. Ou use o atalho: **Ctrl+Enter** (Windows/Linux) ou **Cmd+Enter** (Mac)
3. Aguarde alguns segundos...

**Deve ver mensagens de confirmação verdes.**

### Passo 6: Verifique o Sucesso

No painel direito deve ver algo como:

```
✓ Query executed successfully
  0 rows
```

Isto é normal! Os dados foram inseridos, mas a query não retorna linhas.

### Passo 7: Recarregue a Aplicação

1. Volte à aplicação (aba anterior do navegador)
2. Recarregue a página (F5 ou Cmd+R)
3. Efetue login se necessário
4. Navegue para o Dashboard

---

## 📋 Método 2: Via Terminal (Desenvolvimento)

Se tiver Node.js instalado e ambiente configurado:

### Passo 1: Certifique-se de que tem as variáveis de ambiente

Na raiz do projeto, deve ter um ficheiro `.env.local` com:

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

### Passo 2: Execute o script de seed

Abra o terminal na raiz do projeto e execute:

```bash
npm run seed
```

Ou, se preferir usar diretamente:

```bash
npx tsx scripts/seed-demo-data.ts
```

### Passo 3: Aguarde a conclusão

Deve ver mensagens como:

```
🌱 Starting demo data seed...
📝 Executing seed SQL migration...
✅ Seed completed!
📊 Verifying seed data...
📈 Demo Data Summary:
   Teams:             5 (expected: 5)
   Athletes:          15 (expected: 15)
   ...
🎉 Demo data seed complete!
```

### Passo 4: Recarregue a aplicação

```bash
npm run dev
```

Abra http://localhost:5173 e verifique os dados.

---

## ✅ Como Verificar se Funcionou

Após executar a migração, verifique cada módulo:

### 1. Dashboard
- [ ] Deve mostrar **5 equipas**
- [ ] Deve mostrar **15 atletas no total**
- [ ] Deve ver **próximos treinos**
- [ ] Deve ver **próximos jogos**
- [ ] Deve ver **KPIs com dados**

### 2. Atletas
- [ ] Página **lista 15 atletas**
- [ ] Cada atleta tem **nome, número, posição**
- [ ] Pode **abrir perfil** de um atleta
- [ ] Perfil mostra **altura, peso, alergias, lesões**

### 3. Equipas
- [ ] Página **lista 5 equipas**
- [ ] Cada equipa tem **3 atletas**
- [ ] Pode ver **rosters completos**

### 4. Treinos
- [ ] Página **lista treinos**
- [ ] Pode **filtrar por equipa**
- [ ] Treinos mostram **data, hora, conteúdos**

### 5. Jogos
- [ ] Página **lista 5 jogos**
- [ ] Cada jogo tem **adversário, data, hora, local**

### 6. Assiduidade
- [ ] Tabela mostra **atletas nas linhas**
- [ ] Tabela mostra **treinos nas colunas**
- [ ] Pode ver **registos de presença/falta**
- [ ] Mostra **percentagens**

### 7. Convocações
- [ ] Pode **selecionar um jogo**
- [ ] Pode **selecionar uma equipa**
- [ ] Mostra **atletas com checkboxes**
- [ ] Pode ver **estados (convocado, ausente, lesionado)**

### 8. Avaliações
- [ ] Página lista **atletas**
- [ ] Pode ver **avaliações com escalas 1-5**
- [ ] Mostra **gráficos de progressão**

### 9. Relatórios
- [ ] Pode clicar **"Exportar PDF"**
- [ ] Abre **diálogo de impressão**

---

## 🧪 Cenários de Teste Recomendados

### Teste 1: Assiduidade
1. Vá para **Assiduidade**
2. Selecione uma **equipa**
3. Selecione um **mês**
4. Veja a **matriz de presença**
5. Edite um **estado** (clique numa célula)
6. Veja a **percentagem atualizar**
7. Verifique os **alertas** (em vermelho se < 75%)

### Teste 2: Convocações
1. Vá para **Convocações**
2. Selecione o **jogo Sub-12 vs Sporting**
3. Veja os **3 atletas do Sub-12**
4. Mude o **status** de um atleta para "lesionado"
5. Clique **"Guardar Seleção"**
6. Recarregue (F5) - dados devem **persistir**

### Teste 3: Avaliações
1. Vá para **Avaliações**
2. Selecione um **atleta**
3. Veja a **avaliação anterior**
4. Modifique uma **escala** (1-5)
5. Clique **"Guardar Avaliação"**
6. Veja o **gráfico atualizar**

### Teste 4: Relatórios
1. Vá para **Relatórios**
2. Clique **"Exportar PDF"**
3. Selecione **"Salvar como PDF"** no diálogo
4. Verifique que o **PDF foi criado**

### Teste 5: Permissões
1. Se tiver **acesso de Admin**:
   - Vá para **Utilizadores**
   - Devem ver **lista de utilizadores**
   - Devem poder **editar funções**

2. Se tiver **acesso de Treinador**:
   - Vá para **Atletas**
   - Deve ver **apenas atletas da sua equipa**
   - Vá para **Treinos**
   - Deve ver **apenas treinos da sua equipa**

---

## 🔄 Se Algo Não Funcionar

### Problema: "Sem dados" nas páginas

**Solução:**
1. Recarregue a página (F5)
2. Se ainda não funcionar, faça logout e login novamente
3. Limpe o cache do navegador (Ctrl+Shift+Delete)

### Problema: "Erro de permissões"

**Solução:**
1. Verifique que está **logado como Admin**
2. Vá para **Utilizadores** e confirme o seu **papel é "administrador"**
3. Se não for, peça ao Admin para promovê-lo

### Problema: Dados desaparecem após recarregar

**Solução:**
1. Verifique as políticas RLS no Supabase
2. Certifique-se de que a **migração foi executada completamente**
3. Reexecute a SQL no Supabase Dashboard

### Problema: "Tabela não existe"

**Solução:**
1. Verifique que executou **TODAS as migrações anteriores**
2. No Supabase, vá para **Migrations** e execute `npm run build`
3. Reexecute a migração de seed

---

## 📞 Próximos Passos

Após verificar que tudo funciona:

1. **Teste com dados reais**: Adicione seus próprios atletas
2. **Configure permissões**: Crie treinadores para diferentes equipas
3. **Customize**: Modifique cores, logótipos, textos
4. **Integre**: Conecte com APIs externas se necessário
5. **Deploy**: Coloque em produção

---

## 💾 Como Limpar os Dados (Se Necessário)

Se quiser **remover os dados de demo** e começar do zero:

### Via Supabase Dashboard

1. Vá para **SQL Editor**
2. Crie uma **nova query**
3. Cole este SQL:

```sql
DELETE FROM public.athlete_evaluations;
DELETE FROM public.game_convocations;
DELETE FROM public.attendance;
DELETE FROM public.games;
DELETE FROM public.training_sessions;
DELETE FROM public.athletes;
DELETE FROM public.teams;
```

4. Clique **"Run"**
5. Pronto! Base de dados limpa.

---

## 📚 Ficheiros Relacionados

- `supabase/migrations/20260725024800_seed_demo_data.sql` - SQL da migração
- `scripts/seed-demo-data.ts` - Script Node.js (opcional)
- `DEMO_DATA.md` - Documentação detalhada
- `demo-data-summary.json` - Resumo em JSON
- `GUIA_SEED.md` - Este ficheiro

---

## 🎉 Sucesso!

Se chegou aqui sem erros, **parabéns!** 

A plataforma está pronta para ser testada com dados reais de exemplo. Divirta-se explorando todos os módulos!

**Dúvidas?** Consulte a documentação ou contacte o suporte.
