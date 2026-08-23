import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { CodeViewer } from './components/CodeViewer';
import { DmgDownloadView } from './components/DmgDownloadView';
import { PYTHON_PROJECT_FILES } from './data/pythonFiles';
import { WEBSITE_THEMES, WebsiteThemeId, LayoutMode } from './data/themes';
import {
  downloadStandaloneHtml,
  downloadWindowsPackage,
  downloadAndroidPackage,
  downloadMacosPackage,
  APP_RELEASES,
} from './utils/installerGenerator';
import { downloadProjectZip } from './utils/zipGenerator';
import {
  Gamepad2,
  Code,
  Download,
  Check,
  Palette,
  Maximize2,
  Layout,
  ExternalLink,
  ChevronDown,
  Smartphone,
  Monitor,
  Apple,
  FolderArchive,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [activeTab, setActiveTab] = useState<'game' | 'download' | 'code'>('game');
  const [activeFileId, setActiveFileId] = useState<string>('snake-pygame');
  const [downloadingPlatform, setDownloadingPlatform] = useState<string | null>(null);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);
  const [showQuickDownloadMenu, setShowQuickDownloadMenu] = useState<boolean>(false);

  // Theme & Layout State
  const [currentThemeId, setCurrentThemeId] = useState<WebsiteThemeId>(() => {
    try {
      return (localStorage.getItem('viper_theme_id') as WebsiteThemeId) || 'graphite';
    } catch {
      return 'graphite';
    }
  });

  const [currentLayout, setCurrentLayout] = useState<LayoutMode>(() => {
    try {
      return (localStorage.getItem('viper_layout_mode') as LayoutMode) || 'standard';
    } catch {
      return 'standard';
    }
  });

  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);

  const theme = WEBSITE_THEMES[currentThemeId] || WEBSITE_THEMES.graphite;

  const handleSelectTheme = (themeId: WebsiteThemeId) => {
    setCurrentThemeId(themeId);
    try {
      localStorage.setItem('viper_theme_id', themeId);
    } catch {
      // ignore
    }
  };

  const handleSelectLayout = (layoutMode: LayoutMode) => {
    setCurrentLayout(layoutMode);
    try {
      localStorage.setItem('viper_layout_mode', layoutMode);
    } catch {
      // ignore
    }
  };

  const handleQuickDownload = async (platform: 'standalone' | 'windows' | 'android' | 'macos' | 'zip') => {
    try {
      setDownloadingPlatform(platform);
      setShowQuickDownloadMenu(false);

      if (platform === 'standalone') {
        downloadStandaloneHtml();
        setDownloadSuccessMessage('Standalone Game Ready (~22 KB)');
      } else if (platform === 'windows') {
        await downloadWindowsPackage();
        setDownloadSuccessMessage('Windows Package Ready (~28 KB)');
      } else if (platform === 'android') {
        await downloadAndroidPackage();
        setDownloadSuccessMessage('Android Package Ready (~26 KB)');
      } else if (platform === 'macos') {
        await downloadMacosPackage();
        setDownloadSuccessMessage('macOS Package Ready (~27 KB)');
      } else if (platform === 'zip') {
        await downloadProjectZip();
        setDownloadSuccessMessage('Universal ZIP Ready (~25 KB)');
      }

      confetti({ particleCount: 50, spread: 70, origin: { y: 0.25 } });
      setTimeout(() => setDownloadSuccessMessage(null), 3500);
    } catch (err) {
      console.error('Download failed', err);
    } finally {
      setDownloadingPlatform(null);
    }
  };

  return (
    <div
      className={`min-h-screen ${theme.bgPage} ${theme.textPrimary} flex flex-col font-sans transition-colors duration-300 selection:bg-emerald-500 selection:text-black`}
    >
      {/* Top Cross-Platform App Bar */}
      <header
        className={`sticky top-0 z-50 ${theme.bgHeader} backdrop-blur-xl border-b ${theme.borderPrimary} px-3 sm:px-6 lg:px-8 py-3 shadow-md transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Logo & Cross-Platform Header */}
          <div className="flex items-center justify-between w-full md:w-auto gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-600 p-0.5 shadow-lg flex items-center justify-center shrink-0">
                <div className="w-full h-full bg-[#181A1F] rounded-[14px] flex items-center justify-center">
                  <span className="text-xl">🐍</span>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-base sm:text-lg tracking-tight">ViperArcade</h1>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${theme.badgeBg} ${theme.badgeText} border ${theme.badgeBorder}`}
                  >
                    v1.2 Cross-Platform
                  </span>
                </div>
                <p className={`text-xs ${theme.textMuted} truncate max-w-[240px] sm:max-w-none`}>
                  Standalone Offline Game • Windows • Android • macOS • Web
                </p>
              </div>
            </div>

            {/* Mobile Theme Toggle Button */}
            <div className="flex md:hidden items-center gap-1.5">
              <button
                id="btn-mobile-theme-toggle"
                onClick={() => setShowThemeModal((prev) => !prev)}
                className={`p-2 rounded-xl ${theme.bgCard} border ${theme.borderPrimary} ${theme.textSecondary} flex items-center gap-1 text-xs font-semibold cursor-pointer`}
                title="Change Theme & Layout"
              >
                <span>{theme.emoji}</span>
              </button>
            </div>
          </div>

          {/* Center Tabs: Play Game | Downloads (.exe, .apk, .dmg) | Python Code */}
          <div
            className={`flex items-center ${theme.bgCardSecondary} p-1 rounded-xl border ${theme.borderPrimary} text-xs shadow-inner w-full md:w-auto justify-center overflow-x-auto`}
          >
            <button
              id="tab-btn-game"
              onClick={() => setActiveTab('game')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'game'
                  ? `${theme.accentBg} text-white shadow-sm font-semibold`
                  : `${theme.textMuted} hover:${theme.textPrimary}`
              }`}
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>Play Arcade</span>
            </button>
            <button
              id="tab-btn-download"
              onClick={() => setActiveTab('download')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'download'
                  ? `${theme.accentBg} text-white shadow-sm font-semibold`
                  : `${theme.textMuted} hover:${theme.textPrimary}`
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Packages &amp; Offline App</span>
            </button>
            <button
              id="tab-btn-code"
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'code'
                  ? `${theme.accentBg} text-white shadow-sm font-semibold`
                  : `${theme.textMuted} hover:${theme.textPrimary}`
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Source Code</span>
            </button>
          </div>

          {/* Right Action Bar: Theme Selector & Quick Multi-Platform Download Dropdown */}
          <div className="hidden md:flex items-center gap-2.5 relative">
            {/* Theme & Layout Selector Button */}
            <button
              id="btn-open-theme-settings"
              onClick={() => setShowThemeModal((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl ${theme.bgCard} hover:opacity-85 border ${theme.borderPrimary} text-xs font-semibold ${theme.textSecondary} shadow-sm transition-all cursor-pointer`}
              title="Theme & Layout Settings"
            >
              <span>{theme.emoji}</span>
              <span className="hidden lg:inline">{theme.name}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {/* Quick Direct Download Button / Dropdown */}
            <div className="relative">
              <button
                id="btn-quick-download-dropdown"
                onClick={() => setShowQuickDownloadMenu((prev) => !prev)}
                className={`flex items-center gap-2 ${theme.accentBg} ${theme.accentHover} text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-md transition-all cursor-pointer`}
              >
                {downloadSuccessMessage ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>{downloadSuccessMessage}</span>
                  </>
                ) : downloadingPlatform ? (
                  <>
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Preparing...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Options</span>
                    <ChevronDown className="w-3 h-3 opacity-80" />
                  </>
                )}
              </button>

              {/* Quick Download Dropdown Menu */}
              {showQuickDownloadMenu && (
                <div
                  className={`absolute right-0 mt-2 w-64 rounded-2xl ${theme.bgCard} border ${theme.borderPrimary} shadow-2xl p-2 z-50 animate-fade-in space-y-1`}
                >
                  <div className={`px-2.5 py-1 text-[11px] font-bold text-emerald-400 uppercase tracking-wider`}>
                    Instant 1-Click Game
                  </div>

                  {/* 1-Click Offline Standalone HTML */}
                  <button
                    onClick={() => handleQuickDownload('standalone')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 transition-colors cursor-pointer text-left`}
                  >
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-400" />
                      <span>Standalone Offline (.html)</span>
                    </div>
                    <span className="text-[10px] text-emerald-300 font-mono">22 KB</span>
                  </button>

                  <div className={`px-2.5 pt-2 py-1 text-[11px] font-bold ${theme.textMuted} uppercase tracking-wider`}>
                    Platform Packages
                  </div>

                  {/* Windows Package */}
                  <button
                    onClick={() => handleQuickDownload('windows')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${theme.textPrimary} hover:${theme.bgCardSecondary} transition-colors cursor-pointer text-left`}
                  >
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-sky-400" />
                      <span>Windows Package (.zip)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">28 KB</span>
                  </button>

                  {/* Android Package */}
                  <button
                    onClick={() => handleQuickDownload('android')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${theme.textPrimary} hover:${theme.bgCardSecondary} transition-colors cursor-pointer text-left`}
                  >
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-emerald-400" />
                      <span>Android Package (.zip)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">26 KB</span>
                  </button>

                  {/* macOS Package */}
                  <button
                    onClick={() => handleQuickDownload('macos')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${theme.textPrimary} hover:${theme.bgCardSecondary} transition-colors cursor-pointer text-left`}
                  >
                    <div className="flex items-center gap-2">
                      <Apple className="w-4 h-4 text-slate-300" />
                      <span>macOS Package (.zip)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">27 KB</span>
                  </button>

                  {/* Full Zip Archive */}
                  <button
                    onClick={() => handleQuickDownload('zip')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${theme.textPrimary} hover:${theme.bgCardSecondary} transition-colors cursor-pointer text-left border-t ${theme.borderPrimary} mt-1 pt-1.5`}
                  >
                    <div className="flex items-center gap-2">
                      <FolderArchive className="w-4 h-4 text-amber-400" />
                      <span>Universal Source (.zip)</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">25 KB</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Theme & Layout Customization Bar / Dropdown */}
        {showThemeModal && (
          <div className="max-w-7xl mx-auto mt-3 pt-3 border-t border-slate-700/40 animate-fade-in">
            <div className={`p-4 rounded-2xl ${theme.bgCard} border ${theme.borderPrimary} shadow-2xl space-y-4`}>
              {/* Themes Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Choose Color Scheme</span>
                  </div>
                  <span className={`text-[11px] ${theme.textMuted}`}>5 Custom Themes Available</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(Object.keys(WEBSITE_THEMES) as WebsiteThemeId[]).map((key) => {
                    const th = WEBSITE_THEMES[key];
                    const isSelected = currentThemeId === key;
                    return (
                      <button
                        key={key}
                        id={`theme-select-${key}`}
                        onClick={() => handleSelectTheme(key)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? `${th.bgCardSecondary} border-emerald-500 ring-2 ring-emerald-500/40 shadow-md`
                            : `${th.bgCardSecondary} ${th.borderPrimary} hover:border-slate-400 opacity-80 hover:opacity-100`
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-base">{th.emoji}</span>
                          <span className={`font-bold text-xs ${th.textPrimary}`}>{th.name}</span>
                        </div>
                        <p className={`text-[10px] ${th.textMuted} truncate`}>{th.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Layout Mode Grid */}
              <div className="pt-2 border-t border-slate-700/30">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <Layout className="w-3.5 h-3.5 text-sky-400" />
                    <span>Layout Configuration</span>
                  </div>
                  <button
                    onClick={() => setShowThemeModal(false)}
                    className="text-xs text-emerald-400 font-semibold hover:underline cursor-pointer"
                  >
                    Done
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    {
                      id: 'standard',
                      name: 'Standard Studio',
                      icon: <Layout className="w-4 h-4 text-emerald-400" />,
                      desc: 'Balanced arcade screen with quick stats and system details.',
                    },
                    {
                      id: 'focus',
                      name: 'Focus Arcade',
                      icon: <Maximize2 className="w-4 h-4 text-amber-400" />,
                      desc: 'Wide theater mode centering the arcade canvas for deep play.',
                    },
                    {
                      id: 'split',
                      name: 'Workbench Split',
                      icon: <Code className="w-4 h-4 text-purple-400" />,
                      desc: 'Playable arcade on the left, live Python source on the right.',
                    },
                  ].map((l) => (
                    <button
                      key={l.id}
                      onClick={() => handleSelectLayout(l.id as LayoutMode)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        currentLayout === l.id
                          ? `${theme.bgCardSecondary} border-sky-500 ring-1 ring-sky-500/40 shadow-sm`
                          : `${theme.bgCardSecondary} ${theme.borderPrimary} hover:opacity-100 opacity-75`
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        {l.icon}
                        <span className={`font-bold text-xs ${theme.textPrimary}`}>{l.name}</span>
                      </div>
                      <p className={`text-[10px] ${theme.textMuted}`}>{l.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 lg:p-8">
        {/* Tab 1: Playable Game */}
        {activeTab === 'game' && (
          <div className="space-y-6 animate-fade-in">
            {/* Cross-Platform Notification & Controls Bar */}
            <div
              className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${theme.textSecondary} shadow-sm transition-colors duration-300`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg">🕹️</span>
                <span>
                  <strong className={theme.textPrimary}>Controls:</strong> Swipe touchscreen, use the{' '}
                  <strong className={theme.textPrimary}>Virtual D-Pad</strong>, or{' '}
                  <strong className={theme.textPrimary}>Arrow Keys / WASD</strong>. Press{' '}
                  <strong className={theme.textPrimary}>Space</strong> to Pause/Restart.
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => downloadStandaloneHtml()}
                  className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer text-xs border border-emerald-500/30"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Download Offline Game (~22 KB)</span>
                </button>
              </div>
            </div>

            {/* Split Layout Mode Handling */}
            {currentLayout === 'split' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="w-full">
                  <SnakeGame theme={theme} layout={currentLayout} />
                </div>
                <div className="h-[620px] flex flex-col">
                  <CodeViewer
                    files={PYTHON_PROJECT_FILES}
                    activeFileId={activeFileId}
                    onSelectFile={setActiveFileId}
                    theme={theme}
                  />
                </div>
              </div>
            ) : (
              /* Standard or Focus Layout */
              <div className="flex flex-col items-center">
                <SnakeGame theme={theme} layout={currentLayout} />
              </div>
            )}

            {/* Cross-Platform Highlights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div
                className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-4 shadow-sm transition-colors duration-300`}
              >
                <div className={`font-semibold ${theme.textPrimary} text-sm mb-1 flex items-center gap-1.5`}>
                  <Monitor className="w-4 h-4 text-sky-400" />
                  <span>Windows Launcher &amp; Desktop App</span>
                </div>
                <p className={`text-xs ${theme.textMuted} leading-relaxed`}>
                  Includes 1-click batch runner, ViperArcade.hta desktop window app, offline standalone game, and
                  PyInstaller executable build script (~28 KB package).
                </p>
              </div>

              <div
                className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-4 shadow-sm transition-colors duration-300`}
              >
                <div className={`font-semibold ${theme.textPrimary} text-sm mb-1 flex items-center gap-1.5`}>
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>Android Touchscreen &amp; PWA Package</span>
                </div>
                <p className={`text-xs ${theme.textMuted} leading-relaxed`}>
                  Mobile-optimized with swipe gestures, touch virtual D-Pad, 1-tap Home Screen install, and Buildozer
                  APK compilation support (~26 KB package).
                </p>
              </div>

              <div
                className={`${theme.bgCard} border ${theme.borderPrimary} rounded-2xl p-4 shadow-sm transition-colors duration-300`}
              >
                <div className={`font-semibold ${theme.textPrimary} text-sm mb-1 flex items-center gap-1.5`}>
                  <Apple className="w-4 h-4 text-slate-300" />
                  <span>macOS Native Runner &amp; py2app</span>
                </div>
                <p className={`text-xs ${theme.textMuted} leading-relaxed`}>
                  Executable macOS command runner, standalone Retina browser engine, and py2app DMG disk image builder (~27 KB package).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Universal Cross-Platform Download Hub */}
        {activeTab === 'download' && (
          <div className="animate-fade-in">
            <DmgDownloadView theme={theme} onViewSourceCode={() => setActiveTab('code')} />
          </div>
        )}

        {/* Tab 3: Source Code & Build Script Viewer */}
        {activeTab === 'code' && (
          <div className="h-[750px] animate-fade-in flex flex-col">
            <CodeViewer
              files={PYTHON_PROJECT_FILES}
              activeFileId={activeFileId}
              onSelectFile={setActiveFileId}
              theme={theme}
            />
          </div>
        )}
      </main>

      {/* Polish & Authentic Footer with Yashank Rao's LinkedIn and GitHub */}
      <footer
        className={`border-t ${theme.borderPrimary} ${theme.bgCardSecondary} py-8 px-4 sm:px-6 transition-colors duration-300 mt-auto`}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Creator Attribution */}
          <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-600 to-sky-600 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-[#181A1F] rounded-[14px] flex items-center justify-center text-white font-bold text-sm">
                YR
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <span className={`text-xs ${theme.textMuted}`}>Created by</span>
                <span className={`text-sm font-bold ${theme.textPrimary}`}>Yashank Rao</span>
              </div>
              <p className={`text-xs ${theme.textMuted}`}>
                High-performance Snake for Windows, Android, macOS &amp; Standalone Offline Web
              </p>
            </div>
          </div>

          {/* Social Profiles & Developer Links */}
          <div className="flex items-center gap-3 flex-wrap justify-center">
            {/* LinkedIn Link */}
            <a
              id="link-linkedin-yashank"
              href="https://www.linkedin.com/in/yashank-rao-ben-61761533b/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0077B5]/15 hover:bg-[#0077B5]/25 border border-[#0077B5]/40 text-[#0A66C2] dark:text-[#38bdf8] text-xs font-semibold transition-all hover:scale-105 shadow-sm"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>

            {/* GitHub Link */}
            <a
              id="link-github-yashank"
              href="https://github.com/Yashankrao06"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl ${theme.bgCard} hover:opacity-90 border ${theme.borderPrimary} ${theme.textPrimary} text-xs font-semibold transition-all hover:scale-105 shadow-sm`}
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span>GitHub</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>

            {/* Quick Standalone Download */}
            <button
              onClick={() => handleQuickDownload('standalone')}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-400 text-xs font-bold transition-colors cursor-pointer"
              title="Download 1-Click Offline Game"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Offline Game (~22 KB)</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
