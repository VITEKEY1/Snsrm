import {
  AdArtifactId,
  AdCollectionState,
  FarmGameState,
  FarmSceneLayoutState,
  PlaceableSceneItemId,
  ScenePosition,
  SceneZoneId,
} from '../types/game';
import { equipAdArtifact, getEquippedLandmarkIds, unequipAdArtifact } from './adCollection';
import { equipFarmerCosmetic, getEquippedDecorationIds, unequipFarmerCosmetic } from './farmerProfile';

export interface SceneZoneDefinition {
  id: SceneZoneId;
  label: string;
  description: string;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

export interface PlaceableSceneItemMeta {
  id: PlaceableSceneItemId;
  name: string;
  source: 'artifact' | 'cosmetic';
  defaultZone: SceneZoneId;
  defaultPos: ScenePosition;
  footprint: {
    rx: number;
    ry: number;
  };
  baseSize: 'landmark' | 'prop';
}

export interface PlacedSceneItem {
  itemId: PlaceableSceneItemId;
  meta: PlaceableSceneItemMeta;
  position: ScenePosition;
  zoneId: SceneZoneId;
  zIndex: number;
  scale: number;
}

export const SCENE_PLACEMENT_ZONES: Record<SceneZoneId, SceneZoneDefinition> = {
  courtyard: {
    id: 'courtyard',
    label: 'Sol Avlu & Çimenlik',
    description: 'Çiftlik girişi ve sol çimenlik avlu alanı',
    bounds: { minX: 11, maxX: 43, minY: 60, maxY: 82 },
  },
  road_yard: {
    id: 'road_yard',
    label: 'Orta Avlu & Çiftlik Yolu',
    description: 'Ahır önü ve düz avlu yolu',
    bounds: { minX: 36, maxX: 73, minY: 54, maxY: 82 },
  },
  garden_meadow: {
    id: 'garden_meadow',
    label: 'Sağ Bahçe & Çayır',
    description: 'Sağ bahçe yamacı ve açık çayır',
    bounds: { minX: 63, maxX: 89, minY: 57, maxY: 81 },
  },
};

export const PLACEABLE_SCENE_ITEMS: Record<PlaceableSceneItemId, PlaceableSceneItemMeta> = {
  artifact_stone_fountain: {
    id: 'artifact_stone_fountain',
    name: 'Taş Avlu Çeşmesi',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 24, y: 69 },
    footprint: { rx: 8.5, ry: 6.5 },
    baseSize: 'landmark',
  },
  artifact_red_tractor: {
    id: 'artifact_red_tractor',
    name: 'Klasik Kırmızı Traktör',
    source: 'artifact',
    defaultZone: 'road_yard',
    defaultPos: { x: 56, y: 71 },
    footprint: { rx: 9.5, ry: 6.5 },
    baseSize: 'landmark',
  },
  artifact_wooden_windmill: {
    id: 'artifact_wooden_windmill',
    name: 'Ahşap Değirmen',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 80, y: 61 },
    footprint: { rx: 9, ry: 7.5 },
    baseSize: 'landmark',
  },
  artifact_flower_wheelbarrow: {
    id: 'artifact_flower_wheelbarrow',
    name: 'Çiçekli Bahçıvan El Arabası',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 18, y: 76 },
    footprint: { rx: 6, ry: 4.8 },
    baseSize: 'prop',
  },
  artifact_hay_wagon: {
    id: 'artifact_hay_wagon',
    name: 'Saman Yüklü Hasat Arabası',
    source: 'artifact',
    defaultZone: 'road_yard',
    defaultPos: { x: 46, y: 74 },
    footprint: { rx: 9.2, ry: 6.4 },
    baseSize: 'landmark',
  },
  artifact_courtyard_gazebo: {
    id: 'artifact_courtyard_gazebo',
    name: 'Avlu Çardağı ve Şenlik Işıkları',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 75, y: 74 },
    footprint: { rx: 9.2, ry: 6.8 },
    baseSize: 'landmark',
  },
  artifact_watermill_cottage: {
    id: 'artifact_watermill_cottage',
    name: 'Su Değirmeni Kulübesi',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 83, y: 68 },
    footprint: { rx: 9.2, ry: 7 },
    baseSize: 'landmark',
  },
  artifact_turquoise_pickup: {
    id: 'artifact_turquoise_pickup',
    name: 'Antika Turkuaz Çiftlik Kamyoneti',
    source: 'artifact',
    defaultZone: 'road_yard',
    defaultPos: { x: 64, y: 66 },
    footprint: { rx: 9.5, ry: 6.4 },
    baseSize: 'landmark',
  },
  artifact_flower_greenhouse: {
    id: 'artifact_flower_greenhouse',
    name: 'Camlı Çiçek Serası',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 17, y: 64 },
    footprint: { rx: 9, ry: 6.6 },
    baseSize: 'landmark',
  },
  artifact_rooster_pumpkin_statue: {
    id: 'artifact_rooster_pumpkin_statue',
    name: 'Altın Horoz ve Bostan Heykeli Seti',
    source: 'artifact',
    defaultZone: 'courtyard',
    defaultPos: { x: 34, y: 66 },
    footprint: { rx: 6, ry: 4.8 },
    baseSize: 'prop',
  },
  artifact_wooden_bridge_well: {
    id: 'artifact_wooden_bridge_well',
    name: 'Ahşap Dere Köprüsü ve Taş Kuyu',
    source: 'artifact',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 69, y: 78 },
    footprint: { rx: 9.4, ry: 6.6 },
    baseSize: 'landmark',
  },
  decor_flowers: {
    id: 'decor_flowers',
    name: 'Çiçekli Çit Süsü',
    source: 'cosmetic',
    defaultZone: 'courtyard',
    defaultPos: { x: 37, y: 77 },
    footprint: { rx: 6, ry: 4.8 },
    baseSize: 'prop',
  },
  decor_windmill: {
    id: 'decor_windmill',
    name: 'Rüzgar Gülü',
    source: 'cosmetic',
    defaultZone: 'garden_meadow',
    defaultPos: { x: 69, y: 64 },
    footprint: { rx: 5.5, ry: 5 },
    baseSize: 'prop',
  },
  decor_lantern: {
    id: 'decor_lantern',
    name: 'Taş Fener Süsü',
    source: 'cosmetic',
    defaultZone: 'road_yard',
    defaultPos: { x: 45, y: 62 },
    footprint: { rx: 5, ry: 4.8 },
    baseSize: 'prop',
  },
};

