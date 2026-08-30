import React, { useState, useEffect } from 'react';
import { Button, Badge, Card } from '../ui';
import { ChevronLeft, ChevronRight, Play, Maximize2, Minimize2, FileText, Sparkles, Presentation } from 'lucide-react';

export function SlidesPreview({ code }) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Parse slide data from JSON or fallback to structured markdown slides
  let slideData = {
    title: "Presentation Slides",
    author: "Theta Intelligence",
    slides: []
  };

  try {
    slideData = JSON.parse(code);
    if (!Array.isArray(slideData.slides)) {
      slideData.slides = [
        {
          title: slideData.title || "Slide 1",
          subtitle: slideData.subtitle || "",
          bullets: ["Point 1", "Point 2"],
          notes: "Speaker notes"
        }
      ];
    }
  } catch (e) {
    // Fallback: parse markdown chunks separated by '---'
    const chunks = code.split(/\n---\n/);
    slideData.slides = chunks.map((chunk, idx) => {
      const lines = chunk.trim().split('\n');
      const title = lines.find(l => l.startsWith('#'))?.replace(/^#+\s*/, '') || `Slide ${idx + 1}`;
      const bullets = lines.filter(l => l.trim().startsWith('-') || l.trim().startsWith('*')).map(l => l.replace(/^[-*]\s*/, ''));
      return {
        title,
        subtitle: "",
        bullets: bullets.length > 0 ? bullets : [lines.filter(l => !l.startsWith('#')).join(' ').slice(0, 150)],
        notes: "Generated from markdown"
      };
    });
  }

  const slides = slideData.slides || [];
  const currentSlide = slides[currentSlideIndex] || slides[0] || { title: "Empty Slide", bullets: [] };

  const handleNext = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'f' || e.key === 'F') {
        if (!e.target.tagName.match(/INPUT|TEXTAREA/)) {
          setIsFullscreen(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, slides.length]);

  return (
    <div className={`flex flex-col h-full w-full bg-stone-900/40 relative overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50 bg-stone-950 p-6' : ''}`}>
      {/* Top Controls Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-stone-200/80 dark:border-stone-800/80 bg-white/70 dark:bg-stone-950/60 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2">
          <Badge variant="accent" className="text-xs font-bold gap-1">
            <Presentation className="w-3.5 h-3.5" /> {slideData.title || "Slide Deck"}
          </Badge>
          <span className="text-xs text-stone-500 font-mono">
            {currentSlideIndex + 1} / {slides.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={showNotes ? 'default' : 'outline'}
            size="xs"
            onClick={() => setShowNotes(!showNotes)}
            className="gap-1.5 text-xs"
          >
            <FileText className="w-3 h-3" /> Speaker Notes
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="h-7 w-7 rounded-lg"
            title={isFullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen Presentation (F)"}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </Button>
        </div>
      </div>

      {/* Main Slide Viewer Canvas */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8 overflow-hidden bg-stone-950/30">
        <div className="w-full max-w-4xl aspect-[16/9] bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl shadow-2xl p-8 md:p-12 flex flex-col justify-between relative overflow-hidden transition-all duration-300 select-none animate-fade-in">
          {/* Subtle Ambient Background Gradient */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-amber-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

          {/* Slide Header */}
          <div className="space-y-2 z-10">
            <div className="text-[11px] font-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
              Slide {currentSlideIndex + 1} • {slideData.author || "Theta Strategy"}
            </div>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-stone-900 dark:text-stone-100 tracking-tight leading-tight">
              {currentSlide.title}
            </h2>
            {currentSlide.image && (
              <img
                src={currentSlide.image}
                alt={currentSlide.title || 'Slide visual'}
                className="max-h-40 md:max-h-52 w-auto rounded-xl border border-stone-200 dark:border-stone-800 object-cover"
              />
            )}
          </div>

          {/* Slide Content / Bullets */}
          <div className="my-auto py-4 space-y-3 z-10">
            {currentSlide.bullets && currentSlide.bullets.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-3 text-sm md:text-base lg:text-lg text-stone-800 dark:text-stone-200 leading-relaxed">
                <span className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0 shadow-sm shadow-amber-500/50" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>

          {/* Slide Footer */}
          <div className="flex items-center justify-between border-t border-stone-200 dark:border-stone-800/80 pt-4 text-xs text-stone-400 z-10">
            <span>Theta Autonomous Solution Blueprint</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
              {currentSlideIndex + 1} / {slides.length}
            </span>
          </div>
        </div>
      </div>

      {/* Speaker Notes Drawer */}
      {showNotes && currentSlide.notes && (
        <div className="p-4 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 text-xs text-stone-700 dark:text-stone-300 space-y-1 shrink-0 animate-slide-up">
          <div className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" /> Speaker Notes:
          </div>
          <p className="leading-relaxed">{currentSlide.notes}</p>
        </div>
      )}

      {/* Bottom Navigation Controls Bar */}
      <div className="flex items-center justify-between px-6 py-3 border-t border-stone-200/80 dark:border-stone-800/80 bg-white/80 dark:bg-stone-950/70 backdrop-blur-md shrink-0">
        <Button
          variant="secondary"
          size="sm"
          onClick={handlePrev}
          disabled={currentSlideIndex === 0}
          className="gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" /> Previous
        </Button>

        {/* Slide Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-md px-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`h-2.5 rounded-full transition-all ${
                currentSlideIndex === idx
                  ? 'w-8 bg-amber-500 shadow-sm shadow-amber-500/50'
                  : 'w-2.5 bg-stone-300 dark:bg-stone-700 hover:bg-stone-400 dark:hover:bg-stone-600'
              }`}
              title={`Jump to Slide ${idx + 1}`}
            />
          ))}
        </div>

        <Button
          variant="accent"
          size="sm"
          onClick={handleNext}
          disabled={currentSlideIndex === slides.length - 1}
          className="gap-1.5 font-bold"
        >
          Next <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
