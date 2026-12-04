import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CinnamorollSticker,
  KawaiiFlower,
  KittySticker,
  KuromiSticker,
  MelodySticker,
  PastelBow,
  PompompurinSticker,
} from './SanrioCharacters';
import { musicBox } from '../utils/musicBox';

interface EnvelopeStageProps {
  onOpened: () => void;
}

export const EnvelopeStage: React.FC<EnvelopeStageProps> = ({ onOpened }) => {
  const [step, setStep] = useState<'closed' | 'flap-open' | 'letter-rising'>('closed');

  const handleOpenEnvelope = () => {
    if (step !== 'closed') return;
    musicBox.playEnvelopeOpenSound();
    setStep('flap-open');

    window.setTimeout(() => {
      setStep('letter-rising');
    }, 520);

    window.setTimeout(() => {
      onOpened();
    }, 1550);
  };

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100dvh-76px)] px-4 py-6 max-w-4xl mx-auto text-center">
      {/* Gentle Heading */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8 sm:mb-12"
      >
        <p className="font-handwriting text-2xl sm:text-3xl font-bold text-[#C84B82] drop-shadow-sm">
          มีจดหมายถึงเธอด้วยนะ 💌
        </p>
        <p className="font-ui mt-2 text-sm sm:text-base text-[#876277]">
          {step === 'closed' ? 'แตะที่ซองจดหมายสีชมพูเพื่อเปิดอ่าน ✨' : 'กำลังเปิดจดหมายให้ซาเนียน้า...'}
        </p>
      </motion.div>

      {/* Center Stage with Sanrio Characters Surrounding the Pastel Pink Envelope */}
      <div className="relative flex items-center justify-center w-full max-w-[440px] py-8">
        {/* Top-left Cinnamoroll */}
        <motion.div
          animate={{ y: [0, -8, 0], rotate: [-4, -1, -4] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-6 left-1 sm:-left-10 pointer-events-none z-20"
        >
          <CinnamorollSticker className="w-20 h-16 sm:w-24 sm:h-20" />
        </motion.div>

        {/* Top-right Melody */}
        <motion.div
          animate={{ y: [0, -7, 0], rotate: [5, 2, 5] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="absolute -top-8 right-1 sm:-right-8 pointer-events-none z-20"
        >
          <MelodySticker className="w-18 h-18 sm:w-22 sm:h-22" />
        </motion.div>

        {/* Bottom-left Kuromi */}
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [-6, -2, -6] }}
          transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          className="absolute -bottom-6 left-0 sm:-left-9 pointer-events-none z-30"
        >
          <KuromiSticker className="w-18 h-18 sm:w-22 sm:h-22" />
        </motion.div>

        {/* Bottom-right Pompompurin & Hello Kitty */}
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [4, 1, 4] }}
          transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
          className="absolute -bottom-6 right-0 sm:-right-9 pointer-events-none z-30"
        >
          <PompompurinSticker className="w-18 h-18 sm:w-22 sm:h-22" />
        </motion.div>

        <motion.div
          animate={{ y: [0, -9, 0] }}
          transition={{ duration: 4.3, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
          className="hidden sm:block absolute top-1/2 -right-24 -translate-y-1/2 pointer-events-none z-20"
        >
          <KittySticker className="w-20 h-20" />
        </motion.div>

        {/* Subtle decorative hearts & flowers around envelope */}
        <KawaiiFlower className="absolute -left-2 top-1/2 w-7 h-7 opacity-80 pointer-events-none" petalColor="#FFD1E6" />
        <KawaiiFlower className="hidden sm:block absolute -left-20 top-1/3 w-8 h-8 opacity-85 pointer-events-none" petalColor="#D8C2FF" />

        {/* Interactive 3D Pastel Pink Envelope */}
        <motion.button
          type="button"
          onClick={handleOpenEnvelope}
          disabled={step !== 'closed'}
          whileHover={step === 'closed' ? { scale: 1.03, y: -4 } : undefined}
          whileTap={step === 'closed' ? { scale: 0.98 } : undefined}
          aria-label="แตะเพื่อเปิดซองจดหมาย"
          className="relative w-[290px] sm:w-[340px] h-[205px] sm:h-[235px] focus:outline-none focus-visible:ring-4 focus-visible:ring-pink-300 rounded-2xl cursor-pointer group"
          style={{ perspective: '1100px' }}
        >
          {/* Soft glowing halo */}
          <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-pink-200/40 blur-2xl group-hover:bg-pink-300/45 transition-colors" />

          {/* Envelope Back Interior */}
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#FFCAE0] to-[#FFB3D3] border-2 border-[#F09DC2] shadow-[0_18px_38px_rgba(220,120,165,0.28)]" />

          {/* Cream Letter Paper Sliding Out */}
          <motion.div
            initial={{ y: 0, opacity: 0.95 }}
            animate={
              step === 'letter-rising'
                ? { y: -115, opacity: 1 }
                : step === 'flap-open'
                  ? { y: -16, opacity: 1 }
                  : { y: 6, opacity: 0.95 }
            }
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-4 top-3 h-[175px] sm:h-[195px] rounded-xl bg-[#FFFDF7] border border-pink-200 shadow-md p-4 flex flex-col items-start justify-start z-10 pointer-events-none overflow-hidden"
          >
            <div className="flex items-center justify-between w-full mb-2">
              <span className="font-handwriting text-xs font-bold text-[#D9699A]">ถึง ซาเนีย 🤍</span>
              <PastelBow className="w-7 h-5" />
            </div>
            <div className="w-full space-y-2.5 mt-1 opacity-60">
              <div className="h-2 w-4/5 rounded-full bg-pink-200" />
              <div className="h-2 w-full rounded-full bg-pink-100" />
              <div className="h-2 w-11/12 rounded-full bg-pink-100" />
              <div className="h-2 w-3/4 rounded-full bg-pink-200" />
            </div>
          </motion.div>

          {/* Envelope Front Pocket (Left, Right, Bottom Folds) */}
          <svg
            viewBox="0 0 340 235"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full z-20 pointer-events-none rounded-2xl"
          >
            {/* Left Fold */}
            <path d="M0 0 L170 128 L0 235 Z" fill="#FFD6E8" stroke="#F3A6C8" strokeWidth="1.5" />
            {/* Right Fold */}
            <path d="M340 0 L170 128 L340 235 Z" fill="#FFD6E8" stroke="#F3A6C8" strokeWidth="1.5" />
            {/* Bottom Fold */}
            <path d="M0 235 L170 118 L340 235 Z" fill="#FFE4F0" stroke="#F3A6C8" strokeWidth="1.6" />
          </svg>

          {/* Pastel Ribbon Bow on Envelope Bottom Center */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <PastelBow className="w-14 h-9 drop-shadow-sm" />
          </div>

          {/* Top Realistic 3D Flap */}
          <motion.div
            initial={{ rotateX: 0 }}
            animate={{ rotateX: step === 'closed' ? 0 : -175 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
              zIndex: step === 'closed' ? 30 : 5,
            }}
            className="absolute top-0 left-0 right-0 h-[135px] sm:h-[152px] pointer-events-none"
          >
            <svg viewBox="0 0 340 150" preserveAspectRatio="none" className="w-full h-full drop-shadow-sm">
              <path
                d="M2 2 L338 2 L170 144 Z"
                fill="#FFC2DC"
                stroke="#EC97BC"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>

            {/* Glossy Heart Wax Seal */}
            <motion.div
              animate={
                step === 'closed'
                  ? { scale: [1, 1.07, 1] }
                  : { scale: 0.8, opacity: 0 }
              }
              transition={
                step === 'closed'
                  ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.25 }
              }
              className="absolute bottom-1 left-1/2 -translate-x-1/2 translate-y-1/3"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF7FB4] to-[#E0538E] border-2 border-[#FFF0F6] shadow-md flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFDF9">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
            </motion.div>
          </motion.div>
        </motion.button>
      </div>

      {/* Explicit Tap CTA for clear mobile accessibility */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.04, y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={handleOpenEnvelope}
        disabled={step !== 'closed'}
        className="mt-8 min-h-[48px] px-7 py-3 rounded-full bg-white/90 hover:bg-white text-[#C84B82] border-2 border-pink-200 font-handwriting font-bold text-base sm:text-lg shadow-[0_8px_22px_rgba(244,114,182,0.18)] cursor-pointer disabled:opacity-60 whitespace-nowrap"
      >
        เปิดซองจดหมาย 💌
      </motion.button>
    </div>
  );
};