export const PLACEABLE_SCENE_ITEM_IDS = Object.keys(
  PLACEABLE_SCENE_ITEMS,
) as PlaceableSceneItemId[];

export const VALID_PLACEABLE_SCENE_ITEM_SET = new Set<PlaceableSceneItemId>(
  PLACEABLE_SCENE_ITEM_IDS,
);

export function isPlaceableSceneItemId(id: string | null | undefined): id is PlaceableSceneItemId {
  return typeof id === 'string' && VALID_PLACEABLE_SCENE_ITEM_SET.has(id as PlaceableSceneItemId);
}

function roundCoord(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Gökyüzü, arka dağ silsilesi ve sol çam yamacını kesin olarak dışlayan
 * düz çiftlik zemini sınırlarını hesaplar.
 */
export function getValidGroundBoundsForX(
  x: number,
  itemId?: PlaceableSceneItemId,
): { minX: number; maxX: number; minY: number; maxY: number } {
  const minX = 11;
  const maxX = 89;
  const clampedX = Math.min(maxX, Math.max(minX, x));

  // Sol üstte çam ağaçları/tepe (x < 28), sağda tepe silsilesi (x > 74), ortada düz avlu
  let minY = 54;
  if (clampedX < 28) {
    minY = 61;
  } else if (clampedX > 74) {
    minY = 57;
  }

  // Büyük yapılar zemine daha sağlam otursun
  if (itemId && PLACEABLE_SCENE_ITEMS[itemId]?.baseSize === 'landmark') {
    minY = Math.max(minY, 56);
  }

  const maxY = 82;
  return { minX, maxX, minY, maxY };
}

export function inferZoneForPosition(pos: ScenePosition): SceneZoneId {
  if (pos.x <= 39) {
    return 'courtyard';
  }
  if (pos.x >= 68) {
    return 'garden_meadow';
  }
  return 'road_yard';
}

export function clampPositionToValidGround(
  pos: ScenePosition,
  itemId?: PlaceableSceneItemId,
): { position: ScenePosition; zoneId: SceneZoneId } {
  const rawX = Number.isFinite(pos.x) ? pos.x : 50;
  const rawY = Number.isFinite(pos.y) ? pos.y : 68;
  const bounds = getValidGroundBoundsForX(rawX, itemId);
  const clampedX = roundCoord(Math.min(bounds.maxX, Math.max(bounds.minX, rawX)));
  const exactBounds = getValidGroundBoundsForX(clampedX, itemId);
  const clampedY = roundCoord(Math.min(exactBounds.maxY, Math.max(exactBounds.minY, rawY)));
  const position = { x: clampedX, y: clampedY };
  return {
    position,
    zoneId: inferZoneForPosition(position),
  };
}

export function checkCollision(
  pos: ScenePosition,
  itemId: PlaceableSceneItemId,
  otherEntries: ReadonlyArray<{ itemId: PlaceableSceneItemId; position: ScenePosition }>,
): boolean {
  const metaA = PLACEABLE_SCENE_ITEMS[itemId];
  if (!metaA) {
    return false;
  }
  for (const other of otherEntries) {
    if (other.itemId === itemId) {
      continue;
    }
    const metaB = PLACEABLE_SCENE_ITEMS[other.itemId];
    if (!metaB) {
      continue;
    }
    const rx = (metaA.footprint.rx + metaB.footprint.rx) * 0.72;
    const ry = (metaA.footprint.ry + metaB.footprint.ry) * 0.72;
    const dx = pos.x - other.position.x;
    const dy = pos.y - other.position.y;
    const normDistSq = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (normDistSq < 1) {
      return true;
    }
  }
  return false;
}

function minClearanceScore(
  pos: ScenePosition,
  itemId: PlaceableSceneItemId,
  otherEntries: ReadonlyArray<{ itemId: PlaceableSceneItemId; position: ScenePosition }>,
): number {
  const metaA = PLACEABLE_SCENE_ITEMS[itemId];
  let minScore = Infinity;
  for (const other of otherEntries) {
    if (other.itemId === itemId) {
      continue;
    }
    const metaB = PLACEABLE_SCENE_ITEMS[other.itemId];
    const rx = (metaA.footprint.rx + metaB.footprint.rx) * 0.72;
    const ry = (metaA.footprint.ry + metaB.footprint.ry) * 0.72;
    const dx = pos.x - other.position.x;
    const dy = pos.y - other.position.y;
    const score = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (score < minScore) {
      minScore = score;
    }
  }
  return minScore;
}

export function findNearestValidPosition(
  desiredPos: ScenePosition,
  itemId: PlaceableSceneItemId,
  otherEntries: ReadonlyArray<{ itemId: PlaceableSceneItemId; position: ScenePosition }>,
): { position: ScenePosition; zoneId: SceneZoneId } {
  const clampedStart = clampPositionToValidGround(desiredPos, itemId);
  if (!checkCollision(clampedStart.position, itemId, otherEntries)) {
    return clampedStart;
  }

  let bestFallback = clampedStart;
  let bestFallbackClearance = minClearanceScore(clampedStart.position, itemId, otherEntries);

  // Spiral outward to find closest non-overlapping spot inside valid ground
  for (let radius = 3; radius <= 56; radius += 3) {
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const candidateRaw: ScenePosition = {
        x: clampedStart.position.x + Math.cos(angle) * radius * 1.15,
        y: clampedStart.position.y + Math.sin(angle) * radius * 0.65,
      };
      const clamped = clampPositionToValidGround(candidateRaw, itemId);
      if (!checkCollision(clamped.position, itemId, otherEntries)) {
        return clamped;
      }
      const clearance = minClearanceScore(clamped.position, itemId, otherEntries);
      if (clearance > bestFallbackClearance) {
        bestFallbackClearance = clearance;
        bestFallback = clamped;
      }
    }
  }

  return bestFallback;
}

