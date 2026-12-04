import React from 'react';

interface StickerProps {
  className?: string;
}

/** Hello Kitty inspired pastel kawaii character */
export const KittySticker: React.FC<StickerProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="Hello Kitty decoration">
    {/* Soft drop shadow */}
    <ellipse cx="60" cy="108" rx="32" ry="6" fill="#F2B6CF" fillOpacity="0.35" />
    {/* Body */}
    <path
      d="M40 78 C37 92, 42 103, 60 103 C78 103, 83 92, 80 78 Z"
      fill="#FF9EC7"
      stroke="#6B4457"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M46 80 L60 88 L74 80" stroke="#FFF8FB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    {/* Little paws */}
    <ellipse cx="36" cy="86" rx="7" ry="6" fill="#FFFFFF" stroke="#6B4457" strokeWidth="2.4" />
    <ellipse cx="84" cy="86" rx="7" ry="6" fill="#FFFFFF" stroke="#6B4457" strokeWidth="2.4" />
    {/* Ears + Head */}
    <path
      d="M27 45 C22 25, 29 17, 43 27 C52 24, 68 24, 77 27 C91 17, 98 25, 93 45 C97 56, 95 72, 80 78 C70 82, 50 82, 40 78 C25 72, 23 56, 27 45 Z"
      fill="#FFFFFF"
      stroke="#6B4457"
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
    {/* Inner Ears */}
    <path d="M31 38 C29 29, 34 25, 40 30" stroke="#FFB8D5" strokeWidth="3" strokeLinecap="round" />
    {/* Eyes */}
    <ellipse cx="44" cy="56" rx="3.4" ry="4.6" fill="#4A3240" />
    <ellipse cx="76" cy="56" rx="3.4" ry="4.6" fill="#4A3240" />
    {/* Eye shine */}
    <circle cx="43" cy="54.2" r="1.1" fill="#FFFFFF" />
    <circle cx="75" cy="54.2" r="1.1" fill="#FFFFFF" />
    {/* Rosy cheeks */}
    <ellipse cx="36" cy="63" rx="5.2" ry="3.2" fill="#FFB8D2" fillOpacity="0.8" />
    <ellipse cx="84" cy="63" rx="5.2" ry="3.2" fill="#FFB8D2" fillOpacity="0.8" />
    {/* Yellow nose */}
    <ellipse cx="60" cy="61" rx="4.2" ry="3" fill="#FFD166" stroke="#6B4457" strokeWidth="1.6" />
    {/* Whiskers */}
    <path d="M18 52 L31 54 M16 60 L30 60 M19 68 L31 65" stroke="#6B4457" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M102 52 L89 54 M104 60 L90 60 M101 68 L89 65" stroke="#6B4457" strokeWidth="2.1" strokeLinecap="round" />
    {/* Iconic Pink Bow on right ear (viewer's right) */}
    <g transform="translate(80, 29) rotate(18)">
      <path d="M-2 0 C-14 -11, -18 5, -3 5 Z" fill="#FF6EA8" stroke="#6B4457" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M2 0 C14 -11, 18 5, 3 5 Z" fill="#FF6EA8" stroke="#6B4457" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="0" cy="2" r="5" fill="#FF8EC0" stroke="#6B4457" strokeWidth="2.2" />
    </g>
  </svg>
);

