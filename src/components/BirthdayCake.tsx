import React from 'react';
import { motion } from 'motion/react';

interface BirthdayCakeProps {
  isLit: boolean;
  blowLevel: number;
  onTapCake: () => void;
}

interface CandleSpec {
  id: number;
  x: number;
  y: number;
  height: number;
  color: string;
  stripe: string;
  delay: string;
}

const CANDLES: CandleSpec[] = [
  // Upper tier crown (6 candles)
  { id: 1, x: 120, y: 106, height: 32, color: '#FFB3D1', stripe: '#FFF5F9', delay: '0.0s' },
  { id: 2, x: 144, y: 100, height: 34, color: '#C9B8FF', stripe: '#F6F2FF', delay: '0.18s' },
  { id: 3, x: 168, y: 97, height: 35, color: '#9BD4FF', stripe: '#F0F9FF', delay: '0.35s' },
  { id: 4, x: 192, y: 97, height: 35, color: '#FFE194', stripe: '#FFFDF2', delay: '0.12s' },
  { id: 5, x: 216, y: 100, height: 34, color: '#FFB3D1', stripe: '#FFF5F9', delay: '0.28s' },
  { id: 6, x: 240, y: 106, height: 32, color: '#C9B8FF', stripe: '#F6F2FF', delay: '0.45s' },

  // Lower tier front frosting ledge (10 candles)
  { id: 7, x: 76, y: 184, height: 30, color: '#9BD4FF', stripe: '#F0F9FF', delay: '0.22s' },
  { id: 8, x: 99, y: 191, height: 31, color: '#FFB3D1', stripe: '#FFF5F9', delay: '0.06s' },
  { id: 9, x: 122, y: 195, height: 32, color: '#FFE194', stripe: '#FFFDF2', delay: '0.31s' },
  { id: 10, x: 145, y: 197, height: 32, color: '#C9B8FF', stripe: '#F6F2FF', delay: '0.14s' },
  { id: 11, x: 168, y: 198, height: 33, color: '#FFB3D1', stripe: '#FFF5F9', delay: '0.41s' },
  { id: 12, x: 192, y: 198, height: 33, color: '#9BD4FF', stripe: '#F0F9FF', delay: '0.09s' },
  { id: 13, x: 215, y: 197, height: 32, color: '#FFE194', stripe: '#FFFDF2', delay: '0.27s' },
  { id: 14, x: 238, y: 195, height: 32, color: '#C9B8FF', stripe: '#F6F2FF', delay: '0.19s' },
  { id: 15, x: 261, y: 191, height: 31, color: '#FFB3D1', stripe: '#FFF5F9', delay: '0.37s' },
  { id: 16, x: 284, y: 184, height: 30, color: '#9BD4FF', stripe: '#F0F9FF', delay: '0.11s' },
];

