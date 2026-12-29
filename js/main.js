/* Magic Sorting Garden - Application Bootstrap */
(function (GG) {
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensureThree() {
    if (window.THREE) return true;
    const fallbacks = [
      'vendor/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.147.0/three.min.js',
      'https://unpkg.com/three@0.147.0/build/three.min.js'
    ];
    for (let i = 0; i < fallbacks.length; i++) {
      try {
        await loadScript(fallbacks[i]);
        if (window.THREE) return true;
      } catch (e) {
        // try next fallback
      }
    }
    return false;
  }

  function showLoadError(msg) {
    const ls = document.getElementById('loading-screen');
    const es = document.getElementById('error-screen');
    const em = document.getElementById('error-message');
    if (ls) ls.classList.add('hidden');
    if (em && msg) em.textContent = msg;
    if (es) es.classList.remove('hidden');
    const retry = document.getElementById('btn-retry-load');
    if (retry) retry.onclick = () => window.location.reload();
  }

  async function startApp() {
    const bar = document.getElementById('loading-bar-fill');
    const status = document.getElementById('loading-status');
    if (bar) bar.style.width = '40%';

    const hasThree = await ensureThree();
    if (!hasThree) {
      showLoadError(
        'Could not load the 3D engine (Three.js). Please connect to the internet and tap Try Again, or place three.min.js inside a vendor/ folder next to index.html.'
      );
      return;
    }

    // Enable proper sRGB -> Linear color management in Three.js r147 so colors stay rich (never washed-out white!)
    if (window.THREE && THREE.ColorManagement) {
      THREE.ColorManagement.legacyMode = false;
    }

    if (bar) bar.style.width = '75%';
    if (status) status.textContent = 'Planting trees & inviting Bunny...';

    const wrap = document.getElementById('game-canvas-wrap');
    let ui = null;

    try {
      const engine = GG.createEngine(wrap, {
        onLevelStarted(levelDef) {
          if (!ui) return;
          const msg = GG.I18n ? GG.I18n.levelInstruction(levelDef) : levelDef.instruction;
          ui.showBunnyMessage(msg, '', false, 6800);
        },
        onObjectTag(itemData) {
          if (ui) ui.setObjectTag(itemData);
        },
        onCorrect(itemData, done, total, screenPos) {
          GG.Audio.sfxCorrect();
          const praise = GG.I18n ? GG.I18n.praise() : GG.PRAISE_PHRASES[Math.floor(Math.random() * GG.PRAISE_PHRASES.length)];
          const iName = GG.I18n ? GG.I18n.itemName(itemData) : itemData.name;
          if (ui) {
            ui.updateHudProgress(done, total);
            ui.spawnFlyingStar(screenPos.x, screenPos.y);
            ui.showBunnyMessage(`${praise} ${iName}!`, 'cheer-mode', done < total ? { priority: 'low' } : false, 2600);
          }
        },
        onWrong(itemData) {
          GG.Audio.sfxWrong();
          if (ui) {
            const msg = GG.I18n ? GG.I18n.wrongMsg(itemData) : `Almost! Give it another try. ${itemData.hint}`;
            ui.showBunnyMessage(msg, 'hint-mode', { priority: 'high' }, 5800);
          }
        },
        onHint(itemData) {
          if (ui) {
            const msg = GG.I18n ? GG.I18n.hintMsg(itemData) : `Here's a clue for the ${itemData.name}! ${itemData.hint}`;
            ui.showBunnyMessage(msg, 'hint-mode', { priority: 'high' }, 6000);
          }
        },
        onLevelComplete(levelDef, mistakes) {
          if (ui) ui.showLevelComplete(levelDef, mistakes);
        }
      });

      ui = GG.initUI(engine);
      GG.App = { engine, ui };
      GG.Audio.tryAutoStart();
      ui.finishLoading();
    } catch (err) {
      console.error(err);
      showLoadError('Oops! Your browser had trouble starting 3D WebGL graphics. Please try Chrome, Edge, Safari, or Firefox with WebGL enabled.');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
  } else {
    startApp();
  }
})(window.GardenGame = window.GardenGame || {});
