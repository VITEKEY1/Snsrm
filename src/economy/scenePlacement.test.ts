import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { FarmHomeView } from '../components/FarmHomeView';
import { GameProvider } from '../context/GameContext';
import { STORAGE_KEY } from './config';
import { equipAdArtifact } from './adCollection';
import { computeEconomyMetrics, createInitialGameState } from './engine';
import { equipFarmerCosmetic, grantFarmerXp } from './farmerProfile';
import { AD_REWARD_CONFIG, claimRewardedAdReward } from './rewardedAds';
import {
  checkCollision,
  clampPositionToValidGround,
  getPlacedSceneItems,
  moveItemOnScene,
  PLACEABLE_SCENE_ITEMS,
  placeItemOnScene,
  removeItemFromScene,
  resetAllScenePositions,
} from './scenePlacement';
import { loadGameState, saveGameState } from '../services/storage';
import { FarmGameState } from '../types/game';

const BASE_TIME = new Date(2026, 6, 1, 10, 0, 0).getTime();

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

function createFullyUnlockedDecorState(adCount = 55): FarmGameState {
  let state = createInitialGameState(BASE_TIME);
  let dayOffset = 0;
  let inDayIndex = 0;

  for (let i = 1; i <= adCount; i++) {
    const ts =
      BASE_TIME +
      dayOffset * 86_400_000 +
      inDayIndex * (AD_REWARD_CONFIG.cooldownSeconds + 60) * 1000;
    const res = claimRewardedAdReward(state, { callbackId: `sp-ad-${i}`, timestamp: ts });
    assert.equal(res.ok, true);
    state = res.state;
    inDayIndex += 1;
    if (inDayIndex >= AD_REWARD_CONFIG.maxDailyAds) {
      dayOffset += 1;
      inDayIndex = 0;
    }
  }

  // Çiftçi seviyesini 12+ yap ki çiçek, rüzgar gülü ve taş fener açılsın
  state = grantFarmerXp(state, {
    txId: 'sp-xp-unlock',
    actionType: 'expand_farm',
    count: 90,
    timestamp: BASE_TIME,
  }).state;

  return state;
}

test('SP1. Tüm çiftlik eserleri ve dekorasyonları aynı anda aktif olabilir ve birbirini engellemez', () => {
  let state = createFullyUnlockedDecorState();

  state = placeItemOnScene(state, 'artifact_stone_fountain').state;
  state = placeItemOnScene(state, 'artifact_red_tractor').state;
  state = placeItemOnScene(state, 'artifact_wooden_windmill').state;
  state = placeItemOnScene(state, 'decor_flowers').state;
  state = placeItemOnScene(state, 'decor_windmill').state;
  state = placeItemOnScene(state, 'decor_lantern').state;
  state = equipAdArtifact(state, 'artifact_bereket_manor').state;
  state = equipAdArtifact(state, 'artifact_nostalgic_sign').state;

  const placed = getPlacedSceneItems(state);
  assert.equal(placed.length, 6);
  const placedIds = placed.map((item) => item.itemId);
  assert.ok(placedIds.includes('artifact_stone_fountain'));
  assert.ok(placedIds.includes('artifact_red_tractor'));
  assert.ok(placedIds.includes('artifact_wooden_windmill'));
  assert.ok(placedIds.includes('decor_flowers'));
  assert.ok(placedIds.includes('decor_windmill'));
  assert.ok(placedIds.includes('decor_lantern'));

  // Derinlik sıralaması (y değerine göre artan zIndex) doğrulanır
  for (let i = 1; i < placed.length; i++) {
    assert.ok(placed[i].position.y >= placed[i - 1].position.y);
    assert.ok(placed[i].zIndex >= placed[i - 1].zIndex);
  }
});

test('SP2. Gökyüzü, dağ ve sahne dışı koordinatlar geçerli zemin alanına sabitlenir', () => {
  // Dağın / gökyüzünün ortası (y=12, x=18) -> sol avlu minimum y >= 61'e sabitlenmeli
  const mountainAttempt = clampPositionToValidGround({ x: 18, y: 12 }, 'artifact_stone_fountain');
  assert.ok(mountainAttempt.position.y >= 61);
  assert.ok(mountainAttempt.position.x >= 11);

  // Sahne dışı sağ üst köşe (x=99, y=-15) -> sağ bahçe zemini içine çekilmeli
  const offscreenAttempt = clampPositionToValidGround({ x: 99, y: -15 }, 'decor_flowers');
  assert.ok(offscreenAttempt.position.x <= 89);
  assert.ok(offscreenAttempt.position.y >= 57);
  assert.ok(offscreenAttempt.position.y <= 82);

  // Alt kenardan taşma (y=98) -> max 82 ile sınırlandırılmalı
  const bottomAttempt = clampPositionToValidGround({ x: 50, y: 98 }, 'artifact_red_tractor');
  assert.equal(bottomAttempt.position.y, 82);
});