export function sanitizeSceneLayout(raw: unknown): FarmSceneLayoutState {
  const positions: Partial<Record<PlaceableSceneItemId, ScenePosition>> = {};
  if (typeof raw !== 'object' || raw === null) {
    return { positions };
  }
  const obj = raw as Partial<FarmSceneLayoutState>;
  if (typeof obj.positions !== 'object' || obj.positions === null) {
    return { positions };
  }
  const rawPositions = obj.positions as Record<string, unknown>;
  for (const itemId of PLACEABLE_SCENE_ITEM_IDS) {
    const val = rawPositions[itemId];
    if (typeof val === 'object' && val !== null) {
      const p = val as Partial<ScenePosition>;
      if (
        typeof p.x === 'number' &&
        Number.isFinite(p.x) &&
        typeof p.y === 'number' &&
        Number.isFinite(p.y)
      ) {
        positions[itemId] = clampPositionToValidGround(p as ScenePosition, itemId).position;
      }
    }
  }
  return { positions };
}

export function getActivePlaceableItemIds(
  state: FarmGameState,
  collectionOverride?: Partial<AdCollectionState> | null,
): PlaceableSceneItemId[] {
  const effectiveCollection = collectionOverride ?? state.adRewards?.collection;
  const landmarkIds = getEquippedLandmarkIds(effectiveCollection);
  const cosmeticIds = getEquippedDecorationIds(state.farmer);
  const active: PlaceableSceneItemId[] = [];
  const seen = new Set<PlaceableSceneItemId>();

  for (const id of [...landmarkIds, ...cosmeticIds]) {
    if (isPlaceableSceneItemId(id) && !seen.has(id)) {
      seen.add(id);
      active.push(id);
    }
  }
  return active;
}