export const BirthdayCake: React.FC<BirthdayCakeProps> = ({ isLit, blowLevel, onTapCake }) => {
  const isWindy = isLit && blowLevel > 0.2;

  return (
    <motion.button
      type="button"
      onClick={isLit ? onTapCake : undefined}
      whileTap={isLit ? { scale: 0.98 } : undefined}
      aria-label={isLit ? 'เค้กวันเกิด 16 เทียน แตะเพื่อเป่าเทียน' : 'เค้กวันเกิดซาเนีย 16 ปี'}
      className={`relative block mx-auto w-[310px] sm:w-[375px] aspect-[360/320] select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-pink-300 rounded-3xl ${
        isLit ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* Warm ambient glow behind cake when candles are lit */}
      {isLit && (
        <div
          className="pointer-events-none absolute inset-x-10 top-4 bottom-24 rounded-full blur-2xl transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 224, 145, 0.55) 0%, rgba(255, 182, 217, 0.28) 55%, transparent 78%)',
            opacity: Math.max(0.35, 1 - blowLevel * 0.55),
          }}
        />
      )}

      <svg viewBox="0 0 360 320" className="w-full h-full overflow-visible drop-shadow-[0_14px_26px_rgba(220,130,170,0.22)]">
        <defs>
          <linearGradient id="cakePlateGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFE5F1" />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFE5F1" />
          </linearGradient>
          <linearGradient id="lowerTierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFB8D6" />
            <stop offset="45%" stopColor="#FFD8E9" />
            <stop offset="100%" stopColor="#FFAFD1" />
          </linearGradient>
          <linearGradient id="upperTierGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFE6F2" />
            <stop offset="50%" stopColor="#FFF7FB" />
            <stop offset="100%" stopColor="#FFD9EB" />
          </linearGradient>
          <linearGradient id="creamTopGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFEAF4" />
          </linearGradient>
          <radialGradient id="flameGlow" cx="50%" cy="60%" r="50%">
            <stop offset="0%" stopColor="#FFFBE6" />
            <stop offset="45%" stopColor="#FFD15C" />
            <stop offset="100%" stopColor="#FF7E5F" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Porcelain Cake Stand Pedestal */}
        <ellipse cx="180" cy="296" rx="76" ry="12" fill="#F2CEE0" opacity="0.55" />
        <path
          d="M156 264 L166 290 C172 295, 188 295, 194 290 L204 264 Z"
          fill="url(#cakePlateGrad)"
          stroke="#E4B0C8"
          strokeWidth="2"
        />
        <ellipse cx="180" cy="260" rx="142" ry="24" fill="url(#cakePlateGrad)" stroke="#E6B6CC" strokeWidth="2.2" />
        <ellipse cx="180" cy="256" rx="134" ry="19" fill="#FFFDF9" />

        {/* Lower Cake Tier (3D Cylinder) */}
        <path
          d="M64 176 L64 244 C64 260, 116 272, 180 272 C244 272, 296 260, 296 244 L296 176 Z"
          fill="url(#lowerTierGrad)"
          stroke="#D98DB0"
          strokeWidth="2.2"
        />
        {/* Decorative ribbon band around lower tier */}
        <path
          d="M64 231 C64 246, 116 257, 180 257 C244 257, 296 246, 296 231 L296 243 C296 258, 244 269, 180 269 C116 269, 64 258, 64 243 Z"
          fill="#F48FB9"
        />
        {/* Cute ribbon bow on front of lower tier */}
        <g transform="translate(180, 251)">
          <path d="M-3 2 L-13 15 L-5 13 L-1 4 Z" fill="#FF6EA8" stroke="#8C4866" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M3 2 L13 15 L5 13 L1 4 Z" fill="#FF6EA8" stroke="#8C4866" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M-2 0 C-18 -10, -21 9, -2 6 Z" fill="#FF84B7" stroke="#8C4866" strokeWidth="1.6" />
          <path d="M2 0 C18 -10, 21 9, 2 6 Z" fill="#FF84B7" stroke="#8C4866" strokeWidth="1.6" />
          <circle cx="0" cy="2" r="4.5" fill="#FFC2DC" stroke="#8C4866" strokeWidth="1.6" />
        </g>

        {/* Lower Tier Top Surface & Scalloped Cream Drips */}
        <ellipse cx="180" cy="176" rx="116" ry="25" fill="url(#creamTopGrad)" stroke="#E3A4C2" strokeWidth="2" />
        <path
          d="M64 178 Q78 202 92 184 Q108 208 124 188 Q142 212 160 192 Q180 214 200 192 Q218 212 236 188 Q252 208 268 184 Q282 202 296 178"
          fill="#FFFFFF"
          stroke="#F4C2D7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Subtle pastel pearl sprinkles on lower tier */}
        <circle cx="96" cy="218" r="3" fill="#FFF7D6" />
        <circle cx="128" cy="225" r="3" fill="#CFE9FF" />
        <circle cx="152" cy="215" r="2.6" fill="#E3D0FF" />
        <circle cx="212" cy="216" r="2.6" fill="#E3D0FF" />
        <circle cx="236" cy="224" r="3" fill="#CFE9FF" />
        <circle cx="264" cy="218" r="3" fill="#FFF7D6" />

        {/* Upper Cake Tier (3D Cylinder) */}
        <path
          d="M104 108 L104 170 C104 181, 138 190, 180 190 C222 190, 256 181, 256 170 L256 108 Z"
          fill="url(#upperTierGrad)"
          stroke="#DF9DBC"
          strokeWidth="2.1"
        />
        {/* Lavender frosting drips on upper tier */}
        <path
          d="M104 109 C104 121, 138 129, 180 129 C222 129, 256 121, 256 109 L256 121 Q244 139 230 124 Q214 146 198 127 Q180 148 162 127 Q146 146 130 124 Q116 139 104 121 Z"
          fill="#EBD9FF"
          stroke="#C8A9F0"
          strokeWidth="1.6"
        />

        {/* Upper Tier Top Cream Surface */}
        <ellipse cx="180" cy="108" rx="76" ry="17" fill="#FFFFFF" stroke="#DF9DBC" strokeWidth="2" />

        {/* Whipped cream rosettes & pastel strawberries on upper rim */}
        <g>
          <circle cx="132" cy="113" r="6" fill="#FFFDF9" stroke="#F0C7D9" strokeWidth="1.4" />
          <circle cx="155" cy="117" r="6" fill="#FFFDF9" stroke="#F0C7D9" strokeWidth="1.4" />
          <circle cx="205" cy="117" r="6" fill="#FFFDF9" stroke="#F0C7D9" strokeWidth="1.4" />
          <circle cx="228" cy="113" r="6" fill="#FFFDF9" stroke="#F0C7D9" strokeWidth="1.4" />
          {/* Little strawberries */}
          <path d="M142 114 C138 106, 148 106, 144 114 Z" fill="#FF7AA8" />
          <path d="M216 114 C212 106, 222 106, 218 114 Z" fill="#FF7AA8" />
        </g>

        {/* Cute "16" Heart Topper on Cake Front */}
        <g transform="translate(180, 159)">
          <path
            d="M0 15 C0 15, -18 4, -18 -6 C-18 -13, -12 -17, -6 -15 C-2.5 -14, 0 -10, 0 -10 C0 -10, 2.5 -14, 6 -15 C12 -17, 18 -13, 18 -6 C18 4, 0 15, 0 15 Z"
            fill="#FF8EC0"
            stroke="#8C4866"
            strokeWidth="1.8"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="700"
            className="font-handwriting"
          >
            16
          </text>
        </g>

        {/* 16 Candles */}
        {CANDLES.map((candle) => {
          const topY = candle.y - candle.height;
          return (
            <g key={candle.id}>
              {/* Candle shadow base */}
              <ellipse cx={candle.x} cy={candle.y + 1} rx="4.5" ry="2" fill="#E39DBB" fillOpacity="0.4" />
              {/* Candle body */}
              <rect
                x={candle.x - 3.6}
                y={topY}
                width="7.2"
                height={candle.height}
                rx="3"
                fill={candle.color}
                stroke="#85586D"
                strokeWidth="1.2"
              />
              {/* Diagonal candy stripes */}
              <path
                d={`M${candle.x - 3} ${topY + 8} L${candle.x + 3} ${topY + 5} M${candle.x - 3} ${topY + 17} L${candle.x + 3} ${topY + 14} M${candle.x - 3} ${topY + 26} L${candle.x + 3} ${topY + 23}`}
                stroke={candle.stripe}
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Wick */}
              <line
                x1={candle.x}
                y1={topY}
                x2={candle.x}
                y2={topY - 5}
                stroke="#5A3B4D"
                strokeWidth="1.4"
                strokeLinecap="round"
              />

              {/* Lit Flame */}
              {isLit && (
                <g>
                  <circle cx={candle.x} cy={topY - 11} r="13" fill="url(#flameGlow)" opacity={0.75 - blowLevel * 0.3} />
                  <g
                    style={{
                      transform: `translate(${candle.x}px, ${topY - 4}px)`,
                    }}
                  >
                    <g
                      className={isWindy ? 'animate-flame-wind' : 'animate-flame'}
                      style={{ animationDelay: candle.delay }}
                    >
                      {/* Outer orange-gold teardrop */}
                      <path
                        d="M0 0 C-4.8 -3.5, -5.2 -11, 0 -17 C5.2 -11, 4.8 -3.5, 0 0 Z"
                        fill="#FF9F43"
                      />
                      {/* Inner bright cream-yellow core */}
                      <path
                        d="M0 -1.5 C-2.5 -4, -2.6 -8.5, 0 -12.5 C2.6 -8.5, 2.5 -4, 0 -1.5 Z"
                        fill="#FFF7C2"
                      />
                    </g>
                  </g>
                </g>
              )}

              {/* Rising Smoke Wisps after Blowout */}
              {!isLit && (
                <g
                  style={{
                    transform: `translate(${candle.x}px, ${topY - 6}px)`,
                  }}
                >
                  <g className="animate-smoke" style={{ animationDelay: candle.delay }}>
                    <path
                      d="M0 0 Q-4 -8 1 -16 Q5 -24 -1 -32"
                      stroke="#D3C4D0"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      fill="none"
                      opacity="0.7"
                    />
                    <circle cx="-1" cy="-22" r="2.6" fill="#E6DCE4" opacity="0.55" />
                  </g>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </motion.button>
  );
};
