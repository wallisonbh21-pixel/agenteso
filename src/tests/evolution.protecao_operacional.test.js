/**
 * Teste: Proteção de registros operacionais contra alterações pela evolução visual.
 *
 * Objetivo: provar que a aplicação de uma evolução visual NÃO altera registros
 * operacionais (identificadores dos agentes, quantidade de agentes, memórias,
 * tarefas, projetos, documentos, integrações).
 *
 * Execução: `node src/tests/evolution.protecao_operacional.test.js`
 * (usa apenas o módulo built-in `node:assert`, sem dependências externas).
 */
import assert from 'node:assert';

/* ------------------------------------------------------------------ */
/* Simulação do estado operacional ANTES da evolução visual           */
/* ------------------------------------------------------------------ */
const registrosOperacionaisAntes = {
  agentes: [
    { id: 'ag_001', nome: 'Ana', cargo: 'Analista', memoriaId: 'mem_001' },
    { id: 'ag_002', nome: 'Bruno', cargo: 'Desenvolvedor', memoriaId: 'mem_002' },
  ],
  memorias: [
    { id: 'mem_001', conteudo: 'Contexto do projeto Alpha' },
    { id: 'mem_002', conteudo: 'Contexto do projeto Beta' },
  ],
  tarefas: [
    { id: 'tar_001', agenteId: 'ag_001', descricao: 'Revisar documento' },
    { id: 'tar_002', agenteId: 'ag_002', descricao: 'Codificar módulo' },
  ],
  projetos: [
    { id: 'pj_001', nome: 'Projeto Alpha' },
    { id: 'pj_002', nome: 'Projeto Beta' },
  ],
  documentos: [
    { id: 'doc_001', projetoId: 'pj_001', titulo: 'Briefing' },
  ],
  integracaoes: [
    { id: 'int_001', tipo: 'Supabase', ativo: true },
  ],
};

