import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { ArtifactCollectionModal } from '../components/ArtifactCollectionModal';
import { FarmHomeView } from '../components/FarmHomeView';
import { FarmerProfileView } from '../components/FarmerProfileView';
import { FreeGoldAdCard } from '../components/FreeGoldAdCard';
import { TopBar } from '../components/TopBar';
import { GameProvider } from '../context/GameContext';
import {
  AD_ARTIFACT_LIST,
  buildAdCollectionViewModels,
  equipAdArtifact,
  getAdCollectionViewModels,
  getNextLockedAdArtifact,
  MAX_AD_ARTIFACT_THRESHOLD,
  MAX_EQUIPPED_LANDMARK_ARTIFACTS,
  unequipAdArtifact,
} from './adCollection';
import {
  createDevArtifactSandboxState,
  DEV_ARTIFACT_TEST_THRESHOLDS,
  equipInDevArtifactSandbox,
  setDevSandboxAdsCount,
  unequipInDevArtifactSandbox,
} from './devArtifactSandbox';
import { FARM_ASSETS, STORAGE_KEY } from './config';
import { advanceSimulation, buyAnimal, computeEconomyMetrics, createInitialGameState } from './engine';
import { AD_REWARD_CONFIG, claimRewardedAdReward } from './rewardedAds';
import { loadGameState, saveGameState } from '../services/storage';
import { AnimalId } from '../types/game';

const BASE_TIME = new Date(2026, 5, 1, 9, 0, 0).getTime();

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

function advanceAndWatchVerifiedAds(
  initialState: ReturnType<typeof createInitialGameState>,
  count: number,
) {
  let state = initialState;
  let dayOffset = 0;
  let inDayIndex = 0;

  for (let i = 1; i <= count; i++) {
    const ts =
      BASE_TIME +
      dayOffset * 86_400_000 +
      inDayIndex * (AD_REWARD_CONFIG.cooldownSeconds + 60) * 1000;
    const res = claimRewardedAdReward(state, {
      callbackId: `verified-ad-${i}`,
      timestamp: ts,
    });
    assert.equal(res.ok, true, `Reklam #${i} başarısız olmamalıydı: ${res.message}`);
    state = res.state;

    inDayIndex += 1;
    if (inDayIndex >= AD_REWARD_CONFIG.maxDailyAds) {
      dayOffset += 1;
      inDayIndex = 0;
    }
  }

  return state;
}

test('AC1. Reklam eşikleri (3..300) yalnızca doğrulanmış reklamlarla doğru sırada açılır', () => {
  const expectedThresholds = [
    3, 10, 20, 35, 55, 70, 85, 100, 115, 135, 150, 170, 190, 215, 240, 270, 300,
  ];
  assert.deepEqual(
    AD_ARTIFACT_LIST.map((item) => item.requiredAds),
    expectedThresholds,
  );
  assert.equal(MAX_AD_ARTIFACT_THRESHOLD, 300);

  let state = createInitialGameState(BASE_TIME);
  assert.equal(getNextLockedAdArtifact(state)?.artifact.id, 'artifact_nostalgic_sign');

  // 2 reklamda henüz hiç eser açılmaz
  state = advanceAndWatchVerifiedAds(state, 2);
  assert.deepEqual(state.adRewards?.collection?.unlockedIds, []);

  // 3. reklamda Nostaljik Çiftlik Tabelası açılır
  const third = claimRewardedAdReward(state, {
    callbackId: 'verified-ad-3',
    timestamp: BASE_TIME + 2 * (AD_REWARD_CONFIG.cooldownSeconds + 60) * 1000,
  });
  assert.equal(third.ok, true);
  assert.ok(third.message.includes('Nostaljik Çiftlik Tabelası'));
  state = third.state;
  assert.deepEqual(state.adRewards?.collection?.unlockedIds, ['artifact_nostalgic_sign']);
  assert.equal(getNextLockedAdArtifact(state)?.artifact.id, 'artifact_stone_fountain');

  // Mevcut ilk 5 eşik sırayla açılır
  state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 55);
  assert.deepEqual(state.adRewards?.collection?.unlockedIds, [
    'artifact_nostalgic_sign',
    'artifact_stone_fountain',
    'artifact_red_tractor',
    'artifact_wooden_windmill',
    'artifact_bereket_manor',
  ]);
  assert.equal(getNextLockedAdArtifact(state)?.artifact.id, 'artifact_flower_wheelbarrow');

  // 150 reklamda Bağ ve Zeytinlik Taş Konağı dahil 11 eser açılır
  state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 150);
  assert.equal(state.adRewards?.collection?.unlockedIds.length, 11);
  assert.ok(state.adRewards?.collection?.unlockedIds.includes('artifact_cobble_path'));
  assert.ok(state.adRewards?.collection?.unlockedIds.includes('artifact_vineyard_manor'));
  assert.equal(getNextLockedAdArtifact(state)?.artifact.id, 'artifact_turquoise_pickup');

  // 300 reklamda tüm 17 eser eksiksiz açılır
  state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 300);
  assert.equal(state.adRewards?.collection?.unlockedIds.length, 17);
  assert.deepEqual(
    state.adRewards?.collection?.unlockedIds,
    AD_ARTIFACT_LIST.map((item) => item.id),
  );
  assert.equal(getNextLockedAdArtifact(state), null);
});