/** My Melody inspired pastel kawaii bunny */
export const MelodySticker: React.FC<StickerProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="My Melody decoration">
    <ellipse cx="60" cy="109" rx="30" ry="5.5" fill="#F2B6CF" fillOpacity="0.35" />
    {/* Upright left ear */}
    <path
      d="M42 38 C36 16, 44 8, 52 14 C57 18, 56 32, 54 38 Z"
      fill="#FFA8CB"
      stroke="#6B4457"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Floppy right ear */}
    <path
      d="M68 35 C74 14, 88 12, 93 25 C96 34, 87 44, 78 44 Z"
      fill="#FFA8CB"
      stroke="#6B4457"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Body */}
    <path
      d="M42 82 C38 95, 45 104, 60 104 C75 104, 82 95, 78 82 Z"
      fill="#FFFDF9"
      stroke="#6B4457"
      strokeWidth="2.4"
    />
    <path d="M47 83 C52 89, 68 89, 73 83" stroke="#FF8CB8" strokeWidth="4" strokeLinecap="round" />
    {/* Hood */}
    <path
      d="M27 59 C27 37, 41 29, 60 29 C79 29, 93 37, 93 59 C93 77, 81 85, 60 85 C39 85, 27 77, 27 59 Z"
      fill="#FFA8CB"
      stroke="#6B4457"
      strokeWidth="2.6"
    />
    {/* Inner face */}
    <ellipse cx="60" cy="63" rx="23" ry="18" fill="#FFFDF9" stroke="#6B4457" strokeWidth="2.1" />
    {/* Eyes */}
    <ellipse cx="49" cy="62" rx="3" ry="4" fill="#4A3240" />
    <ellipse cx="71" cy="62" rx="3" ry="4" fill="#4A3240" />
    <circle cx="48" cy="60.5" r="1" fill="#FFFFFF" />
    <circle cx="70" cy="60.5" r="1" fill="#FFFFFF" />
    {/* Blush */}
    <ellipse cx="42" cy="68" rx="4.5" ry="2.6" fill="#FFB3CE" />
    <ellipse cx="78" cy="68" rx="4.5" ry="2.6" fill="#FFB3CE" />
    {/* Nose & Smile */}
    <ellipse cx="60" cy="65" rx="2.6" ry="2" fill="#FFD166" />
    <path d="M56 70 Q60 73 64 70" stroke="#6B4457" strokeWidth="1.8" strokeLinecap="round" />
    {/* Cute Flower on Hood */}
    <g transform="translate(80, 42)">
      <circle cx="0" cy="-5" r="4" fill="#FFFFFF" stroke="#6B4457" strokeWidth="1.5" />
      <circle cx="5" cy="-1" r="4" fill="#FFFFFF" stroke="#6B4457" strokeWidth="1.5" />
      <circle cx="3" cy="4" r="4" fill="#FFFFFF" stroke="#6B4457" strokeWidth="1.5" />
      <circle cx="-3" cy="4" r="4" fill="#FFFFFF" stroke="#6B4457" strokeWidth="1.5" />
      <circle cx="-5" cy="-1" r="4" fill="#FFFFFF" stroke="#6B4457" strokeWidth="1.5" />
      <circle cx="0" cy="0" r="3.2" fill="#FFE07D" />
    </g>
  </svg>
);

/** Kuromi inspired pastel lavender-charcoal kawaii character */
export const KuromiSticker: React.FC<StickerProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="Kuromi decoration">
    <ellipse cx="60" cy="109" rx="30" ry="5.5" fill="#C9B3EC" fillOpacity="0.35" />
    {/* Jester pointed ears */}
    <path
      d="M42 39 L26 14 L52 30 Z"
      fill="#765B88"
      stroke="#533B63"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M78 39 L94 14 L68 30 Z"
      fill="#765B88"
      stroke="#533B63"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Pom poms */}
    <circle cx="25" cy="13" r="5" fill="#FFA6CC" stroke="#533B63" strokeWidth="2" />
    <circle cx="95" cy="13" r="5" fill="#FFA6CC" stroke="#533B63" strokeWidth="2" />
    {/* Body */}
    <path
      d="M44 83 C41 96, 47 104, 60 104 C73 104, 79 96, 76 83 Z"
      fill="#FFFFFF"
      stroke="#533B63"
      strokeWidth="2.4"
    />
    {/* Collar */}
    <path d="M43 82 L51 90 L60 83 L69 90 L77 82" fill="#E3C7FF" stroke="#533B63" strokeWidth="2" strokeLinejoin="round" />
    {/* Hood */}
    <path
      d="M27 59 C27 38, 41 30, 60 30 C79 30, 93 38, 93 59 C93 77, 81 84, 60 84 C39 84, 27 77, 27 59 Z"
      fill="#765B88"
      stroke="#533B63"
      strokeWidth="2.6"
    />
    {/* Face */}
    <path
      d="M36 63 C36 51, 46 47, 60 47 C74 47, 84 51, 84 63 C84 74, 74 81, 60 81 C46 81, 36 74, 36 63 Z"
      fill="#FFFDF9"
      stroke="#533B63"
      strokeWidth="2"
    />
    {/* Pink heart motif on hood */}
    <path
      d="M60 43 C60 43, 53 38, 53 34 C53 31.8, 55 30.5, 57 31.5 C58.5 32.2, 60 34, 60 34 C60 34, 61.5 32.2, 63 31.5 C65 30.5, 67 31.8, 67 34 C67 38, 60 43, 60 43 Z"
      fill="#FF8EC0"
      stroke="#533B63"
      strokeWidth="1.5"
    />
    {/* Cheeky cute eyes */}
    <ellipse cx="48" cy="61" rx="3.3" ry="4.2" fill="#432C52" />
    <path d="M67 61 Q72 56 76 61" stroke="#432C52" strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="47" cy="59.5" r="1.1" fill="#FFFFFF" />
    {/* Blush */}
    <ellipse cx="42" cy="68" rx="4.2" ry="2.5" fill="#FFB3D6" />
    <ellipse cx="78" cy="68" rx="4.2" ry="2.5" fill="#FFB3D6" />
    {/* Nose & cheeky smile */}
    <ellipse cx="60" cy="64" rx="2.5" ry="1.8" fill="#FF8EC0" />
    <path d="M55 69 Q60 73 65 69" stroke="#533B63" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** Cinnamoroll inspired cloud puppy */
