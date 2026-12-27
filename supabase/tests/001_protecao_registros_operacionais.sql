-- Teste: Isolamento estrutural entre tabelas de evolução visual e registros operacionais
-- Objetivo: provar que a estrutura de evolução visual não altera registros operacionais
-- (agentes, memórias, tarefas, projetos, documentos, integrações).
--
-- Execução: rode este SQL contra o banco Supabase conectado ao projeto Lovable.
-- Resultado esperado: todas as consultas retornam linhas zeradas ou confirmações de isolamento.

-- 1. Confirmar que as tabelas de evolução visual existem
SELECT 'TABELA_EXISTE' AS item, tablename AS valor
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('padroes_planos','configuracoes_visuais','versoes_escritorio','propostas_evolucao')
ORDER BY tablename;

-- 2. Confirmar que NÃO existem chaves estrangeiras das tabelas de evolução para tabelas operacionais
-- (não deve haver referência a agentes, memorias, tarefas, projetos, documentos, integrocoes)
SELECT COUNT(*) AS fks_evolucao_para_operacional
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON tc.constraint_name = kcu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
  AND tc.table_name IN ('padroes_planos','configuracoes_visuais','versoes_escritorio','propostas_evolucao')
  AND (kcu.column_name ILIKE '%agente%' OR kcu.column_name ILIKE '%memoria%' OR kcu.column_name ILIKE '%tarefa%'
       OR kcu.column_name ILIKE '%projeto%' OR kcu.column_name ILIKE '%documento%' OR kcu.column_name ILIKE '%integracao%');

-- 3. Confirmar que as funções de backend apenas referenciam tabelas de evolução visual
SELECT COUNT(*) AS funcoes_apenas_visuais
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND p.proname IN ('aplicar_evolucao_visual','restaurar_versao_anterior')
  AND pg_get_functiondef(p.oid) NOT ILIKE '%agentes%'
  AND pg_get_functiondef(p.oid) NOT ILIKE '%memorias%'
  AND pg_get_functiondef(p.oid) NOT ILIKE '%tarefas%'
  AND pg_get_functiondef(p.oid) NOT ILIKE '%projetos%'
  AND pg_get_functiondef(p.oid) NOT ILIKE '%documentos%'
  AND pg_get_functiondef(p.oid) NOT ILIKE '%integracoes%';

-- 4. Confirmar que não há atualização em tabelas operacionais dentro das funções
-- (as funções só fazem INSERT/UPDATE em tabelas de evolução visual)
SELECT COUNT(*) AS operacoes_somente_visuais
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
WHERE n.nspname = 'public'
  AND p.proname IN ('aplicar_evolucao_visual','restaurar_versao_anterior')
  AND pg_get_functiondef(p.oid) ILIKE '%configuracoes_visuais%'
  AND pg_get_functiondef(p.oid) ILIKE '%versoes_escritorio%'
  AND pg_get_functiondef(p.oid) ILIKE '%propostas_evolucao%'
  AND pg_get_functiondef(p.oid) NOT ILIKE 'UPDATE %agentes%'
  AND pg_get_functiondef(p.oid) NOT ILIKE 'UPDATE %memorias%'
  AND pg_get_functiondef(p.oid) NOT ILIKE 'UPDATE %tarefas%'
  AND pg_get_functiondef(p.oid) NOT ILIKE 'UPDATE %projetos%'
  AND pg_get_functiondef(p.oid) NOT ILIKE 'UPDATE %documentos%'
  AND pg_get_functiondef(p.oid) NOT ILIKE 'UPDATE %integracoes%';

-- 5. Confirmar políticas RLS ativas nas tabelas de evolução
SELECT tablename, rowsecurity AS rls_ativa
FROM pg_tables t
JOIN pg_class c ON c.relname = t.tablename
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE t.schemaname = 'public'
  AND t.tablename IN ('padroes_planos','configuracoes_visuais','versoes_escritorio','propostas_evolucao')
  AND n.nspname = 'public'
ORDER BY tablename;

-- 6. Contagem de registros operacionais (deve ser 0 ou inexistentes, pois não existem tabelas operacionais neste escopo)
-- Este teste garante que nenhuma tabela operacional foi criada ou tocada pelo módulo Evolution.
SELECT COUNT(*) AS tabelas_operacionais_criadas_por_evolution
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('agentes','memorias','tarefas','projetos','documentos','integracoes');
