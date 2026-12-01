import React, { Suspense, useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  EyeOff,
  Flag,
  Heart,
  HeartHandshake,
  History,
  Package,
  Play,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  ANIMAL_LIST,
  FARM_ASSETS,
  GAME_BRAND,
  HOUSING_CATALOG,
  PRODUCT_CATALOG,
  STARTER_CONFIG,
} from '../economy/config';
import { MAX_EQUIPPED_LANDMARK_ARTIFACTS } from '../economy/adCollection';
import { formatDuration } from '../economy/engine';
import { getStarterTierDurationSeconds } from '../economy/starter';
import {
  clampPositionToValidGround,
  PLACEABLE_SCENE_ITEMS,
} from '../economy/scenePlacement';
import { HousingType, PlaceableSceneItemId, ScenePosition, TabId, TransactionType } from '../types/game';
import { AnimalVisual } from './AnimalVisual';
import {
  AdArtifactThumbnail,
  LandmarkArtifactSvg,
  YardPathLayer,
} from './FarmArtifactVisuals';
import { SceneDecorationSvg } from './FarmerVisuals';
import { GameImage } from './GameImage';
import { CoinMedallion, GameNavEmblem, HOUSING_THEME, WarmWindowLights } from './farmTheme';

const DevArtifactHomeBannerLazy =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV
    ? React.lazy(() =>
        import('./DevArtifactTester').then((mod) => ({ default: mod.DevArtifactHomeBanner })),
      )
    : null;

/**
 * Doğal çiftlik avlusunda canlı hayvanların duracağı çim/mera noktaları.
 * Süs/eserlerle çakışmayacak şekilde alt çayırlık alanda konumlandırılır.
 */
const YARD_ANIMAL_ANCHORS: ReadonlyArray<{ x: number; y: number; scale: number; facing: 'left' | 'right' }> = [
  { x: 62, y: 74, scale: 1.0, facing: 'left' },
  { x: 50, y: 79, scale: 0.96, facing: 'right' },
  { x: 72, y: 78, scale: 1.02, facing: 'left' },
  { x: 38, y: 77, scale: 0.95, facing: 'right' },
  { x: 58, y: 84, scale: 1.06, facing: 'left' },
  { x: 78, y: 71, scale: 0.92, facing: 'left' },
  { x: 45, y: 71, scale: 0.9, facing: 'right' },
  { x: 28, y: 76, scale: 0.96, facing: 'right' },
  { x: 68, y: 85, scale: 1.08, facing: 'left' },
  { x: 33, y: 83, scale: 1.04, facing: 'right' },
];

