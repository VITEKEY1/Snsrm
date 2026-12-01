import {
  AdArtifactDefinition,
  AdArtifactId,
  AdArtifactSlot,
  AdArtifactViewModel,
  AdCollectionState,
  EconomyActionResult,
  FarmGameState,
} from '../types/game';

export const MAX_EQUIPPED_LANDMARK_ARTIFACTS = 6;

export const AD_ARTIFACT_LIST: AdArtifactDefinition[] = [
  {
    id: 'artifact_nostalgic_sign',
    slot: 'sign',
    name: 'Nostaljik Çiftlik Tabelası',
    description:
      'Oymalı ceviz çerçevesi, pirinç köşe perçinleri ve emaye plakasıyla çiftlik girişini süsleyen özel tabela.',
    requiredAds: 3,
    slotLabel: 'Özel Tabela',
  },
  {
    id: 'artifact_stone_fountain',
    slot: 'landmark',
    name: 'Taş Avlu Çeşmesi',
    description:
      'Yontma kır taşından oluklu, bakır lülesinden berrak su akan huzurlu geleneksel avlu çeşmesi.',
    requiredAds: 10,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_red_tractor',
    slot: 'landmark',
    name: 'Klasik Kırmızı Traktör',
    description:
      'Parlak kırmızı kaportası, dev arka tekerlekleri ve sıcak farıyla avluda gururla sergilenen klasik traktör.',
    requiredAds: 20,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_wooden_windmill',
    slot: 'landmark',
    name: 'Ahşap Değirmen',
    description:
      'Taş temelli gövdesi ve yelkenli kanatlarıyla rüzgarda yavaşça dönen el işçiliği ahşap değirmen.',
    requiredAds: 35,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_bereket_manor',
    slot: 'estate',
    name: 'Bereket Konağı',
    description:
      'Geniş verandalı, kemerli taş avlu kapılı ve kiremit çatılı görkemli konak ile ana çiftlik panoramasını dönüştürür.',
    requiredAds: 55,
    slotLabel: 'Çiftlik Teması',
  },
  {
    id: 'artifact_flower_wheelbarrow',
    slot: 'landmark',
    name: 'Çiçekli Bahçıvan El Arabası',
    description:
      'Meşe tekerlekli el arabasında rengarenk gelincikler, lavantalar ve kadife çiçekleriyle küçük ama sıcak bahçe köşesi.',
    requiredAds: 70,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_hay_wagon',
    slot: 'landmark',
    name: 'Saman Yüklü Hasat Arabası',
    description:
      'Demir çemberli ahşap tekerlekleri ve altın sarısı saman balyalarıyla yüklü nostaljik çiftlik yük arabası.',
    requiredAds: 85,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_courtyard_gazebo',
    slot: 'landmark',
    name: 'Avlu Çardağı ve Şenlik Işıkları',
    description:
      'Sarmaşıklı ahşap gölgelik çardak; gece modunda saçaklarındaki sıcak ampullerle avluyu aydınlatır.',
    requiredAds: 100,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_cobble_path',
    slot: 'path',
    name: 'Kır Taşı Avlu Yolu',
    description:
      'Çiftlik evinden avlunun ortasına uzanan, hayvanların ve eserlerin altından geçen doğal yontma taş patika.',
    requiredAds: 115,
    slotLabel: 'Zemin Yolu',
  },
  {
    id: 'artifact_watermill_cottage',
    slot: 'landmark',
    name: 'Su Değirmeni Kulübesi',
    description:
      'Taş arkından su dökülen dönen ahşap çarkı ve kiremit çatısıyla canlı bir su değirmeni kulübesi.',
    requiredAds: 135,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_vineyard_manor',
    slot: 'estate',
    name: 'Bağ ve Zeytinlik Taş Konağı',
    description:
      'Sarmaşıklı kireçtaşı duvarları, pergole terası ve zeytin-bağ sırtlarıyla Ege esintili taş konak teması.',
    requiredAds: 150,
    slotLabel: 'Çiftlik Teması',
  },
  {
    id: 'artifact_turquoise_pickup',
    slot: 'landmark',
    name: 'Antika Turkuaz Çiftlik Kamyoneti',
    description:
      'Ahşap kasasında süt güğümleri taşıyan, yuvarlak farlı 1950’ler tarzı retro çiftlik kamyoneti.',
    requiredAds: 170,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_flower_greenhouse',
    slot: 'landmark',
    name: 'Camlı Çiçek Serası',
    description:
      'Krem ahşap çerçeveli cam sera; içinde renkli saksılar barındırır ve gece sıcak iç ışığıyla parlar.',
    requiredAds: 190,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_rooster_pumpkin_statue',
    slot: 'landmark',
    name: 'Altın Horoz ve Bostan Heykeli Seti',
    description:
      'Taş kaide üzerinde sabah güneşine bakan bronz altın horoz heykeli ve etrafında hasat bal kabakları.',
    requiredAds: 215,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_wooden_bridge_well',
    slot: 'landmark',
    name: 'Ahşap Dere Köprüsü ve Taş Kuyu',
    description:
      'Kendi taşlı küçük dere yatağı üzerindeki kemerli ahşap köprü ve yanında çıkrıklı köy kuyusu.',
    requiredAds: 240,
    slotLabel: 'Avlu Dekorasyonu',
  },
  {
    id: 'artifact_golden_valley_sign',
    slot: 'sign',
    name: 'Vadi Armalı Altın Tabela',
    description:
      'Çift başak kabartmalı, zümrüt-altın vadi armalı ve çift pirinç fenerli prestij giriş tabelası.',
    requiredAds: 270,
    slotLabel: 'Özel Tabela',
  },
  {
    id: 'artifact_golden_wheat_palace',
    slot: 'estate',
    name: 'Altın Başak Büyük Çiftlik Sarayı',
    description:
      'Saat kuleli çatısı, cam kış bahçesi ve altın başak tepeleriyle koleksiyonun en görkemli konak teması.',
    requiredAds: 300,
    slotLabel: 'Çiftlik Teması',
  },
];

