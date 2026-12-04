import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, MailOpen, Sparkles } from 'lucide-react';
import {
  CinnamorollSticker,
  KawaiiFlower,
  KittySticker,
  KuromiSticker,
  MelodySticker,
  PastelBow,
  PompompurinSticker,
} from './SanrioCharacters';

interface BirthdayLetterStageProps {
  onReplayCake: () => void;
  onReplayEnvelope: () => void;
}

// EXACT birthday letter message — preserved character for character
const EXACT_LETTER_MESSAGE =
  'สุขสันต์วันเกิดนะเจ้าซาเนียย 16 แล้วหรอเนี่ยไวจังเลยเนอะ โตขึ้นแล้วน้า ขอให้สุขภาพแข็งแรง ตั้งใจทำสิ่งที่ตัวเองอยากทำให้ถึงที่สุด ขอให้สมหวังกับทุกสิ่งที่ตั้งใจนะ พักผ่อนเยอะๆ กินข้าวให้อร่อย นอนให้เต็มที่ ใช้ชีวิตให้คุ้ม ออกไปเที่ยว เปิดโลกเปิดตาบ้าง 16 แล้ว ร้องไห้ให้น้อยลงหน่อยเข้าใจไหม คุณพระอาทิตย์ ที่สำคัญที่สุด อย่าลืมรักพ่อแม่ให้เยอะๆนะน้อง อย่าลืมน้าวันนี่น่ะ เป็นวันที่แม่แกเจ็บที่สุดในชีวิตเลยนะ🤍';

function splitThaiGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const SegmenterCtor = (
      Intl as unknown as {
        Segmenter: new (locale: string, opts: { granularity: string }) => {
          segment: (s: string) => Iterable<{ segment: string }>;
        };
      }
    ).Segmenter;
    const segmenter = new SegmenterCtor('th', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (item) => item.segment);
  }
  return Array.from(text);
}

