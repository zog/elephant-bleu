(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  // ---------- Simulator ----------
  const device = document.querySelector('.device');
  const timerEl = $('timer');
  const statusEl = $('status');
  const coinsEl = $('coins');
  const bars = [...$('bars').children];
  const batteryCells = [...$('battery').children];
  const drop = document.querySelector('.drop');
  const heatBtn = $('btn-heat');

  const CYCLE = 30;
  const state = {
    on: true,
    running: false,
    heat: false,
    coins: 0,
    remaining: CYCLE,
    battery: 4,
    tick: null,
  };

  const midCycleMessages = [
    'PRÉLAVAGE…',
    'BROSSAGE ROTATIF',
    'BAS DE CAISSE',
    'CIRE CHAUDE',
    'LUSTRAGE',
    'RINÇAGE FINAL',
  ];

  const endMessages = [
    'PROPRE COMME UN SOU NEUF',
    'PARFUM : LAVANDE DES ALPES',
    'MERCI DE VOTRE VISITE',
    'RECORD PERSO : 30 S DE LAVAGE',
  ];

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  const format = (s) => `00:${String(s).padStart(2, '0')}`;

  function render() {
    device.classList.toggle('off', !state.on);
    device.classList.toggle('shake', state.running);
    timerEl.textContent = format(state.remaining);
    coinsEl.textContent = state.coins;
    heatBtn.classList.toggle('active', state.heat);
    drop.classList.toggle('hot', state.heat);

    const elapsed = CYCLE - state.remaining;
    const level = state.running ? Math.min(5, 1 + Math.floor(elapsed / 6)) : 0;
    bars.forEach((bar, i) => bar.classList.toggle('on', i < level));
    batteryCells.forEach((cell, i) => cell.classList.toggle('empty', i >= state.battery));
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function stop(message) {
    clearInterval(state.tick);
    state.tick = null;
    state.running = false;
    if (message) setStatus(message);
    render();
  }

  function finishCycle() {
    stop(pick(endMessages));
    state.remaining = CYCLE;
    state.battery = Math.max(0, state.battery - 1);
    render();
  }

  function step() {
    state.remaining -= 1;
    const elapsed = CYCLE - state.remaining;
    setStatus(midCycleMessages[Math.min(midCycleMessages.length - 1, Math.floor(elapsed / 5))]);
    if (state.remaining <= 0) {
      finishCycle();
      return;
    }
    render();
  }

  function start() {
    if (!state.on) return setStatus('');
    if (state.battery === 0) return setStatus('BATTERIE À PLAT. RECHARGEZ-LA.');
    if (state.remaining === CYCLE) {
      if (state.coins < 1) return setStatus('INSÉREZ UN JETON');
      state.coins -= 1;
    }
    state.running = true;
    setStatus(state.heat ? 'EAU TIÈDE 37,2 °C' : 'EAU FROIDE. COURAGE.');
    state.tick = setInterval(step, 1000);
    render();
    return undefined;
  }

  $('btn-play').addEventListener('click', () => {
    if (state.running) {
      stop('PAUSE. QUELQU\'UN A FRAPPÉ ?');
    } else {
      start();
    }
  });

  $('btn-power').addEventListener('click', () => {
    state.on = !state.on;
    if (!state.on) {
      stop('');
      state.remaining = CYCLE;
    } else {
      setStatus(state.coins ? 'PRÊT' : 'INSÉREZ UN JETON');
    }
    render();
  });

  heatBtn.addEventListener('click', () => {
    if (!state.on) return;
    state.heat = !state.heat;
    setStatus(state.heat ? 'MODE CHAUFFE ACTIVÉ' : 'MODE CHAUFFE COUPÉ');
    render();
  });

  $('btn-coin').addEventListener('click', () => {
    state.coins += 1;
    if (state.battery === 0 && state.coins >= 3) {
      state.coins -= 3;
      state.battery = 4;
      setStatus('3 JETONS = RECHARGE. MALIN.');
    } else if (state.on && !state.running) {
      setStatus('PRÊT. APPUYEZ SUR ⏯');
    }
    render();
  });

  // ---------- Fake checkout ----------
  const modal = $('modal');
  const modalText = $('modal-text');
  const cities = ['Lyon', 'Clermont-Ferrand', 'Brive-la-Gaillarde', 'Lille', 'Perpignan', 'Quimper', 'Romorantin'];
  const excuses = [
    (city) => `Victime de son succès : tout le stock a été réservé par un seul client à ${city}. Il a pris 40 unités pour son club de rugby. Les vestiaires n'ont jamais senti aussi bon.`,
    (city) => `Notre entrepôt de ${city} a été fermé suite à une plainte du voisinage pour « bruits de lavage persistants à 6 h du matin ».`,
    (city) => `Le camion de livraison a été arrêté à ${city}. Le douanier a ouvert un carton. Il en a commandé trois.`,
    () => 'Nos ingénieurs testent encore le Programme 3 sur des volontaires. Les volontaires se font rares. Prochain réassort : printemps 2027.',
  ];

  // ---------- Pricing: Bajoule + promo code ----------
  const BASE_PRICE = 69;
  const BAJOULE_PRICE = 9.9;
  const BALOCHEUR_PRICE = 14.9;
  const PROMO_CODE = 'ARRUANAIS';
  const PROMO_RATE = 0.2;
  const euros = (n) => n.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
  const promoMsg = $('promo-msg');
  let promoApplied = false;

  function updateTotal() {
    const qty = Math.max(1, Number($('qty').value) || 1);
    const unit = BASE_PRICE
      + ($('bajoule').checked ? BAJOULE_PRICE : 0)
      + ($('balocheur').checked ? BALOCHEUR_PRICE : 0);
    const total = unit * qty * (promoApplied ? 1 - PROMO_RATE : 1);
    $('total').textContent = euros(total);
  }

  $('btn-promo').addEventListener('click', () => {
    const code = $('promo').value.trim().toUpperCase();
    promoApplied = code === PROMO_CODE;
    promoMsg.className = `promo-msg ${promoApplied ? 'ok' : 'ko'}`;
    if (promoApplied) {
      promoMsg.textContent = '✔ Code ARRUANAIS appliqué : -20 %. Bien joué.';
    } else if (code) {
      promoMsg.textContent = '✘ Code inconnu. Indice : il est écrit en gros en haut de la page.';
    } else {
      promoMsg.textContent = '';
    }
    updateTotal();
  });
  $('qty').addEventListener('input', updateTotal);
  $('bajoule').addEventListener('change', updateTotal);
  $('balocheur').addEventListener('change', updateTotal);

  $('btn-buy').addEventListener('click', () => {
    const qty = Number($('qty').value) || 1;
    let text = pick(excuses)(pick(cities));
    if (qty > 1) text += ` Et ${qty} unités ? Vous êtes combien chez vous ?`;
    if ($('bajoule').checked) text += ' Le Bajoule, lui, est en stock : très peu de clients l\'admettent.';
    if ($('balocheur').checked) text += ' Le Balocheur est en réassort : nos testeurs ont demandé une pause.';
    modalText.textContent = text;
    modal.hidden = false;
    $('modal-close').focus();
  });

  const closeModal = () => { modal.hidden = true; };
  $('modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  render();
  updateTotal();
})();
