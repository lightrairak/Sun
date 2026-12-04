import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Wind, Gift } from 'lucide-react';
import { BirthdayCake } from './BirthdayCake';
import { CinnamorollSticker, KittySticker, MelodySticker } from './SanrioCharacters';
import { useBlowDetector } from '../hooks/useBlowDetector';

interface CakeStageProps {
  onOpenGift: () => void;
  onCelebrateStart?: () => void;
}

const CONFETTI_PARTICLES = Array.from({ length: 26 }, (_, i) => {
  const angle = (i / 26) * Math.PI * 2;
  const distance = 90 + (i % 4) * 42;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance - 30,
    rotate: (i * 47) % 360,
    color: ['#FF8EC0', '#FFE08A', '#9BD4FF', '#D5B8FF', '#FFFFFF'][i % 5],
    isHeart: i % 2 === 0,
  };
});

export const CakeStage: React.FC<CakeStageProps> = ({ onOpenGift, onCelebrateStart }) => {
  const [candlesLit, setCandlesLit] = useState(true);
  const [showCelebrationMessage, setShowCelebrationMessage] = useState(false);

  const triggerBlowOut = () => {
    if (!candlesLit) return;
    setCandlesLit(false);
    onCelebrateStart?.();
  };

  const { micStatus, blowLevel, blowProgress, startMicrophone } = useBlowDetector({
    enabled: candlesLit,
    onBlowComplete: triggerBlowOut,
  });

  useEffect(() => {
    if (!candlesLit) {
      const timer = window.setTimeout(() => {
        setShowCelebrationMessage(true);
      }, 650);
      return () => window.clearTimeout(timer);
    }
  }, [candlesLit]);

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100dvh-76px)] px-4 pb-10 pt-2 max-w-4xl mx-auto text-center">
      {/* Top Birthday Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mb-3 sm:mb-5"
      >
        <h1 className="font-handwriting text-3xl sm:text-5xl font-bold text-[#C84B82] tracking-tight drop-shadow-[0_2px_10px_rgba(255,182,213,0.45)] text-balance">
          Happy Birthday Sanea! 🎂
        </h1>
        <p className="font-handwriting mt-1.5 text-lg sm:text-2xl font-medium text-[#7A566B]">
          วันนี้เป็นวันพิเศษของเธอนะ
        </p>
      </motion.div>

      {/* Center Stage: Cake + Flanking Sanrio Friends */}
      <div className="relative w-full flex items-center justify-center my-1 sm:my-3">
        {/* Desktop & Tablet flanking Sanrio characters */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden sm:block absolute left-2 md:left-6 bottom-6 pointer-events-none"
        >
          <MelodySticker className="w-24 h-24 md:w-28 md:h-28 drop-shadow-md" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="hidden sm:block absolute right-2 md:right-6 bottom-8 pointer-events-none"
        >
          <KittySticker className="w-24 h-24 md:w-28 md:h-28 drop-shadow-md" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          className="hidden md:block absolute -top-4 right-14 pointer-events-none"
        >
          <CinnamorollSticker className="w-24 h-20 opacity-95" />
        </motion.div>

        {/* Celebration Burst Confetti Hearts & Stars */}
        <AnimatePresence>
          {!candlesLit && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible z-20">
              {CONFETTI_PARTICLES.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{
                    x: p.x * 1.45,
                    y: p.y * 1.35,
                    scale: [0, 1.35, 0.9],
                    rotate: p.rotate,
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute"
                >
                  {p.isHeart ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={p.color}>
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={p.color}>
                      <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                    </svg>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Interactive Cake with 16 Candles */}
        <BirthdayCake isLit={candlesLit} blowLevel={blowLevel} onTapCake={triggerBlowOut} />
      </div>

      {/* Bottom Interaction Area: Either Wish/Blow Controls OR Post-Blow Celebration Message */}
      <div className="w-full max-w-lg mt-2 min-h-[170px] flex flex-col items-center justify-start">
        <AnimatePresence mode="wait">
          {candlesLit ? (
            <motion.div
              key="blow-controls"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center w-full"
            >
              <p className="font-handwriting text-base sm:text-xl font-medium text-[#6B465A] mb-4">
                หลับตาแล้วอธิษฐาน ก่อนเป่าเทียนนะ 🎀
              </p>

              {/* Live Breath Strength Meter when microphone is listening */}
              {micStatus === 'listening' && (
                <div className="w-full max-w-xs mb-4 bg-white/80 backdrop-blur-sm rounded-2xl p-3 border border-pink-200 shadow-sm">
                  <div className="flex items-center justify-between text-xs font-medium text-[#7A566B] mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Wind className="w-3.5 h-3.5 text-pink-500" />
                      เป่าใส่ไมโครโฟนได้เลย...
                    </span>
                    <span className="tabular-nums">{blowProgress}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-pink-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-400 via-rose-400 to-amber-300 transition-all duration-100"
                      style={{ width: `${Math.max(4, blowProgress)}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons: Mic Blow + Touch/Button Fallback */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
                {micStatus !== 'listening' && micStatus !== 'unsupported' && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      void startMicrophone();
                    }}
                    disabled={micStatus === 'requesting'}
                    className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-white/90 hover:bg-white text-[#B34376] border-2 border-pink-200 font-semibold text-sm sm:text-base shadow-[0_6px_18px_rgba(244,114,182,0.16)] flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {micStatus === 'denied' ? (
                      <>
                        <MicOff className="w-4 h-4 text-pink-400" />
                        <span>ไมค์ไม่ได้รับอนุญาต (แตะเป่าได้เลย)</span>
                      </>
                    ) : micStatus === 'requesting' ? (
                      <>
                        <Mic className="w-4 h-4 animate-pulse text-pink-500" />
                        <span>กำลังเปิดไมโครโฟน...</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 text-pink-500" />
                        <span>เปิดไมค์เป่าเทียน 🎤</span>
                      </>
                    )}
                  </motion.button>
                )}

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={triggerBlowOut}
                  className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#FF8EC0] to-[#F472B6] hover:from-[#FF7DB6] hover:to-[#EC4899] text-white font-semibold text-sm sm:text-base shadow-[0_8px_22px_rgba(236,72,153,0.28)] flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
                >
                  <Wind className="w-4 h-4" />
                  <span>แตะเพื่อเป่าเทียน 🌬️</span>
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="celebration-message"
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={showCelebrationMessage ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0 }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center gap-5 pt-1"
            >
              <div className="bg-white/75 backdrop-blur-md border border-pink-100 rounded-3xl px-6 py-5 shadow-[0_12px_32px_rgba(244,114,182,0.16)]">
                <h2 className="font-handwriting text-2xl sm:text-4xl font-bold text-[#C84B82] leading-relaxed text-balance">
                  16 ปีแล้วนะ ซาเนีย โตขึ้นแล้วนะ 🤍
                </h2>
              </div>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={showCelebrationMessage ? { opacity: 1, y: 0 } : { opacity: 0 }}
                transition={{ delay: 0.45, duration: 0.6 }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={onOpenGift}
                className="min-h-[52px] px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF8EC0] via-[#F472B6] to-[#C084FC] text-white font-handwriting font-bold text-lg sm:text-xl shadow-[0_10px_28px_rgba(236,72,153,0.32)] flex items-center justify-center gap-2.5 cursor-pointer whitespace-nowrap"
              >
                <Gift className="w-5 h-5" />
                <span>เปิดของขวัญกัน 🎁</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile bottom row of cute Sanrio friends */}
      <div className="flex sm:hidden items-center justify-center gap-6 mt-4 pointer-events-none">
        <MelodySticker className="w-16 h-16" />
        <KittySticker className="w-16 h-16" />
      </div>
    </div>
  );
};
