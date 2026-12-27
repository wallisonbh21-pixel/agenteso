-- Migração: Módulo Evolution - Estrutura isolada para evolução visual
-- Não toca em tabelas operacionais (agentes, memórias, tarefas, projetos, documentos, integrações)

-- 1. Padrões de plano (BASIC, PREMIUM, ENTERPRISE)
CREATE TABLE padroes_planos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plano TEXT NOT NULL UNIQUE CHECK (plano IN ('BASIC', 'PREMIUM', 'ENTERPRISE')),
    descricao TEXT NOT NULL,
    tamanho_escritorio TEXT NOT NULL,
    nivel_visual INTEGER NOT NULL DEFAULT 1 CHECK (nivel_visual >= 1 AND nivel_visual <= 3),
    quantidade_ambientes INTEGER NOT NULL DEFAULT 1,
    mover_superiores BOOLEAN NOT NULL DEFAULT FALSE,
    salas_executivas BOOLEAN NOT NULL DEFAULT FALSE,
    ambientes_especiais BOOLEAN NOT NULL DEFAULT FALSE,
    arquitetura_premium BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Configuração visual atual por organização (isolada dos registros operacionais)
CREATE TABLE configuracoes_visuais (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizacao_id UUID NOT NULL,
    plano_contratado TEXT NOT NULL CHECK (plano_contratado IN ('BASIC', 'PREMIUM', 'ENTERPRISE')),
    nivel_visual INTEGER NOT NULL DEFAULT 1 CHECK (nivel_visual >= 1 AND nivel_visual <= 3),
    versao_atual INTEGER NOT NULL DEFAULT 1 CHECK (versao_atual >= 1),
    planta_escritorio JSONB NOT NULL DEFAULT '{}'::jsonb,
    tamanho_ambientes JSONB NOT NULL DEFAULT '{}'::jsonb,
    moveis JSONB NOT NULL DEFAULT '[]'::jsonb,
    decoracao JSONB NOT NULL DEFAULT '[]'::jsonb,
    iluminacao JSONB NOT NULL DEFAULT '{}'::jsonb,
    plantas JSONB NOT NULL DEFAULT '[]'::jsonb,
    equipamentos_cenograficos JSONB NOT NULL DEFAULT '[]'::jsonb,
    salas JSONB NOT NULL DEFAULT '[]'::jsonb,
    elementos_arquitetonicos JSONB NOT NULL DEFAULT '[]'::jsonb,
    imagem_atual TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_configuracoes_visuais_organizacao UNIQUE (organizacao_id)
);

-- 3. Versões do escritório (histórico de alterações visuais)
CREATE TABLE versoescritorio (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    configuracao_visual_id UUID NOT NULL REFERENCES configuracoes_visuais(id) ON DELETE CASCADE,
    versao INTEGER NOT NULL CHECK (versao >= 1),
    plano_contratado TEXT NOT NULL CHECK (plano_contratado IN ('BASIC', 'PREMIUM', 'ENTERPRISE')),
    nivel_visual INTEGER NOT NULL CHECK (nivel_visual >= 1 AND nivel_visual <= 3),
    planta_escritorio JSONB NOT NULL DEFAULT '{}'::jsonb,
    tamanho_ambientes JSONB NOT NULL DEFAULT '{}'::jsonb,
    moveis JSONB NOT NULL DEFAULT '[]'::jsonb,
    decoracao JSONB NOT NULL DEFAULT '[]'::jsonb,
    iluminacao JSONB NOT NULL DEFAULT '{}'::jsonb,
    plantas JSONB NOT NULL DEFAULT '[]'::jsonb,
    equipamentos_cenograficos JSONB NOT NULL DEFAULT '[]'::jsonb,
    salas JSONB NOT NULL DEFAULT '[]'::jsonb,
    elementos_arquitetonicos JSONB NOT NULL DEFAULT '[]'::jsonb,
    imagem TEXT,
    alteracao TEXT NOT NULL,
    aplicada_em TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_versoes_escritorio_versao UNIQUE (configuracao_visual_id, versao)
);