export function getPlacedSceneItems(
  state: FarmGameState,
  collectionOverride?: Partial<AdCollectionState> | null,
  positionsOverride?: Partial<Record<PlaceableSceneItemId, ScenePosition>>,
): PlacedSceneItem[] {
  const activeIds = getActivePlaceableItemIds(state, collectionOverride);
  const savedPositions = positionsOverride ?? state.sceneLayout?.positions ?? {};

  // Önce özel kayıtlı konuma sahip olanları işle, ardından varsayılanları yerleştir ki
  // kullanıcının yerleştirdiği öğe yerini korusun.
  const orderedIds = [...activeIds].sort((a, b) => {
    const hasA = Boolean(savedPositions[a]);
    const hasB = Boolean(savedPositions[b]);
    if (hasA !== hasB) {
      return hasA ? -1 : 1;
    }
    return PLACEABLE_SCENE_ITEM_IDS.indexOf(a) - PLACEABLE_SCENE_ITEM_IDS.indexOf(b);
  });

  const resolved: Array<{
    itemId: PlaceableSceneItemId;
    position: ScenePosition;
    zoneId: SceneZoneId;
  }> = [];

  for (const itemId of orderedIds) {
    const meta = PLACEABLE_SCENE_ITEMS[itemId];
    const desired = savedPositions[itemId] ?? meta.defaultPos;
    const placed = findNearestValidPosition(desired, itemId, resolved);
    resolved.push({
      itemId,
      position: placed.position,
      zoneId: placed.zoneId,
    });
  }

  // Ön-arka derinlik sıralaması (y küçük = daha arka, y büyük = daha ön)
  return resolved
    .map((entry) => {
      const meta = PLACEABLE_SCENE_ITEMS[entry.itemId];
      // y: 54..82 arasında 0.88..1.08 hafif perspektif ölçeği
      const depthT = Math.min(1, Math.max(0, (entry.position.y - 54) / 28));
      const scale = Math.round((0.88 + depthT * 0.2) * 100) / 100;
      return {
        itemId: entry.itemId,
        meta,
        position: entry.position,
        zoneId: entry.zoneId,
        zIndex: 20 + Math.round(entry.position.y),
        scale,
      };
    })
    .sort((a, b) => a.position.y - b.position.y);
}

