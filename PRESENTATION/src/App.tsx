import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { SLIDES_META } from './data/presentationData';
import {
  ArchitectureSlide,
  CoverSlide,
  PlanSlide,
  ProblemAtmSlide,
} from './components/slides/IntroAndPlanSlides';
import {
  CleaningSlide,
  CorpusSlide,
  EdaSlide,
  ModelingSlide,
} from './components/slides/DataAndModelingSlides';
import {
  BenchmarkSlide,
  ConfusionSlide,
  DeploySlide,
  GeminiSlide,
  OutroSlide,
} from './components/slides/EvaluationAndDeploySlides';

export default function App() {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [visitedMax, setVisitedMax] = useState<number>(0);
  const [indexOpen, setIndexOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isLightMode, setIsLightMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('presentation_theme') === 'light';
    }
    return false;
  });

  const toggleTheme = useCallback(() => {
    setIsLightMode((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('presentation_theme', next ? 'light' : 'dark');
      }
      return next;
    });
  }, []);

  const totalSlides = SLIDES_META.length;
  const activeSlide = SLIDES_META[currentIndex];

  const goTo = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, target));
      setCurrentIndex(clamped);
      setVisitedMax((prev) => Math.max(prev, clamped));
      setIndexOpen(false);
    },
    [totalSlides]
  );

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    if (isFullscreen) {
      if (document.fullscreenElement) {
        await document.exitFullscreen?.().catch(() => {});
      }
      setIsFullscreen(false);
      return;
    }

    try {
      if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fallback to full-viewport presentation mode when iframe blocks native fullscreen
    }
    setIsFullscreen(true);
  }, [isFullscreen]);

  useEffect(() => {
    const handleFsChange = () => {
      if (document.fullscreenElement) {
        setIsFullscreen(true);
      } else {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditing = Boolean(
        target?.closest('textarea, input, select, [contenteditable="true"]')
      );
      if (isEditing) return;

      if (e.key === 'Escape') {
        if (indexOpen) {
          setIndexOpen(false);
          return;
        }
        if (isFullscreen) {
          setIsFullscreen(false);
          return;
        }
      }

      if (indexOpen) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goTo(currentIndex + 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goTo(currentIndex - 1);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setIndexOpen(true);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        void toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, goTo, indexOpen, isFullscreen, toggleFullscreen]);

  const themeBgClass = isLightMode
    ? 'bg-[#f4f3f7] text-[#181622]'
    : activeSlide.theme === 'light'
    ? 'bg-[#f4f3f7] text-[#181622]'
    : activeSlide.theme === 'lilac'
    ? 'bg-[#cbb9fb] text-[#1f163c]'
    : 'bg-[#101018] text-[#f2f1f5]';

  const renderSlide = () => {
    switch (activeSlide.id) {
      case 'cover':
        return <CoverSlide onJump={goTo} />;
      case 'plan':
        return <PlanSlide onJump={goTo} />;
      case 'problem':
        return <ProblemAtmSlide onJump={goTo} />;
      case 'architecture':
        return <ArchitectureSlide onJump={goTo} />;
      case 'corpus':
        return <CorpusSlide onJump={goTo} />;
      case 'cleaning':
        return <CleaningSlide onJump={goTo} />;
      case 'eda':
        return <EdaSlide onJump={goTo} />;
      case 'modeling':
        return <ModelingSlide onJump={goTo} />;
      case 'benchmark':
        return <BenchmarkSlide onJump={goTo} />;
      case 'matrix':
        return <ConfusionSlide onJump={goTo} />;
      case 'gemini':
        return <GeminiSlide onJump={goTo} />;
      case 'deploy':
        return <DeploySlide onJump={goTo} />;
      case 'outro':
        return <OutroSlide onJump={goTo} />;
      default:
        return <CoverSlide onJump={goTo} />;
    }
  };

  const padNum = (n: number) => String(n + 1).padStart(2, '0');

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden grid bg-[#0e0e16] ${
        isLightMode ? 'theme-light-mode' : ''
      } ${
        isFullscreen
          ? 'grid-rows-[minmax(0,1fr)]'
          : 'grid-rows-[3.25rem_minmax(0,1fr)_3.25rem]'
      }`}
    >
      {/* Top Bar */}
      {!isFullscreen && (
        <header className="bg-[#101017] text-[#f3f2f6] border-b border-white/10 px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4 z-20">
          <button
            type="button"
            onClick={() => goTo(0)}
            className="flex items-center font-display font-bold text-xl tracking-tight text-white hover:opacity-90 transition-opacity"
          >
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-[3px] -skew-x-12 mr-2 h-4"
            >
              <i className="block w-1 h-2 bg-[#d5ff60] not-italic" />
              <i className="block w-1 h-4 bg-[#d5ff60] not-italic" />
              <i className="block w-1 h-3 bg-[#d5ff60] not-italic" />
            </span>
            FinSight<span className="text-[#d5ff60]">.</span>
          </button>

          <div className="hidden md:flex items-center gap-3 font-mono-code text-[11px] tracking-[0.14em] text-[#e5e3ee]">
            <span>NLP BANCAIRE</span>
            <span className="text-[#7b748b]">/</span>
            <span>IA GÉNÉRATIVE</span>
          </div>

          <div className="flex items-center gap-3 font-mono-code text-[11px] tracking-[0.12em] text-[#c9c6d4] whitespace-nowrap">
            <button
              type="button"
              onClick={() => goTo(1)}
              className="hidden sm:inline-block text-[#b5a7ff] hover:text-[#d5ff60] transition-colors"
            >
              PLAN (6 ÉTAPES)
            </button>
            <span className="hidden sm:inline text-[#5c566e]">·</span>
            <span>MASTER IASDO</span>
          </div>
        </header>
      )}

      {/* Main Slide Viewport */}
      <main
        key={activeSlide.id}
        className={`relative min-h-0 overflow-y-auto slide-scroll transition-colors duration-200 ${themeBgClass}`}
      >
        {renderSlide()}
      </main>

      {/* Bottom Presentation Dock (or floating control bar in fullscreen) */}
      {isFullscreen ? (
        <div className="fixed bottom-4 right-4 z-30 flex items-center gap-1.5 rounded-md border border-[#45414e] bg-[#101017]/92 backdrop-blur-md px-2.5 py-1.5 shadow-2xl">
          <span className="font-mono-code text-xs text-[#c6c1d1] tabular-nums px-1.5">
            {padNum(currentIndex)} / {padNum(totalSlides - 1)}
          </span>
          <button
            type="button"
            aria-label="Diapositive précédente"
            disabled={currentIndex === 0}
            onClick={() => goTo(currentIndex - 1)}
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-[#45414e] text-[#e5e3ee] hover:border-[#b5a7ff] disabled:opacity-25 disabled:cursor-default transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Diapositive suivante"
            disabled={currentIndex === totalSlides - 1}
            onClick={() => goTo(currentIndex + 1)}
            className={`w-8 h-8 inline-flex items-center justify-center rounded-sm border transition-colors disabled:opacity-25 disabled:cursor-default ${
              currentIndex === totalSlides - 1
                ? 'border-[#45414e] text-[#e5e3ee]'
                : 'bg-[#d5ff60] border-transparent text-[#161e0f] hover:bg-[#e4ff94]'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={isLightMode ? 'Passer en mode sombre' : 'Passer en mode clair'}
            title={isLightMode ? 'Mode sombre' : 'Mode clair'}
            onClick={toggleTheme}
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-[#45414e] text-[#e5e3ee] hover:border-[#b5a7ff] transition-colors"
          >
            {isLightMode ? <Moon className="w-3.5 h-3.5 text-[#6144c2]" /> : <Sun className="w-3.5 h-3.5 text-[#d5ff60]" />}
          </button>
          <button
            type="button"
            aria-label="Quitter le plein écran"
            title="Quitter le plein écran (Échap / F)"
            onClick={() => void toggleFullscreen()}
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-[#45414e] text-[#d5ff60] hover:border-[#d5ff60] transition-colors"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <footer className="bg-[#101017] text-[#f3f2f6] border-t border-white/10 px-4 sm:px-8 lg:px-12 flex items-center gap-3 z-20">
        <button
          type="button"
          onClick={() => setIndexOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#45414e] hover:border-[#b5a7ff] text-xs font-medium text-[#e5e3ee] transition-colors whitespace-nowrap"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-[#d5ff60]" />
          <span className="hidden sm:inline">Sommaire</span>
        </button>

        {/* Step Progress Bar */}
        <nav
          aria-label="Progression des diapositives"
          className="flex-1 flex items-center gap-1 sm:gap-1.5"
        >
          {SLIDES_META.map((slide, idx) => {
            const isCurrent = idx === currentIndex;
            const isSeen = idx <= visitedMax && !isCurrent;
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`Aller à la diapositive ${idx + 1} : ${slide.name}`}
                aria-current={isCurrent ? 'step' : undefined}
                title={`${padNum(idx)} · ${slide.name}`}
                onClick={() => goTo(idx)}
                className="flex-1 py-2.5 group focus-visible:outline-offset-0"
              >
                <span
                  className={`block h-[3px] w-full rounded-full transition-colors ${
                    isCurrent
                      ? 'bg-[#d5ff60]'
                      : isSeen
                      ? 'bg-[#786c9c] group-hover:bg-[#b5a7ff]'
                      : 'bg-[#373340] group-hover:bg-[#5e5673]'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Current Slide Title & Counter */}
        <div className="hidden lg:block font-mono-code text-[11px] text-[#b5a7ff] truncate max-w-[180px]">
          {activeSlide.name}
        </div>
        <div className="font-mono-code text-xs text-[#c6c1d1] tabular-nums whitespace-nowrap">
          {padNum(currentIndex)} / {padNum(totalSlides - 1)}
        </div>

        {/* Prev / Next / Fullscreen */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Diapositive précédente"
            disabled={currentIndex === 0}
            onClick={() => goTo(currentIndex - 1)}
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-[#45414e] text-[#e5e3ee] hover:border-[#b5a7ff] disabled:opacity-25 disabled:cursor-default transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Diapositive suivante"
            disabled={currentIndex === totalSlides - 1}
            onClick={() => goTo(currentIndex + 1)}
            className={`w-8 h-8 inline-flex items-center justify-center rounded-sm border transition-colors disabled:opacity-25 disabled:cursor-default ${
              currentIndex === totalSlides - 1
                ? 'border-[#45414e] text-[#e5e3ee]'
                : 'bg-[#d5ff60] border-transparent text-[#161e0f] hover:bg-[#e4ff94]'
            }`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label={isLightMode ? 'Passer en mode sombre' : 'Passer en mode clair'}
            title={isLightMode ? 'Mode sombre' : 'Mode clair'}
            onClick={toggleTheme}
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-[#45414e] text-[#e5e3ee] hover:border-[#b5a7ff] transition-colors"
          >
            {isLightMode ? <Moon className="w-3.5 h-3.5 text-[#6144c2]" /> : <Sun className="w-3.5 h-3.5 text-[#d5ff60]" />}
          </button>
          <button
            type="button"
            aria-label="Plein écran"
            title="Plein écran (F)"
            onClick={() => void toggleFullscreen()}
            className="w-8 h-8 inline-flex items-center justify-center rounded-sm border border-[#45414e] text-[#e5e3ee] hover:border-[#b5a7ff] transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>
      )}

      {/* Sommaire Modal */}
      {indexOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sommaire-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIndexOpen(false);
          }}
        >
          <div className="w-full max-w-3xl rounded-lg border border-[#575066] bg-[#171622] text-white p-5 sm:p-6 max-h-[85dvh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <span className="font-mono-code text-[11px] uppercase tracking-wider text-[#b5a7ff]">
                  Navigation directe · Touche M
                </span>
                <h2 id="sommaire-title" className="font-display font-bold text-2xl text-white">
                  Sommaire de la présentation
                </h2>
              </div>
              <button
                type="button"
                aria-label="Fermer le sommaire"
                onClick={() => setIndexOpen(false)}
                className="p-2 rounded border border-[#45414e] hover:border-[#d5ff60] text-[#e5e3ee]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SLIDES_META.map((slide, idx) => {
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    className={`text-left p-3 rounded border flex items-center justify-between gap-3 transition-colors ${
                      isCurrent
                        ? 'border-[#d5ff60] bg-[#21261b]'
                        : 'border-[#3d3750] bg-[#201e2e] hover:border-[#b5a7ff]'
                    }`}
                  >
                    <div className="flex items-baseline gap-2.5 min-w-0">
                      <span className="font-mono-code text-xs font-bold text-[#d5ff60] tabular-nums">
                        {padNum(idx)}
                      </span>
                      <div className="min-w-0">
                        <span className="block font-medium text-sm text-white truncate">
                          {slide.name}
                        </span>
                        <span className="block font-mono-code text-[10px] text-[#b5a7ff]">
                          {slide.stepTag}
                        </span>
                      </div>
                    </div>
                    {isCurrent && (
                      <span className="font-mono-code text-[10px] text-[#d5ff60] shrink-0">
                        ACTUEL
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