export const AD_ARTIFACT_MAP: Record<AdArtifactId, AdArtifactDefinition> = AD_ARTIFACT_LIST.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AdArtifactId, AdArtifactDefinition>,
);

export const VALID_AD_ARTIFACT_IDS = new Set<AdArtifactId>(
  AD_ARTIFACT_LIST.map((item) => item.id),
);

export const MAX_AD_ARTIFACT_THRESHOLD = AD_ARTIFACT_LIST[AD_ARTIFACT_LIST.length - 1].requiredAds;

export function createInitialAdCollectionState(): AdCollectionState {
  return {
    unlockedIds: [],
    equippedSignId: null,
    equippedLandmarkId: null,
    equippedLandmarkIds: [],
    equippedEstateId: null,
    equippedPathId: null,
  };
}

export function getAdArtifactById(id: string | null | undefined): AdArtifactDefinition | null {
  if (!id || !VALID_AD_ARTIFACT_IDS.has(id as AdArtifactId)) {
    return null;
  }
  return AD_ARTIFACT_MAP[id as AdArtifactId];
}

export function getEquippedLandmarkIds(
  collection: Partial<AdCollectionState> | undefined | null,
): AdArtifactId[] {
  if (!collection) {
    return [];
  }
  const result = new Set<AdArtifactId>();
  if (Array.isArray(collection.equippedLandmarkIds)) {
    for (const id of collection.equippedLandmarkIds) {
      const def = getAdArtifactById(id);
      if (def && def.slot === 'landmark') {
        result.add(def.id);
      }
    }
  }
  if (collection.equippedLandmarkId) {
    const def = getAdArtifactById(collection.equippedLandmarkId);
    if (def && def.slot === 'landmark') {
      result.add(def.id);
    }
  }
  return Array.from(result).slice(0, MAX_EQUIPPED_LANDMARK_ARTIFACTS);
}

