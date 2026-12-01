import React from 'react';
import { GAME_BRAND } from '../economy/config';
import { AdArtifactId, ThemeMode } from '../types/game';

export type ExtendedPlaceableArtifactId =
  | 'artifact_flower_wheelbarrow'
  | 'artifact_hay_wagon'
  | 'artifact_courtyard_gazebo'
  | 'artifact_watermill_cottage'
  | 'artifact_turquoise_pickup'
  | 'artifact_flower_greenhouse'
  | 'artifact_rooster_pumpkin_statue'
  | 'artifact_wooden_bridge_well';

/**
 * 270 Reklam: Vadi Armalı Altın Tabela (Üst bilgi şeridinde sergilenir).
 */
export const GoldenValleySignPlaque: React.FC<{
  titleName?: string;
  themeMode: ThemeMode;
}> = ({ titleName, themeMode }) => {
  const isNight = themeMode === 'night';

  return (
    <div
      aria-hidden="true"
      data-artifact-visual="artifact_golden_valley_sign"
      className={`pointer-events-none inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 backdrop-blur-xs shadow-[0_4px_16px_rgba(68,42,8,0.42)] transition-colors duration-700 max-w-[245px] sm:max-w-none ${
        isNight
          ? 'bg-gradient-to-r from-[#2D1F0D]/95 via-[#3B2912]/95 to-[#2D1F0D]/95 border-[#FBBF24] text-[#FEF3C7]'
          : 'bg-gradient-to-r from-[#694316]/95 via-[#7D511B]/95 to-[#5C3A12]/95 border-[#F59E0B] text-[#FFFDF5]'
      }`}
    >
      <svg viewBox="0 0 40 38" className="w-8 h-7 shrink-0 overflow-visible">
        {/* Twin timber posts with brass caps */}
        <rect x="4" y="8" width="4" height="27" rx="1.5" fill="#7C4D2B" stroke="#3D2411" strokeWidth="1.2" />
        <rect x="32" y="8" width="4" height="27" rx="1.5" fill="#7C4D2B" stroke="#3D2411" strokeWidth="1.2" />
        <circle cx="6" cy="7" r="2.2" fill="#FBBF24" stroke="#78350F" strokeWidth="1" />
        <circle cx="34" cy="7" r="2.2" fill="#FBBF24" stroke="#78350F" strokeWidth="1" />
        {/* Gilded crossbar */}
        <path d="M6 10 H34" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
        {/* Shield emblem plate */}
        <path
          d="M11 11 H29 V23 Q29 29 20 33 Q11 29 11 23 Z"
          fill="#1F5E3D"
          stroke="#FBBF24"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Golden wheat motif inside crest */}
        <path d="M20 15 V27" stroke="#FDE68A" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M20 18 L16 16 M20 21 L16 19 M20 24 L16 22" stroke="#FCD34D" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M20 18 L24 16 M20 21 L24 19 M20 24 L24 22" stroke="#FCD34D" strokeWidth="1.3" strokeLinecap="round" />
        {/* Twin glowing brass lanterns */}
        <circle cx="6" cy="27" r="2.1" fill={isNight ? '#FEF08A' : '#FBBF24'} stroke="#78350F" strokeWidth="1" />
        <circle cx="34" cy="27" r="2.1" fill={isNight ? '#FEF08A' : '#FBBF24'} stroke="#78350F" strokeWidth="1" />
        {isNight && (
          <>
            <circle cx="6" cy="27" r="5.5" fill="#FBBF24" opacity="0.35" data-night-fx="true" className="animate-farm-warm-glow" />
            <circle cx="34" cy="27" r="5.5" fill="#FBBF24" opacity="0.35" data-night-fx="true" className="animate-farm-warm-glow" />
          </>
        )}
      </svg>

      <div className="flex flex-col gap-1 min-w-0">
        <p className="text-xs sm:text-[13px] font-display font-bold leading-none tracking-tight whitespace-nowrap truncate text-[#FFF8E1]">
          {GAME_BRAND.name}
        </p>
        {titleName && (
          <p className="text-[11px] font-semibold leading-none text-[#FDE047] whitespace-nowrap truncate">
            {titleName}
          </p>
        )}
      </div>
    </div>
  );
};

/**
 * 115 Reklam: Kır Taşı Avlu Yolu (Zemin katmanı, hayvanların ve avlu objelerinin altında render edilir).
 */
