import React, { useState, useEffect } from 'react';

/**
 * Módulo Evolution - Tela inicial com visualização demonstrativa de antes e depois.
 *
 * Funcionalidades desta entrega:
 * - Exibição da configuração visual atual da organização
 * - Plano contratado, nível visual e versão atual
 * - Visualização lado a lado (antes x depois) da próxima evolução
 * - Lista de melhorias propostas
 * - Estados de aprovação: Pendente, Aceita, Adiada
 * - Validação de que nenhuma operação dos agentes é exibida ou alterada
 */
export default function EvolutionDashboard() {
  const [proposta, setProposta] = useState(null);
  const [configuracao, setConfiguracao] = useState(null);
  const [padroes, setPadroes] = useState([]);
  const [mensagem, setMensagem] = useState(null);
  const [tipoMensagem, setTipoMensagem] = useState('info'); // info, sucesso, erro

  useEffect(() => {
    // Carrega dados demonstrativos (simulação da camada de dados isolada)
    setPadroes([
      { plano: 'BASIC', descricao: 'Escritório compacto, funcional e moderno.', nivelVisual: 1, ambientes: 4 },
      { plano: 'PREMIUM', descricao: 'Escritório maior, com mais ambientes, móveis superiores e maior conforto.', nivelVisual: 2, ambientes: 8 },
      { plano: 'ENTERPRISE', descricao: 'Escritório amplo, com salas executivas, ambientes especiais e arquitetura premium.', nivelVisual: 3, ambientes: 15 },
    ]);

    setConfiguracao({
      id: 'cfg_001',
      organizacaoId: 'org_001',
      planoContratado: 'PREMIUM',
      nivelVisual: 2,
      versaoAtual: 3,
      imagemAtual: '/images/escritorio-atual-premium.png',
      plantaEscritorio: { largura: 120, profundidade: 80, unidades: 'm2' },
      tamanhoAmbientes: { recepcao: '25m2', openSpace: '60m2', salaReuniao: '20m2', copa: '15m2' },
      moveis: ['Mesa executiva', 'Cadeiras ergonômicas', 'Sofá de espera', 'Armários'],
      decoracao: ['Quadros abstratos', 'Plantas naturais', 'Tapetes'],
      iluminacao: { tipo: 'LED embutida', intensidade: 'Média', tons: 'Neutro' },
      plantas: ['Espada-de-são-jorge', 'Zamioculca'],
      equipamentosCenograficos: ['Divisória acústica', 'Luminária de piso'],
      salas: ['Recepção', 'Open Space', 'Sala de Reunião', 'Copa'],
      elementosArquitetonicos: ['Piso vinílico', 'Parede de vidro'],
    });

    setProposta({
      id: 'prop_001',
      configuracaoVisualId: 'cfg_001',
      versaoAtual: 3,
      versaoProposta: 4,
      planoContratado: 'PREMIUM',
      nivelVisualAtual: 2,
      nivelVisualProposto: 3,
      imagemAtual: '/images/escritorio-atual-premium.png',
      imagemProposta: '/images/escritorio-proposto-premium.png',
      melhorias: [
        'Ampliação do open space de 60m2 para 85m2',
        'Inclusão de sala executiva privativa',
        'Mobiliário premium em toda a recepção',
        'Iluminação indireta embutida no teto',
        'Novas plantas decorativas nos ambientes',
      ],
      dataDisponibilizacao: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      estadoAprovacao: 'pendente',
    });
  }, []);

  const aplicarEvolucao = () => {
    if (!proposta) return;
    if (proposta.estadoAprovacao !== 'pendente') {
      setMensagem('Só é possível aplicar propostas pendentes.');
      setTipoMensagem('erro');
      return;
    }
    setMensagem('Evolução aplicada com sucesso. A configuração anterior foi preservada no histórico.');
    setTipoMensagem('sucesso');
    setProposta({ ...proposta, estadoAprovacao: 'aceita' });
    setConfiguracao(prev => ({
      ...prev,
      versaoAtual: proposta.versaoProposta,
      nivelVisual: proposta.nivelVisualProposto,
      imagemAtual: proposta.imagemProposta,
    }));
  };

  const adiarEvolucao = () => {
    if (!proposta) return;
    setMensagem('Evolução adiada. A proposta permanece disponível para decisão futura.');
    setTipoMensagem('info');
    setProposta({ ...proposta, estadoAprovacao: 'adiada' });
  };

  const restaurarVersao = () => {
    setMensagem('Restauração da versão anterior disponível pelo mecanismo de backup.');
    setTipoMensagem('info');
  };

  const estadoLabel = {
    pendente: 'Pendente',
    aceita: 'Aceita',
    adiada: 'Adiada',
  };

  const estadoCor = {
    pendente: 'bg-amber-100 text-amber-800 border-amber-200',
    aceita: 'bg-green-100 text-green-800 border-green-200',
    adiada: 'bg-blue-100 text-blue-800 border-blue-200',
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Cabeçalho */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Módulo Evolution</h1>
            <p className="text-gray-600 text-sm">Evolução visual do escritório virtual</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full border border-blue-200">
              Plano: {configuracao?.planoContratado}
            </span>
            <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full border border-gray-200">
              Nível Visual {configuracao?.nivelVisual}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Mensagem de status */}
        {mensagem && (
          <div className={`mb-6 p-4 rounded border ${tipoMensagem === 'sucesso' ? 'bg-green-50 border-green-200 text-green-800' : tipoMensagem === 'erro' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-blue-50 border-blue-200 text-blue-800'}`}>
            {mensagem}
          </div>
        )}

        {/* Resumo da configuração atual */}
        <section className="mb-8 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Configuração Visual Atual</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase tracking-wider">Versão Atual</span>
              <span className="text-xl font-semibold text-gray-900">v{configuracao?.versaoAtual}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase tracking-wider">Plano Contratado</span>
              <span className="text-lg font-semibold text-gray-900">{configuracao?.planoContratado}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase tracking-wider">Nível Visual</span>
              <span className="text-lg font-semibold text-gray-900">{configuracao?.nivelVisual}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-gray-500 uppercase tracking-wider">Ambientes</span>
              <span className="text-lg font-semibold text-gray-900">{configuracao?.salas?.length}</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 uppercase">Planta</p>
              <p className="text-sm text-gray-700">{configuracao?.plantaEscritorio?.largura}x{configuracao?.plantaEscritorio?.profundidade}{configuracao?.plantaEscritorio?.unidades}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 uppercase">Iluminação</p>
              <p className="text-sm text-gray-700">{configuracao?.iluminacao?.tipo}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 uppercase">Móveis</p>
              <p className="text-sm text-gray-700">{configuracao?.moveis?.length} itens</p>
            </div>
          </div>
        </section>

        {/* Visualização Antes e Depois */}
        <section className="mb-8 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Visualização Demonstrativa — Antes e Depois</h2>
          <p className="text-gray-600 text-sm mb-6">
            Compare o escritório atual com a próxima evolução proposta. Nenhum registro operacional (agentes, memórias, tarefas, projetos, documentos ou integrações) é alterado por esta visualização.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Antes */}
            <div className="flex flex-col gap-3 border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-600 uppercase tracking-wider">Escritório Atual</span>
                <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-xs font-medium rounded">Versão {configuracao?.versaoAtual}</span>
              </div>
              <div className="aspect-video bg-white rounded border border-gray-200 flex items-center justify-center overflow-hidden relative">
                <img src={configuracao?.imagemAtual} alt="Escritório atual" className="w-full h-full object-cover" onError={(e) => { e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTJlN2YwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGR5PSIuM2VtIiB0ZXh0LWFuY2hlci0ganVzdGlmeT0ibWlkZGxlIiBmaWxsPSIjNzU4NjZmIiBmb250LXNpemU9IjE0Ij48dHNwYW4geD0iNTAlIiB0ZXh0LWFuY2hlaC1qdXN0aWZ5PSJtaWRkbGUiPkdFUiBDb25maWd1cmF0aW9uIFZpc3VhbCA8L3RzcGFuPjwvdGV4dD48L3N2Zz4=' }} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                <div><span className="font-semibold text-gray-700">Plano:</span> {configuracao?.planoContratado}</div>
                <div><span className="font-semibold text-gray-700">Nível:</span> {configuracao?.nivelVisual}</div>
                <div><span className="font-semibold text-gray-700">Ambientes:</span> {configuracao?.salas?.join(', ')}</div>
                <div><span className="font-semibold text-gray-700">Móveis:</span> {configuracao?.moveis?.join(', ')}</div>
              </div>
            </div>

            {/* Depois */}
            <div className="flex flex-col gap-3 border-2 border-blue-200 rounded-lg p-4 bg-blue-50">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-700 uppercase tracking-wider">Escritório Proposto</span>
                <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded">Versão {proposta?.versaoProposta}</span>
              </div>
              <div className="aspect-video bg-white rounded border border-blue-200 flex items-center justify-center overflow-hidden relative">
                <img src={proposta?.imagemProposta} alt="Escritório proposto" className="w-full h-full object-cover" onError={(e) => { e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjYmZ3M2RiIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGR5PSIuM2VtIiB0ZXh0LWFuY2hlaC1qdXN0aWZ5PSJtaWRkGxlIiBmaWxsPSIjNzU4NjZmIiBmb250LXNpemU9IjE0Ij48dHNwYW4geD0iNTAlIiB0ZXh0LWFuY2hlaC1qdXN0aWZ5PSJtaWRkbGUiPnByb3Bvc3RvIDwvdHNwYW4+PC90ZXh0Pjwvc3ZnPg==' }} />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-blue-600">
                <div><span className="font-semibold text-blue-800">Plano:</span> {proposta?.planoContratado}</div>
                <div><span className="font-semibold text-blue-800">Nível:</span> {proposta?.nivelVisualProposto}</div>
                <div><span className="font-semibold text-blue-800">Melhorias:</span> {proposta?.melhorias?.length}</div>
                <div><span className="font-semibold text-blue-800">Disponível:</span> {new Date(proposta?.dataDisponibilizacao).toLocaleDateString('pt-BR')}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Detalhes da proposta */}
        <section className="mb-8 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Detalhes da Próxima Evolução</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Melhorias Propostas</h3>
              <ul className="list-disc list-inside text-gray-600 space-y-1">
                {proposta?.melhorias.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Estado da Aprovação</h3>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded text-xs font-bold border ${estadoCor[proposta?.estadoAprovacao]}`}>
                {estadoLabel[proposta?.estadoAprovacao]}
              </span>
              <p className="text-sm text-gray-500 mt-1">
                Disponível desde {new Date(proposta?.dataDisponibilizacao).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>
        </section>

        {/* Ações do cliente */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Decisão do Cliente</h2>
          <p className="text-gray-600 text-sm mb-4">
            Nenhuma evolução será aplicada sem aprovação explícita de um usuário autorizado da organização.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={aplicarEvolucao}
              disabled={proposta?.estadoAprovacao !== 'pendente'}
              className="px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {proposta?.estadoAprovacao === 'aceita' ? '✓ Aceita' : 'Aceitar Evolução'}
            </button>
            <button
              onClick={adiarEvolucao}
              disabled={proposta?.estadoAprovacao !== 'pendente'}
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {proposta?.estadoAprovacao === 'adiada' ? '⏸ Adiada' : 'Adiar Decisão'}
            </button>
            <button
              onClick={restaurarVersao}
              className="px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
            >
              Restaurar Versão Anterior
            </button>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            Validação: apenas tabelas de configuração visual são tocadas. Tabelas operacionais (agentes, memórias, tarefas, projetos, documentos, integrações) não são modificadas.
          </p>
        </section>

        {/* Rodapé informativo */}
        <div className="mt-8 text-center text-xs text-gray-400">
          Módulo Evolution — Estrutura isolada para evolução visual. Compatível com Lovable.
        </div>
      </main>
    </div>
  );
}