export function reconcileAdCollectionWithTotalWatched(
  rawCollection: Partial<AdCollectionState> | undefined,
  totalWatched: number,
): { collection: AdCollectionState; newlyUnlocked: AdArtifactDefinition[] } {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalWatched) ? totalWatched : 0));
  const prevUnlocked = new Set<AdArtifactId>();

  if (Array.isArray(rawCollection?.unlockedIds)) {
    for (const id of rawCollection.unlockedIds) {
      const def = getAdArtifactById(id);
      if (def && safeTotal >= def.requiredAds) {
        prevUnlocked.add(def.id);
      }
    }
  }

  const nextUnlocked = new Set<AdArtifactId>(prevUnlocked);
  const newlyUnlocked: AdArtifactDefinition[] = [];

  for (const def of AD_ARTIFACT_LIST) {
    if (safeTotal >= def.requiredAds && !nextUnlocked.has(def.id)) {
      nextUnlocked.add(def.id);
      newlyUnlocked.push(def);
    }
  }

  const orderedUnlocked = AD_ARTIFACT_LIST.filter((def) => nextUnlocked.has(def.id)).map(
    (def) => def.id,
  );

  const signCandidate = getAdArtifactById(rawCollection?.equippedSignId);
  const equippedSignId =
    signCandidate && signCandidate.slot === 'sign' && nextUnlocked.has(signCandidate.id)
      ? signCandidate.id
      : null;

  const landmarkSet = new Set<AdArtifactId>();
  if (Array.isArray(rawCollection?.equippedLandmarkIds)) {
    for (const rawId of rawCollection.equippedLandmarkIds) {
      const candidate = getAdArtifactById(rawId);
      if (candidate && candidate.slot === 'landmark' && nextUnlocked.has(candidate.id)) {
        landmarkSet.add(candidate.id);
      }
    }
  }
  const legacyLandmark = getAdArtifactById(rawCollection?.equippedLandmarkId);
  if (legacyLandmark && legacyLandmark.slot === 'landmark' && nextUnlocked.has(legacyLandmark.id)) {
    landmarkSet.add(legacyLandmark.id);
  }
  const equippedLandmarkIds = Array.from(landmarkSet).slice(0, MAX_EQUIPPED_LANDMARK_ARTIFACTS);
  const equippedLandmarkId =
    legacyLandmark && equippedLandmarkIds.includes(legacyLandmark.id)
      ? legacyLandmark.id
      : equippedLandmarkIds[0] ?? null;

  const estateCandidate = getAdArtifactById(rawCollection?.equippedEstateId);
  const equippedEstateId =
    estateCandidate && estateCandidate.slot === 'estate' && nextUnlocked.has(estateCandidate.id)
      ? estateCandidate.id
      : null;

  const pathCandidate = getAdArtifactById(rawCollection?.equippedPathId);
  const equippedPathId =
    pathCandidate && pathCandidate.slot === 'path' && nextUnlocked.has(pathCandidate.id)
      ? pathCandidate.id
      : null;

  return {
    collection: {
      unlockedIds: orderedUnlocked,
      equippedSignId,
      equippedLandmarkId,
      equippedLandmarkIds,
      equippedEstateId,
      equippedPathId,
    },
    newlyUnlocked,
  };
}

export function buildAdCollectionViewModels(
  rawCollection: Partial<AdCollectionState> | undefined,
  totalWatched: number,
): AdArtifactViewModel[] {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalWatched) ? totalWatched : 0));
  const { collection } = reconcileAdCollectionWithTotalWatched(rawCollection, safeTotal);
  const unlockedSet = new Set<AdArtifactId>(collection.unlockedIds);
  const equippedLandmarkSet = new Set<AdArtifactId>(getEquippedLandmarkIds(collection));

  return AD_ARTIFACT_LIST.map((definition) => {
    const unlocked = unlockedSet.has(definition.id);
    const equipped =
      (definition.slot === 'sign' && collection.equippedSignId === definition.id) ||
      (definition.slot === 'landmark' && equippedLandmarkSet.has(definition.id)) ||
      (definition.slot === 'estate' && collection.equippedEstateId === definition.id) ||
      (definition.slot === 'path' && collection.equippedPathId === definition.id);
    const progress = Math.min(definition.requiredAds, safeTotal);
    const remaining = Math.max(0, definition.requiredAds - safeTotal);
    const percent = Math.min(
      100,
      Math.round((progress / Math.max(1, definition.requiredAds)) * 100),
    );

    return {
      definition,
      unlocked,
      equipped,
      progress,
      remaining,
      percent,
    };
  });
}

