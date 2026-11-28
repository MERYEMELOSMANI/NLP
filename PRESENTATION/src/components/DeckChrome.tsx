import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize, Minimize, MessageSquareText, X } from 'lucide-react';
import { CHAPTERS, SLIDES } from '../data/presentationData';
import { getChapterForSlide } from '../utils/deckHelpers';

interface TopBarProps {
  currentSlide: number;
  darkCanvas?: boolean;
  isFullscreen?: boolean;
  onGoToSlide: (index: number) => void;
}

const TOP_NAV_CHAPTERS = [
  CHAPTERS[0], // Intro
  CHAPTERS[1], // Données
  CHAPTERS[2], // EDA
  CHAPTERS[4], // Modèles
  CHAPTERS[6], // IA & App
];

export function TopBar({
  currentSlide,
  darkCanvas = false,
  isFullscreen = false,
  onGoToSlide,
}: TopBarProps) {
  const activeChapter = getChapterForSlide(currentSlide);

  return (
    <header
      className={`sticky top-0 z-30 shrink-0 backdrop-blur-md transition-colors border-b ${
        darkCanvas
          ? 'bg-[#08121E]/92 text-white border-white/10'
          : 'bg-white/92 text-[#0A1628] border-[#0A1628]/8'
      }`}
    >
      <div
        className={`mx-auto max-w-[1340px] px-6 sm:px-8 flex items-center justify-between gap-8 ${
          isFullscreen ? 'h-11' : 'h-12'
        }`}
      >
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onGoToSlide(0)}
          className={`font-display text-base sm:text-lg font-bold tracking-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] rounded ${
            darkCanvas ? 'text-white hover:text-[#34D399]' : 'text-[#0A1628] hover:text-[#0D9488]'
          }`}
        >
          FinSight Analytics
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Chapitres principaux" className="hidden md:flex items-center gap-7">
          {TOP_NAV_CHAPTERS.map((chap) => {
            const isActive = activeChapter?.id === chap.id;
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => onGoToSlide(chap.startSlideIndex)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                  isActive
                    ? darkCanvas
                      ? 'text-[#34D399] border-[#34D399]'
                      : 'text-[#0D9488] border-[#0D9488]'
                    : darkCanvas
                      ? 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
                      : 'text-slate-600 border-transparent hover:text-[#0A1628] hover:border-slate-300'
                }`}
              >
                {chap.shortLabel}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onGoToSlide(1)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
              darkCanvas
                ? 'bg-white/12 text-white hover:bg-white/20'
                : 'bg-[#0A1628] text-white hover:bg-[#0D9488]'
            }`}
          >
            Sommaire
          </button>
        </div>
      </div>
    </header>
  );
}

interface BottomBarProps {
  currentSlide: number;
  darkCanvas?: boolean;
  isFullscreen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onGoToSlide: (index: number) => void;
  onToggleFullscreen: () => void;
}

export function BottomBar({
  currentSlide,
  darkCanvas = false,
  isFullscreen,
  onPrev,
  onNext,
  onGoToSlide,
  onToggleFullscreen,
}: BottomBarProps) {
  const [notesOpen, setNotesOpen] = useState(false);
  const slide = SLIDES[currentSlide];

  useEffect(() => {
    setNotesOpen(false);
  }, [currentSlide]);

  return (
    <footer
      className={`sticky bottom-0 z-20 shrink-0 relative backdrop-blur-md border-t transition-colors ${
        darkCanvas
          ? 'bg-[#08121E]/95 text-white border-white/10'
          : 'bg-white/95 text-[#0A1628] border-[#0A1628]/8'
      }`}
    >
      {/* Floating Presenter Notes Drawer (never squeezes or clips slide viewport) */}
      {notesOpen && slide.oralNotes.length > 0 && (
        <div
          role="region"
          aria-label="Notes pour l’oral du jury"
          className={`absolute bottom-full left-0 right-0 border-t border-b px-6 sm:px-8 py-3 shadow-lg ${
            darkCanvas
              ? 'bg-[#0F1E30]/98 border-white/15 text-slate-200'
              : 'bg-white/98 border-slate-200 text-[#0A1628]'
          }`}
        >
          <div className="mx-auto max-w-[1280px] flex items-start justify-between gap-6">
            <div className="space-y-1 text-sm leading-relaxed max-w-4xl">
              <p className="text-xs font-semibold text-[#0D9488]">
                Notes pour l’oral · Diapositive {String(currentSlide + 1).padStart(2, '0')}
              </p>
              {slide.oralNotes.map((note, idx) => (
                <p key={idx} className={darkCanvas ? 'text-slate-200' : 'text-slate-600'}>
                  {note}
                </p>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setNotesOpen(false)}
              aria-label="Fermer les notes"
              className="p-1.5 rounded-md hover:bg-black/10 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <div
        className={`mx-auto max-w-[1340px] px-4 sm:px-8 flex items-center justify-between gap-4 ${
          isFullscreen ? 'py-1.5' : 'py-2'
        }`}
      >
        <button
          type="button"
          onClick={onPrev}
          disabled={currentSlide === 0}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
            darkCanvas ? 'text-white hover:bg-white/10' : 'text-[#0A1628] hover:bg-slate-100'
          }`}
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Précédent</span>
        </button>

        {/* Interactive Slide Filmstrip Segmented Scrubber */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-mono tabular-nums text-xs font-semibold whitespace-nowrap">
            {String(currentSlide + 1).padStart(2, '0')} / {SLIDES.length}
          </span>
          <div className="hidden lg:flex items-center gap-1" role="navigation" aria-label="Progression des diapositives">
            {SLIDES.map((s, idx) => {
              const isCurrent = idx === currentSlide;
              const isPast = idx < currentSlide;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onGoToSlide(idx)}
                  aria-label={`Aller à la diapositive ${idx + 1} : ${s.title}`}
                  title={`${idx + 1}. ${s.title}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    isCurrent
                      ? 'w-7 bg-[#0D9488]'
                      : isPast
                        ? darkCanvas
                          ? 'w-2.5 bg-[#34D399]/55 hover:bg-[#34D399]'
                          : 'w-2.5 bg-[#0D9488]/40 hover:bg-[#0D9488]'
                        : darkCanvas
                          ? 'w-2.5 bg-white/18 hover:bg-white/40'
                          : 'w-2.5 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {slide.oralNotes.length > 0 && (
            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              aria-expanded={notesOpen}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                notesOpen
                  ? darkCanvas
                    ? 'bg-white/20 text-white'
                    : 'bg-[#0A1628] text-white'
                  : darkCanvas
                    ? 'text-slate-300 hover:text-white hover:bg-white/10'
                    : 'text-slate-600 hover:text-[#0A1628] hover:bg-slate-100'
              }`}
            >
              <MessageSquareText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Notes orales</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Quitter le plein écran' : 'Passer en plein écran'}
            className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
              darkCanvas
                ? 'text-slate-300 hover:text-white hover:bg-white/10'
                : 'text-slate-600 hover:text-[#0A1628] hover:bg-slate-100'
            }`}
          >
            {isFullscreen ? (
              <Minimize className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{isFullscreen ? 'Réduire' : 'Plein écran'}</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={currentSlide === SLIDES.length - 1}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
              darkCanvas
                ? 'bg-[#34D399] text-[#08121E] hover:bg-[#6EE7B7]'
                : 'bg-[#0D9488] text-white hover:bg-[#0F766E]'
            }`}
          >
            <span>Suivant</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