test('AC2. Slot sistemi: Birden fazla avlu eseri aynı anda aktif olabilir; tabela, avlu ve konak bağımsız yönetilir', () => {
  let state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 55);

  // Kilitli iken kuşanma reddedilir
  const lockedAttempt = equipAdArtifact(createInitialGameState(BASE_TIME), 'artifact_red_tractor');
  assert.equal(lockedAttempt.ok, false);

  // Avlu eserleri: Çeşme ve Traktör aynı anda birbirini engellemeden aktif olabilir
  state = equipAdArtifact(state, 'artifact_stone_fountain').state;
  assert.deepEqual(state.adRewards?.collection?.equippedLandmarkIds, ['artifact_stone_fountain']);

  state = equipAdArtifact(state, 'artifact_red_tractor').state;
  assert.deepEqual(state.adRewards?.collection?.equippedLandmarkIds, [
    'artifact_stone_fountain',
    'artifact_red_tractor',
  ]);

  // Tabela ve Çiftlik Teması bağımsız olarak kuşanılır
  state = equipAdArtifact(state, 'artifact_nostalgic_sign').state;
  state = equipAdArtifact(state, 'artifact_bereket_manor').state;
  assert.equal(state.adRewards?.collection?.equippedSignId, 'artifact_nostalgic_sign');
  assert.equal(state.adRewards?.collection?.equippedEstateId, 'artifact_bereket_manor');

  // ViewModel her iki aktif avlu eserini de doğru yansıtır
  const models = getAdCollectionViewModels(state);
  const equippedLandmarks = models.filter(
    (m) => m.definition.slot === 'landmark' && m.equipped,
  );
  assert.equal(equippedLandmarks.length, 2);

  // Tekil çıkarma işlemi yalnızca hedef eseri kaldırır, diğer avlu eserini korur
  state = unequipAdArtifact(state, 'artifact_stone_fountain').state;
  assert.deepEqual(state.adRewards?.collection?.equippedLandmarkIds, ['artifact_red_tractor']);
  assert.equal(state.adRewards?.collection?.equippedSignId, 'artifact_nostalgic_sign');
  assert.equal(state.adRewards?.collection?.equippedEstateId, 'artifact_bereket_manor');

  // Slot bazlı temizleme tüm avlu eserlerini kaldırabilir
  state = unequipAdArtifact(state, 'landmark').state;
  assert.deepEqual(state.adRewards?.collection?.equippedLandmarkIds, []);
  assert.equal(state.adRewards?.collection?.equippedLandmarkId, null);

  state = unequipAdArtifact(state, 'estate').state;
  assert.equal(state.adRewards?.collection?.equippedEstateId, null);
});

