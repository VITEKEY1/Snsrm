import React from 'react';
import { GAME_BRAND } from '../economy/config';
import { AdArtifactId, ThemeMode } from '../types/game';
import {
  ExtendedArtifactThumbnailSvg,
  ExtendedLandmarkArtifactSvg,
  ExtendedPlaceableArtifactId,
  GoldenValleySignPlaque,
  YardPathLayer,
} from './FarmArtifactExtendedSvg';

export { GoldenValleySignPlaque, YardPathLayer };

/**
 * Özel Tabela Slotu: Nostaljik Çiftlik Tabelası (3 başarılı reklam).
 * Hero sol üst köşesinde standart FarmSignPlaque yerine sergilenir.
 */
export const NostalgicFarmSignPlaque: React.FC<{
  titleName?: string;
  themeMode: ThemeMode;
}> = ({ titleName, themeMode }) => {
  const isNight = themeMode === 'night';

  return (
    <div
      aria-hidden="true"
      data-artifact-visual="artifact_nostalgic_sign"
      className={`pointer-events-none inline-flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 backdrop-blur-xs shadow-[0_4px_14px_rgba(27,20,10,0.42)] transition-colors duration-700 max-w-[235px] sm:max-w-none ${
        isNight
          ? 'bg-[#2C1E14]/92 border-[#D4A359] text-[#FFF8E8]'
          : 'bg-[#5A3921]/92 border-[#E3B86D] text-[#FFFDF6]'
      }`}
    >
      {/* Carved wood post & hanging brass lantern SVG */}
      <svg viewBox="0 0 36 36" className="w-7 h-7 shrink-0 overflow-visible">
        <rect x="6" y="4" width="4" height="29" rx="1.5" fill="#7C4D2B" stroke="#3D2411" strokeWidth="1.2" />
        <path d="M9 9 H27" stroke="#D9A95B" strokeWidth="2.2" strokeLinecap="round" />
        <rect
          x="12"
          y="10"
          width="19"
          height="13"
          rx="2.5"
          fill="#FFF4D9"
          stroke="#A87435"
          strokeWidth="1.5"
        />
        <circle cx="14.5" cy="12.5" r="0.9" fill="#C98A2C" />
        <circle cx="28.5" cy="12.5" r="0.9" fill="#C98A2C" />
        <circle cx="14.5" cy="20.5" r="0.9" fill="#C98A2C" />
        <circle cx="28.5" cy="20.5" r="0.9" fill="#C98A2C" />
        <path d="M16 15.5 H27 M17 18.5 H26" stroke="#78461E" strokeWidth="1.5" strokeLinecap="round" />
        {/* Warm hanging mini-lantern */}
        <circle cx="27" cy="26.5" r="2.2" fill={isNight ? '#FDE68A' : '#FBBF24'} stroke="#78461E" strokeWidth="1" />
        {isNight && (
          <circle
            cx="27"
            cy="26.5"
            r="6"
            fill="#FBBF24"
            opacity="0.35"
            data-night-fx="true"
            className="animate-farm-warm-glow"
          />
        )}
      </svg>

      <div className="flex flex-col gap-1 min-w-0">
        <p className="text-xs sm:text-[13px] font-display font-bold leading-none tracking-tight whitespace-nowrap truncate">
          {GAME_BRAND.name}
        </p>
        {titleName && (
          <p className="text-[11px] font-medium leading-none text-[#FDE68A] whitespace-nowrap truncate">
            {titleName}
          </p>
        )}
      </div>
    </div>
  );
};

/**
 * Avlu Eseri Slotu SVG sahneleri (Çeşme, Kırmızı Traktör, Ahşap Değirmen).
 * Hem Hero panoramasında hem de Çiftlik Yerleşkesi avlu vitrininde kullanılır.
 */