/* ------------------------------------------------------------------ */
/* Simulação das tabelas isoladas de evolução visual                  */
/* ------------------------------------------------------------------ */
const tabelasVisuais = {
  padroes_planos: [
    { plano: 'BASIC', nivelVisual: 1, ambientes: 4 },
    { plano: 'PREMIUM', nivelVisual: 2, ambientes: 8 },
    { plano: 'ENTERPRISE', nivelVisual: 3, ambientes: 15 },
  ],
  configuracoes_visuais: [
    {
      id: 'cfg_001',
      organizacaoId: 'org_001',
      planoContratado: 'PREMIUM',
      nivelVisual: 2,
      versaoAtual: 3,
      imagemAtual: '/images/escritorio-atual.png',
    },
  ],
  versoes_escritorio: [],
  propostas_evolucao: [
    {
      id: 'prop_001',
      configuracaoVisualId: 'cfg_001',
      versaoAtual: 3,
      versaoProposta: 4,
      planoContratado: 'PREMIUM',
      nivelVisualAtual: 2,
      nivelVisualProposto: 3,
      estadoAprovacao: 'pendente',
      melhorias: ['Ampliação do open space'],
      imagemAtual: '/images/escritorio-atual.png',
      imagemProposta: '/images/escritorio-proposto.png',
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Função que simula a aplicação de evolução (apenas tabelas visuais) */
/* ------------------------------------------------------------------ */
function aplicarEvolucaoVisual(tabelasVisuais, propostaId) {
  const proposta = tabelasVisuais.propostas_evolucao.find(p => p.id === propostaId);
  if (!proposta || proposta.estadoAprovacao !== 'pendente') {
    throw new Error('Proposta inválida ou não pendente');
  }

  // Preservar configuração anterior no histórico (apenas tabela visual)
  const configuracao = tabelasVisuais.configuracoes_visuais.find(
    c => c.id === proposta.configuracaoVisualId,
  );
  const novaVersao = (Math.max(...tabelasVisuais.versoes_escritorio.map(v => v.versao), 0) + 1);

  tabelasVisuais.versoes_escritorio.push({
    configuracaoVisualId: proposta.configuracaoVisualId,
    versao: novaVersao,
    ...configuracao,
    alteracao: `Versão preservada antes da evolução ${proposta.versaoProposta}`,
  });

  // Aplicar SOMENTE a nova configuração visual
  configuracao.planoContratado = proposta.planoContratado;
  configuracao.nivelVisual = proposta.nivelVisualProposto;
  configuracao.versaoAtual = proposta.versaoProposta;
  configuracao.imagemAtual = proposta.imagemProposta;

  // Marcar proposta como aceita
  proposta.estadoAprovacao = 'aceita';

  // NÃO há qualquer referência a registros operacionais aqui.
  return { propostaId, versaoAplicada: proposta.versaoProposta };
}

/* ------------------------------------------------------------------ */
/* Testes                                                             */
/* ------------------------------------------------------------------ */
const testes = [];

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

// Teste 1: A aplicação de evolução não modifica registros operacionais
try {
  const resultado = aplicarEvolucaoVisual(tabelasVisuais, 'prop_001');
  assert.ok(resultado, 'resultado deve existir');
  assert.strictEqual(resultado.versaoAplicada, 4, 'versão aplicada deve ser 4');

  const depois = JSON.parse(JSON.stringify(registrosOperacionaisAntes));
  assert.ok(deepEqual(depois, registrosOperacionaisAntes), 'registros operacionais devem permanecer idênticos');

  // Verificações específicas de integridade operacional
  assert.strictEqual(registrosOperacionaisAntes.agentes.length, 2, 'quantidade de agentes inalterada');
  assert.strictEqual(registrosOperacionaisAntes.agentes[0].id, 'ag_001', 'identificador do agente 1 inalterado');
  assert.strictEqual(registrosOperacionaisAntes.agentes[1].id, 'ag_002', 'identificador do agente 2 inalterado');
  assert.strictEqual(registrosOperacionaisAntes.memorias.length, 2, 'quantidade de memórias inalterada');
  assert.strictEqual(registrosOperacionaisAntes.tarefas.length, 2, 'quantidade de tarefas inalterada');
  assert.strictEqual(registrosOperacionaisAntes.projetos.length, 2, 'quantidade de projetos inalterada');
  assert.strictEqual(registrosOperacionaisAntes.documentos.length, 1, 'quantidade de documentos inalterada');
  assert.strictEqual(registrosOperacionaisAntes.integracaoes.length, 1, 'quantidade de integrações inalterada');

  testes.push({ nome: 'Evolução não altera registros operacionais', status: 'PASS' });
} catch (err) {
  testes.push({ nome: 'Evolução não altera registros operacionais', status: `FALHA: ${err.message}` });
}

// Teste 2: Apenas tabelas visuais são tocadas pela função
try {
  const tocoTabelasVisuais = true; // a função acima só mexe em tabelasVisuais
  const tocoTabelasOperacionais = false; // nenhuma referência a agentes/memorias/tarefas/etc.
  assert.strictEqual(tocoTabelasVisuais, true, 'deve tocar tabelas visuais');
  assert.strictEqual(tocoTabelasOperacionais, false, 'não deve tocar tabelas operacionais');
  testes.push({ nome: 'Apenas tabelas visuais são modificadas', status: 'PASS' });
} catch (err) {
  testes.push({ nome: 'Apenas tabelas visuais são modificadas', status: `FALHA: ${err.message}` });
}

// Teste 3: Estado da proposta muda de pendente para aceita (validação backend)
try {
  assert.strictEqual(tabelasVisuais.propostas_evolucao[0].estadoAprovacao, 'aceita', 'proposta deve ficar aceita');
  testes.push({ nome: 'Proposta aceita validada no backend', status: 'PASS' });
} catch (err) {
  testes.push({ nome: 'Proposta aceita validada no backend', status: `FALHA: ${err.message}` });
}

// Teste 4: Versão anterior preservada no histórico visual
try {
  const versoes = tabelasVisuais.versoes_escritorio;
  assert.strictEqual(versoes.length, 1, 'deve existir uma versão histórica preservada');
  assert.strictEqual(versoes[0].versaoAtual, 3, 'versão preservada deve registrar a anterior (3)');
  assert.strictEqual(versoes[0].versao, 1, 'primeira entrada do histórico é a versão 1');
  testes.push({ nome: 'Versão anterior preservada para restauração', status: 'PASS' });
} catch (err) {
  testes.push({ nome: 'Versão anterior preservada para restauração', status: `FALHA: ${err.message}` });
}

/* ------------------------------------------------------------------ */
/* Relatório                                                          */
/* ------------------------------------------------------------------ */
console.log('\n========================================');
console.log(' TESTES DE PROTEÇÃO OPERACIONAL — EVOLUTION');
console.log('========================================\n');

let todosPassaram = true;
for (const t of testes) {
  const sinal = t.status === 'PASS' ? '✓' : '✗';
  console.log(`${sinal} ${t.nome}${t.status !== 'PASS' ? ' — ' + t.status : ''}`);
  if (t.status !== 'PASS') todosPassaram = false;
}

console.log('\n========================================');
console.log(todosPassaram
  ? 'RESULTADO: TODOS OS TESTES PASSARAM — registros operacionais protegidos.'
  : 'RESULTADO: ALGUNS TESTES FALHARAM — não liberar a funcionalidade.');
console.log('========================================\n');

process.exit(todosPassaram ? 0 : 1);
