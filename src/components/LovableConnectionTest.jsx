import React from 'react';

export default function LovableConnectionTest() {
  return (
    <div className="fixed bottom-6 right-6 bg-white border border-gray-200 rounded-lg p-4 shadow-lg z-50 max-w-xs">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold text-gray-900 uppercase tracking-wider">Agente-So</span>
        <p className="text-sm text-gray-700">Teste de conexão com a Lovable.</p>
        <p className="text-xs text-gray-500">Comunicação entre extensão, GitHub e Lovable em teste.</p>
        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-bold rounded border border-blue-200">
          Teste de integração
        </span>
      </div>
    </div>
  );
}