-- 4. Propostas de evolução
CREATE TABLE propostas_evolucao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    configuracao_visual_id UUID NOT NULL REFERENCES configuracoes_visuais(id) ON DELETE CASCADE,
    versao_atual INTEGER NOT NULL CHECK (versao_atual >= 1),
    versao_proposta INTEGER NOT NULL CHECK (versao_proposta >= 1),
    plano_contratado TEXT NOT NULL CHECK (plano_contratado IN ('BASIC', 'PREMIUM', 'ENTERPRISE')),
    nivel_visual_atual INTEGER NOT NULL CHECK (nivel_visual_atual >= 1 AND nivel_visual_atual <= 3),
    nivel_visual_proposto INTEGER NOT NULL CHECK (nivel_visual_proposto >= 1 AND nivel_visual_proposto <= 3),
    escritorio_atual JSONB NOT NULL DEFAULT '{}'::jsonb,
    escritorio_proposto JSONB NOT NULL DEFAULT '{}'::jsonb,
    melhorias JSONB NOT NULL DEFAULT '[]'::jsonb,
    imagem_atual TEXT,
    imagem_proposta TEXT,
    data_disponibilizacao TIMESTAMPTZ NOT NULL DEFAULT now(),
    estado_aprovacao TEXT NOT NULL DEFAULT 'pendente' CHECK (estado_aprovacao IN ('pendente', 'aceita', 'adiada')),
    aprovado_por UUID,
    aprovado_em TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS em todas as tabelas
ALTER TABLE padroes_planos ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes_visuais ENABLE ROW LEVEL SECURITY;
ALTER TABLE versoescritorio ENABLE ROW LEVEL SECURITY;
ALTER TABLE propostas_evolucao ENABLE ROW LEVEL SECURITY;

-- Políticas RLS: leitura pública para padrões de plano
CREATE POLICY padroes_planos_select_public ON padroes_planos
    FOR SELECT USING (true);

-- Políticas RLS: organização gerencia sua própria configuração visual
CREATE POLICY configuracoes_visuais_org_select ON configuracoes_visuais
    FOR SELECT USING (auth.uid() = organizacao_id OR organizacao_id = auth.uid());

CREATE POLICY configuracoes_visuais_org_insert ON configuracoes_visuais
    FOR INSERT WITH CHECK (auth.uid() = organizacao_id);

CREATE POLICY configuracoes_visuais_org_update ON configuracoes_visuais
    FOR UPDATE USING (auth.uid() = organizacao_id);

CREATE POLICY configuracoes_visuais_org_delete ON configuracoes_visuais
    FOR DELETE USING (auth.uid() = organizacao_id);

-- Políticas RLS: versões do escritório vinculadas à organização
CREATE POLICY versoescritorio_org_select ON versoescritorio
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM configuracoes_visuais cv
            WHERE cv.id = versoescritorio.configuracao_visual_id
            AND (cv.organizacao_id = auth.uid())
        )
    );

CREATE POLICY versoescritorio_org_insert ON versoescritorio
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM configuracoes_visuais cv
            WHERE cv.id = versoescritorio.configuracao_visual_id
            AND (cv.organizacao_id = auth.uid())
        )
    );

-- Políticas RLS: propostas de evolução vinculadas à organização
CREATE POLICY propostas_evolucao_org_select ON propostas_evolucao
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM configuracoes_visuais cv
            WHERE cv.id = propostas_evolucao.configuracao_visual_id
            AND (cv.organizacao_id = auth.uid())
        )
    );

CREATE POLICY propostas_evolucao_org_insert ON propostas_evolucao
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM configuracoes_visuais cv
            WHERE cv.id = propostas_evolucao.configuracao_visual_id
            AND (cv.organizacao_id = auth.uid())
        )
    );

CREATE POLICY propostas_evolucao_org_update ON propostas_evolucao
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM configuracoes_visuais cv
            WHERE cv.id = propostas_evolucao.configuracao_visual_id
            AND (cv.organizacao_id = auth.uid())
        )
    );

-- Índices para performance
CREATE INDEX idx_configuracoes_visuais_organizacao ON configuracoes_visuais(organizacao_id);
CREATE INDEX idx_versoes_escritorio_configuracao ON versoescritorio(configuracao_visual_id);
CREATE INDEX idx_propostas_evolucao_configuracao ON propostas_evolucao(configuracao_visual_id);
CREATE INDEX idx_propostas_evolucao_estado ON propostas_evolucao(estado_aprovacao);