export const BirthdayLetterStage: React.FC<BirthdayLetterStageProps> = ({
  onReplayCake,
  onReplayEnvelope,
}) => {
  const graphemes = useMemo(() => splitThaiGraphemes(EXACT_LETTER_MESSAGE), []);
  const [visibleCount, setVisibleCount] = useState(0);

  const isComplete = visibleCount >= graphemes.length;

  useEffect(() => {
    if (isComplete) return;
    const timer = window.setTimeout(() => {
      setVisibleCount((prev) => Math.min(graphemes.length, prev + 1));
    }, 36);
    return () => window.clearTimeout(timer);
  }, [visibleCount, graphemes.length, isComplete]);

  const displayedText = useMemo(
    () => graphemes.slice(0, visibleCount).join(''),
    [graphemes, visibleCount]
  );

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100dvh-76px)] px-4 py-6 sm:py-10 max-w-4xl mx-auto">
      {/* Cream Stationery Card */}
      <motion.article
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl letter-paper-lines rounded-[28px] border-2 border-[#F5CADC] shadow-[0_22px_55px_rgba(218,125,165,0.22)] px-6 py-9 sm:px-12 sm:py-12"
      >
        {/* Top Decorative Bow & Sanrio Stickers */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2">
          <PastelBow className="w-16 h-10 drop-shadow-sm" />
        </div>

        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-9 -left-3 sm:-left-9 pointer-events-none"
        >
          <KittySticker className="w-16 h-16 sm:w-22 sm:h-22" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          className="absolute -top-9 -right-3 sm:-right-9 pointer-events-none"
        >
          <MelodySticker className="w-16 h-16 sm:w-22 sm:h-22" />
        </motion.div>

        {/* Corner Flowers & Hearts */}
        <KawaiiFlower className="absolute top-4 left-4 w-6 h-6 opacity-75 pointer-events-none" petalColor="#FFD1E6" />
        <KawaiiFlower className="absolute top-4 right-4 w-6 h-6 opacity-75 pointer-events-none" petalColor="#D8C2FF" />
        <KawaiiFlower className="absolute bottom-4 left-4 w-6 h-6 opacity-75 pointer-events-none" petalColor="#BCE0FF" />
        <KawaiiFlower className="absolute bottom-4 right-4 w-6 h-6 opacity-75 pointer-events-none" petalColor="#FFD1E6" />

        {/* Subtle Inner Scalloped Dashed Stationery Frame */}
        <div className="pointer-events-none absolute inset-3 rounded-[20px] border border-dashed border-pink-200/80" />

        {/* Letter Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-pink-100 pb-3 mb-6 mt-2">
          <span className="font-handwriting text-lg sm:text-xl font-bold text-[#C84B82]">
            To: Sanea 🎀
          </span>
          <span className="font-handwriting text-xs sm:text-sm text-[#A57A92]">
            Sweet 16th Birthday
          </span>
        </div>

        {/* Letter Body (Exact Thai Text with Smooth Grapheme Typewriter) */}
        <div className="relative z-10 min-h-[240px] sm:min-h-[260px]">
          <p className="font-handwriting text-[17px] sm:text-[20px] leading-[2.05] sm:leading-[2.15] text-[#5A3B4D] tracking-[0.01em] whitespace-pre-wrap">
            {displayedText}
            {!isComplete && (
              <span className="inline-block ml-1 text-pink-400 animate-pulse" aria-hidden="true">
                🤍
              </span>
            )}
          </p>
        </div>

        {/* Skip Typing Helper while still typing */}
        {!isComplete && (
          <div className="relative z-10 mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => setVisibleCount(graphemes.length)}
              className="min-h-[40px] px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium text-[#A36A87] hover:text-[#C84B82] hover:bg-pink-50 transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>แสดงข้อความทั้งหมด</span>
            </button>
          </div>
        )}

        {/* Closing Signature ("loveed you 🤍" + white hearts) */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 mt-8 pt-5 border-t border-pink-100 flex flex-col items-end"
        >
          <div className="flex items-center gap-2 bg-pink-50/75 border border-pink-100 rounded-2xl px-5 py-2.5 shadow-sm">
            <span className="text-base drop-shadow-sm" aria-hidden="true">🤍</span>
            <span className="font-handwriting text-xl sm:text-2xl font-bold text-[#C84B82]">
              loveed you 🤍
            </span>
            <span className="text-base drop-shadow-sm" aria-hidden="true">🤍</span>
          </div>
        </motion.div>

        {/* Bottom Sanrio Friends Framing the Stationery */}
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
          className="hidden sm:block absolute -bottom-8 -left-9 pointer-events-none"
        >
          <KuromiSticker className="w-20 h-20" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 4.3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          className="hidden sm:block absolute -bottom-8 -right-9 pointer-events-none"
        >
          <PompompurinSticker className="w-20 h-20" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
          className="hidden md:block absolute -bottom-9 left-1/2 -translate-x-1/2 pointer-events-none"
        >
          <CinnamorollSticker className="w-24 h-20" />
        </motion.div>
      </motion.article>

      {/* Mobile Sanrio Friends Row */}
      <div className="flex sm:hidden items-center justify-center gap-4 mt-6 pointer-events-none">
        <KuromiSticker className="w-14 h-14" />
        <CinnamorollSticker className="w-18 h-14" />
        <PompompurinSticker className="w-14 h-14" />
      </div>

      {/* Bottom Replay Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 sm:mt-12 flex flex-wrap items-center justify-center gap-3"
      >
        <motion.button
          type="button"
          whileHover={{ scale: 1.04, y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={onReplayCake}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-white/85 hover:bg-white text-[#8D5B75] border border-pink-200 text-sm font-medium shadow-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 text-pink-400" />
          <span>กลับไปเป่าเค้กอีกครั้ง 🎂</span>
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04, y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={onReplayEnvelope}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-white/85 hover:bg-white text-[#8D5B75] border border-pink-200 text-sm font-medium shadow-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <MailOpen className="w-4 h-4 text-pink-400" />
          <span>ดูซองจดหมายอีกครั้ง 💌</span>
        </motion.button>
      </motion.div>
    </div>
  );
};