export function getAdCollectionViewModels(state: FarmGameState): AdArtifactViewModel[] {
  const totalWatched = Math.max(0, Math.floor(state.adRewards?.totalWatched ?? 0));
  return buildAdCollectionViewModels(state.adRewards?.collection, totalWatched);
}

export interface NextAdArtifactProgress {
  artifact: AdArtifactDefinition;
  currentAds: number;
  requiredAds: number;
  remainingAds: number;
  percent: number;
}

export function findNextLockedAdArtifact(
  rawCollection: Partial<AdCollectionState> | undefined,
  totalWatched: number,
): NextAdArtifactProgress | null {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalWatched) ? totalWatched : 0));
  const models = buildAdCollectionViewModels(rawCollection, safeTotal);
  const nextLocked = models.find((item) => !item.unlocked);
  if (!nextLocked) {
    return null;
  }

  return {
    artifact: nextLocked.definition,
    currentAds: safeTotal,
    requiredAds: nextLocked.definition.requiredAds,
    remainingAds: nextLocked.remaining,
    percent: nextLocked.percent,
  };
}

export function getNextLockedAdArtifact(state: FarmGameState): NextAdArtifactProgress | null {
  const totalWatched = Math.max(0, Math.floor(state.adRewards?.totalWatched ?? 0));
  return findNextLockedAdArtifact(state.adRewards?.collection, totalWatched);
}

export function equipInAdCollection(
  rawCollection: Partial<AdCollectionState> | undefined,
  totalWatched: number,
  artifactId: AdArtifactId,
): { ok: boolean; collection: AdCollectionState; message: string } {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalWatched) ? totalWatched : 0));
  const { collection } = reconcileAdCollectionWithTotalWatched(rawCollection, safeTotal);
  const def = getAdArtifactById(artifactId);
  if (!def) {
    return { ok: false, collection, message: 'Çiftlik eseri bulunamadı.' };
  }

  if (!collection.unlockedIds.includes(def.id)) {
    return {
      ok: false,
      collection,
      message: `${def.name} henüz açılmadı (${safeTotal}/${def.requiredAds} reklam).`,
    };
  }

  const nextCollection: AdCollectionState = { ...collection };
  if (def.slot === 'sign') {
    nextCollection.equippedSignId = def.id;
  } else if (def.slot === 'landmark') {
    const existing = getEquippedLandmarkIds(collection);
    if (!existing.includes(def.id) && existing.length >= MAX_EQUIPPED_LANDMARK_ARTIFACTS) {
      return {
        ok: false,
        collection,
        message: `Avluda aynı anda en fazla ${MAX_EQUIPPED_LANDMARK_ARTIFACTS} dekoratif eser sergilenebilir (${existing.length}/${MAX_EQUIPPED_LANDMARK_ARTIFACTS} dolu). Yenisini eklemek için önce mevcut eserlerden birini kaldırın.`,
      };
    }
    const updated = existing.includes(def.id) ? existing : [...existing, def.id];
    nextCollection.equippedLandmarkIds = updated;
    nextCollection.equippedLandmarkId = def.id;
  } else if (def.slot === 'estate') {
    nextCollection.equippedEstateId = def.id;
  } else if (def.slot === 'path') {
    nextCollection.equippedPathId = def.id;
  }

  return {
    ok: true,
    collection: nextCollection,
    message:
      def.slot === 'estate'
        ? `${def.name} çiftlik teması etkinleştirildi.`
        : def.slot === 'path'
          ? `${def.name} avlu zeminine döşendi.`
          : `${def.name} çiftlik sahnesine yerleştirildi.`,
  };
}