export const YardPathLayer: React.FC<{
  pathId: AdArtifactId | null;
  themeMode: ThemeMode;
}> = ({ pathId, themeMode }) => {
  if (pathId !== 'artifact_cobble_path') {
    return null;
  }

  const isNight = themeMode === 'night';
  const stoneLight = isNight ? '#7E8899' : '#DFD3BC';
  const stoneMid = isNight ? '#646F82' : '#C9B99B';
  const stoneDark = isNight ? '#4B5568' : '#B19F80';
  const strokeCol = isNight ? '#334155' : '#7D6A4E';

  return (
    <div
      aria-hidden="true"
      data-artifact-visual="artifact_cobble_path"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
    >
      <svg
        viewBox="0 0 1000 420"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="cobble-bed-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isNight ? '#384152' : '#BDA988'} stopOpacity="0.45" />
            <stop offset="55%" stopColor={isNight ? '#333C4D' : '#CBB999'} stopOpacity="0.62" />
            <stop offset="100%" stopColor={isNight ? '#2B3444' : '#B5A181'} stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Soft earthen bedding beneath the winding cobblestone walkway */}
        <path
          d="M360 226 Q470 250 515 292 Q550 326 610 382 L430 392 Q395 335 375 295 Q350 255 315 230 Z"
          fill="url(#cobble-bed-grad)"
        />
        <path
          d="M275 294 Q360 282 440 296 Q565 312 695 295 L705 320 Q560 342 430 325 Q340 310 265 318 Z"
          fill="url(#cobble-bed-grad)"
          opacity="0.78"
        />

        {/* Hand-inked perspective flagstones */}
        <g stroke={strokeCol} strokeWidth="1.4" opacity={isNight ? 0.85 : 0.92}>
          {/* Upper porch entry stones */}
          <ellipse cx="348" cy="238" rx="16" ry="6" fill={stoneMid} />
          <ellipse cx="378" cy="245" rx="18" ry="6.5" fill={stoneLight} />
          <ellipse cx="356" cy="256" rx="19" ry="7" fill={stoneLight} />
          <ellipse cx="394" cy="260" rx="17" ry="6.5" fill={stoneDark} />
          <ellipse cx="376" cy="274" rx="22" ry="7.5" fill={stoneMid} />
          <ellipse cx="418" cy="276" rx="20" ry="7" fill={stoneLight} />

          {/* Central courtyard intersection flagstones */}
          <ellipse cx="404" cy="294" rx="25" ry="8.5" fill={stoneLight} />
          <ellipse cx="452" cy="296" rx="23" ry="8" fill={stoneMid} />
          <ellipse cx="496" cy="304" rx="26" ry="9" fill={stoneLight} />
          <ellipse cx="435" cy="316" rx="28" ry="9.5" fill={stoneDark} />
          <ellipse cx="484" cy="322" rx="25" ry="8.5" fill={stoneMid} />
          <ellipse cx="534" cy="326" rx="27" ry="9" fill={stoneLight} />

          {/* Lower meadow curve stones */}
          <ellipse cx="468" cy="342" rx="31" ry="10" fill={stoneLight} />
          <ellipse cx="525" cy="346" rx="29" ry="9.5" fill={stoneMid} />
          <ellipse cx="576" cy="354" rx="26" ry="9" fill={stoneDark} />
          <ellipse cx="496" cy="366" rx="33" ry="10.5" fill={stoneMid} />
          <ellipse cx="556" cy="370" rx="31" ry="10" fill={stoneLight} />
          <ellipse cx="532" cy="388" rx="34" ry="10" fill={stoneDark} opacity="0.82" />

          {/* Left courtyard branch stepping stones */}
          <ellipse cx="352" cy="299" rx="20" ry="7.2" fill={stoneMid} />
          <ellipse cx="312" cy="304" rx="18" ry="6.6" fill={stoneLight} />
          <ellipse cx="278" cy="308" rx="16" ry="6" fill={stoneDark} opacity="0.88" />

          {/* Right garden branch stepping stones */}
          <ellipse cx="552" cy="307" rx="21" ry="7.2" fill={stoneLight} />
          <ellipse cx="602" cy="308" rx="20" ry="7" fill={stoneMid} />
          <ellipse cx="648" cy="306" rx="18" ry="6.5" fill={stoneLight} />
          <ellipse cx="688" cy="304" rx="15" ry="5.8" fill={stoneDark} opacity="0.84" />
        </g>

        {/* Soft meadow grass & clover tufts tucking path edges naturally */}
        <g fill={isNight ? '#1E3A2F' : '#5F9A45'} opacity="0.65">
          <path d="M388 286 Q393 278 398 286 Q403 280 406 286 Z" />
          <path d="M518 297 Q522 290 526 297 Q531 291 534 297 Z" />
          <path d="M430 344 Q435 335 440 344 Q445 338 448 344 Z" />
          <path d="M590 362 Q595 354 600 362 Q605 356 608 362 Z" />
        </g>
      </svg>
    </div>
  );
};

/**
 * 8 yeni yerleştirilebilir avlu objesi için 2.5D hikâye kitabı tarzında katmanlı SVG'ler.
 */