test('AC3. Tekrar callback (replay) ve reddedilen reklamlar koleksiyon ilerlemesini artırmaz', () => {
  let state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 2);
  const ts3 = BASE_TIME + 2 * (AD_REWARD_CONFIG.cooldownSeconds + 60) * 1000;

  // Tekrarlanan callbackId reddedilir
  const replay = claimRewardedAdReward(state, {
    callbackId: 'verified-ad-2',
    timestamp: ts3,
  });
  assert.equal(replay.ok, false);
  assert.equal(replay.state.adRewards?.totalWatched, 2);
  assert.deepEqual(replay.state.adRewards?.collection?.unlockedIds, []);

  // Geçersiz boş callbackId reddedilir
  const invalid = claimRewardedAdReward(state, {
    callbackId: '   ',
    timestamp: ts3,
  });
  assert.equal(invalid.ok, false);
  assert.equal(invalid.state.adRewards?.totalWatched, 2);
  assert.deepEqual(invalid.state.adRewards?.collection?.unlockedIds, []);

  // Cooldown dolmadan gelen çağrı reddedilir ve eşik açılmaz
  const early = claimRewardedAdReward(state, {
    callbackId: 'early-cb',
    timestamp: BASE_TIME + (AD_REWARD_CONFIG.cooldownSeconds + 65) * 1000,
  });
  assert.equal(early.ok, false);
  assert.equal(early.state.adRewards?.totalWatched, 2);
  assert.deepEqual(early.state.adRewards?.collection?.unlockedIds, []);
});

test('AC4. Eser kuşanmak oyun ekonomisini, üretimi, XP’yi, görevleri ve başarımları kesinlikle etkilemez', () => {
  let base = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 55);
  base = buyAnimal(base, AnimalId.MANISA_CHICKEN, 2, BASE_TIME + 100 * 86_400_000).state;

  const metricsBefore = computeEconomyMetrics(base);
  const simBefore = advanceSimulation(base, base.lastTickAt + 3600_000);

  let equipped = equipAdArtifact(base, 'artifact_nostalgic_sign').state;
  equipped = equipAdArtifact(equipped, 'artifact_wooden_windmill').state;
  equipped = equipAdArtifact(equipped, 'artifact_bereket_manor').state;

  assert.equal(equipped.gold, base.gold);
  assert.equal(equipped.totalGoldEarned, base.totalGoldEarned);
  assert.equal(equipped.farmer?.totalXp, base.farmer?.totalXp);
  assert.deepEqual(equipped.quests, base.quests);
  assert.deepEqual(equipped.achievements, base.achievements);
  assert.deepEqual(equipped.economyLedger, base.economyLedger);

  const metricsAfter = computeEconomyMetrics(equipped);
  assert.deepEqual(metricsAfter, metricsBefore);

  const simAfter = advanceSimulation(equipped, equipped.lastTickAt + 3600_000);
  assert.equal(simAfter.producedNow, simBefore.producedNow);
  assert.deepEqual(simAfter.state.products, simBefore.state.products);
  assert.deepEqual(simAfter.state.qualityProducts, simBefore.state.qualityProducts);
  assert.equal(simAfter.state.feedStock, simBefore.state.feedStock);
});

