import React, { useState } from 'react';
import { Smartphone, Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { audioManager } from '../audio/audioManager';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    audioManager.playRandomClick();
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 border-black bg-zinc-100 hover:bg-zinc-200 text-black text-[11px] font-extrabold tracking-wide uppercase transition-colors whitespace-nowrap cursor-pointer"
      >
        {isInstallable ? <Download className="w-3.5 h-3.5 text-[#E12D8B]" /> : <Smartphone className="w-3.5 h-3.5 text-[#E12D8B]" />}
        {isInstallable ? 'Instalar App Android' : 'Instalar en Celular (App / APK)'}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Cómo instalar la aplicación en Android o iOS"
        >
          <div className="bg-white text-black border-4 border-black rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-black pb-3">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192x192.png"
                  alt="Icono de Amigos de Mierda"
                  className="w-10 h-10 rounded-xl border-2 border-black object-cover"
                />
                <div>
                  <h3 className="font-display text-lg uppercase leading-tight">
                    Instalar en tu Teléfono
                  </h3>
                  <p className="text-[11px] font-bold text-zinc-600">
                    Con tu ícono oficial de corona
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="w-9 h-9 rounded-lg border-2 border-black flex items-center justify-center hover:bg-zinc-100 cursor-pointer"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="space-y-2 text-xs text-zinc-700 leading-relaxed">
                <p className="font-bold text-black">En iPhone / iPad (Safari):</p>
                <p>1. Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.</p>
                <p>2. Selecciona <strong>Agregar a inicio</strong> y confirma.</p>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-zinc-700 leading-relaxed">
                <div className="p-3 rounded-xl border-2 border-black bg-zinc-50 space-y-1">
                  <p className="font-bold text-black">Opción 1 — Instalación directa en Android (Chrome):</p>
                  <p>
                    Abre el enlace compartido de esta app en Chrome en tu Android, toca el menú{' '}
                    <strong>⋮</strong> y selecciona <strong>Instalar aplicación</strong> (o{' '}
                    <strong>Agregar a la pantalla principal</strong>). Se instalará en pantalla
                    completa con tu logo de corona.
                  </p>
                </div>

                <div className="p-3 rounded-xl border-2 border-black bg-zinc-50 space-y-1">
                  <p className="font-bold text-black">Opción 2 — Generar archivo .APK instalable:</p>
                  <p>
                    Este entorno web no incluye Android SDK/Gradle para compilar un{' '}
                    <code className="bg-zinc-200 px-1 rounded font-mono">.apk</code> directo, pero el
                    proyecto ya incluye <code className="bg-zinc-200 px-1 rounded font-mono">manifest.webmanifest</code>{' '}
                    y <code className="bg-zinc-200 px-1 rounded font-mono">capacitor.config.ts</code> para
                    generar el APK gratis en <strong>PWABuilder.com</strong> (pegando la URL compartida) o
                    con Capacitor + Android Studio.
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 bg-black text-white font-display text-base uppercase tracking-wider rounded-xl cursor-pointer hover:bg-zinc-800"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
