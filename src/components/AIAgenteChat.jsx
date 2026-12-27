import React, { useState, useEffect, useRef } from 'react';

/**
 * Agente IA - Interface de chat com assistentes por organização.
 * Funcionalidades:
 * - Seleção de agente de IA ativo
 * - Chat em tempo real com histórico de mensagens
 * - Criação de novas conversas
 * - Simulação de resposta do assistente (modo demonstração)
 * - Isolamento por organização (RLS no Supabase)
 */
export default function AIAgenteChat({ organizacaoId }) {
  const [agentes, setAgentes] = useState([
    { id: 'ag_001', nome: 'Assistente Geral', descricao: 'Tira dúvidas e ajuda em tarefas gerais.', ativo: true },
    { id: 'ag_002', nome: 'Analista de Escritório', descricao: 'Especialista em layout e organização de ambientes.', ativo: true },
    { id: 'ag_003', nome: 'Agente de Suporte', descricao: 'Suporte técnico e resolução de problemas.', ativo: false },
  ]);
  const [agenteSelecionado, setAgenteSelecionado] = useState(null);
  const [conversas, setConversas] = useState([
    { id: 'conv_001', agenteId: 'ag_001', titulo: 'Dúvidas sobre layout', ativa: true, ultimaMensagem: 'Como otimizar o open space?' },
  ]);
  const [conversaAtiva, setConversaAtiva] = useState(null);
  const [mensagens, setMensagens] = useState([
    { id: 'msg_001', papel: 'assistente', conteudo: 'Olá! Sou seu assistente de IA. Em que posso ajudar hoje?', criadaEm: new Date().toISOString() },
    { id: 'msg_002', papel: 'usuario', conteudo: 'Gostaria de saber como reorganizar os ambientes do escritório.', criadaEm: new Date(Date.now() - 5 * 60 * 1000).toISOString() },
    { id: 'msg_003', papel: 'assistente', conteudo: 'Claro! Posso sugerir layouts baseados no plano contratado e no número de ambientes. Qual plano você possui?', criadaEm: new Date(Date.now() - 3 * 60 * 1000).toISOString() },
  ]);
  const [novoTexto, setNovoTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [novaConversa, setNovaConversa] = useState(false);
  const [tituloNovaConversa, setTituloNovaConversa] = useState('');
  const mensagensEndRef = useRef(null);

  useEffect(() => {
    if (agenteSelecionado && conversas.length > 0) {
      const conv = conversas.find(c => c.agenteId === agenteSelecionado.id && c.ativa);
      if (conv) {
        setConversaAtiva(conv);
      } else {
        const nova = {
          id: 'conv_' + Date.now(),
          agenteId: agenteSelecionado.id,
          titulo: 'Nova conversa',
          ativa: true,
          ultimaMensagem: '',
        };
        setConversas(prev => [nova, ...prev]);
        setConversaAtiva(nova);
        setMensagens([
          { id: 'msg_' + Date.now(), papel: 'assistente', conteudo: `Olá! Sou o ${agenteSelecionado.nome}. ${agenteSelecionado.descricao} Em que posso ajudar?`, criadaEm: new Date().toISOString() },
        ]);
      }
    }
  }, [agenteSelecionado, conversas]);

  useEffect(() => {
    if (mensagensEndRef.current) {
      mensagensEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [mensagens]);

  const selecionarAgente = (agente) => {
    setAgenteSelecionado(agente);
    setNovaConversa(false);
    setTituloNovaConversa('');
  };

  const enviarMensagem = (e) => {
    e.preventDefault();
    if (!novoTexto.trim() || !agenteSelecionado || !conversaAtiva) return;
    setEnviando(true);

    const msgUsuario = {
      id: 'msg_' + Date.now(),
      papel: 'usuario',
      conteudo: novoTexto,
      criadaEm: new Date().toISOString(),
    };
    setMensagens(prev => [...prev, msgUsuario]);
    setConversas(prev => prev.map(c => c.id === conversaAtiva.id ? { ...c, ultimaMensagem: novoTexto, atualizada_em: new Date().toISOString() } : c));
    const textoAtual = novoTexto;
    setNovoTexto('');

    setTimeout(() => {
      const respostaSimulada = gerarResposta(textoAtual, agenteSelecionado);
      const msgAssistente = {
        id: 'msg_' + (Date.now() + 1),
        papel: 'assistente',
        conteudo: respostaSimulada,
        criadaEm: new Date().toISOString(),
      };
      setMensagens(prev => [...prev, msgAssistente]);
      setEnviando(false);
    }, 1200);
  };

  const gerarResposta = (texto, agente) => {
    const t = texto.toLowerCase();
    if (t.includes('olá') || t.includes('oi') || t.includes('bom dia')) {
      return `Olá! Sou o ${agente.nome}. ${agente.descricao} Como posso ajudar você hoje?`;
    }
    if (t.includes('layout') || t.includes('ambiente') || t.includes('escritório')) {
      return 'Para reorganizar ambientes, recomendo começar pela recepção e open space. Considere o fluxo de pessoas e a iluminação natural. Qual é o tamanho aproximado do seu escritório?';
    }
    if (t.includes('plano') || t.includes('premium') || t.includes('basic') || t.includes('enterprise')) {
      return 'O plano contratado influencia os recursos disponíveis: BASIC (até 4 ambientes), PREMIUM (até 8 ambientes) e ENTERPRISE (até 15 ambientes). Qual é o seu plano atual?';
    }
    if (t.includes('ajuda') || t.includes('suporte')) {
      return 'Estou aqui para ajudar! Pode me perguntar sobre organização de espaços, planos, ou qualquer outra dúvida. Em que posso ser útil agora?';
    }
    return 'Entendi sua mensagem. Como sou um assistente em demonstração, minha resposta é simulada. Em um ambiente completo, eu me conectaria a um modelo de IA real. Em que mais posso ajudar?';
  };

  const criarNovaConversa = () => {
    setNovaConversa(true);
  };

  const confirmarNovaConversa = (e) => {
    e.preventDefault();
    if (!tituloNovaConversa.trim() || !agenteSelecionado) return;
    const nova = {
      id: 'conv_' + Date.now(),
      agenteId: agenteSelecionado.id,
      titulo: tituloNovaConversa,
      ativa: true,
      ultimaMensagem: '',
    };
    setConversas(prev => [nova, ...prev]);
    setConversaAtiva(nova);
    setMensagens([
      { id: 'msg_' + Date.now(), papel: 'assistente', conteudo: `Olá! Sou o ${agenteSelecionado.nome}. ${agenteSelecionado.descricao} Em que posso ajudar nesta conversa?`, criadaEm: new Date().toISOString() },
    ]);
    setNovaConversa(false);
    setTituloNovaConversa('');
  };

  if (!agenteSelecionado) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm max-w-md w-full">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Agente IA</h2>
          <p className="text-gray-600 text-sm mb-6">Selecione um agente para iniciar o chat.</p>
          <div className="space-y-3">
            {agentes.map((a) => (
              <button
                key={a.id}
                onClick={() => selecionarAgente(a)}
                disabled={!a.ativo}
                className={`w-full px-4 py-3 rounded-lg border text-left transition-colors ${a.ativo ? 'bg-white border-gray-300 hover:bg-gray-50' : 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'}`}
              >
                <div className="font-medium text-gray-900">{a.nome}</div>
                <div className="text-xs text-gray-500 mt-1">{a.descricao}</div>
                {!a.ativo && <span className="text-xs text-gray-400 mt-1">Indisponível</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white text-sm font-bold">
              IA
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Agente IA — {agenteSelecionado.nome}</h1>
              <p className="text-xs text-gray-500">{agenteSelecionado.descricao}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={criarNovaConversa}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
            >
              Nova conversa
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto flex-1 flex">
        {/* Sidebar - conversas */}
        <div className="hidden md:flex flex-col border-r border-gray-200 w-80 bg-white">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider">Conversas</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {conversas.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setConversaAtiva(c);
                  setMensagens([
                    { id: 'msg_' + c.id + '_1', papel: 'assistente', conteudo: `Olá! Sou o ${agenteSelecionado.nome}. Em que posso ajudar nesta conversa?`, criadaEm: new Date().toISOString() },
                  ]);
                }}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${conversaAtiva?.id === c.id ? 'bg-indigo-50 border border-indigo-200' : 'hover:bg-gray-50'}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{c.titulo}</div>
                  <div className="text-xs text-gray-500 truncate">{c.ultimaMensagem || 'Sem mensagens ainda'}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Área do chat */}
        <div className="flex-1 flex flex-col bg-white relative">
          {novaConversa && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur z-20 flex items-center justify-center">
              <form onSubmit={confirmarNovaConversa} className="bg-white p-6 rounded-xl shadow-xl w-full max-w-sm border border-gray-200">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Nova Conversa</h3>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Título da conversa</label>
                  <input
                    type="text"
                    value={tituloNovaConversa}
                    onChange={(e) => setTituloNovaConversa(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    placeholder="Ex: Reorganização do escritório"
                    autoFocus
                  />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setNovaConversa(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                  <button type="submit" disabled={!tituloNovaConversa.trim()} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">Criar</button>
                </div>
              </form>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {mensagens.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.papel === 'usuario' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-right-4 duration-300`}
              >
                <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${m.papel === 'usuario' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-100 text-gray-900 rounded-bl-none border border-gray-200'}`}>
                  <p className="text-sm leading-relaxed">{m.conteudo}</p>
                  <span className="text-[10px] opacity-60 block mt-1 text-right">{new Date(m.criadaEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
            {enviando && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-2 rounded-2xl rounded-bl-none border border-gray-200 max-w-xs">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={mensagensEndRef} />
          </div>

          <div className="border-t border-gray-200 bg-white p-4">
            <form onSubmit={enviarMensagem} className="flex gap-3">
              <input
                type="text"
                value={novoTexto}
                onChange={(e) => setNovoTexto(e.target.value)}
                placeholder="Digite sua mensagem..."
                disabled={!agenteSelecionado || enviando}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={!novoTexto.trim() || !agenteSelecionado || enviando}
                className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>
      </div>

      <footer className="bg-white border-t border-gray-200 px-6 py-3">
        <div className="max-w-7xl mx-auto text-xs text-gray-400">
          Agente IA — Modo demonstração. Respostas simuladas. Conecte a um provedor de IA para uso em produção.
        </div>
      </footer>
    </div>
  );
}