test('AC5. Eski kayıt uyumluluğu: collection alanı olmayan kayıtlar korunur ve toplam reklama göre eserler açılır', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    // 1) Hiç adRewards olmayan eski kayıt + 22 reklam izlenmiş ancak collection alanı olmayan kayıt
    const legacy = createInitialGameState(BASE_TIME);
    legacy.gold = 1234;
    legacy.adRewards = {
      dateKey: '2026-05-01',
      watchedToday: 2,
      lastWatchedAt: null,
      totalWatched: 22,
      totalGoldEarned: 1320,
      claimedCallbackIds: ['old-1'],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));

    const loaded = loadGameState();
    assert.equal(loaded.gold, 1234);
    assert.equal(loaded.adRewards?.totalWatched, 22);
    assert.deepEqual(loaded.adRewards?.collection?.unlockedIds, [
      'artifact_nostalgic_sign',
      'artifact_stone_fountain',
      'artifact_red_tractor',
    ]);

    // 2) Kuşanılan eserler save/load sonrası kalıcı saklanır
    let updated = equipAdArtifact(loaded, 'artifact_nostalgic_sign').state;
    updated = equipAdArtifact(updated, 'artifact_red_tractor').state;
    saveGameState(updated);

    const reloaded = loadGameState();
    assert.equal(reloaded.adRewards?.collection?.equippedSignId, 'artifact_nostalgic_sign');
    assert.equal(reloaded.adRewards?.collection?.equippedLandmarkId, 'artifact_red_tractor');

    // 3) Kilitli eseri manipüle ederek takmaya çalışan bozuk kayıt temizlenir
    const tampered = {
      ...reloaded,
      adRewards: {
        ...reloaded.adRewards!,
        totalWatched: 5,
        collection: {
          unlockedIds: ['artifact_nostalgic_sign', 'artifact_bereket_manor'],
          equippedSignId: 'artifact_nostalgic_sign',
          equippedLandmarkId: 'artifact_red_tractor',
          equippedEstateId: 'artifact_bereket_manor',
        },
      },
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tampered));

    const sanitized = loadGameState();
    assert.deepEqual(sanitized.adRewards?.collection?.unlockedIds, ['artifact_nostalgic_sign']);
    assert.equal(sanitized.adRewards?.collection?.equippedSignId, 'artifact_nostalgic_sign');
    assert.equal(sanitized.adRewards?.collection?.equippedLandmarkId, null);
    assert.equal(sanitized.adRewards?.collection?.equippedEstateId, null);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('AC6. Koleksiyon UI, Ücretsiz Altın kartı ve Çiftlik panoraması sergisi (gündüz/gece) SSR render olur', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 55);
    state = equipAdArtifact(state, 'artifact_nostalgic_sign').state;
    state = equipAdArtifact(state, 'artifact_wooden_windmill').state;
    state = equipAdArtifact(state, 'artifact_bereket_manor').state;
    state.themeMode = 'night';
    saveGameState(state);

    const profileHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmerProfileView)),
    );
    assert.ok(profileHtml.includes('Çiftlik Eserleri Koleksiyonu'));
    assert.ok(profileHtml.includes('Nostaljik Çiftlik Tabelası'));
    assert.ok(profileHtml.includes('Taş Avlu Çeşmesi'));
    assert.ok(profileHtml.includes('Klasik Kırmızı Traktör'));
    assert.ok(profileHtml.includes('Ahşap Değirmen'));
    assert.ok(profileHtml.includes('Bereket Konağı'));
    assert.ok(profileHtml.includes('Altın Başak Büyük Çiftlik Sarayı'));
    assert.ok(profileHtml.includes('5 / 17 Eser Açıldı'));

    const homeHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
    );
    assert.ok(homeHtml.includes(FARM_ASSETS.bereketManorPanorama));
    assert.ok(homeHtml.includes('data-artifact-visual="artifact_nostalgic_sign"'));
    assert.ok(homeHtml.includes('data-artifact-visual="artifact_wooden_windmill"'));
    assert.ok(homeHtml.includes('Avluda Sergilenen Çiftlik Eserleri'));
    assert.ok(homeHtml.includes('data-night-fx="true"'));

    // Yeni oyuncuda FreeGoldAdCard sonraki eser ilerlemesini gösterir
    localStorage.clear();
    const adCardHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(FreeGoldAdCard)),
    );
    assert.ok(adCardHtml.includes('Nostaljik Çiftlik Tabelası'));
    assert.ok(adCardHtml.includes('0 / 3'));
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('AC7. DevArtifactSandbox tüm eşiklerde (0..300) çalışır ve gerçek kaydı/ekonomiyi kesinlikle değiştirmez', () => {
  assert.deepEqual(
    [...DEV_ARTIFACT_TEST_THRESHOLDS],
    [0, 3, 10, 20, 35, 55, 70, 85, 100, 115, 135, 150, 170, 190, 215, 240, 270, 300],
  );

  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let realState = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 2);
    realState = buyAnimal(realState, AnimalId.MANISA_CHICKEN, 1, BASE_TIME + 5 * 86_400_000).state;
    saveGameState(realState);
    const savedJsonBefore = localStorage.getItem(STORAGE_KEY);
    const realSnapshot = structuredClone(realState);

    let sandbox = createDevArtifactSandboxState(realState);
    assert.equal(sandbox.active, true);
    assert.equal(sandbox.simulatedTotalWatched, 2);
    assert.deepEqual(sandbox.collection.unlockedIds, []);

    // Eşik 3: yalnızca Nostaljik Çiftlik Tabelası açılır
    sandbox = setDevSandboxAdsCount(sandbox, 3);
    assert.deepEqual(sandbox.collection.unlockedIds, ['artifact_nostalgic_sign']);

    // Kilitli avlu eseri henüz kuşanılmaz
    const lockedRes = equipInDevArtifactSandbox(sandbox, 'artifact_stone_fountain');
    assert.equal(lockedRes.ok, false);

    // Eşik 300: tüm 17 eser geçici olarak açılır
    sandbox = setDevSandboxAdsCount(sandbox, 300);
    assert.equal(sandbox.collection.unlockedIds.length, 17);

    sandbox = equipInDevArtifactSandbox(sandbox, 'artifact_golden_valley_sign').sandbox;
    sandbox = equipInDevArtifactSandbox(sandbox, 'artifact_cobble_path').sandbox;
    sandbox = equipInDevArtifactSandbox(sandbox, 'artifact_stone_fountain').sandbox;
    sandbox = equipInDevArtifactSandbox(sandbox, 'artifact_red_tractor').sandbox;
    sandbox = equipInDevArtifactSandbox(sandbox, 'artifact_golden_wheat_palace').sandbox;
    assert.equal(sandbox.collection.equippedSignId, 'artifact_golden_valley_sign');
    assert.equal(sandbox.collection.equippedPathId, 'artifact_cobble_path');
    assert.deepEqual(sandbox.collection.equippedLandmarkIds, [
      'artifact_stone_fountain',
      'artifact_red_tractor',
    ]);
    assert.equal(sandbox.collection.equippedEstateId, 'artifact_golden_wheat_palace');

    const sandboxModels = buildAdCollectionViewModels(
      sandbox.collection,
      sandbox.simulatedTotalWatched,
    );
    assert.equal(sandboxModels.filter((m) => m.unlocked).length, 17);
    assert.equal(
      sandboxModels.filter((m) => m.definition.slot === 'landmark' && m.equipped).length,
      2,
    );

    // Eşik 10'a düşürülünce üst eşik eserleri temizlenir ancak eşik 10 eseri (çeşme) korunur
    sandbox = setDevSandboxAdsCount(sandbox, 10);
    assert.deepEqual(sandbox.collection.unlockedIds, [
      'artifact_nostalgic_sign',
      'artifact_stone_fountain',
    ]);
    assert.equal(sandbox.collection.equippedSignId, null);
    assert.equal(sandbox.collection.equippedPathId, null);
    assert.deepEqual(sandbox.collection.equippedLandmarkIds, ['artifact_stone_fountain']);
    assert.equal(sandbox.collection.equippedEstateId, null);

    // Çıkarma ve sıfırlama
    sandbox = unequipInDevArtifactSandbox(sandbox, 'landmark').sandbox;
    assert.deepEqual(sandbox.collection.equippedLandmarkIds, []);
    sandbox = setDevSandboxAdsCount(sandbox, 0);
    assert.deepEqual(sandbox.collection.unlockedIds, []);

    // Gerçek GameState, reklam kotaları, altın, XP, görevler, başarımlar, ekonomi defteri ve localStorage %100 aynı kalır
    assert.deepEqual(realState, realSnapshot);
    assert.equal(localStorage.getItem(STORAGE_KEY), savedJsonBefore);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('AC8. Üretim ortamı koşullarında (DEV kapalıyken) DevArtifactTester bileşenleri render edilmez', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    const profileHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmerProfileView)),
    );
    const homeHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
    );

    assert.equal(profileHtml.includes('data-dev-artifact-tester'), false);
    assert.equal(profileHtml.includes('Test Modunu Aç'), false);
    assert.equal(homeHtml.includes('data-dev-artifact-banner'), false);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('AC9. Avlu sergisi 6 obje kotası: 7. avlu eseri engellenir, biri kaldırılınca eklenebilir; yol/tabela/tema kotadan bağımsızdır', () => {
  assert.equal(MAX_EQUIPPED_LANDMARK_ARTIFACTS, 6);
  let state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 300);

  const sixLandmarks = [
    'artifact_stone_fountain',
    'artifact_red_tractor',
    'artifact_wooden_windmill',
    'artifact_flower_wheelbarrow',
    'artifact_hay_wagon',
    'artifact_courtyard_gazebo',
  ] as const;

  for (const id of sixLandmarks) {
    const res = equipAdArtifact(state, id);
    assert.equal(res.ok, true);
    state = res.state;
  }
  assert.equal(state.adRewards?.collection?.equippedLandmarkIds?.length, 6);

  // 7. avlu objesi kotayı aştığı için açıklayıcı uyarıyla reddedilir
  const seventh = equipAdArtifact(state, 'artifact_watermill_cottage');
  assert.equal(seventh.ok, false);
  assert.ok(seventh.message.includes('6'));
  assert.equal(seventh.state.adRewards?.collection?.equippedLandmarkIds?.length, 6);

  // Yol, özel tabela ve ev teması 6 obje kotasından bağımsız olarak eklenebilir
  state = equipAdArtifact(state, 'artifact_cobble_path').state;
  state = equipAdArtifact(state, 'artifact_golden_valley_sign').state;
  state = equipAdArtifact(state, 'artifact_golden_wheat_palace').state;
  assert.equal(state.adRewards?.collection?.equippedPathId, 'artifact_cobble_path');
  assert.equal(state.adRewards?.collection?.equippedSignId, 'artifact_golden_valley_sign');
  assert.equal(state.adRewards?.collection?.equippedEstateId, 'artifact_golden_wheat_palace');

  // Bir obje kaldırıldığında başka bir avlu eseri sergilenebilir
  state = unequipAdArtifact(state, 'artifact_stone_fountain').state;
  const swapRes = equipAdArtifact(state, 'artifact_watermill_cottage');
  assert.equal(swapRes.ok, true);
  assert.equal(swapRes.state.adRewards?.collection?.equippedLandmarkIds?.length, 6);
  assert.ok(
    swapRes.state.adRewards?.collection?.equippedLandmarkIds?.includes(
      'artifact_watermill_cottage',
    ),
  );
});

