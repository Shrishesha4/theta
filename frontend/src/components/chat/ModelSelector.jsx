import React from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { Cpu } from 'lucide-react';

export function ModelSelector() {
  const { selectedModel, setSelectedModel, updateSessionSettings } = useChat();
  const { availableModels } = useAuth();

  const handleChange = (e) => {
    const newModel = e.target.value;
    setSelectedModel(newModel);
    updateSessionSettings({ model: newModel });
  };

  return (
    <div className="relative inline-flex items-center">
      <div className="flex items-center gap-1.5 bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl px-2.5 py-1.5 text-xs text-stone-800 dark:text-stone-200 hover:border-amber-500/50 transition-colors shadow-xs">
        <Cpu className="w-3.5 h-3.5 text-amber-500" />
        <select
          value={selectedModel}
          onChange={handleChange}
          className="bg-transparent text-xs font-semibold text-stone-800 dark:text-stone-200 focus:outline-none cursor-pointer pr-1"
        >
          {availableModels.map((m) => (
            <option key={m.id} value={m.id} className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100">
              {m.name} ({m.provider})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
