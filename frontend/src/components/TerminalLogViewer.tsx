import { Terminal } from 'lucide-react';
import React from 'react';

interface TerminalLogViewerProps {
  artifact?: string;
  lines?: string[];
}

export const TerminalLogViewer: React.FC<TerminalLogViewerProps> = ({ artifact, lines }) => {
  if (!lines || lines.length === 0) return null;

  return (
    <div className="terminal-box">
      <div className="terminal-header">
        <Terminal size={14} className="icon-cyan" />
        <span>{artifact || 'REGISTRO FORENSE'}</span>
      </div>
      <div className="terminal-body mono">
        {lines.map((line, i) => (
          <div key={i} className="terminal-line">
            <span className="terminal-idx">{String(i + 1).padStart(2, '0')}</span>
            <span>{line}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