export const CinnamorollSticker: React.FC<StickerProps> = ({ className = 'w-24 h-20' }) => (
  <svg viewBox="0 0 140 110" fill="none" className={className} aria-label="Cinnamoroll decoration">
    {/* Fluffy cloud beneath */}
    <path
      d="M34 95 C23 95, 19 85, 27 79 C28 70, 40 67, 48 73 C54 66, 69 66, 76 73 C84 67, 97 70, 99 79 C108 82, 107 95, 95 95 Z"
      fill="#E6F4FF"
      stroke="#82BCEB"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    {/* Long floating ears */}
    <path
      d="M42 44 C26 38, 12 46, 12 58 C12 68, 25 70, 39 58"
      fill="#FFFFFF"
      stroke="#6C8AA6"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M98 44 C114 38, 128 46, 128 58 C128 68, 115 70, 101 58"
      fill="#FFFFFF"
      stroke="#6C8AA6"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Head & plump body */}
    <path
      d="M42 48 C42 30, 54 24, 70 24 C86 24, 98 30, 98 48 C98 63, 92 75, 70 75 C48 75, 42 63, 42 48 Z"
      fill="#FFFFFF"
      stroke="#6C8AA6"
      strokeWidth="2.5"
    />
    {/* Sky blue eyes */}
    <ellipse cx="57" cy="51" rx="3.2" ry="4" fill="#63B3ED" />
    <ellipse cx="83" cy="51" rx="3.2" ry="4" fill="#63B3ED" />
    <circle cx="56" cy="49.5" r="1" fill="#FFFFFF" />
    <circle cx="82" cy="49.5" r="1" fill="#FFFFFF" />
    {/* Soft pink blush */}
    <ellipse cx="49" cy="57" rx="5" ry="2.8" fill="#FFBBD4" />
    <ellipse cx="91" cy="57" rx="5" ry="2.8" fill="#FFBBD4" />
    {/* Sweet 'w' mouth */}
    <path d="M64 56 Q67 60 70 56 Q73 60 76 56" stroke="#6C8AA6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Sky blue bow on head */}
    <g transform="translate(85, 29) rotate(14)">
      <path d="M-2 0 C-10 -8, -12 4, -2 4 Z" fill="#9BD4FF" stroke="#6C8AA6" strokeWidth="1.8" />
      <path d="M2 0 C10 -8, 12 4, 2 4 Z" fill="#9BD4FF" stroke="#6C8AA6" strokeWidth="1.8" />
      <circle cx="0" cy="2" r="3.4" fill="#BCE3FF" stroke="#6C8AA6" strokeWidth="1.8" />
    </g>
  </svg>
);

