-- Seed Demo Data for Basketball Management Platform
-- Creates 5 teams (Sub-10 to Sub-18) with 3 athletes each, 2 trainings per team, 1 game per team

-- Insert Demo Teams (Sub-10, Sub-12, Sub-14, Sub-16, Sub-18)
INSERT INTO public.teams (id, nome, escalaio, descricao, created_at) VALUES
('team-sub10-001', 'Escalão Sub-10', 'Sub-10', 'Equipa de formação iniciação - Sub-10', NOW()),
('team-sub12-001', 'Escalão Sub-12', 'Sub-12', 'Equipa de desenvolvimento inicial - Sub-12', NOW()),
('team-sub14-001', 'Escalão Sub-14', 'Sub-14', 'Equipa de desenvolvimento intermédio - Sub-14', NOW()),
('team-sub16-001', 'Escalão Sub-16', 'Sub-16', 'Equipa de desenvolvimento avançado - Sub-16', NOW()),
('team-sub18-001', 'Escalão Sub-18', 'Sub-18', 'Equipa de competição nacional - Sub-18', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Demo Athletes (3 por team = 15 total)
-- SUB-10
INSERT INTO public.athletes (id, nome, numero_atleta, data_nascimento, equipa, posicao, altura, peso, mao_dominante, email, contacto, encarregado_nome, encarregado_telefone, encarregado_email, data_entrada, estado_medico, alergias, lesoes, observacoes, team_id, created_at) VALUES
-- Sub-10 Athletes
('athlete-sub10-001', 'João Silva', 10, '2016-03-15', 'team-sub10-001', 'Base', '155', '48', 'Destro', 'joao.silva@demo.pt', '912345678', 'Maria Silva', '912345678', 'maria@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Atleta promissor', 'team-sub10-001', NOW()),
('athlete-sub10-002', 'Pedro Costa', 11, '2016-06-22', 'team-sub10-001', 'Ala', '158', '50', 'Esquerdo', 'pedro.costa@demo.pt', '912345679', 'José Costa', '912345679', 'jose@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Desenvolvimento rápido', 'team-sub10-001', NOW()),
('athlete-sub10-003', 'Carlos Mendes', 12, '2016-09-10', 'team-sub10-001', 'Pivot', '162', '55', 'Destro', 'carlos.mendes@demo.pt', '912345680', 'Ana Mendes', '912345680', 'ana@demo.pt', NOW(), 'Saudável', 'Alergia ao leite', 'Nenhuma', 'Bom controlo defensivo', 'team-sub10-001', NOW()),

-- Sub-12 Athletes
('athlete-sub12-001', 'Bruno Dias', 20, '2014-01-18', 'team-sub12-001', 'Base', '165', '58', 'Destro', 'bruno.dias@demo.pt', '912345681', 'Conceição Dias', '912345681', 'conceicao@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Liderança potencial', 'team-sub12-001', NOW()),
('athlete-sub12-002', 'Miguel Ferreira', 21, '2014-04-05', 'team-sub12-001', 'Ala', '170', '62', 'Destro', 'miguel.ferreira@demo.pt', '912345682', 'Helena Ferreira', '912345682', 'helena@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Entorse ligeira tornozelo D', 'Recuperação em progresso', 'team-sub12-001', NOW()),
('athlete-sub12-003', 'Ricardo Oliveira', 22, '2014-07-30', 'team-sub12-001', 'Pivot', '175', '68', 'Esquerdo', 'ricardo.oliveira@demo.pt', '912345683', 'Fátima Oliveira', '912345683', 'fatima@demo.pt', NOW(), 'Saudável', 'Alergia a amendoim', 'Nenhuma', 'Potencial técnico', 'team-sub12-001', NOW()),

-- Sub-14 Athletes
('athlete-sub14-001', 'Gonçalo Santos', 30, '2012-02-14', 'team-sub14-001', 'Base', '172', '65', 'Destro', 'goncalo.santos@demo.pt', '912345684', 'Isadora Santos', '912345684', 'isadora@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Visão de jogo excellente', 'team-sub14-001', NOW()),
('athlete-sub14-002', 'Tiago Rocha', 31, '2012-05-21', 'team-sub14-001', 'Ala', '177', '70', 'Destro', 'tiago.rocha@demo.pt', '912345685', 'Joana Rocha', '912345685', 'joana@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Lesão anterior ombro', 'Monitorizar movimento', 'team-sub14-001', NOW()),
('athlete-sub14-003', 'Duarte Monteiro', 32, '2012-08-09', 'team-sub14-001', 'Pivot', '182', '76', 'Destro', 'duarte.monteiro@demo.pt', '912345686', 'Madalena Monteiro', '912345686', 'madalena@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Força e coordenação', 'team-sub14-001', NOW()),

-- Sub-16 Athletes
('athlete-sub16-001', 'Nuno Pereira', 40, '2010-03-11', 'team-sub16-001', 'Base', '178', '72', 'Destro', 'nuno.pereira@demo.pt', '912345687', 'Teresa Pereira', '912345687', 'teresa@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Capitão potencial', 'team-sub16-001', NOW()),
('athlete-sub16-002', 'Filipe Gomes', 41, '2010-06-25', 'team-sub16-001', 'Ala', '183', '78', 'Esquerdo', 'filipe.gomes@demo.pt', '912345688', 'Raquel Gomes', '912345688', 'raquel@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Entorse ligeira joelho', 'Em repouso, fora 5 dias', 'team-sub16-001', NOW()),
('athlete-sub16-003', 'Afonso Ribeiro', 42, '2010-09-13', 'team-sub16-001', 'Pivot', '188', '85', 'Destro', 'afonso.ribeiro@demo.pt', '912345689', 'Catarina Ribeiro', '912345689', 'catarina@demo.pt', NOW(), 'Saudável', 'Alergia ao pólen', 'Nenhuma', 'Domínio de defesa', 'team-sub16-001', NOW()),

-- Sub-18 Athletes
('athlete-sub18-001', 'Rui Lemos', 50, '2008-01-20', 'team-sub18-001', 'Base', '182', '78', 'Destro', 'rui.lemos@demo.pt', '912345690', 'Eulália Lemos', '912345690', 'eulalia@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Potencial profissional', 'team-sub18-001', NOW()),
('athlete-sub18-002', 'Vasco Alves', 51, '2008-04-07', 'team-sub18-001', 'Ala', '185', '82', 'Destro', 'vasco.alves@demo.pt', '912345691', 'Lurdes Alves', '912345691', 'lurdes@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Distensão muscular coxa', 'Recuperação prevista 3 dias', 'team-sub18-001', NOW()),
('athlete-sub18-003', 'Neves Tavares', 52, '2008-07-16', 'team-sub18-001', 'Pivot', '190', '90', 'Destro', 'neves.tavares@demo.pt', '912345692', 'Filipa Tavares', '912345692', 'filipa@demo.pt', NOW(), 'Saudável', 'Nenhuma', 'Nenhuma', 'Liderança técnica', 'team-sub18-001', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Demo Training Sessions (2 per team = 10 total)
INSERT INTO public.training_sessions (id, team_id, data_sessao, hora_inicio, duracao_minutos, conteudos, objetivos, observacoes, created_at) VALUES
-- Sub-10 Trainings
('training-sub10-001', 'team-sub10-001', CURRENT_DATE + INTERVAL '1 day', '17:30:00', 60, 'Aquecimento, Técnica de passe, Coordenação, Encerramento', 'Melhorar precisão de passe, Desenvolvimento da coordenação motora', 'Treino leve e divertido', NOW()),
('training-sub10-002', 'team-sub10-001', CURRENT_DATE + INTERVAL '3 days', '18:00:00', 60, 'Aquecimento, Defesa, Trabalho de posição, Jogo livre', 'Conceitos básicos de defesa, Compreensão de espaço', 'Enfoque lúdico', NOW()),

-- Sub-12 Trainings
('training-sub12-001', 'team-sub12-001', CURRENT_DATE + INTERVAL '2 days', '18:00:00', 75, 'Aquecimento, Sistemas ofensivos simples, Pick and roll, Jogo', 'Introdução a ofensiva estruturada, Comunicação em jogo', 'Observar colaboração', NOW()),
('training-sub12-002', 'team-sub12-001', CURRENT_DATE + INTERVAL '4 days', '17:45:00', 75, 'Aquecimento, Defesa em zona, Transições rápidas, Jogo', 'Defesa coletiva, Contra-ataque eficiente', 'Enfoque em transições', NOW()),

-- Sub-14 Trainings
('training-sub14-001', 'team-sub14-001', CURRENT_DATE + INTERVAL '1 day', '19:00:00', 90, 'Aquecimento, Ofensiva estruturada, Defesa individual, Simulação de jogo', 'Tática ofensiva avançada, Marcação homem a homem', 'Elevar nível de competição', NOW()),
('training-sub14-002', 'team-sub14-001', CURRENT_DATE + INTERVAL '3 days', '19:15:00', 90, 'Aquecimento, Fundamentais técnicos, Trabalho de força, Jogo 5x5', 'Consolidar fundamentos, Condicionamento físico', 'Preparação para competição', NOW()),

-- Sub-16 Trainings
('training-sub16-001', 'team-sub16-001', CURRENT_DATE + INTERVAL '2 days', '19:30:00', 100, 'Aquecimento, Ofensiva pick and roll avançada, Defesa em transição, Jogo competitivo', 'Sistemas de jogo complexos, Execução sob pressão', 'Preparação para séries eliminatórias', NOW()),
('training-sub16-002', 'team-sub16-001', CURRENT_DATE + INTERVAL '5 days', '19:00:00', 100, 'Aquecimento, Trabalhado de força e condicionamento, Técnica ofensiva, Análise de vídeo', 'Desenvolvimento físico, Análise de desempenho', 'Sessão de preparação intensiva', NOW()),

-- Sub-18 Trainings
('training-sub18-001', 'team-sub18-001', CURRENT_DATE + INTERVAL '1 day', '20:00:00', 120, 'Aquecimento, Ofensiva avançada, Defesa sofisticada, Situações de jogo real', 'Jogo de alto nível, Decisões rápidas sob pressão', 'Preparação de elite', NOW()),
('training-sub18-002', 'team-sub18-001', CURRENT_DATE + INTERVAL '4 days', '20:00:00', 120, 'Aquecimento, Força máxima, Condicionamento anaeróbio, Jogo tático', 'Desenvolvimento atlético, Tática de quadra avançada', 'Estágio de pré-temporada', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Demo Games (1 per team = 5 total)
INSERT INTO public.games (id, team_id, adversario, competicao, data_jogo, hora_jogo, local_jogo, resultado, golos_proprios, golos_adversarios, observacoes, created_at) VALUES
('game-sub10-001', 'team-sub10-001', 'ABC Cascais', 'Campeonato Regional', CURRENT_DATE + INTERVAL '7 days', '10:00:00', 'Ginásio Salesianos - Estoril', NULL, NULL, NULL, 'Primeiro jogo da temporada', NOW()),
('game-sub12-001', 'team-sub12-001', 'Sporting Lisboa', 'Taça da Região', CURRENT_DATE + INTERVAL '8 days', '14:00:00', 'Pavilhão Multiusos - Caparica', NULL, NULL, NULL, 'Jogo importante da taça', NOW()),
('game-sub14-001', 'team-sub14-001', 'Benfica', 'Campeonato Nacional', CURRENT_DATE + INTERVAL '6 days', '16:00:00', 'Ginásio Salesianos - Estoril', NULL, NULL, NULL, 'Clássico regional', NOW()),
('game-sub16-001', 'team-sub16-001', 'Lusitânia', 'Campeonato Nacional Série A', CURRENT_DATE + INTERVAL '9 days', '18:00:00', 'Ginásio Salesianos - Estoril', NULL, NULL, NULL, 'Jogo de preparação', NOW()),
('game-sub18-001', 'team-sub18-001', 'Ovarense', 'Campeonato Nacional Série A', CURRENT_DATE + INTERVAL '10 days', '19:30:00', 'Ginásio Salesianos - Estoril', NULL, NULL, NULL, 'Jogo de 1ª fase', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Demo Attendance Records (sample attendance for the first training of each team)
INSERT INTO public.attendance (id, athlete_id, session_id, status, created_at) VALUES
-- Sub-10 Attendance
('att-sub10-001-001', 'athlete-sub10-001', 'training-sub10-001', 'presente', NOW()),
('att-sub10-002-001', 'athlete-sub10-002', 'training-sub10-001', 'presente', NOW()),
('att-sub10-003-001', 'athlete-sub10-003', 'training-sub10-001', 'justificada', NOW()),

-- Sub-12 Attendance
('att-sub12-001-001', 'athlete-sub12-001', 'training-sub12-001', 'presente', NOW()),
('att-sub12-002-001', 'athlete-sub12-002', 'training-sub12-001', 'injustificada', NOW()),
('att-sub12-003-001', 'athlete-sub12-003', 'training-sub12-001', 'presente', NOW()),

-- Sub-14 Attendance
('att-sub14-001-001', 'athlete-sub14-001', 'training-sub14-001', 'presente', NOW()),
('att-sub14-002-001', 'athlete-sub14-002', 'training-sub14-001', 'presente', NOW()),
('att-sub14-003-001', 'athlete-sub14-003', 'training-sub14-001', 'lesionado', NOW()),

-- Sub-16 Attendance
('att-sub16-001-001', 'athlete-sub16-001', 'training-sub16-001', 'presente', NOW()),
('att-sub16-002-001', 'athlete-sub16-002', 'training-sub16-001', 'lesionado', NOW()),
('att-sub16-003-001', 'athlete-sub16-003', 'training-sub16-001', 'presente', NOW()),

-- Sub-18 Attendance
('att-sub18-001-001', 'athlete-sub18-001', 'training-sub18-001', 'presente', NOW()),
('att-sub18-002-001', 'athlete-sub18-002', 'training-sub18-001', 'lesionado', NOW()),
('att-sub18-003-001', 'athlete-sub18-003', 'training-sub18-001', 'presente', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Demo Game Convocations (sample convocations for first game of each team)
INSERT INTO public.game_convocations (id, game_id, athlete_id, status, observacoes, created_at) VALUES
-- Sub-10 Game Convocations
('conv-sub10-001-001', 'game-sub10-001', 'athlete-sub10-001', 'convocado', 'Jogador importante para o ataque', NOW()),
('conv-sub10-002-001', 'game-sub10-001', 'athlete-sub10-002', 'convocado', NULL, NOW()),
('conv-sub10-003-001', 'game-sub10-001', 'athlete-sub10-003', 'ausente', 'Limitado na última sessão de treino', NOW()),

-- Sub-12 Game Convocations
('conv-sub12-001-001', 'game-sub12-001', 'athlete-sub12-001', 'convocado', 'Capitão do jogo', NOW()),
('conv-sub12-002-001', 'game-sub12-001', 'athlete-sub12-002', 'lesionado', 'Entorse - em repouso', NOW()),
('conv-sub12-003-001', 'game-sub12-001', 'athlete-sub12-003', 'convocado', NULL, NOW()),

-- Sub-14 Game Convocations
('conv-sub14-001-001', 'game-sub14-001', 'athlete-sub14-001', 'convocado', 'Distribuidor principal', NOW()),
('conv-sub14-002-001', 'game-sub14-001', 'athlete-sub14-002', 'convocado', NULL, NOW()),
('conv-sub14-003-001', 'game-sub14-001', 'athlete-sub14-003', 'convocado', NULL, NOW()),

-- Sub-16 Game Convocations
('conv-sub16-001-001', 'game-sub16-001', 'athlete-sub16-001', 'convocado', 'Base principal', NOW()),
('conv-sub16-002-001', 'game-sub16-001', 'athlete-sub16-002', 'lesionado', 'Lesão no joelho - fora 7-10 dias', NOW()),
('conv-sub16-003-001', 'game-sub16-001', 'athlete-sub16-003', 'convocado', 'Defesa importante', NOW()),

-- Sub-18 Game Convocations
('conv-sub18-001-001', 'game-sub18-001', 'athlete-sub18-001', 'convocado', 'Armador titular', NOW()),
('conv-sub18-002-001', 'game-sub18-001', 'athlete-sub18-002', 'convocado', 'Ala ofensivo', NOW()),
('conv-sub18-003-001', 'game-sub18-001', 'athlete-sub18-003', 'convocado', 'Pivot defensivo', NOW())
ON CONFLICT (id) DO NOTHING;

-- Insert Demo Evaluations (sample evaluations for each athlete)
INSERT INTO public.athlete_evaluations (id, athlete_id, epoca, data_avaliacao, tecnica, tatica, fisica, atitude, assiduidade, potencial, observacoes, created_at) VALUES
-- Sub-10 Evaluations
('eval-sub10-001-001', 'athlete-sub10-001', '2025-2026', CURRENT_DATE, 4, 3, 4, 5, 5, 4, 'Muito dedicado, bom futuro', NOW()),
('eval-sub10-002-001', 'athlete-sub10-002', '2025-2026', CURRENT_DATE, 3, 3, 3, 4, 4, 3, 'Precisa de mais concentração', NOW()),
('eval-sub10-003-001', 'athlete-sub10-003', '2025-2026', CURRENT_DATE, 4, 4, 3, 4, 3, 4, 'Defensor natural', NOW()),

-- Sub-12 Evaluations
('eval-sub12-001-001', 'athlete-sub12-001', '2025-2026', CURRENT_DATE, 4, 4, 4, 5, 4, 5, 'Capitão potencial', NOW()),
('eval-sub12-002-001', 'athlete-sub12-002', '2025-2026', CURRENT_DATE, 3, 3, 2, 3, 3, 3, 'Em recuperação de lesão', NOW()),
('eval-sub12-003-001', 'athlete-sub12-003', '2025-2026', CURRENT_DATE, 5, 4, 4, 4, 5, 5, 'Excelente desempenho técnico', NOW()),

-- Sub-14 Evaluations
('eval-sub14-001-001', 'athlete-sub14-001', '2025-2026', CURRENT_DATE, 4, 5, 4, 5, 5, 5, 'Visão de jogo excepcional', NOW()),
('eval-sub14-002-001', 'athlete-sub14-002', '2025-2026', CURRENT_DATE, 4, 3, 3, 4, 4, 4, 'Necessária reabilitação completa', NOW()),
('eval-sub14-003-001', 'athlete-sub14-003', '2025-2026', CURRENT_DATE, 5, 4, 5, 5, 5, 5, 'Atleta destaque do escalão', NOW()),

-- Sub-16 Evaluations
('eval-sub16-001-001', 'athlete-sub16-001', '2025-2026', CURRENT_DATE, 5, 5, 5, 5, 5, 5, 'Futuro potencial nacional', NOW()),
('eval-sub16-002-001', 'athlete-sub16-002', '2025-2026', CURRENT_DATE, 4, 4, 3, 4, 3, 4, 'Lesão anterior - monitorizar', NOW()),
('eval-sub16-003-001', 'athlete-sub16-003', '2025-2026', CURRENT_DATE, 4, 4, 5, 5, 5, 5, 'Liderança defensiva', NOW()),

-- Sub-18 Evaluations
('eval-sub18-001-001', 'athlete-sub18-001', '2025-2026', CURRENT_DATE, 5, 5, 5, 5, 5, 5, 'Atleta profissional em formação', NOW()),
('eval-sub18-002-001', 'athlete-sub18-002', '2025-2026', CURRENT_DATE, 4, 4, 4, 4, 4, 4, 'Lesão recente - precisa tempo', NOW()),
('eval-sub18-003-001', 'athlete-sub18-003', '2025-2026', CURRENT_DATE, 5, 5, 5, 5, 5, 5, 'Capitão natural', NOW())
ON CONFLICT (id) DO NOTHING;
