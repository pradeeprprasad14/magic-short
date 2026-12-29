/* Magic Sorting Garden - Progress & LocalStorage Manager */
(function (GG) {
  const STORAGE_KEY = 'magic_sorting_garden_save_v1';

  const DEFAULT_SETTINGS = {
    language: 'en',
    music: true,
    sfx: true,
    voice: true,
    voiceName: '',
    labels: true,
    shadows: true,
    soundMuted: false
  };

  const GARDEN_STAGES = [
    { minStars: 0,  id: 'meadow',    icon: '🌼', name: 'Sprout Meadow' },
    { minStars: 3,  id: 'flowers',   icon: '🌷', name: 'Blooming Tulip Patch' },
    { minStars: 6,  id: 'pond',      icon: '💧', name: 'Sparkling Lily Pond' },
    { minStars: 10, id: 'lanterns',  icon: '🏮', name: 'Lantern Bridge Garden' },
    { minStars: 15, id: 'critters',  icon: '🦋', name: 'Butterfly Haven' },
    { minStars: 21, id: 'rainbow',   icon: '🌈', name: 'Rainbow Overlook' },
    { minStars: 27, id: 'fireflies', icon: '✨', name: 'Magic Firefly Ring' },
    { minStars: 33, id: 'blossom',   icon: '🌸', name: 'Cherry Blossom Grove' },
    { minStars: 39, id: 'gazebo',    icon: '👑', name: 'Royal Golden Garden' }
  ];

  function createDefaultData() {
    return {
      version: 1,
      unlockedLevel: 1,
      levels: {}, // { [levelId]: { stars: 1..3, completed: true, bestMistakes: 0 } }
      badges: [],
      collectibles: [],
      totalCorrectSorts: 0,
      settings: Object.assign({}, DEFAULT_SETTINGS)
    };
  }

  let data = createDefaultData();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          data = Object.assign(createDefaultData(), parsed);
          data.settings = Object.assign({}, DEFAULT_SETTINGS, parsed.settings || {});
          data.levels = parsed.levels && typeof parsed.levels === 'object' ? parsed.levels : {};
          data.badges = Array.isArray(parsed.badges) ? parsed.badges : [];
          data.collectibles = Array.isArray(parsed.collectibles) ? parsed.collectibles : [];
          data.unlockedLevel = Math.max(1, Math.min(15, parseInt(parsed.unlockedLevel, 10) || 1));
        }
      }
    } catch (e) {
      data = createDefaultData();
    }
    return data;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      // Ignore storage quota / private mode issues gracefully
    }
  }

  function getTotalStars() {
    let total = 0;
    Object.keys(data.levels).forEach((id) => {
      total += Number(data.levels[id].stars || 0);
    });
    return total;
  }

  function getCompletedCount() {
    return Object.keys(data.levels).filter((id) => data.levels[id].completed).length;
  }

  function getLevelRecord(levelId) {
    return data.levels[levelId] || { stars: 0, completed: false, bestMistakes: null };
  }

  function isLevelUnlocked(levelId) {
    return levelId <= data.unlockedLevel;
  }

  function getGardenStage(starsOverride) {
    const stars = typeof starsOverride === 'number' ? starsOverride : getTotalStars();
    let stage = GARDEN_STAGES[0];
    for (let i = 0; i < GARDEN_STAGES.length; i++) {
      if (stars >= GARDEN_STAGES[i].minStars) stage = GARDEN_STAGES[i];
    }
    return stage;
  }

  function recordCorrectSort() {
    data.totalCorrectSorts = (data.totalCorrectSorts || 0) + 1;
    save();
  }

  function completeLevel(levelId, mistakes, totalLevels, collectibleId) {
    const oldStars = getTotalStars();
    const oldStage = getGardenStage(oldStars);

    let earnedStars = 1;
    if (mistakes <= 1) earnedStars = 3;
    else if (mistakes <= 3) earnedStars = 2;

    const prev = data.levels[levelId] || { stars: 0, completed: false, bestMistakes: null };
    const bestStars = Math.max(prev.stars || 0, earnedStars);
    const bestMistakes = prev.bestMistakes === null ? mistakes : Math.min(prev.bestMistakes, mistakes);

    data.levels[levelId] = {
      stars: bestStars,
      completed: true,
      bestMistakes: bestMistakes
    };

    if (levelId < totalLevels && data.unlockedLevel < levelId + 1) {
      data.unlockedLevel = levelId + 1;
    }

    let newCollectible = false;
    if (collectibleId && data.collectibles.indexOf(collectibleId) === -1) {
      data.collectibles.push(collectibleId);
      newCollectible = true;
    }

    const newBadges = evaluateBadges();
    const newTotalStars = getTotalStars();
    const newStage = getGardenStage(newTotalStars);
    const gardenUpgraded = newStage.id !== oldStage.id ? newStage : null;

    save();
    return {
      earnedStars,
      bestStars,
      totalStars: newTotalStars,
      newCollectible,
      newBadges,
      gardenUpgraded,
      isFirstCompletion: !prev.completed
    };
  }

  function evaluateBadges() {
    const badgeDefs = GG.BADGES || [];
    const totalStars = getTotalStars();
    const completedIds = Object.keys(data.levels)
      .filter((k) => data.levels[k].completed)
      .map((k) => Number(k));
    const newlyUnlocked = [];

    badgeDefs.forEach((b) => {
      if (data.badges.indexOf(b.id) !== -1) return;
      let ok = false;
      if (b.type === 'levels_any') ok = completedIds.length >= b.target;
      else if (b.type === 'stars') ok = totalStars >= b.target;
      else if (b.type === 'specific_levels') ok = b.levels.every((lv) => completedIds.indexOf(lv) !== -1);
      else if (b.type === 'all_perfect') ok = completedIds.length >= 15 && totalStars >= 45;

      if (ok) {
        data.badges.push(b.id);
        newlyUnlocked.push(b);
      }
    });

    return newlyUnlocked;
  }

  function getSettings() {
    return Object.assign({}, data.settings);
  }

  function updateSettings(partial) {
    data.settings = Object.assign({}, data.settings, partial);
    save();
    return getSettings();
  }

  function resetAll() {
    const keepSettings = Object.assign({}, data.settings);
    data = createDefaultData();
    data.settings = keepSettings;
    save();
    return data;
  }

  function getNextPlayableLevel() {
    for (let i = 1; i <= 15; i++) {
      if (!data.levels[i] || !data.levels[i].completed) {
        return Math.min(i, data.unlockedLevel);
      }
    }
    return 15;
  }

  load();

  GG.Progress = {
    GARDEN_STAGES,
    load,
    save,
    getData: () => data,
    getTotalStars,
    getCompletedCount,
    getLevelRecord,
    isLevelUnlocked,
    getGardenStage,
    recordCorrectSort,
    completeLevel,
    getSettings,
    updateSettings,
    resetAll,
    getNextPlayableLevel,
    hasBadge: (id) => data.badges.indexOf(id) !== -1,
    hasCollectible: (id) => data.collectibles.indexOf(id) !== -1
  };
})(window.GardenGame = window.GardenGame || {});
