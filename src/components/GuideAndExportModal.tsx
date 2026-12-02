import React, { useState } from 'react';
import { X, FileDown, Code2, Copy, Check, Volume2, Link as LinkIcon } from 'lucide-react';
import {
  ARCHITECTURE_STEPS,
  downloadGuideAndCodePdf,
  downloadStandaloneHtml,
  generateStandaloneHtml,
} from '../utils/standaloneExport';

interface GuideAndExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideAndExportModal: React.FC<GuideAndExportModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'detail' | 'code'>('detail');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(generateStandaloneHtml());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Detalle del proyecto y exportación PDF / HTML"
    >
      <div className="bg-white text-[#0A0A0A] border-4 border-black rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b-2 border-black bg-[#fafafa]">
          <div>
            <h2 className="font-display text-xl tracking-wide uppercase">
              Detalle Técnico y Exportar PDF / HTML
            </h2>
            <p className="text-xs text-zinc-600 font-medium">
              Arquitectura completa · Código único HTML + CSS + JS · Audio y Enlace
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-lg border-2 border-black flex items-center justify-center hover:bg-zinc-100 active:scale-95 transition-transform cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-zinc-100 border-b border-zinc-300">
          <div className="flex items-center gap-1 p-1 bg-zinc-200 rounded-lg">
            <button
              onClick={() => setActiveTab('detail')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'detail'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-600 hover:text-black'
              }`}
            >
              Detalle Paso a Paso
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'code'
                  ? 'bg-white text-black shadow-sm'
                  : 'text-zinc-600 hover:text-black'
              }`}
            >
              Código HTML + CSS + JS
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={downloadGuideAndCodePdf}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E12D8B] text-white text-xs font-bold rounded-lg border-2 border-black shadow-[0_2px_0_#000] hover:bg-[#c82178] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Descargar PDF
            </button>
            <button
              onClick={downloadStandaloneHtml}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-black text-white text-xs font-bold rounded-lg border-2 border-black hover:bg-zinc-800 active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              <Code2 className="w-4 h-4" />
              Descargar HTML
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scroll">
          {activeTab === 'detail' ? (
            <>
              <div className="space-y-3">
                {ARCHITECTURE_STEPS.map((step) => (
                  <div
                    key={step.title}
                    className="p-3.5 rounded-xl border-2 border-black bg-white"
                  >
                    <h3 className="font-bold text-sm text-black mb-1">{step.title}</h3>
                    <p className="text-xs text-zinc-700 leading-relaxed">{step.detail}</p>
                  </div>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl border-2 border-black bg-zinc-50">
                  <div className="flex items-center gap-2 font-bold text-xs mb-1.5">
                    <Volume2 className="w-4 h-4 text-[#E12D8B]" />
                    <span>Dónde poner tu Música y Sonidos</span>
                  </div>
                  <p className="text-xs text-zinc-700 leading-relaxed">
                    En <code className="bg-zinc-200 px-1 rounded font-mono">AUDIO_CONFIG</code> (tanto en{' '}
                    <code className="bg-zinc-200 px-1 rounded font-mono">src/config/gameConfig.ts</code>{' '}
                    como en el HTML descargable) tienes <code className="font-mono">bgMusicUrl</code>,{' '}
                    <code className="font-mono">cardChangeUrl</code> y{' '}
                    <code className="font-mono">playerClickUrl</code>.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border-2 border-black bg-zinc-50">
                  <div className="flex items-center gap-2 font-bold text-xs mb-1.5">
                    <LinkIcon className="w-4 h-4 text-[#E12D8B]" />
                    <span>Dónde agregar tu Enlace</span>
                  </div>
                  <p className="text-xs text-zinc-700 leading-relaxed">
                    En el HTML busca el botón con id{' '}
                    <code className="bg-zinc-200 px-1 rounded font-mono">customLinkBtn</code> y cambia el{' '}
                    <code className="font-mono">href=&quot;...&quot;</code>, o edita{' '}
                    <code className="font-mono">CUSTOM_LINK_CONFIG.url</code> en{' '}
                    <code className="font-mono">gameConfig.ts</code>.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-600 font-semibold">
                  Archivo único autocontenido con las 61 preguntas del PDF, efectos, audio y enlace:
                </p>
                <button
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border-2 border-black rounded-lg hover:bg-zinc-100 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado' : 'Copiar código'}
                </button>
              </div>
              <pre className="bg-zinc-950 text-zinc-100 p-4 rounded-xl text-[11px] font-mono overflow-x-auto max-h-[50vh] leading-relaxed">
                {generateStandaloneHtml()}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
