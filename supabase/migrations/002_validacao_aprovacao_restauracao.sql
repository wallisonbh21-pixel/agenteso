-- Migração: Validação de aprovação, aplicação segura e restauração de versão
-- Executa apenas sobre tabelas visuais. Nunca toca em tabelas operacionais.

-- Função: aplicar evolução visual após validação de aprovação
-- Regras:
-- 1. Valida organização do usuário
-- 2. Valida que a proposta está pendente
-- 3. Valida que a versão proposta é a próxima (versao_atual + 1)
-- 4. Preserva configuração anterior em versoescritorio
-- 5. Aplica somente configuração visual na configuracoes_visuais
-- 6. Marca proposta como aceita
-- Nunca atualiza tabelas operacionais (agentes, memórias, tarefas, projetos, documentos, integrações)
CREATE OR REPLACE FUNCTION aplicar_evolucao_visual(
    p_proposta_id UUID,
    p_usuario_id UUID
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_config_id UUID;
    v_organizacao_id UUID;
    v_estado TEXT;
    v_versao_atual INT;
    v_versao_proposta INT;
    v_escritorio_proposto JSONB;
    v_nivel_proposto INT;
    v_plano TEXT;
    v_melhorias JSONB;
    v_versao_nova INT;
BEGIN
    -- 1. Buscar proposta e validar organização
    SELECT pe.configuracao_visual_id, pe.estado_aprovacao, pe.versao_atual,
           pe.versao_proposta, pe.escritorio_proposto, pe.nivel_visual_proposto,
           pe.plano_contratado, pe.melhorias, cv.organizacao_id, cv.versao_atual
    INTO v_config_id, v_estado, v_versao_atual, v_versao_proposta,
         v_escritorio_proposto, v_nivel_proposto, v_plano, v_melhorias,
         v_organizacao_id, v_versao_atual
    FROM propostas_evolucao pe
    JOIN configuracoes_visuais cv ON cv.id = pe.configuracao_visual_id
    WHERE pe.id = p_proposta_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Proposta de evolução não encontrada';
    END IF;

    -- 2. Validar que o usuário pertence à organização
    IF v_organizacao_id IS DISTINCT FROM p_usuario_id THEN
        RAISE EXCEPTION 'Usuário não autorizado para esta organização';
    END IF;

    -- 3. Validar estado da aprovação
    IF v_estado <> 'pendente' THEN
        RAISE EXCEPTION 'Proposta não está pendente (estado atual: %)', v_estado;
    END IF;

    -- 4. Validar versão visual atual confere com a proposta
    IF v_versao_atual <> (SELECT versao_atual FROM configuracoes_visuais WHERE id = v_config_id) THEN
        RAISE EXCEPTION 'Versão visual atual diverge da proposta';
    END IF;

    -- 5. Validar que a versão proposta é a próxima sequencial
    IF v_versao_proposta <> (SELECT versao_atual FROM configuracoes_visuais WHERE id = v_config_id) + 1 THEN
        RAISE EXCEPTION 'Versão proposta não é a próxima evolução disponível';
    END IF;

    -- 6. Preservar configuração anterior como versão histórica
    v_versao_nova := (SELECT COALESCE(MAX(versao), 0) + 1 FROM versoescritorio WHERE configuracao_visual_id = v_config_id);

    INSERT INTO versoescritorio (
        configuracao_visual_id, versao, plano_contratado, nivel_visual,
        planta_escritorio, tamanho_ambientes, moveis, decoracao, iluminacao,
        plantas, equipamentos_cenograficos, salas, elementos_arquitetonicos,
        imagem, alteracao, aplicada_em
    )
    SELECT
        v_config_id, v_versao_nova, cv.plano_contratado, cv.nivel_visual,
        cv.planta_escritorio, cv.tamanho_ambientes, cv.moveis, cv.decoracao, cv.iluminacao,
        cv.plantas, cv.equipamentos_cenograficos, cv.salas, cv.elementos_arquitetonicos,
        cv.imagem_atual, 'Versão preservada antes da evolução ' || v_versao_proposta, now()
    FROM configuracoes_visuais cv WHERE cv.id = v_config_id;

    -- 7. Aplicar somente a nova configuração visual (não toca tabelas operacionais)
    UPDATE configuracoes_visuais
    SET
        plano_contratado = v_plano,
        nivel_visual = v_nivel_proposto,
        versao_atual = v_versao_proposta,
        planta_escritorio = COALESCE(v_escritorio_proposto->'planta_escritorio', '{}'::jsonb),
        tamanho_ambientes = COALESCE(v_escritorio_proposto->'tamanho_ambientes', '{}'::jsonb),
        moveis = COALESCE(v_escritorio_proposto->'moveis', '[]'::jsonb),
        decoracao = COALESCE(v_escritorio_proposto->'decoracao', '[]'::jsonb),
        iluminacao = COALESCE(v_escritorio_proposto->'iluminacao', '{}'::jsonb),
        plantas = COALESCE(v_escritorio_proposto->'plantas', '[]'::jsonb),
        equipamentos_cenograficos = COALESCE(v_escritorio_proposto->'equipamentos_cenograficos', '[]'::jsonb),
        salas = COALESCE(v_escritorio_proposto->'salas', '[]'::jsonb),
        elementos_arquitetonicos = COALESCE(v_escritorio_proposto->'elementos_arquitetonicos', '[]'::jsonb),
        imagem_atual = v_escritorio_proposto->>'imagem_proposta',
        updated_at = now()
    WHERE id = v_config_id;

    -- 8. Marcar proposta como aceita
    UPDATE propostas_evolucao
    SET estado_aprovacao = 'aceita', aprovado_por = p_usuario_id,
        aprovado_em = now(), updated_at = now()
    WHERE id = p_proposta_id;

    RETURN jsonb_build_object(
        'status', 'aplicada',
        'proposta_id', p_proposta_id,
        'versao_aplicada', v_versao_proposta,
        'configuracao_visual_id', v_config_id,
        'versao_anterior_preservada', v_versao_nova
    );
END;
$$;

-- Função: restaurar versão visual anterior
-- Recria a configuração a partir da versão histórica preservada em versoescritorio
-- Nunca atualiza tabelas operacionais
CREATE OR REPLACE FUNCTION restaurar_versao_anterior(
    p_configuracao_visual_id UUID,
    p_usuario_id UUID,
    p_versao_destino INT
) RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_organizacao_id UUID;
    v_versao_atual INT;
    v_registro versoescritorio%ROWTYPE;
BEGIN
    -- Validar organização
    SELECT organizacao_id INTO v_organizacao_id
    FROM configuracoes_visuais WHERE id = p_configuracao_visual_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Configuração visual não encontrada';
    END IF;

    IF v_organizacao_id IS DISTINCT FROM p_usuario_id THEN
        RAISE EXCEPTION 'Usuário não autorizado para esta organização';
    END IF;

    -- Buscar versão histórica alvo
    SELECT * INTO v_registro
    FROM versoescritorio
    WHERE configuracao_visual_id = p_configuracao_visual_id
      AND versao = p_versao_destino
    ORDER BY created_at DESC
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Versão destino não encontrada no histórico';
    END IF;

    -- Não restaurar para a versão já em vigor
    IF p_versao_destino = (SELECT versao_atual FROM configuracoes_visuais WHERE id = p_configuracao_visual_id) THEN
        RAISE EXCEPTION 'A versão destino já está em vigor';
    END IF;

    -- Restaurar campos visuais somente
    UPDATE configuracoes_visuais
    SET
        plano_contratado = v_registro.plano_contratado,
        nivel_visual = v_registro.nivel_visual,
        planta_escritorio = v_registro.planta_escritorio,
        tamanho_ambientes = v_registro.tamanho_ambientes,
        moveis = v_registro.moveis,
        decoracao = v_registro.decoracao,
        iluminacao = v_registro.iluminacao,
        plantas = v_registro.plantas,
        equipamentos_cenograficos = v_registro.equipamentos_cenograficos,
        salas = v_registro.salas,
        elementos_arquitetonicos = v_registro.elementos_arquitetonicos,
        imagem_atual = v_registro.imagem,
        versao_atual = v_registro.versao,
        updated_at = now()
    WHERE id = p_configuracao_visual_id;

    RETURN jsonb_build_object(
        'status', 'restaurada',
        'configuracao_visual_id', p_configuracao_visual_id,
        'versao_restaurada', v_registro.versao
    );
END;
$$;

-- Conceder execução das funções apenas a usuários autenticados
REVOKE ALL ON FUNCTION aplicar_evolucao_visual(UUID, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION restaurar_versao_anterior(UUID, UUID, INT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION aplicar_evolucao_visual(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION restaurar_versao_anterior(UUID, UUID, INT) TO authenticated;

-- Índice auxiliar para restauração rápida por versão
CREATE INDEX idx_versoes_escritorio_versao_config ON versoescritorio(configuracao_visual_id, versao DESC);