test('SP3. Çakışma önleme: Aynı noktaya konulan iki dekorasyon üst üste binmeden ayrıştırılır', () => {
  let state = createFullyUnlockedDecorState();
  state = placeItemOnScene(state, 'artifact_stone_fountain', { x: 48, y: 70 }).state;
  const fountainPos = state.sceneLayout?.positions?.artifact_stone_fountain!;

  // Aynı noktaya traktör yerleştirildiğinde çakışmasız en yakın geçerli boşluğu bulmalı
  const tractorRes = placeItemOnScene(state, 'artifact_red_tractor', { x: 48, y: 70 });
  state = tractorRes.state;
  const tractorPos = state.sceneLayout?.positions?.artifact_red_tractor!;

  // Çeşmenin konumu değişmemeli
  assert.deepEqual(state.sceneLayout?.positions?.artifact_stone_fountain, fountainPos);

  // Traktör ile çeşme çakışma eşiğini aşmamalı
  const collides = checkCollision(tractorPos, 'artifact_red_tractor', [
    { itemId: 'artifact_stone_fountain', position: fountainPos },
  ]);
  assert.equal(collides, false);
});

test('SP4. Bağımsız konum hafızası: Bir dekorasyonu taşımak veya kaldırmak diğerlerini sıfırlamaz', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let state = createFullyUnlockedDecorState();
    state = placeItemOnScene(state, 'artifact_stone_fountain', { x: 22, y: 72 }).state;
    state = placeItemOnScene(state, 'artifact_red_tractor', { x: 58, y: 74 }).state;
    state = placeItemOnScene(state, 'decor_flowers', { x: 35, y: 79 }).state;

    // Traktörü taşı; çeşme ve çiçek konumu kesinlikle değişmemeli
    const fountainBefore = state.sceneLayout?.positions?.artifact_stone_fountain;
    const flowersBefore = state.sceneLayout?.positions?.decor_flowers;
    state = moveItemOnScene(state, 'artifact_red_tractor', { x: 76, y: 66 }).state;

    assert.deepEqual(state.sceneLayout?.positions?.artifact_stone_fountain, fountainBefore);
    assert.deepEqual(state.sceneLayout?.positions?.decor_flowers, flowersBefore);
    assert.equal(state.sceneLayout?.positions?.artifact_red_tractor?.x, 76);
    assert.equal(state.sceneLayout?.positions?.artifact_red_tractor?.y, 66);

    // Çiçek süsünü kaldır: Traktör ve çeşme aktif kalır, çiçeğin kayıtlı son konumu da silinmez
    state = removeItemFromScene(state, 'decor_flowers').state;
    const activeAfterRemove = getPlacedSceneItems(state).map((i) => i.itemId);
    assert.ok(activeAfterRemove.includes('artifact_stone_fountain'));
    assert.ok(activeAfterRemove.includes('artifact_red_tractor'));
    assert.equal(activeAfterRemove.includes('decor_flowers'), false);
    assert.deepEqual(state.sceneLayout?.positions?.decor_flowers, flowersBefore);

    // Çiçeği tekrar sahneye alınca eski konumuna dönmeli
    state = placeItemOnScene(state, 'decor_flowers').state;
    assert.deepEqual(state.sceneLayout?.positions?.decor_flowers, flowersBefore);

    // Save/load sonrası tüm konumlar korunur
    saveGameState(state);
    const reloaded = loadGameState();
    assert.deepEqual(reloaded.sceneLayout?.positions?.artifact_stone_fountain, fountainBefore);
    assert.deepEqual(reloaded.sceneLayout?.positions?.artifact_red_tractor, { x: 76, y: 66 });

    // Konumları sıfırla sadece koordinatları sıfırlar, aktif öğeleri kaldırmaz
    const reset = resetAllScenePositions(reloaded);
    assert.equal(Object.keys(reset.sceneLayout?.positions ?? {}).length, 0);
    assert.equal(getPlacedSceneItems(reset).length, 3);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('SP5. Eski tek-slotlu kayıtlar göç edilir ve bozuk koordinatlar zemin sınırına düzeltilir', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let legacy = createFullyUnlockedDecorState();
    legacy = equipAdArtifact(legacy, 'artifact_stone_fountain').state;
    legacy = equipFarmerCosmetic(legacy, 'decor_flowers').state;

    // Eski tekli alanlar + bozuk dağ koordinatı yaz
    const legacyRaw = {
      ...legacy,
      farmer: {
        ...legacy.farmer!,
        equippedDecorationIds: undefined,
        equippedDecorationId: 'decor_flowers',
      },
      adRewards: {
        ...legacy.adRewards!,
        collection: {
          ...legacy.adRewards!.collection!,
          equippedLandmarkIds: undefined,
          equippedLandmarkId: 'artifact_stone_fountain',
        },
      },
      sceneLayout: {
        positions: {
          artifact_stone_fountain: { x: 5, y: 8 },
        },
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacyRaw));

    const loaded = loadGameState();
    assert.deepEqual(loaded.adRewards?.collection?.equippedLandmarkIds, ['artifact_stone_fountain']);
    assert.deepEqual(loaded.farmer?.equippedDecorationIds, ['decor_flowers']);
    const sanitizedPos = loaded.sceneLayout?.positions?.artifact_stone_fountain!;
    assert.ok(sanitizedPos.x >= 11);
    assert.ok(sanitizedPos.y >= 61);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('SP6. Birden fazla eser ve dekorasyon aynı anda FarmHomeView SSR içinde görünür ve ekonomiyi değiştirmez', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    const base = createFullyUnlockedDecorState();
    const metricsBefore = computeEconomyMetrics(base);

    let decorated = placeItemOnScene(base, 'artifact_stone_fountain', { x: 22, y: 69 }).state;
    decorated = placeItemOnScene(decorated, 'artifact_red_tractor', { x: 54, y: 72 }).state;
    decorated = placeItemOnScene(decorated, 'artifact_wooden_windmill', { x: 80, y: 62 }).state;
    decorated = placeItemOnScene(decorated, 'decor_flowers', { x: 38, y: 78 }).state;
    decorated = placeItemOnScene(decorated, 'decor_lantern', { x: 46, y: 61 }).state;

    assert.deepEqual(computeEconomyMetrics(decorated), metricsBefore);
    assert.equal(decorated.gold, base.gold);

    saveGameState(decorated);
    const html = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
    );

    assert.ok(html.includes('data-artifact-visual="artifact_stone_fountain"'));
    assert.ok(html.includes('data-artifact-visual="artifact_red_tractor"'));
    assert.ok(html.includes('data-artifact-visual="artifact_wooden_windmill"'));
    assert.ok(html.includes('data-scene-decoration="decor_flowers"'));
    assert.ok(html.includes('data-scene-decoration="decor_lantern"'));
    assert.ok(html.includes('Yerleşimi Düzenle'));
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('SP7. Yeni 8 avlu eseri ölçek ayrımı (prop/landmark), 6 obje kotası ve kaldırma sonrası konum hafızasıyla çalışır', () => {
  assert.equal(PLACEABLE_SCENE_ITEMS.artifact_flower_wheelbarrow.baseSize, 'prop');
  assert.equal(PLACEABLE_SCENE_ITEMS.artifact_rooster_pumpkin_statue.baseSize, 'prop');
  assert.equal(PLACEABLE_SCENE_ITEMS.artifact_hay_wagon.baseSize, 'landmark');
  assert.equal(PLACEABLE_SCENE_ITEMS.artifact_wooden_bridge_well.baseSize, 'landmark');

  let state = createFullyUnlockedDecorState(300);

  // 6 yeni avlu eseri sahneye konur
  state = placeItemOnScene(state, 'artifact_flower_wheelbarrow', { x: 24, y: 74 }).state;
  state = placeItemOnScene(state, 'artifact_hay_wagon', { x: 46, y: 69 }).state;
  state = placeItemOnScene(state, 'artifact_courtyard_gazebo', { x: 76, y: 62 }).state;
  state = placeItemOnScene(state, 'artifact_turquoise_pickup', { x: 60, y: 76 }).state;
  state = placeItemOnScene(state, 'artifact_flower_greenhouse', { x: 16, y: 64 }).state;
  state = placeItemOnScene(state, 'artifact_rooster_pumpkin_statue', { x: 35, y: 66 }).state;

  const wagonSaved = state.sceneLayout?.positions?.artifact_hay_wagon;
  assert.ok(wagonSaved);

  // 7. eser avlu kotası nedeniyle reddedilir, kozmetik dekorasyonlar ise bundan etkilenmez
  const blocked = placeItemOnScene(state, 'artifact_wooden_bridge_well', { x: 72, y: 78 });
  assert.equal(blocked.ok, false);
  const decorOk = placeItemOnScene(state, 'decor_flowers', { x: 38, y: 79 });
  assert.equal(decorOk.ok, true);
  state = decorOk.state;

  // Saman arabasını kaldırınca konumu saklanır, yerine dere köprüsü & taş kuyu yerleştirilebilir
  state = removeItemFromScene(state, 'artifact_hay_wagon').state;
  assert.deepEqual(state.sceneLayout?.positions?.artifact_hay_wagon, wagonSaved);

  const bridgeRes = placeItemOnScene(state, 'artifact_wooden_bridge_well', { x: 70, y: 78 });
  assert.equal(bridgeRes.ok, true);
  state = bridgeRes.state;
  assert.equal(
    getPlacedSceneItems(state).filter((i) => i.meta.source === 'artifact').length,
    6,
  );
});