export const LandmarkArtifactSvg: React.FC<{
  artifactId:
    | 'artifact_stone_fountain'
    | 'artifact_red_tractor'
    | 'artifact_wooden_windmill'
    | ExtendedPlaceableArtifactId;
  themeMode: ThemeMode;
  className?: string;
}> = ({ artifactId, themeMode, className = 'w-24 h-20' }) => {
  if (
    artifactId !== 'artifact_stone_fountain' &&
    artifactId !== 'artifact_red_tractor' &&
    artifactId !== 'artifact_wooden_windmill'
  ) {
    return (
      <ExtendedLandmarkArtifactSvg
        artifactId={artifactId}
        themeMode={themeMode}
        className={className}
      />
    );
  }

  const isNight = themeMode === 'night';

  if (artifactId === 'artifact_stone_fountain') {
    return (
      <svg viewBox="0 0 112 88" className={className} aria-hidden="true">
        {/* Meadow turf shadow */}
        <ellipse cx="56" cy="77" rx="44" ry="7" fill={isNight ? '#0B1228' : '#1E3A21'} opacity="0.45" />
        {/* Cobblestone base rim */}
        <ellipse cx="56" cy="70" rx="34" ry="9" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
        <ellipse cx="56" cy="68" rx="28" ry="6.5" fill={isNight ? '#1D4ED8' : '#38BDF8'} opacity="0.88" />
        {/* Water ripple rings */}
        <ellipse cx="56" cy="68" rx="18" ry="3.8" fill="none" stroke="#E0F2FE" strokeWidth="1.2" opacity="0.7" />
        {/* Central stone pedestal column */}
        <path
          d="M46 66 L48 34 L64 34 L66 66 Z"
          fill="#CBD5E1"
          stroke="#334155"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <line x1="52" y1="40" x2="52" y2="60" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="60" y1="40" x2="60" y2="60" stroke="#94A3B8" strokeWidth="1.4" />
        {/* Upper carved stone bowl */}
        <path
          d="M36 35 Q56 44 76 35 L72 30 Q56 34 40 30 Z"
          fill="#E2E8F0"
          stroke="#334155"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <ellipse cx="56" cy="31" rx="17" ry="3.5" fill={isNight ? '#2563EB' : '#60A5FA'} />
        {/* Finial stone spire & copper spouts */}
        <path d="M51 30 L53 18 L59 18 L61 30 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="1.6" />
        <circle cx="56" cy="15" r="4" fill="#94A3B8" stroke="#334155" strokeWidth="1.6" />
        {/* Cascading water arcs with gentle flow animation */}
        <g className="animate-farm-water-flow">
          <path
            d="M52 21 Q41 25 43 32"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M60 21 Q71 25 69 32"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M42 36 Q38 51 41 66"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="3 2"
          />
          <path
            d="M70 36 Q74 51 71 66"
            fill="none"
            stroke="#E0F2FE"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeDasharray="3 2"
          />
        </g>
        {/* Night courtyard fountain lamp accent */}
        {isNight && (
          <circle
            cx="56"
            cy="65"
            r="14"
            fill="#FDE68A"
            opacity="0.22"
            data-night-fx="true"
            className="animate-farm-warm-glow"
          />
        )}
      </svg>
    );
  }

  if (artifactId === 'artifact_red_tractor') {
    return (
      <svg viewBox="0 0 118 88" className={className} aria-hidden="true">
        {/* Ground shadow */}
        <ellipse cx="58" cy="77" rx="46" ry="7" fill={isNight ? '#0B1228' : '#1E3A21'} opacity="0.45" />
        {/* Exhaust pipe & gentle rising smoke puff */}
        <path
          d="M74 36 L74 20 L79 16"
          fill="none"
          stroke="#334155"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="82"
          cy="12"
          r="2.8"
          fill={isNight ? '#CBD5E1' : '#F8FAFC'}
          opacity="0.65"
          className="animate-farm-chimney-smoke"
        />
        {/* Cab roof & pillars */}
        <rect x="26" y="18" width="28" height="5" rx="2" fill="#FFFDF5" stroke="#334155" strokeWidth="1.8" />
        <rect x="28" y="23" width="23" height="19" rx="2" fill={isNight ? '#3B5998' : '#BAE6FD'} opacity="0.85" stroke="#334155" strokeWidth="1.8" />
        {/* Warm interior driver light at night */}
        {isNight && (
          <rect
            x="31"
            y="25"
            width="17"
            height="14"
            rx="1.5"
            fill="#FDE68A"
            opacity="0.55"
            data-night-fx="true"
          />
        )}
        {/* Tractor red engine hood & rear fender */}
        <path
          d="M48 36 L88 39 L92 52 L48 54 Z"
          fill="#DC2626"
          stroke="#7F1D1D"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Classic cream stripe */}
        <line x1="54" y1="44" x2="87" y2="45.5" stroke="#FEF3C7" strokeWidth="2.5" strokeLinecap="round" />
        {/* Front grille */}
        <rect x="86" y="40" width="6" height="12" rx="1.5" fill="#FBBF24" stroke="#7F1D1D" strokeWidth="1.4" />
        {/* Rear fender arch */}
        <path d="M22 45 Q36 33 50 48 L48 56 L22 56 Z" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2" />
        {/* Headlight + night beam */}
        <circle cx="93" cy="44" r="3" fill={isNight ? '#FEF08A' : '#FFFBEB'} stroke="#78350F" strokeWidth="1.2" />
        {isNight && (
          <path
            d="M95 43 L116 36 L116 55 L95 45 Z"
            fill="#FDE68A"
            opacity="0.34"
            data-night-fx="true"
            className="animate-farm-warm-glow"
          />
        )}
        {/* Large rear wheel */}
        <circle cx="36" cy="58" r="16" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
        <circle cx="36" cy="58" r="8.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.6" />
        <circle cx="36" cy="58" r="3.2" fill="#7F1D1D" />
        {/* Front wheel */}
        <circle cx="82" cy="64" r="10" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
        <circle cx="82" cy="64" r="5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.4" />
        <circle cx="82" cy="64" r="2" fill="#7F1D1D" />
      </svg>
    );
  }

  // artifact_wooden_windmill
  return (
    <svg viewBox="0 0 112 96" className={className} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="56" cy="86" rx="34" ry="6.5" fill={isNight ? '#0B1228' : '#1E3A21'} opacity="0.45" />
      {/* Stone base plinth */}
      <path
        d="M36 83 L40 65 L72 65 L76 83 Z"
        fill="#94A3B8"
        stroke="#334155"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Wooden tapered windmill tower */}
      <path
        d="M40 65 L45 30 L67 30 L72 65 Z"
        fill="#C68B59"
        stroke="#5C3A21"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Wood planks */}
      <line x1="48" y1="34" x2="45" y2="63" stroke="#8C5A32" strokeWidth="1.3" opacity="0.7" />
      <line x1="56" y1="33" x2="56" y2="63" stroke="#8C5A32" strokeWidth="1.3" opacity="0.7" />
      <line x1="64" y1="34" x2="67" y2="63" stroke="#8C5A32" strokeWidth="1.3" opacity="0.7" />
      {/* Conical red-shingle roof */}
      <path d="M41 31 L56 15 L71 31 Z" fill="#B91C1C" stroke="#5C1818" strokeWidth="2" strokeLinejoin="round" />
      {/* Arched wooden door & loft window */}
      <path d="M51 83 L51 71 Q56 67 61 71 L61 83 Z" fill="#6F4322" stroke="#3E2411" strokeWidth="1.6" />
      <rect
        x="52"
        y="46"
        width="8"
        height="9"
        rx="1.5"
        fill={isNight ? '#FDE68A' : '#E0F2FE'}
        stroke="#472B14"
        strokeWidth="1.5"
      />
      {isNight && (
        <circle
          cx="56"
          cy="50.5"
          r="9"
          fill="#FBBF24"
          opacity="0.32"
          data-night-fx="true"
          className="animate-farm-warm-glow"
        />
      )}
      {/* Rotating wooden sails */}
      <g className="animate-farm-windmill-spin">
        {/* Hub center (56, 30) */}
        <line x1="56" y1="30" x2="56" y2="4" stroke="#5C3A21" strokeWidth="2.5" />
        <rect x="57.5" y="6" width="7" height="19" rx="1" fill="#FFFDF5" stroke="#A87948" strokeWidth="1.2" />

        <line x1="56" y1="30" x2="82" y2="30" stroke="#5C3A21" strokeWidth="2.5" />
        <rect x="61" y="31.5" width="19" height="7" rx="1" fill="#FEF3C7" stroke="#A87948" strokeWidth="1.2" />

        <line x1="56" y1="30" x2="56" y2="56" stroke="#5C3A21" strokeWidth="2.5" />
        <rect x="47.5" y="35" width="7" height="19" rx="1" fill="#FFFDF5" stroke="#A87948" strokeWidth="1.2" />

        <line x1="56" y1="30" x2="30" y2="30" stroke="#5C3A21" strokeWidth="2.5" />
        <rect x="32" y="21.5" width="19" height="7" rx="1" fill="#FEF3C7" stroke="#A87948" strokeWidth="1.2" />

        <circle cx="56" cy="30" r="3.6" fill="#92400E" stroke="#3E2411" strokeWidth="1.4" />
      </g>
    </svg>
  );
};

