-- Migração: Módulo Agente IA - assistentes de conversa por organização
-- Isolado das tabelas operacionais (evolucao visual, protecao operacional, etc.)

-- 1. Agentes de IA disponíveis por organização
CREATE TABLE agentes_ia (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizacao_id UUID NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    instrucao_sistema TEXT NOT NULL DEFAULT 'Você é um assistente útil.',
    modelo TEXT NOT NULL DEFAULT 'gpt-4o-mini',
    temperatura NUMERIC NOT NULL DEFAULT 0.7 CHECK (temperatura >= 0 AND temperatura <= 2),
    max_tokens INTEGER NOT NULL DEFAULT 1000 CHECK (max_tokens >= 1 AND max_tokens <= 4000),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_agentes_ia_nome_org UNIQUE (organizacao_id, nome)
);

-- 2. Conversas entre usuários e agentes
CREATE TABLE conversas_agente (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agente_id UUID NOT NULL REFERENCES agentes_ia(id) ON DELETE CASCADE,
    organizacao_id UUID NOT NULL,
    titulo TEXT NOT NULL DEFAULT 'Nova conversa',
    ativa BOOLEAN NOT NULL DEFAULT TRUE,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Mensagens trocadas nas conversas
CREATE TABLE mensagens_agente (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversa_id UUID NOT NULL REFERENCES conversas_agente(id) ON DELETE CASCADE,
    papel TEXT NOT NULL CHECK (papel IN ('usuario', 'assistente', 'sistema')),
    conteudo TEXT NOT NULL,
    tokens_usados INTEGER,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE agentes_ia ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversas_agente ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensagens_agente ENABLE ROW LEVEL SECURITY;

-- Políticas RLS: agentes de IA
CREATE POLICY agentes_ia_org_select ON agentes_ia
    FOR SELECT USING (auth.uid() = organizacao_id);

CREATE POLICY agentes_ia_org_insert ON agentes_ia
    FOR INSERT WITH CHECK (auth.uid() = organizacao_id);

CREATE POLICY agentes_ia_org_update ON agentes_ia
    FOR UPDATE USING (auth.uid() = organizacao_id);

CREATE POLICY agentes_ia_org_delete ON agentes_ia
    FOR DELETE USING (auth.uid() = organizacao_id);

-- Políticas RLS: conversas
CREATE POLICY conversas_agente_org_select ON conversas_agente
    FOR SELECT USING (auth.uid() = organizacao_id);

CREATE POLICY conversas_agente_org_insert ON conversas_agente
    FOR INSERT WITH CHECK (auth.uid() = organizacao_id);

CREATE POLICY conversas_agente_org_update ON conversas_agente
    FOR UPDATE USING (auth.uid() = organizacao_id);

CREATE POLICY conversas_agente_org_delete ON conversas_agente
    FOR DELETE USING (auth.uid() = organizacao_id);

-- Políticas RLS: mensagens (vinculadas à conversa/organização)
CREATE POLICY mensagens_agente_org_select ON mensagens_agente
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM conversas_agente c
            WHERE c.id = mensagens_agente.conversa_id
            AND c.organizacao_id = auth.uid()
        )
    );

CREATE POLICY mensagens_agente_org_insert ON mensagens_agente
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM conversas_agente c
            WHERE c.id = mensagens_agente.conversa_id
            AND c.organizacao_id = auth.uid()
        )
    );

CREATE POLICY mensagens_agente_org_delete ON mensagens_agente
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM conversas_agente c
            WHERE c.id = mensagens_agente.conversa_id
            AND c.organizacao_id = auth.uid()
        )
    );

-- Índices para performance
CREATE INDEX idx_agentes_ia_organizacao ON agentes_ia(organizacao_id);
CREATE INDEX idx_conversas_agente_agente ON conversas_agente(agente_id);
CREATE INDEX idx_conversas_agente_organizacao ON conversas_agente(organizacao_id);
CREATE INDEX idx_mensagens_agente_conversa ON mensagens_agente(conversa_id);
CREATE INDEX idx_mensagens_agente_criada ON mensagens_agente(criada_em);
