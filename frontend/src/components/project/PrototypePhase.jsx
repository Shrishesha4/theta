import React from 'react';
import { SandboxStudio } from '../sandbox/SandboxStudio';

export function PrototypePhase({ projectId, readOnly = false, initialSandboxId, autoGeneratePrompt, onAutoGenerateConsumed }) {
  return (
    <div className="flex-1 min-w-0 w-full overflow-hidden">
      <SandboxStudio
        projectId={projectId}
        readOnly={readOnly}
        initialSandboxId={initialSandboxId}
        autoGeneratePrompt={autoGeneratePrompt}
        onAutoGenerateConsumed={onAutoGenerateConsumed}
      />
    </div>
  );
}
