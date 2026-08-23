import React, { useState } from 'react';
import { ProjectFile } from '../types';
import { WebsiteTheme } from '../data/themes';
import { Copy, Check, FileCode, Terminal, FileText, Settings } from 'lucide-react';

interface CodeViewerProps {
  files: ProjectFile[];
  activeFileId: string;
  onSelectFile: (id: string) => void;
  theme: WebsiteTheme;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ files, activeFileId, onSelectFile, theme }) => {
  const [copied, setCopied] = useState<boolean>(false);
  const activeFile = files.find((f) => f.id === activeFileId) || files[0];

  const handleCopy = () => {
    if (!activeFile) return;
    navigator.clipboard.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getFileIcon = (category: ProjectFile['category'], name: string) => {
    if (name.endsWith('.py')) return <FileCode className="w-4 h-4 text-emerald-400" />;
    if (name.endsWith('.sh')) return <Terminal className="w-4 h-4 text-amber-400" />;
    if (name.endsWith('.md')) return <FileText className="w-4 h-4 text-sky-400" />;
    return <Settings className="w-4 h-4 text-purple-400" />;
  };

  const lines = activeFile.content.split('\n');

  return (
    <div id="code-viewer-container" className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl overflow-hidden shadow-2xl flex flex-col h-full transition-colors duration-300`}>
      {/* File Tab Header */}
      <div className={`${theme.bgCardSecondary} border-b ${theme.borderPrimary} p-2.5 flex items-center justify-between gap-2 overflow-x-auto`}>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-thin">
          {files.map((file) => {
            const isActive = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                id={`tab-file-${file.id}`}
                onClick={() => onSelectFile(file.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? `${theme.bgCard} ${theme.textPrimary} shadow-sm border ${theme.borderPrimary}`
                    : `${theme.textMuted} hover:${theme.textPrimary} hover:${theme.bgCard}/60`
                }`}
              >
                {getFileIcon(file.category, file.name)}
                <span>{file.name}</span>
              </button>
            );
          })}
        </div>

        {/* Copy Button */}
        <button
          id="btn-copy-code"
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${theme.bgCard} hover:opacity-80 ${theme.textPrimary} text-xs font-semibold transition-all border ${theme.borderPrimary} shrink-0 cursor-pointer shadow-sm`}
          title="Copy file contents to clipboard"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-bold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      {/* File Meta info bar */}
      <div className={`${theme.bgCard} border-b ${theme.borderPrimary} px-4 py-2 flex items-center justify-between text-xs ${theme.textSecondary}`}>
        <div className="flex items-center gap-2 truncate">
          <span className={`font-mono ${theme.accentText} font-semibold`}>{activeFile.path}</span>
          <span className={`hidden sm:inline ${theme.textMuted}`}>•</span>
          <span className={`hidden sm:inline ${theme.textSecondary} truncate`}>{activeFile.description}</span>
        </div>
        <div className={`flex items-center gap-3 shrink-0 font-mono text-[11px] ${theme.textMuted}`}>
          <span>{lines.length} lines</span>
          <span className="uppercase font-semibold">{activeFile.language}</span>
        </div>
      </div>

      {/* Code Text Area with Line Numbers */}
      <div className="relative flex-1 overflow-auto bg-black/40 p-4 text-xs font-mono leading-relaxed text-slate-200 scrollbar-thin">
        <pre className="flex">
          {/* Line Numbers */}
          <div className="select-none pr-4 text-right text-slate-500 border-r border-slate-700/60">
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          {/* Actual Code */}
          <code className="pl-4 flex-1 whitespace-pre overflow-x-auto text-slate-200">
            {lines.map((line, i) => (
              <div key={i} className="hover:bg-slate-800/40 px-1 rounded transition-colors">
                {line || ' '}
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
};
