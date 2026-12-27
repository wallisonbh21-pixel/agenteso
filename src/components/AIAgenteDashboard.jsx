import React, { useState } from 'react';

/**
 * Dashboard de Agentes IA - gerenciamento de assistentes por organização.
 * Funcionalidades:
 * - Listagem de agentes cadastrados
 * - Ativação/desativação de agentes
 * - Edição de instruções do sistema e parâmetros
 * - Isolamento por organização
 */
export default function AIAgenteDashboard({ organizacaoId }) {
  const [agentes, setAgentes] = useState([
    {
      id: 'ag_001',
      nome: 'Assistente Geral',
      descricao: 'Tira dúvidas e ajuda em tarefas gerais.',
      instrucao: 'Você é um assistente útil, cordial e direto.',
      modelo: 'gpt-4o-mini',
      temperatura: 0.7,
      maxTokens: 1000,
      ativo: true,
    },
    {
      id: 'ag_002',
      nome: 'Analista de Escritório',
      descricao: 'Especialista em layout e organização de ambientes.',
      instrucao: 'Você é um analista especializado em layout corporativo.',
      modelo: 'gpt-4o-mini',
      temperatura: 0.5,
      maxTokens: 1500,
      ativo: true,
    },
    {
      id: 'ag_003',
      nome: 'Agente de Suporte',
      descricao: 'Suporte técnico e resolução de problemas.',
      instrucao: 'Você é um agente de suporte técnico paciente e claro.',
      modelo: 'gpt-4o-mini',
      temperatura: 0.3,
      maxTokens: 800,
      ativo: false,
    },
  ]);
  const [editando, setEditando] = useState(null);
  const [novoAgente, setNovoAgente] = useState(false);
  const [form, setForm] = useState({
    nome: '',
    descricao: '',
    instrucao: 'Você é um assistente útil.',
    modelo: 'gpt-4o-mini',
    temperatura: 0.7,
    maxTokens: 1000,
  });

  const alternarAtivo = (id) => {
    setAgentes(prev => prev.map(a => a.id === id ? { ...a, ativo: !a.ativo } : a));
  };

  const iniciarEdicao = (agente) => {
    setEditando(agente.id);
    setForm({ ...agente });
  };

  const cancelarEdicao = () => {
    setEditando(null);
    setForm({ nome: '', descricao: '', instrucao: '', modelo: 'gpt-4o-mini', temperatura: 0.7, maxTokens: 1000 });
  };

  const salvarEdicao = (e) => {
    e.preventDefault();
    setAgentes(prev => prev.map(a => a.id === editando ? { ...a, ...form } : a));
    setEditando(null);
  };

  const excluirAgente = (id) => {
    if (!confirm('Tem certeza que deseja excluir este agente?')) return;
    setAgentes(prev => prev.filter(a => a.id !== id));
    if (editando === id) setEditando(null);
  };

  const iniciarNovo = () => {
    setNovoAgente(true);
    setForm({ nome: '', descricao: '', instrucao: 'Você é um assistente útil.', modelo: 'gpt-4o-mini', temperatura: 0.7, maxTokens: 1000 });
  };

  const cancelarNovo = () => setNovoAgente(false);

  const salvarNovo = (e) => {
    e.preventDefault();
    const novo = {
      id: 'ag_' + Date.now(),
      ...form,
      ativo: true,
    };
    setAgentes(prev => [novo, ...prev]);
    setNovoAgente(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Gerenciador de Agentes IA</h1>
            <p className="text-gray-600 text-sm">Configure e gerencie assistentes de IA para sua organização.</p>
          </div>
          <button
            onClick={iniciarNovo}
            className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            + Novo Agente
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {novoAgente && (
          <div className="mb-6 bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Criar Novo Agente</h2>
            <form onSubmit={salvarNovo} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do agente</label>
                <input
                  type="text"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="Ex: Assistente de Vendas"
                  required
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <input
                  type="text"
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="Breve descrição da função do agente"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Instrução do sistema</label>
                <textarea
                  value={form.instrucao}
                  onChange={(e) => setForm({ ...form, instrucao: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  placeholder="Instruções de comportamento para o agente"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Modelo</label>
                <select
                  value={form.modelo}
                  onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                >
                  <option value="gpt-4o-mini">GPT-4o Mini</option>
                  <option value="gpt-4o">GPT-4o</option>
                  <option value="claude-3-haiku">Claude 3 Haiku</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Temperatura (0-2)</label>
                  <input
                    type="number"
                    value={form.temperatura}
                    onChange={(e) => setForm({ ...form, temperatura: parseFloat(e.target.value) || 0 })}
                    min="0" max="2" step="0.1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Máx. tokens</label>
                  <input
                    type="number"
                    value={form.maxTokens}
                    onChange={(e) => setForm({ ...form, maxTokens: parseInt(e.target.value) || 1000 })}
                    min="1" max="4000"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
              <div className="col-span-2 flex gap-3 pt-2">
                <button type="button" onClick={cancelarNovo} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors">Criar Agente</button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Agentes Cadastrados</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600">Nome</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600">Descrição</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600">Modelo</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600">Status</th>
                  <th className="px-4 py-3 text-sm font-semibold text-gray-600">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {agentes.map((a) => (
                  <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      {editando === a.id ? (
                        <input
                          type="text"
                          value={form.nome}
                          onChange={(e) => setForm({ ...form, nome: e.target.value })}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          autoFocus
                        />
                      ) : (
                        <div className="font-medium text-gray-900">{a.nome}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editando === a.id ? (
                        <input
                          type="text"
                          value={form.descricao}
                          onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                      ) : (
                        <div className="text-gray-600 text-sm">{a.descricao}</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {editando === a.id ? (
                        <select
                          value={form.modelo}
                          onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        >
                          <option value="gpt-4o-mini">GPT-4o Mini</option>
                          <option value="gpt-4o">GPT-4o</option>
                          <option value="claude-3-haiku">Claude 3 Haiku</option>
                        </select>
                      ) : (
                        <span className="text-sm text-gray-600">{a.modelo}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${a.ativo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        {a.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {editando === a.id ? (
                        <div className="flex gap-2">
                          <button onClick={salvarEdicao} className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700">Salvar</button>
                          <button onClick={cancelarEdicao} className="px-2 py-1 text-gray-600 hover:bg-gray-100 rounded text-xs">Cancelar</button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => alternarAtivo(a.id)} className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded">
                            {a.ativo ? 'Desativar' : 'Ativar'}
                          </button>
                          <button onClick={() => iniciarEdicao(a)} className="px-3 py-1 text-sm text-indigo-600 hover:bg-indigo-50 rounded">Editar</button>
                          <button onClick={() => excluirAgente(a.id)} className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded">Excluir</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 text-xs text-gray-400 text-center">
          Agentes IA — Configurações armazenadas por organização. Conecte a um provedor de IA para ativar respostas reais.
        </div>
      </div>
    </div>
  );
}