test('AC10. Yeni yol, tabela ve konak temaları FarmHomeView SSR içinde görünür ve ekonomiyi değiştirmez', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let base = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 300);
    const metricsBefore = computeEconomyMetrics(base);

    let decorated = equipAdArtifact(base, 'artifact_cobble_path').state;
    decorated = equipAdArtifact(decorated, 'artifact_golden_valley_sign').state;
    decorated = equipAdArtifact(decorated, 'artifact_vineyard_manor').state;
    decorated = equipAdArtifact(decorated, 'artifact_flower_greenhouse').state;
    decorated = equipAdArtifact(decorated, 'artifact_wooden_bridge_well').state;

    assert.deepEqual(computeEconomyMetrics(decorated), metricsBefore);
    assert.equal(decorated.gold, base.gold);

    saveGameState(decorated);
    const vineyardHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
    );
    assert.ok(vineyardHtml.includes(FARM_ASSETS.vineyardManorPanorama));
    assert.ok(vineyardHtml.includes('data-artifact-visual="artifact_cobble_path"'));
    assert.ok(vineyardHtml.includes('data-artifact-visual="artifact_golden_valley_sign"'));
    assert.ok(vineyardHtml.includes('data-artifact-visual="artifact_flower_greenhouse"'));
    assert.ok(vineyardHtml.includes('data-artifact-visual="artifact_wooden_bridge_well"'));

    // Altın Başak Sarayı panoraması testi
    decorated = equipAdArtifact(decorated, 'artifact_golden_wheat_palace').state;
    saveGameState(decorated);
    const palaceHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(FarmHomeView)),
    );
    assert.ok(palaceHtml.includes(FARM_ASSETS.goldenWheatPalacePanorama));
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('AC11. Eski kayıtlarda totalWatched=120 ise yeni eşikler (70..115) yükleme sırasında otomatik açılır', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    const legacy = createInitialGameState(BASE_TIME);
    legacy.adRewards = {
      dateKey: '2026-06-01',
      watchedToday: 0,
      lastWatchedAt: null,
      totalWatched: 120,
      totalGoldEarned: 8000,
      claimedCallbackIds: ['legacy-ad-1'],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));

    const loaded = loadGameState();
    assert.equal(loaded.adRewards?.collection?.unlockedIds.length, 9);
    assert.ok(loaded.adRewards?.collection?.unlockedIds.includes('artifact_flower_wheelbarrow'));
    assert.ok(loaded.adRewards?.collection?.unlockedIds.includes('artifact_hay_wagon'));
    assert.ok(loaded.adRewards?.collection?.unlockedIds.includes('artifact_courtyard_gazebo'));
    assert.ok(loaded.adRewards?.collection?.unlockedIds.includes('artifact_cobble_path'));
    assert.equal(loaded.adRewards?.collection?.equippedPathId, null);
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});