/**
 * Koleksiyon kartları için her esere özel el yapımı SVG minyatür illüstrasyonu.
 */
export const AdArtifactThumbnail: React.FC<{
  artifactId: AdArtifactId;
  themeMode?: ThemeMode;
  className?: string;
}> = ({ artifactId, themeMode = 'day', className = 'w-14 h-14' }) => {
  if (
    artifactId === 'artifact_stone_fountain' ||
    artifactId === 'artifact_red_tractor' ||
    artifactId === 'artifact_wooden_windmill' ||
    artifactId === 'artifact_flower_wheelbarrow' ||
    artifactId === 'artifact_hay_wagon' ||
    artifactId === 'artifact_courtyard_gazebo' ||
    artifactId === 'artifact_watermill_cottage' ||
    artifactId === 'artifact_turquoise_pickup' ||
    artifactId === 'artifact_flower_greenhouse' ||
    artifactId === 'artifact_rooster_pumpkin_statue' ||
    artifactId === 'artifact_wooden_bridge_well'
  ) {
    return (
      <div
        className={`rounded-2xl border border-[#D7E0CB] bg-gradient-to-b from-[#EAF4EC] to-[#DCEAD8] flex items-center justify-center p-1 shrink-0 ${className}`}
      >
        <LandmarkArtifactSvg
          artifactId={artifactId}
          themeMode={themeMode}
          className="w-full h-full"
        />
      </div>
    );
  }

  if (
    artifactId === 'artifact_cobble_path' ||
    artifactId === 'artifact_vineyard_manor' ||
    artifactId === 'artifact_golden_valley_sign' ||
    artifactId === 'artifact_golden_wheat_palace'
  ) {
    return (
      <div
        data-artifact-visual={
          artifactId === 'artifact_golden_valley_sign' ? artifactId : undefined
        }
        className={`shrink-0 ${className}`}
      >
        <ExtendedArtifactThumbnailSvg artifactId={artifactId} themeMode={themeMode} />
      </div>
    );
  }

  if (artifactId === 'artifact_nostalgic_sign') {
    return (
      <div
        data-artifact-visual="artifact_nostalgic_sign"
        className={`rounded-2xl border border-[#D7C098] bg-gradient-to-b from-[#FFF7E2] to-[#F3E1B8] flex items-center justify-center p-1.5 shrink-0 ${className}`}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect x="12" y="10" width="6" height="44" rx="2" fill="#7C4D2B" stroke="#3D2411" strokeWidth="1.8" />
          <path d="M16 17 H52" stroke="#C98A2C" strokeWidth="3" strokeLinecap="round" />
          <rect x="20" y="21" width="32" height="22" rx="4" fill="#FFFDF5" stroke="#9A6629" strokeWidth="2" />
          <circle cx="24" cy="25" r="1.4" fill="#C98A2C" />
          <circle cx="48" cy="25" r="1.4" fill="#C98A2C" />
          <circle cx="24" cy="39" r="1.4" fill="#C98A2C" />
          <circle cx="48" cy="39" r="1.4" fill="#C98A2C" />
          <path d="M26 30 H46 M28 35 H44" stroke="#6B3E17" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // artifact_bereket_manor
  return (
    <div
      className={`rounded-2xl border border-[#E6C8BC] bg-gradient-to-b from-[#FDF3EA] to-[#F4DEC9] flex items-center justify-center p-1.5 shrink-0 ${className}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
        {/* Hills */}
        <path d="M4 50 Q32 42 60 50 L60 56 L4 56 Z" fill="#84B86F" />
        {/* Manor body */}
        <rect x="13" y="28" width="38" height="22" rx="2" fill="#FFF8EC" stroke="#5A3921" strokeWidth="1.8" />
        {/* Stone ground floor */}
        <rect x="13" y="39" width="38" height="11" fill="#CBD5E1" stroke="#5A3921" strokeWidth="1.6" />
        {/* Terracotta roof */}
        <path d="M9 29 L32 13 L55 29 Z" fill="#C2412D" stroke="#6D1F14" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M25 29 L32 20 L39 29 Z" fill="#FFF8EC" stroke="#5A3921" strokeWidth="1.5" />
        {/* Veranda & windows */}
        <rect x="20" y="31" width="5" height="6" rx="1" fill="#FDE68A" stroke="#5A3921" strokeWidth="1.2" />
        <rect x="29.5" y="31" width="5" height="6" rx="1" fill="#FDE68A" stroke="#5A3921" strokeWidth="1.2" />
        <rect x="39" y="31" width="5" height="6" rx="1" fill="#FDE68A" stroke="#5A3921" strokeWidth="1.2" />
        <rect x="29" y="41" width="6" height="9" rx="1" fill="#7C4D2B" stroke="#3E2411" strokeWidth="1.3" />
      </svg>
    </div>
  );
};
