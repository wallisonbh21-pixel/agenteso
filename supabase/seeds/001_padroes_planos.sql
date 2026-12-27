-- Seed: Padrões de plano para o módulo Evolution (BASIC, PREMIUM, ENTERPRISE)
-- Insere apenas os três padrões configuráveis, sem tocar em dados operacionais

INSERT INTO padroes_planos (plano, descricao, tamanho_escritorio, nivel_visual, quantidade_ambientes, mover_superiores, salas_executivas, ambientes_especiais, arquitetura_premium) VALUES
('BASIC', 'Escritório compacto, funcional e moderno.', 'Compacto', 1, 4, FALSE, FALSE, FALSE, FALSE),
('PREMIUM', 'Escritório maior, com mais ambientes, móveis superiores e maior conforto.', 'Médio', 2, 8, TRUE, FALSE, FALSE, FALSE),
('ENTERPRISE', 'Escritório amplo, com salas executivas, ambientes especiais e arquitetura premium.', 'Amplo', 3, 15, TRUE, TRUE, TRUE, TRUE)
ON CONFLICT (plano) DO NOTHING;