test('AC12. TopBar koleksiyon ikonu ve tek dokunuşla açılan ArtifactCollectionModal mevcut reklam/koleksiyon sistemini koruyarak render olur', () => {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = createMemoryStorage();
  (globalThis as { window: { localStorage: Storage } }).window = { localStorage };

  try {
    let state = advanceAndWatchVerifiedAds(createInitialGameState(BASE_TIME), 10);
    state = equipAdArtifact(state, 'artifact_nostalgic_sign').state;
    saveGameState(state);

    const topBarHtml = renderToString(
      React.createElement(GameProvider, null, React.createElement(TopBar)),
    );
    assert.ok(topBarHtml.includes('data-testid="topbar-collection-btn"'));
    assert.ok(topBarHtml.includes('Çiftlik Eserleri Koleksiyonu (2/17)'));
    assert.ok(topBarHtml.includes('Sıradaki: Klasik Kırmızı Traktör'));
    assert.ok(topBarHtml.includes('Neşeli Çiftlik'));

    const closedModalHtml = renderToString(
      React.createElement(
        GameProvider,
        null,
        React.createElement(ArtifactCollectionModal, { open: false, onClose: () => {} }),
      ),
    );
    assert.equal(closedModalHtml, '');

    const openModalHtml = renderToString(
      React.createElement(
        GameProvider,
        null,
        React.createElement(ArtifactCollectionModal, { open: true, onClose: () => {} }),
      ),
    );
    assert.ok(openModalHtml.includes('Çiftlik Eserleri Koleksiyonu'));
    assert.ok(openModalHtml.includes('2 / 17 Eser Açıldı'));
    assert.ok(openModalHtml.includes('Sıradaki Ödül'));
    assert.ok(openModalHtml.includes('Klasik Kırmızı Traktör'));
    assert.ok(openModalHtml.includes('10 / 20 reklam'));
    assert.ok(openModalHtml.includes('Ücretsiz Altın'));
    assert.ok(openModalHtml.includes('Nostaljik Çiftlik Tabelası'));
    assert.ok(openModalHtml.includes('Taş Avlu Çeşmesi'));
    assert.ok(openModalHtml.includes('Çiftlikte Gör'));
  } finally {
    (globalThis as { window?: unknown }).window = prevWindow;
  }
});


