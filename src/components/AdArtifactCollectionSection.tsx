import React, { Suspense, useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  MAX_AD_ARTIFACT_THRESHOLD,
  MAX_EQUIPPED_LANDMARK_ARTIFACTS,
} from '../economy/adCollection';
import { TabId } from '../types/game';
import { AdArtifactThumbnail } from './FarmArtifactVisuals';

const DevArtifactTesterLazy =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV
    ? React.lazy(() =>
        import('./DevArtifactTester').then((mod) => ({ default: mod.DevArtifactTester })),
      )
    : null;

type ArtifactFilterTab = 'all' | 'landmark' | 'estate' | 'sign_path';

const ARTIFACT_FILTER_TABS: { id: ArtifactFilterTab; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'landmark', label: 'Avlu Objeleri' },
  { id: 'estate', label: 'Ev Temaları' },
  { id: 'sign_path', label: 'Tabela & Yol' },
];

interface AdArtifactCollectionSectionProps {
  variant?: 'card' | 'embedded';
  onAfterNavigateHome?: () => void;
}

export const AdArtifactCollectionSection: React.FC<AdArtifactCollectionSectionProps> = ({
  variant = 'card',
  onAfterNavigateHome,
}) => {
  const {
    adArtifacts,
    equippedAdSign,
    equippedAdLandmarks,
    equippedAdEstate,
    equippedAdPath,
    equipAdArtifact,
    unequipAdArtifact,
    effectiveTotalAdWatched,
    themeMode,
    setActiveTab,
  } = useGame();

  const [artifactFilter, setArtifactFilter] = useState<ArtifactFilterTab>('all');

  const lifetimeWatched = effectiveTotalAdWatched;
  const unlockedArtifactsCount = adArtifacts.filter((item) => item.unlocked).length;
  const collectionPercent = Math.min(
    100,
    Math.round((lifetimeWatched / MAX_AD_ARTIFACT_THRESHOLD) * 100),
  );
  const isYardQuotaFull = equippedAdLandmarks.length >= MAX_EQUIPPED_LANDMARK_ARTIFACTS;
  const filteredAdArtifacts = adArtifacts.filter((item) => {
    if (artifactFilter === 'all') return true;
    if (artifactFilter === 'landmark') return item.definition.slot === 'landmark';
    if (artifactFilter === 'estate') return item.definition.slot === 'estate';
    return item.definition.slot === 'sign' || item.definition.slot === 'path';
  });

  const handleViewOnFarm = () => {
    setActiveTab(TabId.HOME);
    onAfterNavigateHome?.();
  };

  return (
    <section
      aria-label="Çiftlik Eserleri Koleksiyonu"
      className={
        variant === 'card'
          ? 'game-panel rounded-3xl p-5 sm:p-6 space-y-4'
          : 'space-y-4'
      }
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-[#1B2A1E]">
            Çiftlik Eserleri Koleksiyonu
          </h2>
          <p className="text-xs text-[#5A6B5C] mt-0.5 leading-relaxed">
            Yalnızca başarıyla tamamlanan ödüllü reklamlarla kalıcı olarak açılır. Tamamen
            kozmetiktir; üretim, altın, XP veya başarım avantajı sağlamaz.
          </p>
        </div>
        <div className="text-left sm:text-right shrink-0">
          <p className="font-mono text-sm font-bold text-[#1F7A4C] tabular-nums">
            {`${unlockedArtifactsCount} / ${adArtifacts.length} Eser Açıldı`}
          </p>
          <p className="font-mono text-xs text-[#5A6B5C] tabular-nums">
            {`Toplam Reklam: ${lifetimeWatched} / ${MAX_AD_ARTIFACT_THRESHOLD}`}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="h-2.5 w-full rounded-full bg-[#E5ECD9] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#1F7A4C] transition-[width] duration-300"
            style={{ width: `${collectionPercent}%` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4F6151] leading-relaxed">
          <p>
            Etkin Slotlar · Özel Tabela:{' '}
            <strong className="text-[#1B2A1E]">
              {equippedAdSign ? equippedAdSign.name : 'Varsayılan'}
            </strong>{' '}
            · Zemin Yolu:{' '}
            <strong className="text-[#1B2A1E]">
              {equippedAdPath ? equippedAdPath.name : 'Klasik Çimen'}
            </strong>{' '}
            · Avlu Eserleri:{' '}
            <strong className="text-[#1B2A1E]">
              {equippedAdLandmarks.length > 0
                ? equippedAdLandmarks.map((a) => a.name).join(', ')
                : 'Seçilmedi'}
            </strong>{' '}
            · Çiftlik Teması:{' '}
            <strong className="text-[#1B2A1E]">
              {equippedAdEstate ? equippedAdEstate.name : 'Klasik Çiftlik'}
            </strong>
          </p>
          <span
            className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-xl border shrink-0 tabular-nums ${
              isYardQuotaFull
                ? 'bg-[#FEF3C7] border-[#EED083] text-[#8A5600]'
                : 'bg-[#EEF8F1] border-[#B8DFC6] text-[#1F7A4C]'
            }`}
          >
            {`Avlu Sergisi: ${equippedAdLandmarks.length} / ${MAX_EQUIPPED_LANDMARK_ARTIFACTS}`}
          </span>
        </div>

        {isYardQuotaFull && (
          <p className="text-xs text-[#8A5600] bg-[#FEF9E3] border border-[#EED083] rounded-xl px-3 py-2">
            Avluda aynı anda en fazla {MAX_EQUIPPED_LANDMARK_ARTIFACTS} özel avlu eseri
            sergilenebilir. Yeni bir avlu objesi eklemek için önce sergilenenlerden birini
            kaldırabilirsin; kaldırılan eserler koleksiyonunda ve son konumunda saklanır.
          </p>
        )}

        <div className="flex flex-wrap gap-1 p-1 game-tab-tray rounded-2xl w-fit max-w-full">
          {ARTIFACT_FILTER_TABS.map((tab) => {
            const active = artifactFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setArtifactFilter(tab.id)}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#FFFDF8] text-[#1F7A4C] shadow-xs'
                    : 'text-[#4F6151] hover:text-[#1B2A1E]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {DevArtifactTesterLazy && (
        <Suspense fallback={null}>
          <DevArtifactTesterLazy />
        </Suspense>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredAdArtifacts.map((item) => {
          const { definition, unlocked, equipped, progress, remaining, percent } = item;
          const blockedByQuota =
            unlocked && !equipped && definition.slot === 'landmark' && isYardQuotaFull;
          const equipLabel =
            definition.slot === 'estate'
              ? 'Temayı Kullan'
              : definition.slot === 'path'
                ? 'Yolu Kullan'
                : blockedByQuota
                  ? `Kota Dolu (${equippedAdLandmarks.length}/${MAX_EQUIPPED_LANDMARK_ARTIFACTS})`
                  : 'Sergile';

          return (
            <article
              key={definition.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                equipped
                  ? 'bg-[#EEF8F1] border-[#9FD3B1] shadow-[0_3px_0_0_#CCE4D4]'
                  : unlocked
                    ? 'bg-[#FFFDF8] border-[#D7E0CB] shadow-[0_3px_0_0_#DCE4D2]'
                    : 'bg-[#F8F9F4] border-[#D8DFCF]'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="relative shrink-0">
                  <AdArtifactThumbnail
                    artifactId={definition.id}
                    themeMode={themeMode}
                    className={`w-14 h-14 ${!unlocked ? 'opacity-65 grayscale-[35%]' : ''}`}
                  />
                  {!unlocked && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-xl bg-black/30 flex items-center justify-center"
                    >
                      <Lock className="w-4 h-4 text-white drop-shadow-xs" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#1B2A1E]">
                      {definition.name}
                    </h3>
                    <span className="text-[11px] font-medium text-[#5A6B5C]">
                      {definition.slotLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#5A6B5C] mt-1 leading-snug">
                    {definition.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="font-mono font-semibold text-[#4F6151]">
                    {`${progress} / ${definition.requiredAds} reklam`}
                  </span>
                  {unlocked ? (
                    <span className="font-semibold text-[#1F7A4C]">
                      {equipped ? 'Çiftlikte Sergileniyor' : 'Kalıcı Açıldı'}
                    </span>
                  ) : (
                    <span className="font-medium text-[#667668]">
                      {`${remaining} reklam kaldı`}
                    </span>
                  )}
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E5ECD9] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      unlocked ? 'bg-[#1F7A4C]' : 'bg-[#94A88B]'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  {!unlocked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#667668] whitespace-nowrap">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{`${definition.requiredAds} Reklamda Açılır`}</span>
                    </span>
                  ) : equipped ? (
                    <>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F7A4C] whitespace-nowrap mr-auto">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Etkin</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleViewOnFarm}
                        className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#E1F2E7] hover:bg-[#D2EBD9] text-xs font-semibold text-[#1F7A4C] whitespace-nowrap transition-colors"
                      >
                        Çiftlikte Gör
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          unequipAdArtifact(
                            definition.slot === 'landmark' ? definition.id : definition.slot,
                          )
                        }
                        className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#9FD3B1] bg-white hover:bg-[#EFF5EB] text-xs font-semibold text-[#1F7A4C] whitespace-nowrap"
                      >
                        Kaldır
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => equipAdArtifact(definition.id)}
                      className={`min-h-[36px] px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                        blockedByQuota
                          ? 'bg-[#FEF3C7] border border-[#EED083] text-[#8A5600] hover:bg-[#FDE68A]/60'
                          : 'bg-[#1F7A4C] hover:bg-[#19633D] shadow-[0_2px_0_0_#134E30] active:scale-[0.98] text-white'
                      }`}
                    >
                      {equipLabel}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