export const FarmHomeView: React.FC = () => {
  const {
    state,
    metrics,
    setActiveTab,
    navigateToHousing,
    playAnimalTapSound,
    claimableQuestCount,
    starterSteps,
    showStarterGuide,
    claimStarterReward,
    dismissStarter,
    equippedDecorations,
    equippedAdSign,
    equippedAdLandmarks,
    equippedAdEstate,
    equippedAdPath,
    placedSceneItems,
    unlockedPlaceableIds,
    placeSceneDecoration,
    moveSceneDecoration,
    removeSceneDecoration,
    resetSceneDecorations,
    setFeedPreference,
    themeMode,
    farmMilestones,
    showFarmMilestones,
    claimFarmMilestone,
    careForAnimal,
    getAnimalCareStatus,
  } = useGame();

  const [isEditingScene, setIsEditingScene] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [selectedSceneItemId, setSelectedSceneItemId] = useState<PlaceableSceneItemId | null>(null);
  const [dragPreview, setDragPreview] = useState<{
    itemId: PlaceableSceneItemId;
    position: ScenePosition;
    wasClampedFromHorizon: boolean;
    moved: boolean;
  } | null>(null);
  const sceneContainerRef = useRef<HTMLDivElement | null>(null);
  const dragOriginRef = useRef<{ clientX: number; clientY: number } | null>(null);

  const estateSceneConfig = (() => {
    switch (equippedAdEstate?.id) {
      case 'artifact_bereket_manor':
        return {
          heroImageSrc: FARM_ASSETS.bereketManorPanorama,
          heroImageAlt: `${GAME_BRAND.name} · Bereket Konağı görünümü`,
          fallbackLabel: 'Bereket Konağı',
          chimneyClass: 'top-[22%] left-[58.5%]',
          windowVariant: 'estate' as const,
          hasPrestigeRing: true,
        };
      case 'artifact_vineyard_manor':
        return {
          heroImageSrc: FARM_ASSETS.vineyardManorPanorama,
          heroImageAlt: `${GAME_BRAND.name} · Bağ ve Zeytinlik Taş Konağı görünümü`,
          fallbackLabel: 'Bağ ve Zeytinlik Taş Konağı',
          chimneyClass: 'top-[17%] left-[25.5%]',
          windowVariant: 'vineyard' as const,
          hasPrestigeRing: true,
        };
      case 'artifact_golden_wheat_palace':
        return {
          heroImageSrc: FARM_ASSETS.goldenWheatPalacePanorama,
          heroImageAlt: `${GAME_BRAND.name} · Altın Başak Büyük Çiftlik Sarayı görünümü`,
          fallbackLabel: 'Altın Başak Büyük Çiftlik Sarayı',
          chimneyClass: 'top-[18.5%] left-[72.8%]',
          windowVariant: 'palace' as const,
          hasPrestigeRing: true,
        };
      default:
        return {
          heroImageSrc: FARM_ASSETS.heroPanorama,
          heroImageAlt: `${GAME_BRAND.name} genel görünümü`,
          fallbackLabel: GAME_BRAND.name,
          chimneyClass: 'top-[17%] left-[24.8%]',
          windowVariant: 'hero' as const,
          hasPrestigeRing: false,
        };
    }
  })();

  const activeArtifactsList = [
    equippedAdSign,
    equippedAdPath,
    ...equippedAdLandmarks,
    equippedAdEstate,
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));
  const ownedAnimals = ANIMAL_LIST.filter((a) => (state.animals[a.id] || 0) > 0);
  const hasBees = metrics.housingUsage[HousingType.APIARY].used > 0;
  const activeSceneItemSet = new Set(placedSceneItems.map((item) => item.itemId));

  // Position owned species naturally inside the open sunlit meadow without overlapping placed artifacts
  const yardAnimalActors = useMemo(() => {
    const visibleSpecies = ownedAnimals.slice(0, YARD_ANIMAL_ANCHORS.length);
    const usedAnchors: Array<{ x: number; y: number }> = [];

    return visibleSpecies.map((animal, idx) => {
      let chosen = YARD_ANIMAL_ANCHORS[idx % YARD_ANIMAL_ANCHORS.length];
      let bestScore = -Infinity;

      for (const candidate of YARD_ANIMAL_ANCHORS) {
        let minArtifactDist = 999;
        for (const placed of placedSceneItems) {
          const d = Math.hypot(candidate.x - placed.position.x, (candidate.y - placed.position.y) * 1.35);
          if (d < minArtifactDist) minArtifactDist = d;
        }
        let minPeerDist = 999;
        for (const used of usedAnchors) {
          const d = Math.hypot(candidate.x - used.x, (candidate.y - used.y) * 1.35);
          if (d < minPeerDist) minPeerDist = d;
        }
        const score = Math.min(minArtifactDist, 24) + Math.min(minPeerDist, 18) * 1.4;
        if (minPeerDist > 6 && score > bestScore) {
          bestScore = score;
          chosen = candidate;
        }
      }

      usedAnchors.push({ x: chosen.x, y: chosen.y });

      const sizeMultiplier =
        animal.housingId === HousingType.BARN
          ? 1.18
          : animal.housingId === HousingType.FOLD
            ? 1.04
            : animal.housingId === HousingType.APIARY
              ? 0.82
              : 0.9;

      return {
        animal,
        x: chosen.x,
        y: chosen.y,
        scale: chosen.scale * sizeMultiplier,
        facing: chosen.facing,
        zIndex: Math.round(chosen.y),
        patrolDelay: `${(idx * 1.3).toFixed(1)}s`,
      };
    });
  }, [ownedAnimals, placedSceneItems]);

  const getRelativeSceneCoords = useCallback((clientX: number, clientY: number): ScenePosition => {
    const el = sceneContainerRef.current;
    if (!el) {
      return { x: 50, y: 68 };
    }
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * 100;
    return { x, y };
  }, []);

  const handleSceneBackgroundClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isEditingScene || !selectedSceneItemId) {
        return;
      }
      const raw = getRelativeSceneCoords(e.clientX, e.clientY);
      moveSceneDecoration(selectedSceneItemId, raw);
    },
    [getRelativeSceneCoords, isEditingScene, moveSceneDecoration, selectedSceneItemId],
  );

  const handleItemPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, itemId: PlaceableSceneItemId) => {
      if (!isEditingScene) {
        return;
      }
      e.stopPropagation();
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore in unsupported environments
      }
      setSelectedSceneItemId(itemId);
      dragOriginRef.current = { clientX: e.clientX, clientY: e.clientY };
      const raw = getRelativeSceneCoords(e.clientX, e.clientY);
      const clamped = clampPositionToValidGround(raw, itemId);
      setDragPreview({
        itemId,
        position: clamped.position,
        wasClampedFromHorizon: raw.y < 52,
        moved: false,
      });
    },
    [getRelativeSceneCoords, isEditingScene],
  );

  const handleItemPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, itemId: PlaceableSceneItemId) => {
      if (!isEditingScene || !dragPreview || dragPreview.itemId !== itemId) {
        return;
      }
      const origin = dragOriginRef.current;
      const movedDist = origin
        ? Math.hypot(e.clientX - origin.clientX, e.clientY - origin.clientY)
        : 0;
      const raw = getRelativeSceneCoords(e.clientX, e.clientY);
      const clamped = clampPositionToValidGround(raw, itemId);
      setDragPreview({
        itemId,
        position: clamped.position,
        wasClampedFromHorizon: raw.y < 52,
        moved: dragPreview.moved || movedDist > 4,
      });
    },
    [dragPreview, getRelativeSceneCoords, isEditingScene],
  );

  const handleItemPointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, itemId: PlaceableSceneItemId) => {
      if (!dragPreview || dragPreview.itemId !== itemId) {
        return;
      }
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      if (dragPreview.moved) {
        moveSceneDecoration(itemId, dragPreview.position);
      }
      setDragPreview(null);
      dragOriginRef.current = null;
    },
    [dragPreview, moveSceneDecoration],
  );

  const openSceneEditMode = useCallback(() => {
    setIsEditingScene(true);
    setSelectedSceneItemId(
      (current) => current ?? placedSceneItems[0]?.itemId ?? unlockedPlaceableIds[0] ?? null,
    );
    sceneContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [placedSceneItems, unlockedPlaceableIds]);

  const closeSceneEditMode = useCallback(() => {
    setIsEditingScene(false);
    setDragPreview(null);
  }, []);

  const primaryHeroAction = (() => {
    if (metrics.totalAnimals === 0) {
      return { label: 'Hayvan Pazarına Git', tab: TabId.MARKET };
    }
    if (metrics.pauseReason === 'no_feed') {
      return { label: 'Yem Ambarına Git', tab: TabId.FEED };
    }
    if (metrics.pauseReason === 'warehouse_full') {
      return { label: 'Ambarı Boşalt / Sat', tab: TabId.WAREHOUSE };
    }
    if (metrics.warehouseUsed > 0) {
      return { label: `Üretim Ambarı (${metrics.warehouseUsed})`, tab: TabId.WAREHOUSE };
    }
    return { label: 'Kümes ve Ahırı Gör', tab: TabId.HOUSING };
  })();

  const formatTime = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  const feedFillPct =
    metrics.feedCapacity > 0
      ? Math.min(100, Math.round((metrics.usableFeedStock / metrics.feedCapacity) * 100))
      : 0;
  const warehouseFillPct =
    metrics.warehouseCapacity > 0
      ? Math.min(100, Math.round((metrics.warehouseUsed / metrics.warehouseCapacity) * 100))
      : 0;

  return (
    <div className="space-y-4 sm:space-y-6">
      {DevArtifactHomeBannerLazy && (
        <Suspense fallback={null}>
          <DevArtifactHomeBannerLazy />
        </Suspense>
      )}

      {/* Living 2.5D Interactive Farmyard Panorama in Carved Wooden Showcase Frame */}
      <section
        className={`relative -mx-1 sm:mx-0 rounded-2xl sm:rounded-3xl overflow-hidden game-wood-frame p-1 sm:p-1.5 transition-colors duration-700 ${
          estateSceneConfig.hasPrestigeRing ? 'ring-1 ring-[#FDE68A]/50' : ''
        }`}
      >
        <div className="rounded-[14px] sm:rounded-[20px] overflow-hidden bg-[#1A291C]">
          <div
            ref={sceneContainerRef}
            onClick={handleSceneBackgroundClick}
            className={`relative h-[295px] sm:h-[365px] lg:h-[420px] w-full overflow-hidden select-none ${
              isEditingScene ? 'cursor-crosshair' : ''
            }`}
          >
            <GameImage
              key={estateSceneConfig.heroImageSrc}
              src={estateSceneConfig.heroImageSrc}
              alt={estateSceneConfig.heroImageAlt}
              eager
              className="absolute inset-0 w-full h-full"
              fallbackLabel={estateSceneConfig.fallbackLabel}
            />

            {/* Ground Path Layer underneath animals and placed yard items */}
            <YardPathLayer pathId={equippedAdPath?.id ?? null} themeMode={themeMode} />

            {/* Drifting Soft Daytime Clouds */}
            <div
              aria-hidden="true"
              data-night-fx="true"
              className={`pointer-events-none absolute inset-x-0 top-3 flex justify-between px-6 sm:px-12 animate-farm-cloud transition-opacity duration-700 ease-in-out ${
                themeMode === 'night' ? 'opacity-0' : 'opacity-65'
              }`}
            >
              <svg viewBox="0 0 120 44" className="w-24 sm:w-32 h-auto">
                <path
                  d="M20 34 Q10 34 10 25 Q10 17 18 16 Q22 6 35 6 Q48 6 53 15 Q63 14 67 22 Q74 23 74 30 Q74 34 66 34 Z"
                  fill="#FFFFFF"
                  opacity="0.75"
                />
              </svg>
              <svg viewBox="0 0 120 44" className="w-20 sm:w-28 h-auto hidden sm:block">
                <path
                  d="M28 34 Q18 34 18 26 Q18 19 26 18 Q31 9 43 9 Q55 9 60 17 Q70 17 74 24 Q80 25 80 30 Q80 34 72 34 Z"
                  fill="#FFFDF5"
                  opacity="0.65"
                />
              </svg>
            </div>

            {/* Warm Chimney Smoke positioned on Farmhouse / Manor / Palace Chimney */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute z-10 flex flex-col items-center gap-1 ${estateSceneConfig.chimneyClass}`}
            >
              <span className="w-3 h-3 rounded-full bg-white/50 blur-[1px] animate-farm-chimney-smoke" />
              <span
                className="w-2 h-2 rounded-full bg-white/40 blur-[1px] animate-farm-chimney-smoke"
                style={{ animationDelay: '1.4s' }}
              />
            </div>

            {/* Courtyard Bee Particles when player owns bees */}
            {hasBees && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[32%] left-[15%] sm:left-[21%] z-10 flex items-center gap-4"
              >
                <span className="w-2 h-2 rounded-full bg-[#FBBF24] border border-[#78350F] animate-farm-bee-orbit shadow-xs" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#FDE047] border border-[#78350F] animate-farm-bee-orbit"
                  style={{ animationDelay: '1.1s' }}
                />
              </div>
            )}

            <WarmWindowLights
              active={themeMode === 'night'}
              variant={estateSceneConfig.windowVariant}
            />

            <div
              aria-hidden="true"
              data-night-fx="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#132015]/40 via-transparent to-[#132015]/18 transition-opacity duration-700 ease-in-out ${
                themeMode === 'night' ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <div
              aria-hidden="true"
              data-night-fx="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1124]/60 via-[#121A34]/20 to-[#0B1124]/25 transition-opacity duration-700 ease-in-out ${
                themeMode === 'night' ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Foreground Swaying Meadow Wildflowers & Grass Framing */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 50"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-7 sm:h-9 w-full z-20 opacity-90"
            >
              <g className="animate-farm-flower-sway">
                <circle cx="48" cy="34" r="4" fill="#FDE047" />
                <circle cx="48" cy="34" r="1.6" fill="#78350F" />
                <circle cx="88" cy="38" r="3.6" fill="#F472B6" />
                <circle cx="88" cy="38" r="1.4" fill="#FEF08A" />
              </g>
              <g className="animate-farm-flower-sway" style={{ animationDelay: '1.1s' }}>
                <circle cx="912" cy="36" r="4" fill="#FB7185" />
                <circle cx="912" cy="36" r="1.5" fill="#FEF08A" />
                <circle cx="956" cy="33" r="4.2" fill="#FBBF24" />
                <circle cx="956" cy="33" r="1.6" fill="#78350F" />
              </g>
            </svg>

            {/* Interactive Valid Ground Zones Overlay in Edit Mode */}
            {isEditingScene && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[51%] bg-slate-950/25 flex items-end justify-center pb-2 z-10"
                >
                  <span className="px-2.5 py-0.5 rounded-full bg-black/60 border border-white/15 text-[10px] font-semibold text-white/90">
                    {dragPreview?.wasClampedFromHorizon
                      ? 'Dağ ve gökyüzüne yerleştirilemez — zemin sınırına sabitlendi'
                      : 'Dağ ve gökyüzüne yerleştirilemez'}
                  </span>
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[10%] right-[10%] top-[54%] bottom-[15%] rounded-2xl border-2 border-dashed border-[#86EFAC]/85 bg-[#1F7A4C]/14 z-10 flex items-start justify-between px-3 pt-1 text-[10px] font-bold text-[#DCFCE7] drop-shadow-xs"
                >
                  <span>Sol Avlu</span>
                  <span>Orta Yol & Avlu</span>
                  <span>Sağ Bahçe</span>
                </div>
              </>
            )}

            {/* Live Owned Animated Animals Roaming / Standing in the Sunlit Meadow */}
            {!isEditingScene &&
              yardAnimalActors.map((actor) => (
                <div
                  key={`yard-${actor.animal.id}`}
                  style={{
                    left: `${actor.x}%`,
                    top: `${actor.y}%`,
                    zIndex: actor.zIndex,
                    transform: `translate(-50%, -86%) scale(${actor.scale.toFixed(2)})`,
                  }}
                  className="absolute pointer-events-auto"
                >
                  <div
                    className={metrics.isProducing ? 'animate-farm-yard-patrol' : ''}
                    style={{ animationDelay: actor.patrolDelay }}
                  >
                    <AnimalVisual
                      animalId={actor.animal.id}
                      variant="scene"
                      interactive
                      idleAnimate={metrics.isProducing}
                      isProducing={metrics.isProducing}
                      facing={actor.facing}
                      isNight={themeMode === 'night'}
                      onReact={playAnimalTapSound}
                      className="w-[50px] h-[50px] sm:w-[60px] sm:h-[60px] lg:w-[66px] lg:h-[66px]"
                    />
                  </div>
                </div>
              ))}

            {/* Independently Placed & Depth-Sorted Ground Decorations + Ad Artifacts */}
            {placedSceneItems.map((item) => {
              const isDraggingThis = dragPreview?.itemId === item.itemId;
              const isSelectedThis = isEditingScene && selectedSceneItemId === item.itemId;
              const pos = isDraggingThis ? dragPreview.position : item.position;
              const zIndex = isDraggingThis || isSelectedThis ? 95 : item.zIndex;
              const scale = isDraggingThis ? Math.min(1.14, item.scale * 1.07) : item.scale;

              return (
                <div
                  key={item.itemId}
                  data-artifact-visual={item.meta.source === 'artifact' ? item.itemId : undefined}
                  data-scene-decoration={item.itemId}
                  onPointerDown={(e) => handleItemPointerDown(e, item.itemId)}
                  onPointerMove={(e) => handleItemPointerMove(e, item.itemId)}
                  onPointerUp={(e) => handleItemPointerEnd(e, item.itemId)}
                  onPointerCancel={(e) => handleItemPointerEnd(e, item.itemId)}
                  onClick={(e) => {
                    if (isEditingScene) {
                      e.stopPropagation();
                      setSelectedSceneItemId(item.itemId);
                    }
                  }}
                  style={{
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    zIndex,
                    transform: `translate(-50%, -86%) scale(${scale})`,
                  }}
                  className={`absolute transition-[left,top] ${
                    isDraggingThis ? 'duration-0' : 'duration-200 ease-out'
                  } ${
                    isEditingScene
                      ? 'pointer-events-auto cursor-grab active:cursor-grabbing touch-none'
                      : 'pointer-events-none'
                  }`}
                >
                  <div
                    className={`relative rounded-2xl p-1 transition-all ${
                      isSelectedThis
                        ? 'ring-2 ring-[#FCD34D] bg-black/25 shadow-lg'
                        : isEditingScene
                          ? 'ring-1 ring-white/50 bg-black/10 hover:ring-white'
                          : ''
                    }`}
                  >
                    {item.meta.source === 'artifact' ? (
                      <LandmarkArtifactSvg
                        artifactId={
                          item.itemId as React.ComponentProps<typeof LandmarkArtifactSvg>['artifactId']
                        }
                        themeMode={themeMode}
                        className={
                          item.meta.baseSize === 'prop'
                            ? 'w-[54px] h-[44px] sm:w-[68px] sm:h-[56px] drop-shadow-[0_4px_9px_rgba(12,24,14,0.42)]'
                            : 'w-[74px] h-[60px] sm:w-[98px] sm:h-[80px] drop-shadow-[0_6px_12px_rgba(12,24,14,0.48)]'
                        }
                      />
                    ) : (
                      <SceneDecorationSvg
                        decorationId={item.itemId}
                        themeMode={themeMode}
                        className="w-[54px] h-[44px] sm:w-[68px] sm:h-[54px]"
                      />
                    )}
                    {isSelectedThis && (
                      <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-black/75 text-[#FEF08A] text-[10px] font-semibold whitespace-nowrap pointer-events-none">
                        {item.meta.name}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Mobile-Friendly Placement Tray when Editing */}
          {isEditingScene && (
            <div className="bg-[#162319] border-t border-white/10 px-4 py-3 sm:px-6 space-y-2.5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <p className="text-xs text-[#DCFCE7] leading-snug">
                    <strong className="text-[#FCD34D]">Dokunmatik Yerleşim:</strong> Süsleri sürükleyerek
                    taşı veya aşağıdan bir öğe seçip yeşil avluda istediğin yere dokun.
                  </p>
                  <p className="text-[11px] font-mono text-[#A7F3D0] tabular-nums">
                    {`Avlu Sergi Kotası: ${equippedAdLandmarks.length} / ${MAX_EQUIPPED_LANDMARK_ARTIFACTS} özel avlu eseri`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetSceneDecorations}
                    className="min-h-[34px] px-2.5 py-1 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-white inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Konumları Sıfırla</span>
                  </button>
                  <button
                    type="button"
                    onClick={closeSceneEditMode}
                    className="min-h-[34px] px-3 py-1 rounded-lg border border-[#86EFAC] bg-[#1F7A4C] hover:bg-[#19633D] text-[11px] font-bold text-white inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Check className="w-3 h-3" aria-hidden="true" />
                    <span>Düzenlemeyi Bitir</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {unlockedPlaceableIds.map((itemId) => {
                  const meta = PLACEABLE_SCENE_ITEMS[itemId];
                  const isPlaced = activeSceneItemSet.has(itemId);
                  const isSelected = selectedSceneItemId === itemId;
                  return (
                    <div
                      key={itemId}
                      className={`inline-flex items-center rounded-xl border text-xs font-semibold transition-all ${
                        isSelected && isPlaced
                          ? 'bg-[#1F7A4C] border-[#FCD34D] text-white'
                          : isPlaced
                            ? 'bg-white/12 border-[#86EFAC]/50 text-[#ECFDF5]'
                            : 'bg-black/25 border-white/15 text-white/75'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (!isPlaced) {
                            placeSceneDecoration(itemId);
                          }
                          setSelectedSceneItemId(itemId);
                        }}
                        className="min-h-[34px] px-2.5 py-1 inline-flex items-center gap-1.5"
                      >
                        {!isPlaced && <Plus className="w-3.5 h-3.5 text-[#86EFAC]" aria-hidden="true" />}
                        <span>{meta.name}</span>
                      </button>
                      {isPlaced && (
                        <button
                          type="button"
                          aria-label={`${meta.name} kaldır`}
                          onClick={() => removeSceneDecoration(itemId)}
                          className="min-h-[34px] px-2 border-l border-white/15 text-white/75 hover:text-white inline-flex items-center"
                        >
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Wooden Plaque Banner & Primary Action Strip below the Yard */}
          <div className="game-wood-header px-3.5 py-3 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-6 border-t-2">
            <div className="max-w-xl">
              <h1 className="font-display text-lg sm:text-2xl lg:text-[26px] font-bold text-[#FFFDF6] leading-[1.2] drop-shadow-xs [text-wrap:balance]">
                Çiftliğini Kur, Üret ve Şarküteride İşle
              </h1>
              <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-[#FCEFD5] leading-snug sm:leading-relaxed">
                {metrics.totalAnimals === 0
                  ? 'Kümes, ağıl, arılık ve ahır bölümleriyle çiftliğini büyütmeye Hayvan Pazarından başla.'
                  : metrics.isProducing
                    ? `${metrics.totalAnimals} hayvan aktif üretimde. Saatte tahmini +${metrics.netGoldPerHour} altın net verim sağlanıyor.`
                    : metrics.pauseReason === 'no_feed'
                      ? state.feedPreference === 'standard' && state.premiumFeedStock > 0
                        ? 'Normal Yem tükendiği için üretim durdu. Normal Yem alın veya Kaliteli Yeme geçin.'
                        : 'Yem Ambarı boşaldığı için üretim durdu. Yem alarak üretimi devam ettir.'
                      : 'Üretim Ambarı dolu. Ürünleri satarak veya Şarküteride işleyerek yer aç.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab(primaryHeroAction.tab)}
              className="game-btn-green min-h-[42px] sm:min-h-[46px] px-4 sm:px-5 py-2 sm:py-2.5 rounded-2xl text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0"
            >
              <span>{primaryHeroAction.label}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Contextual Urgent / Rewarding Action Alert Strip */}
      {(() => {
        if (metrics.totalAnimals > 0 && metrics.pauseReason === 'no_feed') {
          const hasReservePremium = state.feedPreference === 'standard' && state.premiumFeedStock > 0;
          return (
            <section
              aria-label="Üretim uyarısı"
              className="rounded-2xl border-2 border-[#E8C5BA] bg-[#FFF9F6] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#E5D7BF]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FEECE8] border border-[#F5B8AE] text-[#B42318] flex items-center justify-center shrink-0">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  {hasReservePremium
                    ? `Normal Yem bitti (Kaliteli Yem: ${state.premiumFeedStock.toFixed(1)} birim hazır).`
                    : 'Yem Ambarı boşaldığı için hayvan üretimi durdu.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {hasReservePremium && (
                  <button
                    type="button"
                    onClick={() => setFeedPreference('premium')}
                    className="game-btn-green min-h-[38px] px-3.5 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap transition-all"
                  >
                    Kaliteli Yeme Geç
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab(TabId.FEED)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-bold text-[#1B2A1E] whitespace-nowrap transition-colors"
                >
                  Yem Ambarına Git
                </button>
              </div>
            </section>
          );
        }

        if (metrics.totalAnimals > 0 && metrics.pauseReason === 'warehouse_full') {
          return (
            <section
              aria-label="Ambar dolu uyarısı"
              className="rounded-2xl border-2 border-[#E8C5BA] bg-[#FFF9F6] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#E5D7BF]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FEECE8] border border-[#F5B8AE] text-[#B42318] flex items-center justify-center shrink-0">
                  <Package className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  Üretim Ambarı dolu ({metrics.warehouseUsed}/{metrics.warehouseCapacity}). Yer açmak için ürünleri sat veya Şarküteride işle.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab(TabId.DELI)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] border border-[#EED083] text-xs font-bold text-[#7A4D00] whitespace-nowrap transition-colors"
                >
                  Şarküteride İşle
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(TabId.WAREHOUSE)}
                  className="game-btn-green min-h-[38px] px-3.5 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap transition-all"
                >
                  Ambarı Sat
                </button>
              </div>
            </section>
          );
        }

        if (metrics.readyOffspringCount > 0) {
          return (
            <section
              aria-label="Hazır yavru bildirimi"
              className="rounded-2xl border-2 border-[#9FD3B1] bg-[#EEF8F1] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#CCE4D4]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#1F7A4C] text-white flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  {metrics.readyOffspringCount} yavru büyümesini tamamladı ve çiftliğe katılmaya hazır!
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateToHousing('all', 'breeding')}
                className="game-btn-green min-h-[38px] px-4 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap self-start sm:self-auto transition-all"
              >
                Yavruları Çiftliğe Kat
              </button>
            </section>
          );
        }

        if (claimableQuestCount > 0) {
          return (
            <section
              aria-label="Hazır görev ödülü"
              className="rounded-2xl border-2 border-[#DFAF3E] bg-gradient-to-r from-[#FFFDF7] to-[#FEF7DF] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_3px_0_0_#E6D9B8]"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#EED083] text-[#8A5600] flex items-center justify-center shrink-0">
                  <GameNavEmblem icon="quests" className="w-5 h-5" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#1B2A1E]">
                  {claimableQuestCount} günlük görev ödülü alınmayı bekliyor.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab(TabId.QUESTS)}
                className="game-btn-gold min-h-[38px] px-4 py-1.5 rounded-xl text-white text-xs font-bold whitespace-nowrap self-start sm:self-auto transition-all"
              >
                Ödülleri Al
              </button>
            </section>
          );
        }

        return null;
      })()}

      {/* 4 Tactile Game Resource HUD Cards */}
      <section aria-label="Çiftlik özeti" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => setActiveTab(TabId.WAREHOUSE)}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#6F5829]">
            <span>Oyun Altını</span>
            <span className="w-8 h-8 rounded-xl bg-[#FEF3C7] border border-[#DFAF3E] flex items-center justify-center shrink-0 shadow-xs">
              <CoinMedallion className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {state.gold.toLocaleString('tr-TR')}
          </p>
          <p className="mt-1 text-xs text-[#6B6352] tabular-nums truncate">
            Toplam: {state.totalGoldEarned.toLocaleString('tr-TR')} Altın
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigateToHousing('all')}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#3C5C43]">
            <span>Toplam Hayvan</span>
            <span className="w-8 h-8 rounded-xl bg-[#E1F2E7] border border-[#9FD3B1] flex items-center justify-center shrink-0 shadow-xs">
              <GameNavEmblem icon="animals" className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.totalAnimals}
          </p>
          <p className="mt-1 text-xs text-[#4C6651] tabular-nums truncate">
            {metrics.isProducing ? `Net +${metrics.netGoldPerHour} altın/sa` : 'Kümes, ağıl, arılık, ahır'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(TabId.FEED)}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#6F532A]">
            <span className="truncate pr-1">
              {state.feedPreference === 'premium' ? 'Yem Ambarı · Kaliteli' : 'Yem Ambarı · Normal'}
            </span>
            <span className="w-8 h-8 rounded-xl bg-[#FDEFD9] border border-[#E6B875] flex items-center justify-center shrink-0 shadow-xs">
              <GameNavEmblem icon="feed" className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.usableFeedStock.toFixed(1)}
            <span className="text-xs font-normal text-[#6B6352]"> / {metrics.feedCapacity}</span>
          </p>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#EFE7D6] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                metrics.pauseReason === 'no_feed' ? 'bg-[#DC2626]' : 'bg-[#D97706]'
              }`}
              style={{ width: `${feedFillPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-[#6B5A42] tabular-nums truncate">
            {metrics.totalAnimals > 0
              ? metrics.pauseReason !== 'no_feed'
                ? state.feedPreference === 'premium'
                  ? `${metrics.activeFeedType === 'premium' ? 'Kaliteli · ' : 'Normal (yedek) · '}${formatDuration(metrics.estimatedFeedSecondsLeft)}`
                  : state.premiumFeedStock > 0
                    ? `Normal · ${formatDuration(metrics.estimatedFeedSecondsLeft)} (+${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                    : `Normal · ${formatDuration(metrics.estimatedFeedSecondsLeft)}`
                : state.feedPreference === 'standard' && state.premiumFeedStock > 0
                  ? `Normal tükendi (${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                  : 'Yem tükendi'
              : state.feedPreference === 'standard' && state.premiumFeedStock > 0
                ? `Normal (+${state.premiumFeedStock.toFixed(1)} Kaliteli)`
                : 'Birim hazır yem'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab(TabId.WAREHOUSE)}
          className="text-left game-panel rounded-2xl p-3.5 sm:p-4 hover:-translate-y-0.5 active:translate-y-[1px] transition-all"
        >
          <div className="flex items-center justify-between text-xs font-bold text-[#3C5C43]">
            <span>Üretim Ambarı</span>
            <span className="w-8 h-8 rounded-xl bg-[#E1F2E7] border border-[#9FD3B1] flex items-center justify-center shrink-0 shadow-xs">
              <GameNavEmblem icon="warehouse" className="w-5 h-5" />
            </span>
          </div>
          <p className="mt-1.5 font-mono text-2xl font-bold text-[#1B2A1E] tabular-nums">
            {metrics.warehouseUsed}
            <span className="text-xs font-normal text-[#5A6B5C]"> / {metrics.warehouseCapacity}</span>
          </p>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E3ECE2] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                warehouseFillPct >= 95 ? 'bg-[#B42318]' : 'bg-[#1F7A4C]'
              }`}
              style={{ width: `${warehouseFillPct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-[#4C6651] tabular-nums truncate">
            Değer: {metrics.warehouseTotalValueGold.toLocaleString('tr-TR')} Altın
          </p>
        </button>
      </section>

      {/* First 30 Minutes Guided Starter Milestones */}
      {showStarterGuide && (
        <section
          aria-label="İlk 30 Dakika Başlangıç Rehberi"
          className="game-panel rounded-3xl p-4 sm:p-6 space-y-3.5"
        >
          {(() => {
            const claimedCount = starterSteps.filter((s) => s.claimed).length;
            const allClaimed = claimedCount === starterSteps.length;
            const fastRemaining = state.starter?.fastCyclesRemaining ?? 0;
            const fastActive = state.starter?.fastBoostActivated && fastRemaining > 0;
            const nextOpenStepId = starterSteps.find((s) => !s.claimed)?.definition.id ?? null;
            const starterPct =
              starterSteps.length > 0 ? Math.round((claimedCount / starterSteps.length) * 100) : 0;

            return (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E5D7BF]">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#E1F2E7] border border-[#9FD3B1] text-[#1F7A4C] flex items-center justify-center shrink-0 shadow-xs">
                      <Compass className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display text-base sm:text-lg font-bold text-[#1B2A1E]">
                        İlk 30 Dakika Başlangıç Rehberi
                      </h2>
                      <p className="text-xs text-[#5A6B5C]">
                        {!state.starter?.fastBoostActivated
                          ? 'İlk tavuklarını aldığında toplam 12 kümes hasadı kademeli başlangıç hızıyla (3 dk → 8 dk → 18 dk) çalışır.'
                          : fastActive
                            ? (() => {
                                const tierSec = getStarterTierDurationSeconds(fastRemaining);
                                const tierMins = Math.max(1, Math.round(tierSec / 60));
                                return `Hızlı İlk Hasat Aktif · Kalan ${fastRemaining}/${STARTER_CONFIG.fastCyclesCount} kümes döngüsü (${tierMins} dk/döngü · 3→8→18 dk kademeli), ardından normal süreye geçer.`;
                              })()
                            : 'Adımları tamamlayarak ek altın ve Çiftçi XP kazan.'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
                    <span className="font-mono text-xs font-bold text-[#1F7A4C] tabular-nums">
                      {claimedCount}/{starterSteps.length} Tamamlandı
                    </span>
                    {allClaimed && (
                      <button
                        type="button"
                        onClick={dismissStarter}
                        className="min-h-[36px] px-3 py-1 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-semibold text-[#4F6151] whitespace-nowrap"
                      >
                        Rehberi Gizle
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-2 w-full rounded-full bg-[#E5ECD9] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#1F7A4C] to-[#34D399] transition-[width] duration-300"
                    style={{ width: `${starterPct}%` }}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
                  {starterSteps.map((step) => {
                    const { definition } = step;
                    const canClaim = step.completed && !step.claimed;
                    const isCurrent = definition.id === nextOpenStepId && !canClaim;

                    if (step.claimed) {
                      return (
                        <div
                          key={definition.id}
                          className="rounded-2xl border border-[#B8DFC6] bg-[#F8FCF9] px-3.5 py-2.5 flex items-center justify-between gap-2 opacity-80"
                        >
                          <span className="text-xs font-semibold text-[#1B2A1E] truncate">
                            0{definition.order} · {definition.title}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1F7A4C] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Alındı</span>
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={definition.id}
                        className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-2.5 transition-colors ${
                          canClaim
                            ? 'bg-[#FEF9E3] border-[#DFAF3E] shadow-[0_2px_0_0_#CE9E30]'
                            : isCurrent
                              ? 'bg-[#FAFDF9] border-[#9FD3B1]'
                              : 'bg-white border-[#DECFA9]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-bold text-[#5A6B5C] tabular-nums">
                              0{definition.order} · {step.progress}/{step.target}{' '}
                              {definition.unitLabel}
                            </span>
                            <span className="font-mono font-semibold text-[#8A5600] tabular-nums">
                              +{definition.rewardGold} Altın · +{definition.rewardXp} XP
                            </span>
                          </div>
                          <h3 className="font-display text-sm font-bold text-[#1B2A1E]">
                            {definition.title}
                          </h3>
                          <p className="text-xs text-[#5A6B5C] leading-snug">
                            {definition.description}
                          </p>
                        </div>

                        <div className="pt-1">
                          {canClaim ? (
                            <button
                              type="button"
                              onClick={() => claimStarterReward(definition.id)}
                              className="game-btn-green min-h-[38px] w-full px-3 py-1.5 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all"
                            >
                              <CoinMedallion className="w-4 h-4" />
                              <span>Ödülü Al (+{definition.rewardGold} Altın)</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setActiveTab(definition.targetTab)}
                              className="min-h-[38px] w-full px-3 py-1.5 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] active:scale-[0.98] text-xs font-bold text-[#1B2A1E] inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all"
                            >
                              <span>{definition.actionLabel}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#1F7A4C]" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            );
          })()}
        </section>
      )}

      {/* Permanent Sequential Farm Milestones */}
      {showFarmMilestones && farmMilestones.length > 0 && (
        <section
          aria-label="Çiftlik Hedefleri"
          className="game-panel rounded-3xl p-4 sm:p-5"
        >
          {(() => {
            const claimedCount = farmMilestones.filter((m) => m.claimed).length;
            const totalCount = farmMilestones.length;
            const activeMilestone =
              farmMilestones.find((m) => m.unlocked && !m.claimed) ?? null;

            return (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5D7BF]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FEF3C7] border border-[#DFAF3E] text-[#8A5600] flex items-center justify-center shrink-0">
                      <Flag className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-[#1B2A1E] truncate">
                        Çiftlik Hedefleri
                      </h2>
                      <p className="text-xs text-[#5A6B5C] tabular-nums">
                        Sıralı gelişim yolu · {claimedCount}/{totalCount} aşama tamamlandı
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab(TabId.QUESTS)}
                    className="min-h-[36px] px-3 py-1 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-bold text-[#1F7A4C] inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <span>Tüm Aşamalar</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {activeMilestone ? (
                  <div
                    className={`rounded-2xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      activeMilestone.completed
                        ? 'bg-[#FEF9E3] border-[#DFAF3E]'
                        : 'bg-[#FAFDF9] border-[#CFE0D1]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[#5A6B5C] tabular-nums">
                          Aşama {activeMilestone.definition.order}/{totalCount} ·{' '}
                          {activeMilestone.progress}/{activeMilestone.target}{' '}
                          {activeMilestone.definition.unitLabel}
                        </span>
                        <span className="font-mono font-semibold text-[#8A5600] tabular-nums">
                          +{activeMilestone.definition.rewardGold} Altın · +
                          {activeMilestone.definition.rewardXp} XP
                        </span>
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-[#1B2A1E]">
                        {activeMilestone.definition.title}
                      </h3>
                      <p className="text-xs text-[#5A6B5C]">
                        {activeMilestone.definition.description}
                      </p>
                      <div className="h-1.5 w-full rounded-full bg-[#E5ECD9] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            activeMilestone.completed ? 'bg-[#1F7A4C]' : 'bg-[#D97706]'
                          }`}
                          style={{ width: `${activeMilestone.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="shrink-0">
                      {activeMilestone.completed ? (
                        <button
                          type="button"
                          onClick={() => claimFarmMilestone(activeMilestone.definition.id)}
                          className="game-btn-green min-h-[42px] w-full sm:w-auto px-4 py-2 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <CoinMedallion className="w-4 h-4" />
                          <span>Ödülü Al (+{activeMilestone.definition.rewardGold} Altın)</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveTab(activeMilestone.definition.targetTab)}
                          className="min-h-[40px] w-full sm:w-auto px-3.5 py-2 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#EFF5EB] text-xs font-bold text-[#1B2A1E] inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <span>{activeMilestone.definition.actionLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#1F7A4C]" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#B8DFC6] bg-[#EEF8F1] px-4 py-3 flex items-center gap-2.5 text-xs font-semibold text-[#1F7A4C]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      Tüm {totalCount} çiftlik hedefi tamamlandı ve ödülleri alındı!
                    </span>
                  </div>
                )}
              </div>
            );
          })()}
        </section>
      )}

      {/* Farm Courtyard Buildings & Live Animals */}
      <section className="game-panel rounded-3xl p-3.5 sm:p-6 space-y-4 sm:space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1B2A1E]">
                Çiftlik Yerleşkesi ve Üretim Durumu
              </h2>
              <p className="text-xs text-[#5A6B5C]">
                Binalara dokunarak doğrudan o bölümü aç ve üretimi yönet
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold whitespace-nowrap ${
                metrics.isProducing
                  ? 'bg-[#E1F2E7] text-[#1F7A4C] border border-[#9FD3B1]'
                  : metrics.pauseReason === 'no_feed' || metrics.pauseReason === 'warehouse_full'
                    ? 'bg-[#FEECE8] text-[#B42318] border border-[#E8C5BA]'
                    : 'bg-[#EFF4EA] text-[#5A6B5C] border border-[#D7E0CB]'
              }`}
            >
              {metrics.isProducing ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  Aktif Üretim
                </>
              ) : metrics.pauseReason === 'no_feed' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Yem Bitti
                </>
              ) : metrics.pauseReason === 'warehouse_full' ? (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Ambar Dolu
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  Hayvan Yok
                </>
              )}
            </span>
          </div>

          {/* 4 Interactive Distinct Farm Buildings */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {Object.values(HousingType).map((hType) => {
              const def = HOUSING_CATALOG[hType];
              const theme = HOUSING_THEME[hType];
              const usage = metrics.housingUsage[hType];
              const pct = usage.capacity > 0 ? Math.round((usage.used / usage.capacity) * 100) : 0;
              const isActiveBuilding = usage.used > 0 && metrics.isProducing;

              return (
                <button
                  key={hType}
                  type="button"
                  onClick={() => navigateToHousing(hType)}
                  className={`group text-left rounded-2xl overflow-hidden border-2 ${theme.borderColor} ${theme.tintBg} shadow-[0_4px_0_0_#CBB58B] hover:-translate-y-0.5 active:translate-y-[1px] transition-all`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <GameImage
                      src={theme.imageUrl}
                      alt={theme.imageAlt}
                      className="w-full h-full"
                      imgClassName="group-hover:scale-[1.04] transition-transform duration-200"
                      fallbackLabel={def.name}
                    />
                    <WarmWindowLights active={themeMode === 'night'} />
                    {isActiveBuilding && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#22C55E] ring-2 ring-white/85 animate-farm-ready-pulse"
                      />
                    )}
                    {hType === HousingType.APIARY && isActiveBuilding && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 left-3 w-2 h-2 rounded-full bg-[#FBBF24] border border-[#78350F] animate-farm-bee-orbit"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 px-3 py-2 flex items-end justify-between gap-2">
                      <span className="font-display text-sm sm:text-base font-bold text-white leading-none drop-shadow-xs">
                        {def.name}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#FEF3C7] tabular-nums drop-shadow-xs">
                        {usage.used}/{usage.capacity}
                      </span>
                    </div>
                  </div>
                  <div className={`px-3 py-2 ${theme.headerBg}`}>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#4F6151] mb-1">
                      <span className="truncate">{theme.label}</span>
                      <span
                        className="font-mono tabular-nums"
                        style={{ color: themeMode === 'night' ? '#FDE68A' : theme.accentColor }}
                      >
                        %{pct}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-[width] duration-200"
                        style={{
                          width: `${Math.min(100, pct)}%`,
                          backgroundColor: theme.barColor,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Interactive Animal Courtyard Strip */}
          {ownedAnimals.length > 0 && (
            <div className="pt-3 border-t border-[#E5D7BF]">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-bold text-[#5A6B5C]">
                  Avludaki Hayvanların · Dokun, Sev ve Bakım Yap
                </p>
                <button
                  type="button"
                  onClick={() => navigateToHousing('all')}
                  className="text-xs font-bold text-[#1F7A4C] hover:underline whitespace-nowrap"
                >
                  Tümünü Yönet
                </button>
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {ownedAnimals.map((animal) => {
                  const count = state.animals[animal.id] || 0;
                  const pct = Math.min(
                    100,
                    Math.max(0, Math.round((state.animalProgress[animal.id] || 0) * 100)),
                  );
                  const product = PRODUCT_CATALOG[animal.productId];
                  const careStatus = getAnimalCareStatus(animal.id);
                  const minsLeft = Math.floor(careStatus.cooldownRemainingSeconds / 60);
                  const secsLeft = careStatus.cooldownRemainingSeconds % 60;
                  const cooldownClock = `${minsLeft}:${String(secsLeft).padStart(2, '0')}`;
                  const careButtonLabel = careStatus.canCare
                    ? `Bakım (${careStatus.feedCost.toFixed(1)})`
                    : careStatus.blockReason === 'cooldown'
                      ? cooldownClock
                      : careStatus.blockReason === 'cycle_limit'
                        ? `${careStatus.cycleCareCount}/${careStatus.maxCaresPerCycle} Bakım`
                        : careStatus.blockReason === 'daily_limit'
                          ? 'Günlük Dolu'
                          : careStatus.blockReason === 'cycle_ready'
                            ? 'Hazır'
                            : careStatus.blockReason === 'warehouse_full'
                              ? 'Ambar Dolu'
                              : 'Yem Az';

                  return (
                    <div
                      key={animal.id}
                      className="w-[126px] shrink-0 game-panel-soft rounded-2xl p-2.5 flex flex-col items-center gap-1.5"
                    >
                      <AnimalVisual
                        animalId={animal.id}
                        idleAnimate={metrics.isProducing}
                        isProducing={metrics.isProducing}
                        interactive
                        isNight={themeMode === 'night'}
                        onReact={playAnimalTapSound}
                        className="w-14 h-14 rounded-xl border border-[#C8B58D]"
                      />
                      <div className="w-full text-center min-w-0">
                        <p className="text-[11px] font-bold text-[#1B2A1E] truncate">
                          {animal.name}
                        </p>
                        <p className="text-[10px] text-[#5A6B5C] font-mono tabular-nums">
                          {count} adet · {product.unit}
                        </p>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#E3EAD9] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            metrics.isProducing ? 'bg-[#1F7A4C]' : 'bg-[#D97706]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => careForAnimal(animal.id)}
                        disabled={!careStatus.canCare}
                        title={careStatus.blockMessage ?? 'Bakım Yap (+%12 ilerleme, +3 XP)'}
                        className="w-full min-h-[32px] px-1.5 py-1 rounded-lg bg-[#E1F2E7] hover:bg-[#CCEAD7] disabled:bg-[#EAEFE4] disabled:text-[#6B7B6D] border border-[#9FD3B1] disabled:border-[#DCE4D5] text-[#1F7A4C] text-[10px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap tabular-nums transition-colors"
                      >
                        <Heart className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{careButtonLabel}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Active Exhibited Courtyard Artifacts & Decorations */}
          {(activeArtifactsList.length > 0 || equippedDecorations.length > 0) && (
            <div className="pt-3 border-t border-[#E5D7BF]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-bold text-[#5A6B5C]">
                  Avluda Sergilenen Çiftlik Eserleri & Süsleri
                </p>
                <div className="flex items-center gap-3">
                  {unlockedPlaceableIds.length > 0 && (
                    <button
                      type="button"
                      onClick={openSceneEditMode}
                      className="text-xs font-bold text-[#8A5600] hover:underline whitespace-nowrap"
                    >
                      Yerleşimi Düzenle
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab(TabId.PROFILE)}
                    className="text-xs font-bold text-[#1F7A4C] hover:underline whitespace-nowrap"
                  >
                    Koleksiyonu Yönet
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeArtifactsList.map((artifact) => (
                  <div
                    key={artifact.id}
                    className="game-panel-soft rounded-2xl p-2.5 flex items-center gap-2.5 min-w-0"
                  >
                    <AdArtifactThumbnail
                      artifactId={artifact.id}
                      themeMode={themeMode}
                      className="w-11 h-11"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1B2A1E] truncate">
                        {artifact.name}
                      </p>
                      <p className="text-[11px] text-[#5A6B5C] truncate">
                        {artifact.slotLabel}
                      </p>
                    </div>
                  </div>
                ))}
                {equippedDecorations.map((decor) => (
                  <div
                    key={decor.id}
                    className="game-panel-soft rounded-2xl p-2.5 flex items-center gap-2.5 min-w-0"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#EEF5EB] border border-[#CFE0C5] flex items-center justify-center shrink-0">
                      <SceneDecorationSvg
                        decorationId={decor.id}
                        themeMode={themeMode}
                        className="w-8 h-8"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1B2A1E] truncate">
                        {decor.name}
                      </p>
                      <p className="text-[11px] text-[#5A6B5C] truncate">
                        Çiftlik Dekorasyonu
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Compact 1-Line Farm Ledger Bar */}
          <div className="pt-3 border-t border-[#E5D7BF] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className="w-8 h-8 rounded-xl bg-[#FAF4E6] border border-[#D7C6A3] flex items-center justify-center shrink-0">
                <History className="w-4 h-4 text-[#6F532A]" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1B2A1E] truncate">
                  {state.history.length > 0
                    ? `Son İşlem: ${state.history[0].title}`
                    : 'Çiftlik Defteri'}
                </p>
                <p className="text-[11px] text-[#5A6B5C] truncate">
                  {state.history.length > 0
                    ? `${state.history[0].detail} · ${formatTime(state.history[0].timestamp)}`
                    : 'Henüz işlem kaydı yok.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLedgerOpen(true)}
              className="min-h-[36px] px-3 py-1.5 rounded-xl border border-[#D7C6A3] bg-white hover:bg-[#FAF4E6] text-xs font-semibold text-[#1B2A1E] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums transition-colors"
            >
              <History className="w-3.5 h-3.5 text-[#6F532A]" aria-hidden="true" />
              <span>Geçmiş ({state.history.length})</span>
            </button>
          </div>
      </section>

      {/* Farm Ledger Modal */}
      {ledgerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182419]/55 backdrop-blur-xs"
          onClick={() => setLedgerOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setLedgerOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="farm-ledger-modal-title"
            className="w-full max-w-lg max-h-[82vh] rounded-3xl game-panel p-5 sm:p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E5D7BF]">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#FAF4E6] border border-[#D7C6A3] flex items-center justify-center shrink-0">
                  <History className="w-4 h-4 text-[#6F532A]" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="farm-ledger-modal-title"
                    className="font-display text-lg font-bold text-[#1B2A1E]"
                  >
                    Çiftlik Defteri
                  </h2>
                  <p className="text-xs text-[#5A6B5C]">
                    Son ticaret, üretim ve teslimat hareketlerin
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLedgerOpen(false)}
                aria-label="Çiftlik defterini kapat"
                className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-[#5A6B5C] hover:bg-[#EFF4EA]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {state.history.length === 0 ? (
              <p className="py-6 text-sm text-center text-[#5A6B5C] leading-relaxed">
                Henüz işlem kaydı yok. Hayvan Pazarı, Yem Ambarı veya Şarküteride işlem
                yaptığında burada görünecek.
              </p>
            ) : (
              <ul className="overflow-y-auto divide-y divide-[#EDF2E8] pr-1">
                {state.history.map((item) => (
                  <li
                    key={item.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1B2A1E] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#5A6B5C] truncate">
                        {item.detail} · {formatTime(item.timestamp)}
                      </p>
                    </div>
                    {item.type !== TransactionType.PRODUCTION &&
                      item.type !== TransactionType.CRAFT_DELI && (
                        <span
                          className={`font-mono text-xs font-bold tabular-nums whitespace-nowrap shrink-0 ${
                            item.goldDelta > 0 ? 'text-[#1F7A4C]' : 'text-[#B45309]'
                          }`}
                        >
                          {item.goldDelta > 0 ? `+${item.goldDelta}` : item.goldDelta} Altın
                        </span>
                      )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