export const ExtendedLandmarkArtifactSvg: React.FC<{
  artifactId: ExtendedPlaceableArtifactId;
  themeMode: ThemeMode;
  className?: string;
}> = ({ artifactId, themeMode, className = 'w-24 h-20' }) => {
  const isNight = themeMode === 'night';
  const shadowFill = isNight ? '#0B1228' : '#1E3A21';

  // 70: Çiçekli Bahçıvan El Arabası (prop)
  if (artifactId === 'artifact_flower_wheelbarrow') {
    return (
      <svg viewBox="0 0 96 76" className={className} aria-hidden="true">
        <ellipse cx="48" cy="67" rx="34" ry="6" fill={shadowFill} opacity="0.4" />
        {/* Wooden handles & legs */}
        <path d="M12 42 L34 45 M14 48 L36 49" stroke="#6F4322" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M29 49 L25 65 L31 65 L35 50 Z" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.4" />
        {/* Oak wheelbarrow basin */}
        <path
          d="M30 38 L70 34 L63 54 L32 52 Z"
          fill="#B67943"
          stroke="#4A2C16"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="33" y1="45" x2="66" y2="43" stroke="#7C4D2B" strokeWidth="1.5" />
        {/* Rich soil mound */}
        <path d="M33 38 Q48 27 67 35 Z" fill="#5C3A21" stroke="#3E2411" strokeWidth="1.3" />
        {/* Blooming wildflowers & herbs */}
        <g className="animate-farm-flower-sway">
          <path d="M40 35 L38 20" stroke="#16A34A" strokeWidth="2.2" />
          <circle cx="38" cy="18" r="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1" />
          <circle cx="38" cy="18" r="1.8" fill="#1E293B" />
        </g>
        <g className="animate-farm-flower-sway" style={{ animationDelay: '0.6s' }}>
          <path d="M50 33 L50 15" stroke="#15803D" strokeWidth="2.2" />
          <circle cx="50" cy="14" r="5.5" fill="#FBBF24" stroke="#92400E" strokeWidth="1" />
          <circle cx="50" cy="14" r="2.2" fill="#78350F" />
        </g>
        <g className="animate-farm-flower-sway" style={{ animationDelay: '1.2s' }}>
          <path d="M60 35 L62 21" stroke="#16A34A" strokeWidth="2" />
          <circle cx="62" cy="19" r="4.6" fill="#A855F7" stroke="#581C87" strokeWidth="1" />
          <circle cx="62" cy="19" r="1.7" fill="#FEF08A" />
        </g>
        {/* Front spoked iron-rimmed wheel */}
        <path d="M63 48 L75 56" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="75" cy="57" r="10.5" fill="#92400E" stroke="#334155" strokeWidth="2.4" />
        <circle cx="75" cy="57" r="6.5" fill="none" stroke="#D4A373" strokeWidth="1.5" />
        <line x1="69" y1="57" x2="81" y2="57" stroke="#4A2C16" strokeWidth="1.4" />
        <line x1="75" y1="51" x2="75" y2="63" stroke="#4A2C16" strokeWidth="1.4" />
        <circle cx="75" cy="57" r="2.3" fill="#CBD5E1" stroke="#334155" strokeWidth="1" />
        {/* Small copper watering can beside wheelbarrow */}
        <rect x="38" y="57" width="10" height="8.5" rx="2" fill="#D97706" stroke="#78350F" strokeWidth="1.3" />
        <path d="M48 61 L54 57" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  // 85: Saman Yüklü Hasat Arabası (landmark)
  if (artifactId === 'artifact_hay_wagon') {
    return (
      <svg viewBox="0 0 124 88" className={className} aria-hidden="true">
        <ellipse cx="64" cy="78" rx="48" ry="7" fill={shadowFill} opacity="0.45" />
        {/* Resting timber tongue shaft (no animal needed) */}
        <path d="M8 70 L32 56" stroke="#6F4322" strokeWidth="3.2" strokeLinecap="round" />
        {/* Golden stacked hay bales inside wagon */}
        <rect x="36" y="20" width="28" height="16" rx="3" fill="#FACC15" stroke="#92400E" strokeWidth="1.8" />
        <line x1="45" y1="20" x2="45" y2="36" stroke="#B45309" strokeWidth="1.3" />
        <line x1="55" y1="20" x2="55" y2="36" stroke="#B45309" strokeWidth="1.3" />
        <rect x="64" y="22" width="30" height="16" rx="3" fill="#FDE047" stroke="#92400E" strokeWidth="1.8" />
        <line x1="74" y1="22" x2="74" y2="38" stroke="#B45309" strokeWidth="1.3" />
        <line x1="84" y1="22" x2="84" y2="38" stroke="#B45309" strokeWidth="1.3" />
        <rect x="49" y="9" width="28" height="14" rx="3" fill="#FDE047" stroke="#92400E" strokeWidth="1.8" />
        <line x1="59" y1="9" x2="59" y2="23" stroke="#B45309" strokeWidth="1.3" />
        <line x1="68" y1="9" x2="68" y2="23" stroke="#B45309" strokeWidth="1.3" />
        {/* Wooden wagon bed & slatted side rails */}
        <rect x="28" y="36" width="74" height="22" rx="2.5" fill="#A46B39" stroke="#4A2C16" strokeWidth="2" />
        <line x1="30" y1="44" x2="100" y2="44" stroke="#6F4322" strokeWidth="1.6" />
        <line x1="30" y1="51" x2="100" y2="51" stroke="#6F4322" strokeWidth="1.6" />
        {/* Vertical wooden stakes */}
        <rect x="34" y="31" width="4" height="28" rx="1" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.2" />
        <rect x="62" y="31" width="4" height="28" rx="1" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.2" />
        <rect x="92" y="31" width="4" height="28" rx="1" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.2" />
        {/* Hanging red harvest lantern */}
        <circle cx="28" cy="51" r="3" fill={isNight ? '#FEF08A' : '#EF4444'} stroke="#450A0A" strokeWidth="1.2" />
        {isNight && (
          <circle cx="28" cy="51" r="8" fill="#FDE68A" opacity="0.34" data-night-fx="true" className="animate-farm-warm-glow" />
        )}
        {/* Spoked wooden wagon wheels */}
        {[40, 88].map((cx, idx) => (
          <g key={idx}>
            <circle cx={cx} cy="64" r={idx === 1 ? 13.5 : 11.5} fill="none" stroke="#334155" strokeWidth="3.2" />
            <circle cx={cx} cy="64" r={idx === 1 ? 11.5 : 9.5} fill="none" stroke="#8C5A32" strokeWidth="2.4" />
            <line x1={cx - 9} y1="64" x2={cx + 9} y2="64" stroke="#6F4322" strokeWidth="1.6" />
            <line x1={cx} y1={64 - 9} x2={cx} y2={64 + 9} stroke="#6F4322" strokeWidth="1.6" />
            <line x1={cx - 6.5} y1={64 - 6.5} x2={cx + 6.5} y2={64 + 6.5} stroke="#6F4322" strokeWidth="1.4" />
            <line x1={cx - 6.5} y1={64 + 6.5} x2={cx + 6.5} y2={64 - 6.5} stroke="#6F4322" strokeWidth="1.4" />
            <circle cx={cx} cy="64" r="3" fill="#B45309" stroke="#3E2411" strokeWidth="1.3" />
          </g>
        ))}
      </svg>
    );
  }

  // 100: Avlu Çardağı ve Şenlik Işıkları (landmark)
  if (artifactId === 'artifact_courtyard_gazebo') {
    return (
      <svg viewBox="0 0 118 96" className={className} aria-hidden="true">
        <ellipse cx="59" cy="86" rx="45" ry="7" fill={shadowFill} opacity="0.45" />
        {/* Stone deck platform */}
        <path d="M22 83 L28 73 L90 73 L96 83 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Interior wooden bench & table */}
        <rect x="44" y="62" width="30" height="4" rx="1.5" fill="#A16207" stroke="#4A2C16" strokeWidth="1.3" />
        <rect x="49" y="66" width="4" height="8" fill="#7C4D2B" />
        <rect x="65" y="66" width="4" height="8" fill="#7C4D2B" />
        <rect x="54" y="56" width="10" height="6" rx="2" fill="#FFFDF5" stroke="#92400E" strokeWidth="1.2" />
        {/* Timber gazebo pillars */}
        <rect x="29" y="34" width="5" height="40" rx="1.5" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.5" />
        <rect x="84" y="34" width="5" height="40" rx="1.5" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.5" />
        <rect x="56.5" y="35" width="4.5" height="38" rx="1.2" fill="#92400E" opacity="0.55" />
        {/* Handrail lattice */}
        <rect x="29" y="59" width="22" height="3" fill="#A46B39" stroke="#4A2C16" strokeWidth="1.2" />
        <rect x="67" y="59" width="22" height="3" fill="#A46B39" stroke="#4A2C16" strokeWidth="1.2" />
        {/* Terracotta shingled octagonal roof */}
        <path d="M16 35 L59 11 L102 35 Z" fill="#C2412D" stroke="#6D1F14" strokeWidth="2" strokeLinejoin="round" />
        <path d="M35 35 L59 14 L83 35 Z" fill="#DC533C" stroke="#6D1F14" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="59" cy="9" r="3.2" fill="#FBBF24" stroke="#78350F" strokeWidth="1.4" />
        {/* Climbing ivy on left pillar */}
        <path d="M31 37 Q24 46 31 54 Q36 62 29 70" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        <circle cx="27" cy="44" r="2.6" fill="#22C55E" />
        <circle cx="34" cy="52" r="2.4" fill="#4ADE80" />
        {/* Festoon string of warm festival bulbs along eaves */}
        <path d="M24 36 Q41 44 59 37 Q77 44 94 36" fill="none" stroke="#4A2C16" strokeWidth="1.4" />
        {[28, 37, 47, 59, 71, 81, 90].map((bx, i) => {
          const by = i % 2 === 0 ? 38.5 : 41;
          return (
            <g key={bx}>
              {isNight && (
                <circle
                  cx={bx}
                  cy={by}
                  r="7.5"
                  fill="#FBBF24"
                  opacity="0.34"
                  data-night-fx="true"
                  className="animate-farm-warm-glow"
                />
              )}
              <circle
                cx={bx}
                cy={by}
                r="2.4"
                fill={isNight ? '#FEF08A' : '#FDE68A'}
                stroke="#92400E"
                strokeWidth="1"
              />
            </g>
          );
        })}
      </svg>
    );
  }

  // 135: Su Değirmeni Kulübesi (landmark)
  if (artifactId === 'artifact_watermill_cottage') {
    return (
      <svg viewBox="0 0 120 96" className={className} aria-hidden="true">
        <ellipse cx="60" cy="86" rx="46" ry="7" fill={shadowFill} opacity="0.45" />
        {/* Stone millrace pond & stream base */}
        <ellipse cx="82" cy="79" rx="28" ry="8" fill={isNight ? '#1D4ED8' : '#38BDF8'} stroke="#334155" strokeWidth="1.8" />
        <ellipse cx="82" cy="78" rx="19" ry="4.5" fill="none" stroke="#E0F2FE" strokeWidth="1.3" opacity="0.75" />
        {/* Stone foundation & timber cottage */}
        <rect x="20" y="61" width="48" height="22" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="1.8" />
        <rect x="22" y="36" width="44" height="26" fill="#E6C9A2" stroke="#4A2C16" strokeWidth="1.8" />
        {/* Timber framing */}
        <line x1="36" y1="36" x2="36" y2="62" stroke="#7C4D2B" strokeWidth="2.2" />
        <line x1="52" y1="36" x2="52" y2="62" stroke="#7C4D2B" strokeWidth="2.2" />
        {/* Cottage door & window */}
        <path d="M27 83 V68 Q32 64 37 68 V83 Z" fill="#6F4322" stroke="#3E2411" strokeWidth="1.5" />
        <rect
          x="41"
          y="43"
          width="9"
          height="10"
          rx="1.5"
          fill={isNight ? '#FDE68A' : '#BAE6FD'}
          stroke="#4A2C16"
          strokeWidth="1.5"
        />
        {isNight && (
          <circle cx="45.5" cy="48" r="10" fill="#FBBF24" opacity="0.32" data-night-fx="true" className="animate-farm-warm-glow" />
        )}
        {/* Pitched terracotta roof & stone chimney */}
        <rect x="27" y="16" width="8" height="16" rx="1.5" fill="#94A3B8" stroke="#334155" strokeWidth="1.5" />
        <path d="M15 37 L44 15 L73 37 Z" fill="#B91C1C" stroke="#5C1818" strokeWidth="2" strokeLinejoin="round" />
        {/* Elevated wooden water flume */}
        <path d="M66 44 L86 44 L86 49 L66 49 Z" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.4" />
        {/* Rotating wooden waterwheel */}
        <g transform="translate(81, 61)">
          <g className="animate-farm-windmill-spin">
            <circle cx="0" cy="0" r="16" fill="none" stroke="#6F4322" strokeWidth="3.2" />
            <circle cx="0" cy="0" r="11" fill="none" stroke="#A46B39" strokeWidth="1.8" />
            {[0, 45, 90, 135].map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="-17"
                x2="0"
                y2="17"
                stroke="#4A2C16"
                strokeWidth="2.2"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="3.6" fill="#F59E0B" stroke="#3E2411" strokeWidth="1.4" />
          </g>
        </g>
        {/* Flowing water arcs */}
        <g className="animate-farm-water-flow">
          <path d="M84 48 Q91 58 88 74" fill="none" stroke="#BAE6FD" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 3" />
          <path d="M76 74 Q82 77 90 74" fill="none" stroke="#E0F2FE" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // 170: Antika Turkuaz Çiftlik Kamyoneti (landmark)
  if (artifactId === 'artifact_turquoise_pickup') {
    return (
      <svg viewBox="0 0 124 88" className={className} aria-hidden="true">
        <ellipse cx="62" cy="77" rx="49" ry="7" fill={shadowFill} opacity="0.45" />
        {/* Wooden truck bed stakes + gleaming silver milk churns */}
        <rect x="18" y="31" width="38" height="15" rx="2" fill="#B67943" stroke="#4A2C16" strokeWidth="1.8" />
        <line x1="20" y1="38" x2="54" y2="38" stroke="#6F4322" strokeWidth="1.6" />
        <rect x="25" y="22" width="8" height="12" rx="2" fill="#CBD5E1" stroke="#334155" strokeWidth="1.4" />
        <rect x="37" y="24" width="8" height="10" rx="2" fill="#E2E8F0" stroke="#334155" strokeWidth="1.4" />
        {/* Rounded turquoise truck body & hood */}
        <path
          d="M14 45 H57 V25 Q57 20 64 20 H78 Q85 20 88 34 L106 39 Q111 41 111 48 V59 H14 Z"
          fill="#2A9D8F"
          stroke="#134E4A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Cream roof cap & side stripe */}
        <path d="M58 23 Q60 18 65 18 H78 Q82 18 84 23 Z" fill="#FFFDF5" stroke="#134E4A" strokeWidth="1.5" />
        <line x1="18" y1="49" x2="105" y2="49" stroke="#FEF3C7" strokeWidth="2.2" strokeLinecap="round" />
        {/* Cab window */}
        <path
          d="M62 24 H78 Q82 24 84 35 H62 Z"
          fill={isNight ? '#3B5998' : '#BAE6FD'}
          stroke="#134E4A"
          strokeWidth="1.6"
        />
        {isNight && (
          <path d="M64 26 H77 L81 33 H64 Z" fill="#FDE68A" opacity="0.58" data-night-fx="true" />
        )}
        {/* Chrome bumper & grille */}
        <rect x="106" y="47" width="6" height="9" rx="1.5" fill="#E2E8F0" stroke="#334155" strokeWidth="1.3" />
        {/* Round vintage headlight */}
        <circle cx="107" cy="43" r="3.2" fill={isNight ? '#FEF08A' : '#FFFBEB'} stroke="#78350F" strokeWidth="1.3" />
        {isNight && (
          <path
            d="M109 42 L124 34 L124 54 L109 44 Z"
            fill="#FDE68A"
            opacity="0.34"
            data-night-fx="true"
            className="animate-farm-warm-glow"
          />
        )}
        {/* Whitewall vintage tires */}
        {[34, 90].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="62" r="12" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <circle cx={cx} cy="62" r="7" fill="#FFFDF5" stroke="#334155" strokeWidth="1.2" />
            <circle cx={cx} cy="62" r="3.6" fill="#94A3B8" stroke="#134E4A" strokeWidth="1.2" />
          </g>
        ))}
      </svg>
    );
  }

  // 190: Camlı Çiçek Serası (landmark)
  if (artifactId === 'artifact_flower_greenhouse') {
    return (
      <svg viewBox="0 0 116 92" className={className} aria-hidden="true">
        <ellipse cx="58" cy="83" rx="45" ry="7" fill={shadowFill} opacity="0.44" />
        {/* Stone low foundation */}
        <rect x="18" y="65" width="80" height="16" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.8" />
        {/* Warm translucent glass body */}
        <rect
          x="20"
          y="33"
          width="76"
          height="33"
          fill={isNight ? '#FEF08A' : '#DFF5FB'}
          fillOpacity={isNight ? 0.68 : 0.84}
          stroke="#4A5568"
          strokeWidth="1.8"
        />
        {/* Pitched glass roof */}
        <path
          d="M15 34 L58 12 L101 34 Z"
          fill={isNight ? '#FDE68A' : '#E0F7FA'}
          fillOpacity={isNight ? 0.72 : 0.88}
          stroke="#475569"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Interior glowing flower pots visible through glass */}
        <circle cx="31" cy="54" r="5" fill="#22C55E" opacity="0.85" />
        <circle cx="31" cy="50" r="2.6" fill="#F472B6" />
        <circle cx="85" cy="54" r="5" fill="#16A34A" opacity="0.85" />
        <circle cx="85" cy="50" r="2.6" fill="#FBBF24" />
        <circle cx="44" cy="56" r="4.5" fill="#15803D" opacity="0.8" />
        <circle cx="72" cy="56" r="4.5" fill="#15803D" opacity="0.8" />
        {isNight && (
          <ellipse
            cx="58"
            cy="46"
            rx="28"
            ry="16"
            fill="#FBBF24"
            opacity="0.32"
            data-night-fx="true"
            className="animate-farm-warm-glow"
          />
        )}
        {/* Cream timber Victorian mullions */}
        {[35, 50, 66, 81].map((mx) => (
          <line key={mx} x1={mx} y1="34" x2={mx} y2="66" stroke="#FFFDF5" strokeWidth="2.2" />
        ))}
        <line x1="20" y1="48" x2="96" y2="48" stroke="#FFFDF5" strokeWidth="2" />
        <line x1="58" y1="12" x2="58" y2="34" stroke="#FFFDF5" strokeWidth="2" />
        {/* Center double greenhouse door */}
        <rect x="49" y="45" width="18" height="36" rx="2" fill="#8C5A32" fillOpacity="0.45" stroke="#4A2C16" strokeWidth="1.6" />
        <line x1="58" y1="45" x2="58" y2="81" stroke="#4A2C16" strokeWidth="1.5" />
        {/* Finial crest */}
        <circle cx="58" cy="10" r="2.6" fill="#F59E0B" stroke="#78350F" strokeWidth="1.2" />
      </svg>
    );
  }

  // 215: Altın Horoz ve Bostan Heykeli Seti (prop)
  if (artifactId === 'artifact_rooster_pumpkin_statue') {
    return (
      <svg viewBox="0 0 92 84" className={className} aria-hidden="true">
        <ellipse cx="46" cy="75" rx="32" ry="6" fill={shadowFill} opacity="0.42" />
        {/* Carved limestone pedestal */}
        <rect x="28" y="65" width="36" height="9" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="1.8" />
        <rect x="33" y="43" width="26" height="22" rx="1.5" fill="#CBD5E1" stroke="#334155" strokeWidth="1.8" />
        <rect x="30" y="38" width="32" height="6" rx="1.5" fill="#E2E8F0" stroke="#334155" strokeWidth="1.6" />
        <rect x="39" y="48" width="14" height="11" rx="1" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
        {/* Proud golden bronze rooster statue */}
        <path
          d="M39 38 Q35 28 41 22 Q45 14 52 15 Q56 16 55 21 Q59 23 62 21 Q66 19 64 27 Q62 34 54 38 Z"
          fill="#F59E0B"
          stroke="#78350F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Golden comb & beak */}
        <path d="M44 15 L46 11 L49 14 L52 10 L53 15" fill="#FBBF24" stroke="#78350F" strokeWidth="1.2" />
        <path d="M40 19 L35 20 L40 22" fill="#FDE047" stroke="#78350F" strokeWidth="1.2" />
        {/* Plump harvest pumpkins at pedestal base */}
        <ellipse cx="23" cy="69" rx="9" ry="7" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.6" />
        <path d="M23 62 V76" stroke="#9A3412" strokeWidth="1.2" />
        <path d="M23 62 L24 58" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />

        <ellipse cx="68" cy="70" rx="7.5" ry="6" fill="#F97316" stroke="#7C2D12" strokeWidth="1.5" />
        <path d="M68 64 L67 60" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />

        {isNight && (
          <circle cx="46" cy="26" r="14" fill="#FDE68A" opacity="0.26" data-night-fx="true" className="animate-farm-warm-glow" />
        )}
      </svg>
    );
  }

  // 240: Ahşap Dere Köprüsü ve Taş Kuyu (landmark — kendi dere yatağı ve taş kıyısıyla bütünleşik)
  return (
    <svg viewBox="0 0 132 94" className={className} aria-hidden="true">
      <ellipse cx="66" cy="83" rx="56" ry="8" fill={shadowFill} opacity="0.4" />
      {/* Integrated natural stone-lined brook pool */}
      <path
        d="M10 74 Q36 62 68 70 Q98 78 122 68 Q126 80 100 85 Q64 90 28 84 Q10 81 10 74 Z"
        fill={isNight ? '#1E40AF' : '#38BDF8'}
        stroke="#334155"
        strokeWidth="1.6"
      />
      {/* Riverbank stones & lily pad */}
      <ellipse cx="16" cy="76" rx="6" ry="3.5" fill="#94A3B8" stroke="#475569" strokeWidth="1.2" />
      <ellipse cx="115" cy="72" rx="6.5" ry="3.6" fill="#94A3B8" stroke="#475569" strokeWidth="1.2" />
      <ellipse cx="32" cy="78" rx="4.5" ry="2.2" fill="#22C55E" stroke="#14532D" strokeWidth="1" />
      <g className="animate-farm-water-flow">
        <path d="M28 73 Q46 70 60 75" fill="none" stroke="#E0F2FE" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M74 79 Q92 82 108 75" fill="none" stroke="#BAE6FD" strokeWidth="1.6" strokeLinecap="round" />
      </g>

      {/* Arched wooden footbridge spanning the brook */}
      <path
        d="M16 70 Q48 47 82 70 L76 74 Q48 55 22 74 Z"
        fill="#B67943"
        stroke="#4A2C16"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Bridge handrail & posts */}
      <path d="M18 59 Q48 38 80 59" fill="none" stroke="#7C4D2B" strokeWidth="2.8" strokeLinecap="round" />
      {[21, 35, 49, 63, 77].map((px, i) => {
        const py = i === 2 ? 47 : i === 1 || i === 3 ? 51 : 59;
        return <line key={px} x1={px} y1={py} x2={px} y2={py + 12} stroke="#4A2C16" strokeWidth="2.2" />;
      })}

      {/* Traditional stone wishing well with wooden roof beside the bridge */}
      <rect x="86" y="53" width="26" height="17" rx="3" fill="#94A3B8" stroke="#334155" strokeWidth="1.8" />
      <line x1="88" y1="61" x2="110" y2="61" stroke="#64748B" strokeWidth="1.4" />
      <rect x="89" y="34" width="3" height="20" fill="#6F4322" stroke="#3E2411" strokeWidth="1.2" />
      <rect x="106" y="34" width="3" height="20" fill="#6F4322" stroke="#3E2411" strokeWidth="1.2" />
      <path d="M82 36 L99 20 L116 36 Z" fill="#B91C1C" stroke="#5C1818" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Well lantern */}
      <circle cx="99" cy="40" r="2.6" fill={isNight ? '#FEF08A' : '#FBBF24'} stroke="#78350F" strokeWidth="1.1" />
      {isNight && (
        <circle cx="99" cy="40" r="9" fill="#FDE68A" opacity="0.34" data-night-fx="true" className="animate-farm-warm-glow" />
      )}
    </svg>
  );
};

