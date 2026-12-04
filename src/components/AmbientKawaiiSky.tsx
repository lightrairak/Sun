import React from 'react';

interface AmbientProps {
  celebrationBoost?: boolean;
}

const FLOATING_ITEMS = [
  { id: 1, left: '6%', delay: '0s', duration: '13s', size: 18, type: 'heart', color: '#FF9EC7' },
  { id: 2, left: '15%', delay: '2.4s', duration: '16s', size: 14, type: 'star', color: '#FFD97D' },
  { id: 3, left: '24%', delay: '5.1s', duration: '14s', size: 16, type: 'heart', color: '#D7B9FF' },
  { id: 4, left: '34%', delay: '1.2s', duration: '17s', size: 13, type: 'star', color: '#9BD4FF' },
  { id: 5, left: '48%', delay: '4.3s', duration: '15s', size: 17, type: 'heart', color: '#FFB8D9' },
  { id: 6, left: '61%', delay: '0.8s', duration: '13.5s', size: 15, type: 'star', color: '#FFE08A' },
  { id: 7, left: '72%', delay: '3.6s', duration: '16.5s', size: 18, type: 'heart', color: '#FFA4CC' },
  { id: 8, left: '83%', delay: '6.2s', duration: '14.5s', size: 14, type: 'star', color: '#C6B4FF' },
  { id: 9, left: '92%', delay: '2.0s', duration: '15.5s', size: 16, type: 'heart', color: '#A5D8FF' },
];

const TWINKLE_STARS = [
  { id: 's1', top: '12%', left: '8%', size: 16, delay: '0s', color: '#FFC8DF' },
  { id: 's2', top: '20%', right: '9%', size: 20, delay: '0.8s', color: '#FFE194' },
  { id: 's3', top: '42%', left: '5%', size: 14, delay: '1.5s', color: '#BCE0FF' },
  { id: 's4', top: '55%', right: '6%', size: 18, delay: '0.4s', color: '#D8C2FF' },
  { id: 's5', top: '76%', left: '10%', size: 16, delay: '1.9s', color: '#FFE194' },
  { id: 's6', top: '82%', right: '11%', size: 15, delay: '1.1s', color: '#FFB7D5' },
];

export const AmbientKawaiiSky: React.FC<AmbientProps> = ({ celebrationBoost = false }) => {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Soft Pastel Clouds at top corners */}
      <svg
        viewBox="0 0 220 90"
        className="absolute -top-3 -left-8 w-48 md:w-72 opacity-65 text-white drop-shadow-sm"
        fill="currentColor"
      >
        <path d="M35 72 C15 72, 8 54, 24 44 C26 24, 52 16, 70 30 C84 14, 118 16, 128 36 C148 28, 174 40, 170 60 C182 66, 176 76, 160 76 Z" />
      </svg>

      <svg
        viewBox="0 0 220 90"
        className="absolute top-6 -right-10 w-44 md:w-68 opacity-60 text-white drop-shadow-sm"
        fill="currentColor"
      >
        <path d="M45 72 C24 72, 18 55, 32 45 C36 25, 62 18, 80 32 C94 18, 126 22, 134 40 C152 34, 176 44, 172 62 C180 68, 174 76, 158 76 Z" />
      </svg>

      {/* Twinkling 4-point kawaii sparkles */}
      {TWINKLE_STARS.map((star) => (
        <svg
          key={star.id}
          viewBox="0 0 24 24"
          className="absolute animate-twinkle"
          style={{
            top: star.top,
            left: star.left,
            right: star.right,
            width: star.size,
            height: star.size,
            animationDelay: star.delay,
          }}
        >
          <path
            d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z"
            fill={star.color}
          />
        </svg>
      ))}

      {/* Gentle Rising Floating Hearts and Stars */}
      {FLOATING_ITEMS.map((item) => (
        <div
          key={item.id}
          className="absolute -bottom-10"
          style={{
            left: item.left,
            animation: `float-up-soft ${celebrationBoost ? parseFloat(item.duration) * 0.72 + 's' : item.duration} linear infinite`,
            animationDelay: item.delay,
          }}
        >
          {item.type === 'heart' ? (
            <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill={item.color} fillOpacity="0.65">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill={item.color} fillOpacity="0.7">
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
};
