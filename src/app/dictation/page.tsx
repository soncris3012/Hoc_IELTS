'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Volume2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  HelpCircle,
  Sparkles,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { CAM15_DICTATION_DATASET } from '@/data/cam15DictationDataset';

export default function DictationPage() {
  const [selectedTest, setSelectedTest] = useState<number>(0); // 0 = All (32), 1..4 = C15 T1..T4
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isChecked, setIsChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const filteredDataset = useMemo(
    () =>
      selectedTest === 0
        ? CAM15_DICTATION_DATASET
        : CAM15_DICTATION_DATASET.filter((d) => d.testNumber === selectedTest),
    [selectedTest]
  );

  const currentSentence = filteredDataset[currentIndex] || filteredDataset[0];

  useEffect(() => {
    setCurrentIndex(0);
    setUserInput('');
    setIsChecked(false);
    setShowHint(false);
    setIsPlaying(false);
    if (audioRef.current) audioRef.current.pause();
  }, [selectedTest]);

  const playSegment = (restart = false) => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying && !restart) {
      el.pause();
      setIsPlaying(false);
      return;
    }
    el.playbackRate = playbackRate;
    if (restart || el.currentTime < currentSentence.fromSec || el.currentTime >= currentSentence.toSec) {
      el.currentTime = currentSentence.fromSec;
    }
    el.play()
      .then(() => setIsPlaying(true))
      .catch(console.error);
  };

  const handleTimeUpdate = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.currentTime >= currentSentence.toSec) {
      el.pause();
      el.currentTime = currentSentence.fromSec;
      setIsPlaying(false);
    }
  };

  const changeSpeed = (rate: number) => {
    setPlaybackRate(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  };

  // String comparison engine
  const cleanWord = (w: string) =>
    w.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’]/g, '').trim();

  const targetTokens = currentSentence.transcript.split(/\s+/).filter(Boolean);
  const userTokens = userInput.trim().split(/\s+/).filter(Boolean);

  let correctCount = 0;
  const tokenComparison = targetTokens.map((tWord, idx) => {
    const uWord = userTokens[idx];
    const isMatched = uWord && cleanWord(uWord) === cleanWord(tWord);
    if (isMatched) correctCount += 1;
    return {
      target: tWord,
      userWord: uWord || '',
      isCorrect: Boolean(isMatched),
    };
  });

  const accuracy = targetTokens.length > 0 ? Math.round((correctCount / targetTokens.length) * 100) : 0;

  const switchSentence = (nextIdx: number) => {
    if (audioRef.current) audioRef.current.pause();
    setCurrentIndex(nextIdx);
    setUserInput('');
    setIsChecked(false);
    setShowHint(false);
    setIsPlaying(false);
  };

  const handleNext = () => {
    if (currentIndex < filteredDataset.length - 1) {
      switchSentence(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      switchSentence(currentIndex - 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-slate-800 dark:text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="h-16 px-6 border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-sky-600"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trang chủ</span>
          </Link>
          <div className="h-5 w-px bg-slate-300 dark:bg-zinc-700" />
          <span className="font-bold text-sm text-slate-900 dark:text-white">
            Cambridge 15 Dictation
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-zinc-800 font-bold">
            {currentIndex + 1} / {filteredDataset.length}
          </span>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 sm:p-10 space-y-6">
        {/* Test Selector Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 0, label: 'Tất cả (32)' },
            { id: 1, label: 'CAM 15 Test 1' },
            { id: 2, label: 'CAM 15 Test 2' },
            { id: 3, label: 'CAM 15 Test 3' },
            { id: 4, label: 'CAM 15 Test 4' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTest(t.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                selectedTest === t.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* Audio Player Controls */}
          <div className="p-4 rounded-xl bg-slate-100 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <audio
              ref={audioRef}
              src={currentSentence.audioUrl}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => setIsPlaying(false)}
            />

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => playSegment(false)}
                className="w-12 h-12 rounded-full bg-sky-600 hover:bg-sky-700 text-white flex items-center justify-center shadow-md transition"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={() => playSegment(true)}
                title="Nghe lại"
                className="p-2.5 rounded-lg border border-slate-300 dark:border-zinc-700 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <div className="text-xs">
                <div className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-sky-600" />
                  <span>{currentSentence.topicTitle}</span>
                </div>
                <div className="text-slate-500 text-[11px]">
                  {currentSentence.speaker} • [{Math.floor(currentSentence.fromSec)}s –{' '}
                  {Math.ceil(currentSentence.toSec)}s]
                </div>
              </div>
            </div>

            {/* Speed Controller */}
            <div className="flex items-center gap-1.5 bg-white dark:bg-zinc-900 p-1 rounded-lg border border-slate-200 dark:border-zinc-700 text-xs font-bold">
              {[0.75, 1.0, 1.25].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => changeSpeed(rate)}
                  className={`px-2.5 py-1 rounded transition ${
                    playbackRate === rate
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* User Typing Area */}
          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider">
              Nội dung nghe
            </label>
            <textarea
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Nhập câu bạn nghe được..."
              rows={4}
              className="w-full p-4 text-sm font-sans bg-slate-50 dark:bg-zinc-950 border-2 border-slate-300 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 leading-relaxed"
            />
          </div>

          {/* Action Button */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowHint(!showHint)}
              className="text-xs text-sky-600 font-semibold hover:underline flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{showHint ? 'Ẩn gợi ý' : 'Xem nghĩa'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsChecked(true)}
              disabled={!userInput.trim()}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl font-bold text-xs bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white shadow-sm transition"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Kiểm tra</span>
            </button>
          </div>

          {/* Translation Hint */}
          {showHint && (
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-xl text-xs text-amber-900 dark:text-amber-200 italic">
              &ldquo;{currentSentence.translationVi}&rdquo;
            </div>
          )}

          {/* Diff Check Results */}
          {isChecked && (
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-slate-700 dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-500" />
                  <span>Kết quả</span>
                </div>
                <div className="text-sm font-black text-sky-600 dark:text-sky-400">
                  {accuracy}%
                </div>
              </div>

              <div className="p-4 bg-white dark:bg-zinc-950 rounded-lg border border-slate-200 dark:border-zinc-800 flex flex-wrap gap-2 text-sm leading-relaxed">
                {tokenComparison.map((token, i) => (
                  <span
                    key={i}
                    className={`px-1.5 py-0.5 rounded font-medium ${
                      token.isCorrect
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 line-through'
                    }`}
                  >
                    {token.isCorrect ? token.target : `${token.userWord || '___'} ➔ ${token.target}`}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-zinc-700 text-xs">
                <span className="font-bold text-slate-700 dark:text-zinc-300">Từ vựng</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {currentSentence.keyVocabulary.map((v, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 rounded bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 font-semibold"
                    >
                      {v.word}: <span className="font-normal italic">{v.meaning}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Next / Previous sentence footer */}
          <div className="pt-4 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex <= 0}
              className="flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30 transition"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Câu trước</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentIndex >= filteredDataset.length - 1}
              className="flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-30 transition"
            >
              <span>Tiếp theo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