export function getUnlockedPlaceableItemIds(
  state: FarmGameState,
  collectionOverride?: Partial<AdCollectionState> | null,
): PlaceableSceneItemId[] {
  const effectiveCollection = collectionOverride ?? state.adRewards?.collection;
  const unlockedArtifacts = new Set(effectiveCollection?.unlockedIds ?? []);
  const unlockedCosmetics = new Set(state.farmer?.unlockedCosmeticIds ?? []);

  return PLACEABLE_SCENE_ITEM_IDS.filter((itemId) => {
    const meta = PLACEABLE_SCENE_ITEMS[itemId];
    return meta.source === 'artifact'
      ? unlockedArtifacts.has(itemId as AdArtifactId)
      : unlockedCosmetics.has(itemId);
  });
}

export function placeItemOnScene(
  state: FarmGameState,
  itemId: PlaceableSceneItemId,
  desiredPos?: ScenePosition,
): { state: FarmGameState; ok: boolean; message: string; position?: ScenePosition } {
  const meta = PLACEABLE_SCENE_ITEMS[itemId];
  if (!meta) {
    return { state, ok: false, message: 'Dekorasyon öğesi bulunamadı.' };
  }

  // Öğeyi aktif et (diğer öğelere dokunmadan)
  const equipResult =
    meta.source === 'artifact'
      ? equipAdArtifact(state, itemId as AdArtifactId)
      : equipFarmerCosmetic(state, itemId);

  if (!equipResult.ok) {
    return { state, ok: false, message: equipResult.message };
  }

  let nextState = equipResult.state;
  const existingPositions = nextState.sceneLayout?.positions ?? {};
  const existingPos = desiredPos ?? existingPositions[itemId] ?? meta.defaultPos;

  const otherPlaced = getPlacedSceneItems(nextState).filter((p) => p.itemId !== itemId);
  const resolved = findNearestValidPosition(existingPos, itemId, otherPlaced);

  nextState = {
    ...nextState,
    sceneLayout: {
      positions: {
        ...existingPositions,
        [itemId]: resolved.position,
      },
    },
  };

  return {
    state: nextState,
    ok: true,
    message: equipResult.message,
    position: resolved.position,
  };
}

export function moveItemOnScene(
  state: FarmGameState,
  itemId: PlaceableSceneItemId,
  desiredPos: ScenePosition,
  collectionOverride?: Partial<AdCollectionState> | null,
): { state: FarmGameState; ok: boolean; position: ScenePosition; zoneId: SceneZoneId } {
  const otherPlaced = getPlacedSceneItems(state, collectionOverride).filter(
    (p) => p.itemId !== itemId,
  );
  const resolved = findNearestValidPosition(desiredPos, itemId, otherPlaced);
  const existingPositions = state.sceneLayout?.positions ?? {};

  return {
    state: {
      ...state,
      sceneLayout: {
        positions: {
          ...existingPositions,
          [itemId]: resolved.position,
        },
      },
    },
    ok: true,
    position: resolved.position,
    zoneId: resolved.zoneId,
  };
}

export function removeItemFromScene(
  state: FarmGameState,
  itemId: PlaceableSceneItemId,
): { state: FarmGameState; ok: boolean; message: string } {
  const meta = PLACEABLE_SCENE_ITEMS[itemId];
  if (!meta) {
    return { state, ok: false, message: 'Dekorasyon öğesi bulunamadı.' };
  }

  // Sadece ilgili öğeyi kaldır, kayıtlı koordinatlarını (sceneLayout.positions) koru
  if (meta.source === 'artifact') {
    return unequipAdArtifact(state, itemId as AdArtifactId);
  }
  return unequipFarmerCosmetic(state, itemId);
}

export function resetAllScenePositions(state: FarmGameState): FarmGameState {
  return {
    ...state,
    sceneLayout: {
      positions: {},
    },
  };
}
