/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SLIDES } from './data/presentationData';
import { clampSlideIndex, getInitialSlideIndex } from './utils/deckHelpers';
import { BottomBar, TopBar } from './components/DeckChrome';
import {
  CoverSlide,
  ProblemSlide,
  TocSlide,
  WhyAiSlide,
} from './components/slides/IntroAndCoverSlides';
import {
  DataProtectionSlide,
  EdaInvestigationSlide,
  ProcessTimelineSlide,
} from './components/slides/DataProcessSlides';
import {
  CleaningTreatmentSlide,
  TfidfSplitSlide,
} from './components/slides/CleaningSplitSlides';
import {
  ConfusionMatrixSlide,
  CreditCardExplorerSlide,
  ModelsResultsSlide,
} from './components/slides/ModelsAndErrorsSlides';
import {
  ConclusionAuditSlide,
  NlpVsGenAiSlide,
  BankPulseDemoSlide,
} from './components/slides/GenAiAndConclusionSlides';

export default function App() {
  const [currentSlide, setCurrentSlide] = useState<number>(() =>
    typeof window !== 'undefined' ? getInitialSlideIndex(window.location.search) : 0
  );
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('slide', String(currentSlide + 1));
    window.history.replaceState(null, '', url);
  }, [currentSlide]);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [stageScale, setStageScale] = useState(1);

  const stageRef = useRef<HTMLElement>(null);
  const slideBoxRef = useRef<HTMLDivElement>(null);

  const goToSlide = useCallback((index: number) => {
    setCurrentSlide(clampSlideIndex(index, SLIDES.length));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleNext = useCallback(() => {
    setCurrentSlide((prev) => clampSlideIndex(prev + 1, SLIDES.length));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentSlide((prev) => clampSlideIndex(prev - 1, SLIDES.length));
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial inside sandboxed iframes
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const recomputeScale = useCallback(() => {
    const stage = stageRef.current;
    const box = slideBoxRef.current;
    if (!stage || !box) return;

    if (window.innerWidth < 1024) {
      setStageScale(1);
      return;
    }

    const availW = Math.max(320, stage.clientWidth - 40);
    const availH = Math.max(240, stage.clientHeight - 24);
    const naturalW = box.offsetWidth || 1220;
    const naturalH = box.offsetHeight || 580;

    const fitRatio = Math.min(availW / naturalW, availH / naturalH);
    const maxScale = isFullscreen ? 1.18 : 1;
    const nextScale = Number(Math.max(0.55, Math.min(maxScale, fitRatio)).toFixed(3));
    setStageScale(nextScale);
  }, [isFullscreen]);

  useLayoutEffect(() => {
    recomputeScale();
    const rafId = window.requestAnimationFrame(recomputeScale);

    const stage = stageRef.current;
    const box = slideBoxRef.current;
    const ro = new ResizeObserver(() => recomputeScale());
    if (stage) ro.observe(stage);
    if (box) ro.observe(box);
    window.addEventListener('resize', recomputeScale);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', recomputeScale);
    };
  }, [currentSlide, isFullscreen, recomputeScale]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleToggleFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, handleToggleFullscreen]);

  const renderSlide = () => {
    switch (currentSlide) {
      case 0:
        return <CoverSlide onStart={() => goToSlide(1)} onGoToSlide={goToSlide} />;
      case 1:
        return <TocSlide onGoToSlide={goToSlide} />;
      case 2:
        return <ProblemSlide />;
      case 3:
        return <WhyAiSlide />;
      case 4:
        return <ProcessTimelineSlide />;
      case 5:
        return <DataProtectionSlide />;
      case 6:
        return <EdaInvestigationSlide />;
      case 7:
        return <CleaningTreatmentSlide />;
      case 8:
        return <TfidfSplitSlide />;
      case 9:
        return <ModelsResultsSlide />;
      case 10:
        return <ConfusionMatrixSlide />;
      case 11:
        return <CreditCardExplorerSlide />;
      case 12:
        return <NlpVsGenAiSlide />;
      case 13:
        return <BankPulseDemoSlide />;
      case 14:
        return <ConclusionAuditSlide />;
      default:
        return <CoverSlide onStart={() => goToSlide(1)} onGoToSlide={goToSlide} />;
    }
  };

  const isDarkSlide = currentSlide === 0 || currentSlide === 14;

  return (
    <div
      className={`min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col transition-colors ${
        isDarkSlide ? 'bg-[#060E1A] text-white' : 'bg-[#E8EEF4] deck-stage-grid text-[#0A1628]'
      }`}
      data-slide-index={currentSlide}
      data-slide-id={SLIDES[currentSlide]?.id}
      data-fullscreen={isFullscreen ? 'true' : 'false'}
    >
      <TopBar
        currentSlide={currentSlide}
        darkCanvas={isDarkSlide}
        isFullscreen={isFullscreen}
        onGoToSlide={goToSlide}
      />

      <main
        ref={stageRef}
        className="flex-1 min-h-0 flex items-center justify-center px-4 sm:px-6 py-3 lg:py-2 lg:overflow-hidden"
      >
        <div
          ref={slideBoxRef}
          key={currentSlide}
          style={{
            transform: stageScale === 1 ? undefined : `scale(${stageScale})`,
            transformOrigin: 'center center',
          }}
          className="w-full max-w-[1220px] lg:w-[1220px] shrink-0 transition-transform duration-150"
        >
          {renderSlide()}
        </div>
      </main>

      <BottomBar
        currentSlide={currentSlide}
        darkCanvas={isDarkSlide}
        isFullscreen={isFullscreen}
        onPrev={handlePrev}
        onNext={handleNext}
        onGoToSlide={goToSlide}
        onToggleFullscreen={handleToggleFullscreen}
      />
    </div>
  );
}
