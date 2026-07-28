# 🌱 Dados de Demonstração

Este ficheiro contém instruções para carregar dados de exemplo na plataforma de gestão de basquetebol.

## 📋 O que será criado

Os dados de demonstração incluem:

- **5 Equipas**: Sub-10, Sub-12, Sub-14, Sub-16, Sub-18
- **15 Atletas**: 3 atletas por equipa com dados realistas
- **10 Treinos**: 2 treinos por equipa em datas variadas
- **5 Jogos**: 1 jogo por equipa com adversários reais
- **Registos de Assiduidade**: Marcações de presença nos treinos
- **Convocações**: Convocações para jogos com diferentes estados
- **Avaliações**: Avaliações de desempenho por escalão

## 🚀 Como Aplicar

### Opção 1: Via Supabase Web Editor (Recomendado)

1. **Aceda ao Supabase Dashboard**
   - Vá para [app.supabase.com](https://app.supabase.com)
   - Selecione o seu projeto

2. **Abra o SQL Editor**
   - Clique em "SQL Editor" no menu esquerdo
   - Clique em "New Query"

3. **Cole o SQL da Migração**
   - Abra o ficheiro: `supabase/migrations/20260725024800_seed_demo_data.sql`
   - Copie todo o conteúdo SQL
   - Cole no editor do Supabase

4. **Execute a Query**
   - Clique no botão "Run" (Ctrl+Enter / Cmd+Enter)
   - Aguarde a confirmação de sucesso

### Opção 2: Via Migrações Supabase CLI

Se tiver o Supabase CLI instalado:

```bash
# Executar a migração
supabase migration up

# Ou, especificamente:
supabase db push
```

### Opção 3: Via Script Node.js (Desenvolvimento Local)

```bash
# Certifique-se de que tem as variáveis de ambiente definidas
# (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)

npx tsx scripts/seed-demo-data.ts
```

## ✅ Verificação

Após aplicar a migração, verifique:

1. **Dashboard**
   - Deve mostrar 5 equipas
   - Deve mostrar 15 atletas totais
   - KPIs com dados de exemplo

2. **Atletas**
   - Página deve listar 15 atletas
   - Cada atleta com dados completos (foto, posição, altura, peso, etc.)

3. **Equipas**
   - 5 equipas (Sub-10 a Sub-18)
   - Cada equipa com 3 atletas

4. **Treinos**
   - 10 sessões de treino
   - 2 por equipa
   - Com conteúdos e objetivos

5. **Jogos**
   - 5 jogos agendados
   - 1 por equipa
   - Com adversários reais

6. **Assiduidade**
   - Matriz com atletas e treinos
   - Registos de presença variados
   - Cálculos de percentagem

7. **Convocações**
   - Convocações para cada jogo
   - Estados: convocado, ausente, lesionado
   - Observações incluídas

8. **Avaliações**
   - Avaliações por atleta
   - Escalas 1-5 em 6 dimensões
   - Gráficos de progressão

## 🧪 Casos de Teste

Com estes dados, pode testar:

### Assiduidade
- Filtragem por equipa e mês
- Cálculo automático de percentagens
- Alertas abaixo de 75%
- Estados: presente, justificada, injustificada, lesionado

### Convocações
- Seleção de jogo
- Convocação de atletas
- Estados de disponibilidade (lesionado)
- Observações

### Avaliações
- Preenchimento de formulário
- Cálculo de médias
- Visualização de progressão
- Análise de histórico

### Relatórios
- Exportação para PDF
- Filtragem por período
- Gráficos de tendências

### Permissões
- Acesso por papel (Admin, Coordenador, Treinador)
- Restrição por equipa para treinadores
- Visibilidade de dados confidenciais

## 🔄 Atualizar Dados

Se quiser modificar os dados de exemplo:

1. **Editar a Migração SQL**
   - Abra: `supabase/migrations/20260725024800_seed_demo_data.sql`
   - Modifique os valores INSERT
   - Execute novamente no Supabase

2. **Limpar Dados Anteriores**
   - No SQL Editor do Supabase, execute:
   ```sql
   DELETE FROM public.athlete_evaluations;
   DELETE FROM public.game_convocations;
   DELETE FROM public.attendance;
   DELETE FROM public.games;
   DELETE FROM public.training_sessions;
   DELETE FROM public.athletes;
   DELETE FROM public.teams;
   ```

## 📊 Estrutura de Dados

### Teams (Equipas)
- ID único
- Nome do escalão
- Descrição

### Athletes (Atletas)
- Dados pessoais completos
- Posição e medidas
- Contacto e encarregado
- Estado médico e lesões

### Training Sessions (Treinos)
- Data e hora
- Duração
- Conteúdos e objetivos
- Observações

### Games (Jogos)
- Adversário e competição
- Data, hora e local
- Resultado (a preencher)
- Observações

### Attendance (Assiduidade)
- Atleta, sessão/jogo
- Estado: presente, justificada, injustificada, lesionado

### Game Convocations (Convocações)
- Jogo e atleta
- Status: convocado, ausente, lesionado
- Observações

### Athlete Evaluations (Avaliações)
- Escalas 1-5: técnica, tática, física, atitude, assiduidade, potencial
- Data e época
- Observações

## 🆘 Problemas Comuns

**Erro: "Tabela não existe"**
- Certifique-se de que executou todas as migrações anteriores
- Execute: `supabase db push`

**Erro: "Violação de constraint"**
- Pode ser porque os dados já existem
- Use ON CONFLICT DO NOTHING (já incluído)

**Dados não aparecem na UI**
- Aguarde alguns segundos (cache)
- Recarregue a página (F5 ou Ctrl+R)
- Verifique as políticas RLS (Row Level Security)

**Erro de Permissões**
- Certifique-se de que está autenticado como Admin
- Verifique a tabela user_roles

## 💡 Próximos Passos

1. **Testar todos os módulos** com estes dados
2. **Verificar filtragens** e buscas
3. **Validar gráficos** e relatórios
4. **Testar permissões** por papel
5. **Avaliar performance** com volume de dados

## 📞 Suporte

Se encontrar problemas:
1. Verifique o ficheiro SQL em `supabase/migrations/`
2. Consulte os logs do Supabase
3. Verifique as políticas RLS nas tabelas
4. Teste com o Supabase CLI localmente
