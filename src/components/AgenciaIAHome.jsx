import React, { useState } from 'react';

const agentes = [
  { iniciais: 'LV', nome: 'Lívia', funcao: 'Atendimento & relacionamento', cor: 'bg-violet-500', status: 'Ativa', conversas: '128' },
  { iniciais: 'CA', nome: 'Caio', funcao: 'Vendas & qualificação', cor: 'bg-cyan-500', status: 'Ativa', conversas: '94' },
  { iniciais: 'AN', nome: 'Ana', funcao: 'Conteúdo & estratégia', cor: 'bg-amber-500', status: 'Treinando', conversas: '36' },
];

const servicos = [
  { icone: '✦', titulo: 'Agentes inteligentes', texto: 'Assistentes que atendem, vendem e operam pela sua equipe.' },
  { icone: '↗', titulo: 'Automação de processos', texto: 'Conecte tarefas repetitivas e ganhe horas todos os dias.' },
  { icone: '◉', titulo: 'Estratégia de IA', texto: 'Um plano prático para colocar inteligência no centro do negócio.' },
];

export default function AgenciaIAHome() {
  const [aba, setAba] = useState('visao-geral');
  const [aviso, setAviso] = useState('');

  const mostrarAviso = (mensagem) => {
    setAviso(mensagem);
    window.setTimeout(() => setAviso(''), 2800);
  };

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900 font-sans">
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-10 w-64 flex-col border-r border-slate-200 bg-white px-5 py-6">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-lg font-bold text-white">✦</div>
          <div>
            <p className="text-[15px] font-bold tracking-tight">Agência Intelig</p>
            <p className="text-[11px] font-medium text-slate-400">IA que move negócios</p>
          </div>
        </div>

        <nav className="mt-12 space-y-1">
          {[
            ['visao-geral', '⌂', 'Visão geral'],
            ['agentes', '✧', 'Meus agentes'],
            ['automacoes', '↗', 'Automações'],
            ['estrategia', '◈', 'Estratégia'],
          ].map(([id, icone, label]) => (
            <button
              key={id}
              onClick={() => setAba(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${aba === id ? 'bg-slate-950 text-white shadow-lg shadow-slate-950/10' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
            >
              <span className="w-5 text-center text-base">{icone}</span>{label}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-violet-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-violet-700">Seu plano</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">Intelig Pro</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-violet-100"><div className="h-full w-[68%] rounded-full bg-violet-500" /></div>
          <p className="mt-2 text-[11px] text-violet-700">68% dos recursos utilizados</p>
          <button onClick={() => mostrarAviso('Nossa equipe vai preparar uma proposta personalizada.')} className="mt-3 text-xs font-bold text-violet-700 hover:text-violet-900">Falar com especialista →</button>
        </div>
      </aside>

      <main className="lg:ml-64">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">Quarta-feira, 12 de junho</p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-950">Bom dia, Mariana <span aria-hidden="true">✦</span></h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => mostrarAviso('Você está em um ambiente seguro e atualizado.')} className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:bg-slate-50 sm:flex" aria-label="Notificações">♢</button>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-600">MC</div>
          </div>
        </header>

        <div className="px-6 py-8 lg:px-10">
          <section className="relative overflow-hidden rounded-[26px] bg-slate-950 px-7 py-9 text-white shadow-xl shadow-slate-900/10 sm:px-10">
            <div className="absolute -right-24 -top-32 h-80 w-80 rounded-full bg-violet-600/30 blur-3xl" />
            <div className="absolute -bottom-36 right-1/4 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
            <div className="relative max-w-2xl">
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-200">Sua operação, amplificada</span>
              <h2 className="mt-5 text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl">A inteligência certa para fazer mais com menos.</h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300">Criamos agentes e automações sob medida para transformar o jeito que sua empresa atende, vende e cresce.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button onClick={() => setAba('agentes')} className="rounded-xl bg-white px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-violet-100">Conhecer meus agentes <span className="ml-2">→</span></button>
                <button onClick={() => mostrarAviso('Pedido recebido. Em breve entraremos em contato para agendar sua conversa.')} className="rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10">Quero uma solução</button>
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['12.480', 'interações este mês', '+18,4%', '↑'],
              ['86%', 'resolvidas automaticamente', '+6,2%', '↑'],
              ['42h', 'economizadas pela equipe', '+12h', '↑'],
              ['R$ 18,7k', 'em oportunidades geradas', '+24%', '↑'],
            ].map(([valor, legenda, variacao, seta]) => (
              <div key={legenda} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between"><span className="text-2xl font-bold tracking-tight text-slate-950">{valor}</span><span className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-600">{seta} {variacao}</span></div>
                <p className="mt-2 text-xs font-medium text-slate-500">{legenda}</p>
              </div>
            ))}
          </section>

          <section className="mt-8 grid gap-8 xl:grid-cols-[1.35fr_1fr]">
            <div>
              <div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-500">Tecnologia com propósito</p><h3 className="mt-1 text-xl font-bold tracking-tight">Como podemos ajudar</h3></div><button onClick={() => setAba('estrategia')} className="text-xs font-bold text-violet-600 hover:text-violet-800">Ver tudo →</button></div>
              <div className="grid gap-4 md:grid-cols-3">
                {servicos.map((servico) => <button onClick={() => mostrarAviso(`${servico.titulo} selecionado. Vamos desenhar o próximo passo juntos.`)} key={servico.titulo} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/60"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-lg font-bold text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">{servico.icone}</span><h4 className="mt-5 text-sm font-bold text-slate-900">{servico.titulo}</h4><p className="mt-2 text-xs leading-5 text-slate-500">{servico.texto}</p></button>)}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-600">Central de agentes</p><h3 className="mt-1 text-xl font-bold tracking-tight">Sua equipe de IA</h3></div><button onClick={() => setAba('agentes')} className="text-xs font-bold text-slate-500 hover:text-slate-900">Gerenciar</button></div>
              <div className="mt-5 space-y-3">
                {agentes.map((agente) => <button key={agente.nome} onClick={() => mostrarAviso(`${agente.nome} está pronta para conversar com você.`)} className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-slate-50"><span className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white ${agente.cor}`}>{agente.iniciais}</span><span className="min-w-0 flex-1"><span className="flex items-center gap-2 text-sm font-bold text-slate-900">{agente.nome}<i className={`h-1.5 w-1.5 rounded-full ${agente.status === 'Ativa' ? 'bg-emerald-500' : 'bg-amber-400'}`} /></span><span className="block truncate text-xs text-slate-500">{agente.funcao}</span></span><span className="text-right"><span className="block text-sm font-bold text-slate-900">{agente.conversas}</span><span className="text-[10px] text-slate-400">conversas</span></span></button>)}
              </div>
              <button onClick={() => mostrarAviso('A criação de um novo agente foi iniciada.')} className="mt-4 w-full rounded-xl border border-dashed border-slate-300 py-3 text-xs font-bold text-slate-500 transition hover:border-violet-400 hover:bg-violet-50 hover:text-violet-700">+ Criar novo agente</button>
            </div>
          </section>

          <section className="mt-8 flex flex-col gap-5 rounded-2xl border border-violet-100 bg-violet-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-600">Próximo passo recomendado</p><h3 className="mt-2 text-lg font-bold text-slate-950">Automatize seu primeiro processo esta semana.</h3><p className="mt-1 text-sm text-slate-600">Nossa equipe identificou 3 oportunidades rápidas para a sua operação.</p></div><button onClick={() => mostrarAviso('Diagnóstico solicitado. Você receberá o resultado no seu painel.')} className="shrink-0 rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700">Ver oportunidades →</button></section>
        </div>
      </main>

      {aviso && <div role="status" className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-medium text-white shadow-2xl">{aviso}</div>}
    </div>
  );
}
