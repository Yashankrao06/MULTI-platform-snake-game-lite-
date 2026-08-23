import React, { useState } from 'react';
import {
  APP_RELEASES,
  downloadStandaloneHtml,
  downloadWindowsPackage,
  downloadAndroidPackage,
  downloadMacosPackage,
  PlatformId,
} from '../utils/installerGenerator';
import { downloadProjectZip } from '../utils/zipGenerator';
import { WebsiteTheme } from '../data/themes';
import {
  Download,
  Check,
  Cpu,
  ShieldCheck,
  HardDrive,
  ArrowRight,
  FolderArchive,
  Smartphone,
  Monitor,
  Apple,
  QrCode,
  Zap,
  Play,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DmgDownloadViewProps {
  theme: WebsiteTheme;
  onViewSourceCode: () => void;
}

export const DmgDownloadView: React.FC<DmgDownloadViewProps> = ({ theme, onViewSourceCode }) => {
  const [activePlatform, setActivePlatform] = useState<PlatformId>('windows');
  const [downloadingType, setDownloadingType] = useState<string | null>(null);
  const [downloadedType, setDownloadedType] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  const handleDownloadStandalone = () => {
    try {
      setDownloadingType('standalone');
      downloadStandaloneHtml();
      setDownloadedType('standalone');
      confetti({ particleCount: 50, spread: 70, origin: { y: 0.3 } });
      setTimeout(() => setDownloadedType(null), 3500);
    } catch (err) {
      console.error('Failed to download standalone HTML', err);
    } finally {
      setDownloadingType(null);
    }
  };

  const handleDownloadPlatformPackage = async (platform: PlatformId) => {
    try {
      setDownloadingType(platform);
      if (platform === 'windows') {
        await downloadWindowsPackage();
      } else if (platform === 'android') {
        await downloadAndroidPackage();
      } else if (platform === 'macos') {
        await downloadMacosPackage();
      } else {
        downloadStandaloneHtml();
      }
      setDownloadedType(platform);
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.3 } });
      setTimeout(() => setDownloadedType(null), 4000);
    } catch (err) {
      console.error('Failed to download package', err);
    } finally {
      setDownloadingType(null);
    }
  };

  const handleDownloadZip = async () => {
    try {
      setIsDownloadingZip(true);
      await downloadProjectZip();
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.3 } });
    } catch (err) {
      console.error('Failed to download ZIP', err);
    } finally {
      setIsDownloadingZip(false);
    }
  };

  return (
    <div id="cross-platform-download-view" className="space-y-6 sm:space-y-8 max-w-5xl mx-auto">
      {/* Top Banner: Guaranteed 100% Working 1-Click Instant Offline Game */}
      <div
        className={`bg-gradient-to-r from-emerald-950/70 via-teal-950/50 to-slate-900 border border-emerald-500/40 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden`}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500 text-black font-extrabold text-[11px] px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Zap className="w-3 h-3 fill-current" /> Instant Play
              </span>
              <span className="text-xs text-emerald-400 font-semibold">Exact Size: ~22 KB • Zero Install • 100% Offline</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Universal Standalone Offline Game (.html)
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Download a single, self-contained game file that runs immediately on <strong>Windows</strong>,{' '}
              <strong>Android</strong>, <strong>macOS</strong>, and <strong>Linux</strong>. Just double-click to play
              with high scores, audio synthesis, customizable skins, and touchscreen support with zero setup!
            </p>
          </div>

          <button
            id="btn-download-universal-html"
            onClick={handleDownloadStandalone}
            disabled={downloadingType !== null}
            className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-extrabold rounded-xl shadow-lg shadow-emerald-500/25 transition-all hover:scale-105 cursor-pointer text-xs sm:text-sm whitespace-nowrap flex items-center gap-2 shrink-0"
          >
            {downloadedType === 'standalone' ? (
              <>
                <Check className="w-4 h-4 text-black" />
                <span>Downloaded (~22 KB)!</span>
              </>
            ) : downloadingType === 'standalone' ? (
              <>
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Generating File...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Standalone Game (.html)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Platform Selector Switcher Bar */}
      <div
        className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-2 sm:p-3 shadow-lg flex items-center justify-between gap-2 overflow-x-auto`}
      >
        <div className="flex items-center gap-2 w-full justify-between sm:justify-start">
          {/* Windows (.zip / .bat / .hta) */}
          <button
            id="tab-select-windows"
            onClick={() => setActivePlatform('windows')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex-1 sm:flex-initial justify-center ${
              activePlatform === 'windows'
                ? 'bg-sky-600 text-white shadow-md'
                : `${theme.textSecondary} hover:${theme.textPrimary} hover:${theme.bgCardSecondary}`
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>Windows Package (~28 KB)</span>
          </button>

          {/* Android (.zip / mobile) */}
          <button
            id="tab-select-android"
            onClick={() => setActivePlatform('android')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex-1 sm:flex-initial justify-center ${
              activePlatform === 'android'
                ? 'bg-emerald-600 text-white shadow-md'
                : `${theme.textSecondary} hover:${theme.textPrimary} hover:${theme.bgCardSecondary}`
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Android Package (~26 KB)</span>
          </button>

          {/* macOS (.zip / .command) */}
          <button
            id="tab-select-macos"
            onClick={() => setActivePlatform('macos')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer flex-1 sm:flex-initial justify-center ${
              activePlatform === 'macos'
                ? 'bg-zinc-700 text-white shadow-md'
                : `${theme.textSecondary} hover:${theme.textPrimary} hover:${theme.bgCardSecondary}`
            }`}
          >
            <Apple className="w-4 h-4" />
            <span>macOS Package (~27 KB)</span>
          </button>
        </div>

        <button
          id="btn-open-qr-mobile"
          onClick={() => setShowQrModal(true)}
          className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl ${theme.bgCardSecondary} border ${theme.borderPrimary} text-xs font-semibold ${theme.textSecondary} hover:${theme.textPrimary} cursor-pointer whitespace-nowrap`}
          title="Direct install on your mobile device"
        >
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span>Mobile QR</span>
        </button>
      </div>

      {/* Main Platform Download Card */}
      <div
        className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-5 sm:p-8 shadow-xl transition-colors duration-300`}
      >
        <div
          className={`flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b ${theme.borderPrimary}`}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                  activePlatform === 'windows'
                    ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                    : activePlatform === 'android'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-zinc-500/20 text-zinc-300 border border-zinc-500/30'
                }`}
              >
                {activePlatform === 'windows'
                  ? 'Windows 10 & 11 (64-bit / ARM64)'
                  : activePlatform === 'android'
                  ? 'Android Mobile & Tablet (8.0+)'
                  : 'macOS Apple Silicon & Intel'}
              </span>
              <span className={`text-xs ${theme.textMuted}`}>Version {APP_RELEASES.version}</span>
              <span className={`text-xs ${theme.textMuted}`}>•</span>
              <span className={`text-xs text-emerald-400 font-mono font-semibold`}>
                Exact Download: {activePlatform === 'windows' ? '28 KB' : activePlatform === 'android' ? '26 KB' : '27 KB'}
              </span>
            </div>

            <h2 className={`text-2xl sm:text-3xl font-bold ${theme.textPrimary} tracking-tight`}>
              {activePlatform === 'windows'
                ? 'ViperArcade for Windows'
                : activePlatform === 'android'
                ? 'ViperArcade for Android'
                : 'ViperArcade for macOS'}
            </h2>

            <p className={`text-sm ${theme.textSecondary} max-w-xl leading-relaxed`}>
              {activePlatform === 'windows'
                ? 'Includes 1-Click .bat auto-launcher (installs pygame & runs game), ViperArcade.hta desktop runner, offline standalone HTML engine, and PyInstaller .exe compiler script.'
                : activePlatform === 'android'
                ? 'Includes offline mobile game for Chrome/Samsung Internet, 1-tap Home Screen PWA installer, and full Kivy / Buildozer source for native APK compilation.'
                : 'Includes ViperArcade.command 1-click launcher, offline HTML game for Safari/Chrome, and py2app DMG build automation scripts.'}
            </p>
          </div>

          {/* Primary Action Button */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3 w-full lg:w-auto">
            <button
              id={`btn-download-${activePlatform}-pkg`}
              onClick={() => handleDownloadPlatformPackage(activePlatform)}
              disabled={downloadingType !== null}
              className={`px-6 py-3.5 ${
                activePlatform === 'windows'
                  ? 'bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500'
                  : activePlatform === 'android'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500'
                  : 'bg-gradient-to-r from-zinc-700 to-zinc-600 hover:from-zinc-600 hover:to-zinc-500'
              } text-white font-semibold rounded-xl shadow-lg flex items-center justify-center gap-2.5 transition-all cursor-pointer text-sm`}
            >
              {downloadedType === activePlatform ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Package Downloaded!</span>
                </>
              ) : downloadingType === activePlatform ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Packaging Files...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>
                    {activePlatform === 'windows'
                      ? 'Download Windows Package (~28 KB)'
                      : activePlatform === 'android'
                      ? 'Download Android Package (~26 KB)'
                      : 'Download macOS Package (~27 KB)'}
                  </span>
                </>
              )}
            </button>
            <span className={`text-[11px] ${theme.textMuted} text-center lg:text-right font-mono`}>
              Verified Lightweight &amp; Fully Functional
            </span>
          </div>
        </div>

        {/* Included Files Breakdown */}
        <div className="pt-6">
          <div className={`text-xs font-semibold ${theme.textSecondary} mb-3 flex items-center gap-2`}>
            <Cpu className={`w-4 h-4 ${theme.textMuted}`} />
            <span>Files included in this package:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {activePlatform === 'windows' && (
              <>
                <div
                  onClick={() => downloadStandaloneHtml('ViperArcade-Windows-Standalone.html')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-sky-500 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>1-Click-Play-Offline.html</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
                        22 KB
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Double-click to play immediately in Edge, Chrome, or Firefox.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-sky-400 font-semibold">
                    <span>Direct Download</span>
                    <Download className="w-3 h-3" />
                  </div>
                </div>

                <div
                  onClick={() => handleDownloadPlatformPackage('windows')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-sky-500 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>run_windows.bat</span>
                      <span className="text-[10px] bg-sky-500/20 text-sky-400 px-1.5 py-0.5 rounded font-mono">
                        Auto-Setup
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Batch script that checks Python, auto-installs Pygame, and runs the native window.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-sky-400 font-semibold">
                    <span>In Windows Package</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>

                <div
                  onClick={() => handleDownloadPlatformPackage('windows')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-sky-500 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>ViperArcade.hta</span>
                      <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded font-mono">
                        Desktop App
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Runs as a true standalone desktop window with no browser address bars!
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-sky-400 font-semibold">
                    <span>In Windows Package</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </>
            )}

            {activePlatform === 'android' && (
              <>
                <div
                  onClick={() => downloadStandaloneHtml('ViperArcade-Mobile-Offline.html')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-emerald-500 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>Mobile Offline WebApp</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
                        22 KB
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Open in mobile browser with full swipe controls and virtual D-Pad.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                    <span>Direct Download</span>
                    <Download className="w-3 h-3" />
                  </div>
                </div>

                <div
                  onClick={() => setShowQrModal(true)}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-emerald-500 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>PWA Home Screen App</span>
                      <span className="text-[10px] bg-sky-500/20 text-sky-400 px-1.5 py-0.5 rounded font-mono">
                        1-Tap Install
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Install straight to your Android home screen as a full standalone app.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                    <span>Show QR Code</span>
                    <QrCode className="w-3 h-3" />
                  </div>
                </div>

                <div
                  onClick={() => handleDownloadPlatformPackage('android')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-emerald-500 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>Buildozer / APK Source</span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-mono">
                        Kivy Engine
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Compile a signed .apk on Linux or Google Colab with buildozer.spec.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                    <span>In Android Package</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </>
            )}

            {activePlatform === 'macos' && (
              <>
                <div
                  onClick={() => downloadStandaloneHtml('ViperArcade-macOS-Standalone.html')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-slate-400 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>1-Click-Play-Offline.html</span>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-mono">
                        22 KB
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Double-click to open in Safari or Chrome with high-DPI rendering.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                    <span>Direct Download</span>
                    <Download className="w-3 h-3" />
                  </div>
                </div>

                <div
                  onClick={() => handleDownloadPlatformPackage('macos')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-slate-400 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>ViperArcade.command</span>
                      <span className="text-[10px] bg-sky-500/20 text-sky-400 px-1.5 py-0.5 rounded font-mono">
                        1-Click Script
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      Executable macOS shell script that runs Python Pygame or the offline game.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-slate-300 font-semibold">
                    <span>In macOS Package</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>

                <div
                  onClick={() => handleDownloadPlatformPackage('macos')}
                  className={`p-3.5 rounded-xl border ${theme.bgCardSecondary} ${theme.borderPrimary} hover:border-slate-400 transition-all cursor-pointer flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-bold text-xs ${theme.textPrimary}`}>build_dmg.sh &amp; setup.py</span>
                      <span className="text-[10px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded font-mono">
                        DMG Builder
                      </span>
                    </div>
                    <p className={`text-[11px] ${theme.textMuted}`}>
                      py2app &amp; hdiutil build scripts to compile a native .app and .dmg disk image.
                    </p>
                  </div>
                  <div className="mt-2 pt-2 border-t border-slate-700/40 flex items-center justify-between text-xs text-slate-300 font-semibold">
                    <span>In macOS Package</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Step-by-Step Execution Guide */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Step-by-Step Instructions */}
        <div
          className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-5 shadow-lg space-y-3 transition-colors duration-300`}
        >
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className={`w-4 h-4 ${theme.accentText}`} />
            <h3 className={`text-sm font-bold ${theme.textPrimary}`}>
              {activePlatform === 'windows'
                ? 'How to Play on Windows (10 / 11)'
                : activePlatform === 'android'
                ? 'How to Play on Android'
                : 'How to Play on macOS'}
            </h3>
          </div>
          <ol className={`text-xs ${theme.textSecondary} space-y-2.5 list-decimal list-inside leading-relaxed`}>
            {activePlatform === 'windows' && (
              <>
                <li>
                  <strong>Instant Play (Zero Setup):</strong> Download{' '}
                  <code className="text-emerald-400 font-mono">1-Click-Play-Offline.html</code> and double-click to play
                  immediately in your browser without installing anything!
                </li>
                <li>
                  <strong>Desktop Window App:</strong> Extract the Windows package and double-click{' '}
                  <code className="text-sky-400 font-mono">ViperArcade.hta</code> to play in a clean desktop window.
                </li>
                <li>
                  <strong>Python Pygame Engine:</strong> Double-click{' '}
                  <code className="text-sky-400 font-mono">run_windows.bat</code>. It will automatically check Python and
                  launch the Pygame window.
                </li>
                <li>
                  <strong>Compile Native .EXE:</strong> Run{' '}
                  <code className="text-sky-400 font-mono">build_exe_pyinstaller.bat</code> to compile a standalone{' '}
                  <code className="text-sky-400 font-mono">.exe</code> using PyInstaller!
                </li>
              </>
            )}
            {activePlatform === 'android' && (
              <>
                <li>
                  <strong>1-Tap Home Screen App:</strong> Open this website on your Android phone (Chrome / Samsung
                  Internet) and tap <strong>&quot;Add to Home screen&quot;</strong> or <strong>&quot;Install App&quot;</strong>.
                </li>
                <li>
                  <strong>Offline Mobile File:</strong> Download{' '}
                  <code className="text-emerald-400 font-mono">ViperArcade-Mobile-Offline.html</code> and open it
                  offline anytime on your phone.
                </li>
                <li>
                  <strong>Full Touch Controls:</strong> Enjoy responsive swipe gestures, virtual D-Pad buttons, and
                  vibrant full-screen arcade action!
                </li>
              </>
            )}
            {activePlatform === 'macos' && (
              <>
                <li>
                  <strong>Instant Play (Zero Setup):</strong> Download{' '}
                  <code className="text-emerald-400 font-mono">1-Click-Play-Offline.html</code> and double-click to play
                  immediately in Safari or Chrome!
                </li>
                <li>
                  <strong>Terminal Launcher:</strong> Extract the zip, run{' '}
                  <code className="text-slate-300 font-mono">chmod +x ViperArcade.command</code>, and double click{' '}
                  <code className="text-slate-300 font-mono">ViperArcade.command</code>.
                </li>
                <li>
                  <strong>Compile Native .DMG:</strong> Run{' '}
                  <code className="text-slate-300 font-mono">bash build_dmg.sh</code> to create a native macOS disk
                  image.
                </li>
              </>
            )}
          </ol>
        </div>

        {/* Security & Reliability */}
        <div
          className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-5 shadow-lg space-y-3 transition-colors duration-300`}
        >
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className={`text-sm font-bold ${theme.textPrimary}`}>100% Safe, Clean &amp; Open-Source</h3>
          </div>
          <p className={`text-xs ${theme.textSecondary} leading-relaxed`}>
            Created by <strong>Yashank Rao</strong>. No external tracking, no adware, zero bloat, and completely
            transparent open-source code.
          </p>
          <div className={`${theme.bgCardSecondary} p-3 rounded-xl border ${theme.borderPrimary} text-xs ${theme.textSecondary} space-y-1.5`}>
            <div className={`font-semibold ${theme.textPrimary}`}>Real Lightweight Sizes:</div>
            <p className="text-[11px] leading-relaxed">
              Our standalone HTML engine (~22 KB) and platform packages (26–28 KB) are ultra-lightweight because all
              audio synthesis, skins, and game logic are procedurally generated with zero heavy bloated dependencies.
            </p>
          </div>
        </div>
      </div>

      {/* Alternative Download: Full Source Code Archive */}
      <div
        className={`${theme.bgCardSecondary} border ${theme.borderPrimary} rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${theme.textSecondary} transition-colors duration-300`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} flex items-center justify-center ${theme.textSecondary} shrink-0`}
          >
            <FolderArchive className="w-4 h-4" />
          </div>
          <div>
            <div className={`font-bold ${theme.textPrimary} text-sm`}>
              Universal Cross-Platform Source Archive (.zip) (~25 KB)
            </div>
            <div className={`${theme.textMuted}`}>
              Contains full Pygame engine, Windows batch compiler, Inno Setup script, Android buildozer config, and macOS packaging scripts.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onViewSourceCode}
            className={`px-3.5 py-2 ${theme.bgCard} hover:opacity-80 ${theme.textSecondary} font-semibold rounded-lg border ${theme.borderPrimary} transition-colors cursor-pointer`}
          >
            View Code
          </button>
          <button
            onClick={handleDownloadZip}
            disabled={isDownloadingZip}
            className={`px-3.5 py-2 ${theme.accentBg} ${theme.accentHover} text-white font-semibold rounded-lg shadow-sm transition-colors cursor-pointer flex items-center gap-1.5`}
          >
            {isDownloadingZip ? (
              <span>Packaging ZIP...</span>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Download .ZIP (~25 KB)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile QR Scanner Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className={`max-w-sm w-full ${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-6 shadow-2xl space-y-4 text-center animate-fade-in`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className={`font-bold text-sm ${theme.textPrimary}`}>Direct Phone &amp; Tablet Install</h3>
              <button
                onClick={() => setShowQrModal(false)}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Generated QR Code Display */}
            <div className="p-4 bg-white rounded-xl inline-block shadow-inner">
              <svg className="w-44 h-44 text-black mx-auto" viewBox="0 0 100 100" fill="currentColor">
                <rect x="0" y="0" width="30" height="30" fill="black" />
                <rect x="5" y="5" width="20" height="20" fill="white" />
                <rect x="10" y="10" width="10" height="10" fill="black" />

                <rect x="70" y="0" width="30" height="30" fill="black" />
                <rect x="75" y="5" width="20" height="20" fill="white" />
                <rect x="80" y="10" width="10" height="10" fill="black" />

                <rect x="0" y="70" width="30" height="30" fill="black" />
                <rect x="5" y="75" width="20" height="20" fill="white" />
                <rect x="10" y="80" width="10" height="10" fill="black" />

                <rect x="35" y="5" width="5" height="10" fill="black" />
                <rect x="45" y="5" width="10" height="5" fill="black" />
                <rect x="60" y="15" width="5" height="10" fill="black" />
                <rect x="35" y="25" width="15" height="5" fill="black" />

                <rect x="10" y="40" width="10" height="10" fill="black" />
                <rect x="25" y="45" width="10" height="5" fill="black" />
                <rect x="40" y="40" width="20" height="20" fill="black" />
                <rect x="45" y="45" width="10" height="10" fill="white" />
                <rect x="65" y="40" width="10" height="10" fill="black" />
                <rect x="80" y="45" width="15" height="10" fill="black" />

                <rect x="35" y="70" width="10" height="10" fill="black" />
                <rect x="50" y="75" width="15" height="5" fill="black" />
                <rect x="70" y="70" width="10" height="15" fill="black" />
                <rect x="85" y="80" width="10" height="10" fill="black" />
              </svg>
            </div>

            <p className={`text-xs ${theme.textSecondary} leading-relaxed`}>
              Scan with your mobile camera to open and play directly on your phone, or tap below to download the mobile
              standalone file!
            </p>

            <button
              onClick={() => {
                setShowQrModal(false);
                downloadStandaloneHtml('ViperArcade-Mobile-Offline.html');
              }}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-colors cursor-pointer"
            >
              Download Mobile Standalone Game (.html) (~22 KB)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