/** Pompompurin inspired golden-cream puppy with caramel beret */
export const PompompurinSticker: React.FC<StickerProps> = ({ className = 'w-20 h-20' }) => (
  <svg viewBox="0 0 120 120" fill="none" className={className} aria-label="Pompompurin decoration">
    <ellipse cx="60" cy="108" rx="32" ry="5.5" fill="#F2CF96" fillOpacity="0.4" />
    {/* Floppy ears */}
    <path
      d="M34 45 C22 48, 16 64, 24 72 C30 78, 36 69, 36 58"
      fill="#FFE89E"
      stroke="#75523D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M86 45 C98 48, 104 64, 96 72 C90 78, 84 69, 84 58"
      fill="#FFE89E"
      stroke="#75523D"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Plump body & head combined */}
    <path
      d="M33 65 C33 38, 43 32, 60 32 C77 32, 87 38, 87 65 C89 88, 79 102, 60 102 C41 102, 31 88, 33 65 Z"
      fill="#FFE89E"
      stroke="#75523D"
      strokeWidth="2.5"
    />
    {/* Caramel Beret */}
    <ellipse cx="60" cy="31" rx="21" ry="8.5" fill="#966147" stroke="#75523D" strokeWidth="2.3" />
    <path d="M58 22 L62 25" stroke="#75523D" strokeWidth="3.2" strokeLinecap="round" />
    {/* Eyes */}
    <circle cx="48" cy="54" r="3" fill="#593B2B" />
    <circle cx="72" cy="54" r="3" fill="#593B2B" />
    {/* Blush */}
    <ellipse cx="42" cy="60" rx="4.5" ry="2.5" fill="#FFB3B8" fillOpacity="0.75" />
    <ellipse cx="78" cy="60" rx="4.5" ry="2.5" fill="#FFB3B8" fillOpacity="0.75" />
    {/* Nose & mouth */}
    <ellipse cx="60" cy="57" rx="2.4" ry="1.8" fill="#593B2B" />
    <path d="M54 62 Q57 65 60 62 Q63 65 66 62" stroke="#593B2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    {/* Little star held in paws */}
    <path
      d="M60 76 L63 82 L70 83 L65 88 L66 95 L60 91.5 L54 95 L55 88 L50 83 L57 82 Z"
      fill="#FFD4EA"
      stroke="#75523D"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

/** Decorative pastel ribbon bow */
export const PastelBow: React.FC<StickerProps> = ({ className = 'w-12 h-8' }) => (
  <svg viewBox="0 0 80 50" fill="none" className={className} aria-hidden="true">
    <path d="M36 25 L24 44 L34 41 L39 27 Z" fill="#FF8EC0" stroke="#784B60" strokeWidth="2" strokeLinejoin="round" />
    <path d="M44 25 L56 44 L46 41 L41 27 Z" fill="#FF8EC0" stroke="#784B60" strokeWidth="2" strokeLinejoin="round" />
    <path d="M36 22 C16 6, 8 28, 35 27 Z" fill="#FFAAD0" stroke="#784B60" strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M44 22 C64 6, 72 28, 45 27 Z" fill="#FFAAD0" stroke="#784B60" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="40" cy="24" r="6.5" fill="#FFD1E6" stroke="#784B60" strokeWidth="2.2" />
  </svg>
);

/** Decorative pastel flower */
export const KawaiiFlower: React.FC<StickerProps & { petalColor?: string }> = ({
  className = 'w-8 h-8',
  petalColor = '#FFD1E6',
}) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="10" r="6.5" fill={petalColor} />
    <circle cx="29.5" cy="16.9" r="6.5" fill={petalColor} />
    <circle cx="25.9" cy="28.1" r="6.5" fill={petalColor} />
    <circle cx="14.1" cy="28.1" r="6.5" fill={petalColor} />
    <circle cx="10.5" cy="16.9" r="6.5" fill={petalColor} />
    <circle cx="20" cy="20" r="5.2" fill="#FFE68C" />
  </svg>
);