/**
 * Yeni pano/tema/yol/tabela ödülleri için Koleksiyon kartı minyatür SVG'leri.
 */
export const ExtendedArtifactThumbnailSvg: React.FC<{
  artifactId:
    | 'artifact_cobble_path'
    | 'artifact_vineyard_manor'
    | 'artifact_golden_valley_sign'
    | 'artifact_golden_wheat_palace';
  themeMode: ThemeMode;
}> = ({ artifactId, themeMode }) => {
  const isNight = themeMode === 'night';

  if (artifactId === 'artifact_cobble_path') {
    return (
      <div className="rounded-2xl border border-[#D4C5A3] bg-gradient-to-b from-[#E5F0DC] to-[#D6E6C6] flex items-center justify-center p-1.5 shrink-0 w-full h-full">
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M22 10 L42 10 L54 54 L10 54 Z" fill="#C4B494" opacity="0.55" />
          <ellipse cx="32" cy="16" rx="9" ry="4" fill="#DFD3BC" stroke="#6E5D44" strokeWidth="1.4" />
          <ellipse cx="26" cy="27" rx="10" ry="4.5" fill="#C9B99B" stroke="#6E5D44" strokeWidth="1.4" />
          <ellipse cx="39" cy="30" rx="9" ry="4.2" fill="#DFD3BC" stroke="#6E5D44" strokeWidth="1.4" />
          <ellipse cx="24" cy="41" rx="11" ry="4.8" fill="#DFD3BC" stroke="#6E5D44" strokeWidth="1.4" />
          <ellipse cx="40" cy="44" rx="11" ry="4.8" fill="#B6A382" stroke="#6E5D44" strokeWidth="1.4" />
          <ellipse cx="32" cy="52" rx="13" ry="4.5" fill="#C9B99B" stroke="#6E5D44" strokeWidth="1.4" />
        </svg>
      </div>
    );
  }

  if (artifactId === 'artifact_golden_valley_sign') {
    return (
      <div className="rounded-2xl border border-[#DFBE6F] bg-gradient-to-b from-[#FFF7DA] to-[#F4DDA0] flex items-center justify-center p-1.5 shrink-0 w-full h-full">
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="11" y="12" width="5" height="42" rx="2" fill="#7C4D2B" stroke="#3D2411" strokeWidth="1.6" />
          <rect x="48" y="12" width="5" height="42" rx="2" fill="#7C4D2B" stroke="#3D2411" strokeWidth="1.6" />
          <path d="M13 17 H51" stroke="#D97706" strokeWidth="3" strokeLinecap="round" />
          <path d="M19 19 H45 V36 Q45 45 32 50 Q19 45 19 36 Z" fill="#1F5E3D" stroke="#F59E0B" strokeWidth="2.2" />
          <path d="M32 25 V42 M32 29 L26 26 M32 34 L26 31 M32 29 L38 26 M32 34 L38 31" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (artifactId === 'artifact_vineyard_manor') {
    return (
      <div className="rounded-2xl border border-[#D4DFC5] bg-gradient-to-b from-[#F5F9EA] to-[#E3EDD2] flex items-center justify-center p-1.5 shrink-0 w-full h-full">
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path d="M4 49 Q32 41 60 49 L60 57 L4 57 Z" fill="#7BAE5E" />
          <rect x="14" y="18" width="5" height="16" fill="#D6D3C9" stroke="#5A4632" strokeWidth="1.3" />
          <rect x="15" y="28" width="35" height="22" rx="2" fill="#F5EFE2" stroke="#5A3921" strokeWidth="1.7" />
          <path d="M11 29 L32 15 L54 29 Z" fill="#C2412D" stroke="#6D1F14" strokeWidth="1.7" strokeLinejoin="round" />
          <rect x="20" y="37" width="22" height="13" fill="#B67943" opacity="0.45" stroke="#5A3921" strokeWidth="1.3" />
          <circle cx="46" cy="36" r="4" fill="#22C55E" />
          <rect x="22" y="31" width="4" height="5" rx="1" fill={isNight ? '#FDE68A' : '#93C5FD'} stroke="#5A3921" strokeWidth="1" />
          <rect x="30" y="31" width="4" height="5" rx="1" fill={isNight ? '#FDE68A' : '#93C5FD'} stroke="#5A3921" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  // artifact_golden_wheat_palace
  return (
    <div className="rounded-2xl border border-[#E7C875] bg-gradient-to-b from-[#FFF6DC] to-[#F7DF9C] flex items-center justify-center p-1.5 shrink-0 w-full h-full">
      <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
        <path d="M4 50 Q32 42 60 50 L60 57 L4 57 Z" fill="#84B86F" />
        {/* Glass conservatory wing */}
        <rect x="10" y="36" width="14" height="14" fill="#FEF08A" stroke="#78350F" strokeWidth="1.4" />
        <path d="M9 36 L17 29 L25 36 Z" fill="#FDE68A" stroke="#78350F" strokeWidth="1.3" />
        {/* Main palace wing & clock cupola */}
        <rect x="24" y="30" width="28" height="20" fill="#FFF8EC" stroke="#5A3921" strokeWidth="1.7" />
        <rect x="33" y="15" width="9" height="10" fill="#FFF8EC" stroke="#5A3921" strokeWidth="1.4" />
        <circle cx="37.5" cy="20" r="2.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1" />
        <path d="M31 16 L37.5 9 L44 16 Z" fill="#C2412D" stroke="#6D1F14" strokeWidth="1.4" />
        <path d="M22 31 L38 21 L54 31 Z" fill="#C2412D" stroke="#6D1F14" strokeWidth="1.7" strokeLinejoin="round" />
        <rect x="34.5" y="40" width="6" height="10" rx="2" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
      </svg>
    </div>
  );
};