export function unequipInAdCollection(
  rawCollection: Partial<AdCollectionState> | undefined,
  totalWatched: number,
  target: AdArtifactSlot | AdArtifactId,
): { ok: boolean; collection: AdCollectionState; message: string } {
  const safeTotal = Math.max(0, Math.floor(Number.isFinite(totalWatched) ? totalWatched : 0));
  const { collection } = reconcileAdCollectionWithTotalWatched(rawCollection, safeTotal);

  const nextCollection: AdCollectionState = { ...collection };
  let message = 'Eser sergiden kaldırıldı.';

  const targetArtifact = getAdArtifactById(target);
  if (targetArtifact) {
    if (targetArtifact.slot === 'sign') {
      nextCollection.equippedSignId = null;
      message = 'Varsayılan çiftlik tabelasına dönüldü.';
    } else if (targetArtifact.slot === 'estate') {
      nextCollection.equippedEstateId = null;
      message = 'Varsayılan çiftlik görünümüne dönüldü.';
    } else if (targetArtifact.slot === 'path') {
      nextCollection.equippedPathId = null;
      message = 'Doğal avlu zeminine dönüldü.';
    } else {
      const remaining = getEquippedLandmarkIds(collection).filter(
        (id) => id !== targetArtifact.id,
      );
      nextCollection.equippedLandmarkIds = remaining;
      nextCollection.equippedLandmarkId = remaining[0] ?? null;
      message = `${targetArtifact.name} çiftlik sahnesinden kaldırıldı.`;
    }
    return {
      ok: true,
      collection: nextCollection,
      message,
    };
  }

  if (target === 'sign') {
    nextCollection.equippedSignId = null;
    message = 'Varsayılan çiftlik tabelasına dönüldü.';
  } else if (target === 'landmark') {
    nextCollection.equippedLandmarkIds = [];
    nextCollection.equippedLandmarkId = null;
    message = 'Avlu eserleri kaldırıldı.';
  } else if (target === 'estate') {
    nextCollection.equippedEstateId = null;
    message = 'Varsayılan çiftlik görünümüne dönüldü.';
  } else if (target === 'path') {
    nextCollection.equippedPathId = null;
    message = 'Doğal avlu zeminine dönüldü.';
  }

  return {
    ok: true,
    collection: nextCollection,
    message,
  };
}

export function equipAdArtifact(
  state: FarmGameState,
  artifactId: AdArtifactId,
): EconomyActionResult {
  const totalWatched = Math.max(0, Math.floor(state.adRewards?.totalWatched ?? 0));
  const res = equipInAdCollection(state.adRewards?.collection, totalWatched, artifactId);
  if (!res.ok) {
    return { state, ok: false, message: res.message };
  }

  return {
    state: {
      ...state,
      adRewards: {
        dateKey: state.adRewards?.dateKey ?? '',
        watchedToday: state.adRewards?.watchedToday ?? 0,
        lastWatchedAt: state.adRewards?.lastWatchedAt ?? null,
        totalWatched,
        totalGoldEarned: state.adRewards?.totalGoldEarned ?? 0,
        claimedCallbackIds: state.adRewards?.claimedCallbackIds ?? [],
        collection: res.collection,
      },
    },
    ok: true,
    message: res.message,
  };
}

export function unequipAdArtifact(
  state: FarmGameState,
  target: AdArtifactSlot | AdArtifactId,
): EconomyActionResult {
  const totalWatched = Math.max(0, Math.floor(state.adRewards?.totalWatched ?? 0));
  const res = unequipInAdCollection(state.adRewards?.collection, totalWatched, target);

  return {
    state: {
      ...state,
      adRewards: {
        dateKey: state.adRewards?.dateKey ?? '',
        watchedToday: state.adRewards?.watchedToday ?? 0,
        lastWatchedAt: state.adRewards?.lastWatchedAt ?? null,
        totalWatched,
        totalGoldEarned: state.adRewards?.totalGoldEarned ?? 0,
        claimedCallbackIds: state.adRewards?.claimedCallbackIds ?? [],
        collection: res.collection,
      },
    },
    ok: true,
    message: res.message,
  };
}
