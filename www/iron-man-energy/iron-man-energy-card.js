/**
 * Iron Man Energy Flow Card for Home Assistant
 * Place this file in: config/www/iron-man-energy/iron-man-energy-card.js
 * Then add resource: /local/iron-man-energy/iron-man-energy-card.js (type: module)
 */
(function () {
  'use strict';

  const VERSION = '1.0.0';

  const CSS = `
    :host { display: block; }

    .card {
      background: linear-gradient(160deg, #0c0c12 0%, #111827 55%, #0c0c12 100%);
      border: 1px solid rgba(192,57,43,0.35);
      border-radius: 14px;
      padding: 16px 16px 14px;
      position: relative;
      overflow: hidden;
      font-family: 'Roboto Mono', 'Courier New', monospace;
      box-shadow:
        0 0 30px rgba(192,57,43,0.12),
        inset 0 0 60px rgba(0,0,0,0.4);
    }

    /* scan-lines */
    .card::before {
      content: '';
      position: absolute; inset: 0;
      background: repeating-linear-gradient(
        0deg, transparent, transparent 3px,
        rgba(192,57,43,0.018) 3px, rgba(192,57,43,0.018) 4px
      );
      pointer-events: none; z-index: 0;
    }

    /* diagonal corner glows */
    .card::after {
      content: '';
      position: absolute; inset: 0;
      background:
        linear-gradient(135deg, rgba(192,57,43,0.12) 0%, transparent 18%),
        linear-gradient(315deg, rgba(192,57,43,0.08) 0%, transparent 18%);
      pointer-events: none; z-index: 0;
    }

    .content { position: relative; z-index: 1; }

    /* ── corner brackets ── */
    .corner {
      position: absolute; width: 18px; height: 18px;
      z-index: 2;
    }
    .corner.tl { top:8px;  left:8px;  border-top:2px solid #c0392b; border-left:2px solid #c0392b; }
    .corner.tr { top:8px;  right:8px; border-top:2px solid #c0392b; border-right:2px solid #c0392b; }
    .corner.bl { bottom:8px; left:8px;  border-bottom:2px solid #c0392b; border-left:2px solid #c0392b; }
    .corner.br { bottom:8px; right:8px; border-bottom:2px solid #c0392b; border-right:2px solid #c0392b; }

    /* ── header ── */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 10px;
      margin-bottom: 4px;
      border-bottom: 1px solid rgba(192,57,43,0.3);
    }

    .title {
      color: #f39c12;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
    }

    .status {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 8px;
      color: #2ecc71;
      letter-spacing: 2px;
    }

    .dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #2ecc71;
      box-shadow: 0 0 8px #2ecc71;
      animation: blink 2.5s ease-in-out infinite;
    }

    @keyframes blink {
      0%,100% { opacity:1; box-shadow: 0 0 8px #2ecc71; }
      50%      { opacity:.4; box-shadow: 0 0 3px #2ecc71; }
    }

    /* ── canvas ── */
    canvas {
      width: 100%;
      display: block;
    }

    /* ── stat row ── */
    .stats {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 6px;
      margin-top: 10px;
    }

    .stat {
      background: rgba(192,57,43,0.07);
      border: 1px solid rgba(192,57,43,0.2);
      border-radius: 8px;
      padding: 7px 6px 5px;
      text-align: center;
    }

    .s-label {
      font-size: 7px;
      color: #7f8c8d;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin-bottom: 3px;
    }

    .s-value {
      font-size: 15px;
      font-weight: 700;
      color: #f39c12;
      line-height: 1;
    }

    .s-value.red   { color: #e74c3c; }
    .s-value.green { color: #2ecc71; }

    .unit {
      font-size: 9px;
      color: #95a5a6;
      margin-left: 1px;
    }

    /* ── production bar ── */
    .today-row {
      display: flex;
      justify-content: space-between;
      margin-top: 10px;
      margin-bottom: 4px;
    }

    .today-label {
      font-size: 8px;
      color: #7f8c8d;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }

    .today-val {
      font-size: 8px;
      font-weight: 700;
      color: #f39c12;
      letter-spacing: 1px;
    }

    .bar-track {
      height: 5px;
      background: #1a1a2e;
      border-radius: 3px;
      overflow: hidden;
      border: 1px solid rgba(192,57,43,0.2);
    }

    .bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #c0392b, #f39c12, #f1c40f);
      border-radius: 3px;
      transition: width 0.8s ease;
      box-shadow: 0 0 10px rgba(243,156,18,0.6);
    }

    /* ── devices ── */
    .devices {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }

    .chip {
      display: flex;
      align-items: center;
      gap: 5px;
      background: rgba(30,30,50,0.8);
      border: 1px solid rgba(192,57,43,0.25);
      border-radius: 20px;
      padding: 4px 10px;
      font-size: 9px;
      color: #95a5a6;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }

    .chip.active {
      border-color: rgba(243,156,18,0.6);
      background: rgba(243,156,18,0.08);
      color: #f39c12;
      box-shadow: 0 0 8px rgba(243,156,18,0.2);
    }

    .chip-val {
      color: #f39c12;
      font-weight: 700;
      margin-left: 3px;
    }
  `;

  class IronManEnergyCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._hass = null;
      this._config = {};
      this._raf = null;
      this._time = 0;
      this._lastTs = null;
      this._ro = null;
      this._W = 0;
      this._H = 220;
      this._solar = 0;
      this._import = 0;
      this._export = 0;
      this._house = 0;
    }

    static getStubConfig() {
      return {
        solar_entity: 'sensor.solar_power',
        import_entity: 'sensor.import_power',
        export_entity: 'sensor.export_power',
        solar_today_entity: 'sensor.solar_today_kwh',
        clim_entity: 'automation.auto_clim',
        max_solar: 3500,
      };
    }

    setConfig(config) {
      if (!config.solar_entity) throw new Error('solar_entity is required');
      this._config = { title: 'STARK INDUSTRIES', max_solar: 3500, max_daily_kwh: 20, ...config };
      this._render();
    }

    set hass(hass) {
      this._hass = hass;
      this._update();
    }

    getCardSize() { return 7; }

    connectedCallback() {
      this._startLoop();
      this._ro = new ResizeObserver(() => this._sizeCanvas());
      this._ro.observe(this);
    }

    disconnectedCallback() {
      cancelAnimationFrame(this._raf);
      this._raf = null;
      if (this._ro) this._ro.disconnect();
    }

    // ── helpers ──────────────────────────────────────────────────────────
    _val(e) {
      if (!e || !this._hass?.states[e]) return 0;
      return parseFloat(this._hass.states[e].state) || 0;
    }

    _state(e) {
      if (!e || !this._hass?.states[e]) return 'unknown';
      return this._hass.states[e].state;
    }

    // ── DOM ───────────────────────────────────────────────────────────────
    _render() {
      const sr = this.shadowRoot;
      sr.innerHTML = `
        <style>${CSS}</style>
        <div class="card">
          <div class="corner tl"></div><div class="corner tr"></div>
          <div class="corner bl"></div><div class="corner br"></div>
          <div class="content">
            <div class="header">
              <span class="title">${this._config.title}</span>
              <span class="status"><span class="dot"></span>OPÉRATIONNEL</span>
            </div>
            <canvas id="c"></canvas>
            <div class="stats">
              <div class="stat">
                <div class="s-label">Solaire</div>
                <div class="s-value" id="vSolar">—<span class="unit">W</span></div>
              </div>
              <div class="stat">
                <div class="s-label">Maison</div>
                <div class="s-value" id="vHouse">—<span class="unit">W</span></div>
              </div>
              <div class="stat">
                <div class="s-label">Réseau</div>
                <div class="s-value" id="vGrid">—<span class="unit">W</span></div>
              </div>
            </div>
            <div class="today-row">
              <span class="today-label">Production aujourd'hui</span>
              <span class="today-val" id="vToday">— kWh</span>
            </div>
            <div class="bar-track"><div class="bar-fill" id="bar" style="width:0%"></div></div>
            <div class="devices" id="devices"></div>
          </div>
        </div>`;

      this._canvas = sr.getElementById('c');
      this._ctx = this._canvas.getContext('2d');
      this._sizeCanvas();
      this._startLoop();
    }

    _sizeCanvas() {
      const c = this._canvas;
      if (!c) return;
      const w = this.offsetWidth || 300;
      const dpr = window.devicePixelRatio || 1;
      c.width = w * dpr;
      c.height = this._H * dpr;
      c.style.width = w + 'px';
      c.style.height = this._H + 'px';
      this._ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this._W = w;
    }

    _update() {
      if (!this._hass || !this.shadowRoot.getElementById) return;
      const sr = this.shadowRoot;

      const solar = this._val(this._config.solar_entity);
      const imp   = this._val(this._config.import_entity);
      const exp   = this._val(this._config.export_entity);
      const today = this._val(this._config.solar_today_entity);
      const house = Math.max(0, solar + imp - exp);

      this._solar = solar; this._import = imp;
      this._export = exp;  this._house = house;

      const fmt = v => Math.round(v).toLocaleString('fr-FR');
      const el  = id => sr.getElementById(id);

      const sv = el('vSolar');
      if (sv) sv.innerHTML = fmt(solar) + '<span class="unit"> W</span>';

      const hv = el('vHouse');
      if (hv) hv.innerHTML = fmt(house) + '<span class="unit"> W</span>';

      const gv = el('vGrid');
      if (gv) {
        const importing = imp > exp;
        gv.className = 's-value ' + (importing ? 'red' : 'green');
        const arrow = importing ? '▲' : '▼';
        gv.innerHTML = arrow + ' ' + fmt(importing ? imp : exp) + '<span class="unit"> W</span>';
      }

      if (this._config.solar_today_entity) {
        const tv = el('vToday');
        if (tv) tv.textContent = today.toFixed(1) + ' kWh';
        const bar = el('bar');
        if (bar) bar.style.width = Math.min(100, (today / this._config.max_daily_kwh) * 100) + '%';
      }

      this._updateDevices();
    }

    _updateDevices() {
      const devEl = this.shadowRoot.getElementById('devices');
      if (!devEl) return;
      const parts = [];

      if (this._config.clim_entity) {
        const s = this._state(this._config.clim_entity);
        const on = s === 'on';
        const pwr = this._config.clim_power_entity
          ? ` <span class="chip-val">${Math.round(this._val(this._config.clim_power_entity))} W</span>`
          : '';
        parts.push(`<div class="chip ${on ? 'active' : ''}">❄ CLIM ${on ? 'ON' : 'OFF'}${pwr}</div>`);
      }

      devEl.innerHTML = parts.join('');
    }

    // ── animation loop ────────────────────────────────────────────────────
    _startLoop() {
      if (this._raf || !this._canvas) return;
      const tick = (ts) => {
        if (!this._raf) return;
        const dt = this._lastTs ? Math.min((ts - this._lastTs) / 1000, 0.05) : 0.016;
        this._lastTs = ts;
        this._time += dt;
        if (this._W > 0) this._draw();
        this._raf = requestAnimationFrame(tick);
      };
      this._raf = requestAnimationFrame(tick);
    }

    // ── canvas drawing ────────────────────────────────────────────────────
    _draw() {
      const ctx = this._ctx;
      const W = this._W, H = this._H;
      ctx.clearRect(0, 0, W, H);

      const solar = this._solar || 0;
      const imp   = this._import || 0;
      const exp   = this._export || 0;
      const max   = this._config.max_solar || 3500;

      // node centres
      const sX = W * 0.14, gX = W * 0.86, hX = W * 0.5;
      const topY = H * 0.40, climY = H * 0.88;

      // flows
      if (solar > 5)  this._flowH(ctx, sX, topY, hX, topY, '#f39c12', solar / max);
      if (imp > 5)    this._flowH(ctx, gX, topY, hX, topY, '#e74c3c', imp / max);
      if (exp > 5)    this._flowH(ctx, hX, topY, gX, topY, '#2ecc71', exp / max, true);
      this._flowV(ctx, hX, topY + 32, hX, climY - 20, '#9b59b6', 0.5);

      // node labels above
      this._label(ctx, sX, topY - 38, 'SOLAIRE', '#f39c12');
      this._label(ctx, hX, topY - 38, 'MAISON',  '#c0392b');
      this._label(ctx, gX, topY - 38, 'RÉSEAU',  imp > exp ? '#e74c3c' : '#2ecc71');

      // nodes
      this._nodeSolar(ctx, sX, topY, '#f39c12');
      this._nodeHouse(ctx, hX, topY, '#c0392b');
      this._nodeGrid (ctx, gX, topY, imp > exp ? '#e74c3c' : '#2ecc71');
      this._nodeClim (ctx, hX, climY, '#9b59b6');

      // watt values below nodes
      this._valLabel(ctx, sX, topY + 34, solar,             '#f39c12');
      this._valLabel(ctx, hX, topY + 38, this._house || 0,  '#c0392b');
      this._valLabel(ctx, gX, topY + 34, imp > exp ? imp : exp, imp > exp ? '#e74c3c' : '#2ecc71');
    }

    // ── flow lines with animated particles ───────────────────────────────
    _flowH(ctx, x1, y1, x2, y2, color, intensity, reverse = false) {
      const t = this._time;
      const pad = 32;
      const fx1 = Math.min(x1, x2) + pad, fx2 = Math.max(x1, x2) - pad;

      // dashed trace line
      ctx.beginPath();
      ctx.moveTo(fx1, y1);
      ctx.lineTo(fx2, y2);
      ctx.strokeStyle = color + '40';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // particles
      const n = Math.max(2, Math.round(2 + intensity * 3));
      for (let i = 0; i < n; i++) {
        let p = (t * 0.5 + i / n) % 1;
        if ((x1 > x2) !== reverse) p = 1 - p; // direction fix
        const px = fx1 + (fx2 - fx1) * p;
        const py = y1;
        this._particle(ctx, px, py, color);
      }
    }

    _flowV(ctx, x, y1, y2, color, intensity) {
      const t = this._time;
      ctx.beginPath();
      ctx.moveTo(x, y1);
      ctx.lineTo(x, y2);
      ctx.strokeStyle = color + '40';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      const n = 3;
      for (let i = 0; i < n; i++) {
        const p = (t * 0.4 + i / n) % 1;
        const py = y1 + (y2 - y1) * p;
        this._particle(ctx, x, py, color, 5);
      }
    }

    _particle(ctx, px, py, color, r = 7) {
      const g = ctx.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, color + 'dd');
      g.addColorStop(1, color + '00');
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    }

    // ── node base ─────────────────────────────────────────────────────────
    _nodeBase(ctx, x, y, r, color, rings = 0) {
      const t = this._time;

      // pulsing outer rings (arc reactor effect)
      for (let i = 0; i < rings; i++) {
        const rr = r + 9 + i * 10;
        const alpha = (Math.sin(t * 1.8 - i * 1.0) * 0.5 + 0.5) * 0.18;
        ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 1; ctx.stroke();
      }

      // glow
      const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.8);
      g.addColorStop(0, color + '33'); g.addColorStop(1, color + '00');
      ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = g; ctx.fill();

      // background circle
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#0d1117'; ctx.fill();

      // border
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();

      // inner ring
      ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = color + '44'; ctx.lineWidth = 1; ctx.stroke();
    }

    // ── individual nodes ──────────────────────────────────────────────────
    _nodeSolar(ctx, x, y, color) {
      const r = 26; this._nodeBase(ctx, x, y, r, color);
      // sun core
      ctx.beginPath(); ctx.arc(x, y, r * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      // rays
      ctx.strokeStyle = color; ctx.lineWidth = 1.8;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + this._time * 0.3;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r * 0.48, y + Math.sin(a) * r * 0.48);
        ctx.lineTo(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75);
        ctx.stroke();
      }
    }

    _nodeHouse(ctx, x, y, color) {
      const r = 30; this._nodeBase(ctx, x, y, r, color, 3);
      const s = r * 0.58;
      ctx.strokeStyle = color; ctx.lineWidth = 2;
      // roof
      ctx.beginPath();
      ctx.moveTo(x, y - s); ctx.lineTo(x - s * 0.9, y - s * 0.1); ctx.lineTo(x + s * 0.9, y - s * 0.1);
      ctx.closePath(); ctx.stroke();
      // walls
      ctx.beginPath(); ctx.rect(x - s * 0.62, y - s * 0.12, s * 1.24, s * 0.88); ctx.stroke();
      // door
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.rect(x - s * 0.18, y + s * 0.28, s * 0.36, s * 0.46); ctx.fill();
    }

    _nodeGrid(ctx, x, y, color) {
      const r = 26; this._nodeBase(ctx, x, y, r, color);
      const s = r * 0.58;
      // lightning bolt
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.2,  y - s);
      ctx.lineTo(x - s * 0.38, y + s * 0.08);
      ctx.lineTo(x + s * 0.06, y + s * 0.08);
      ctx.lineTo(x - s * 0.2,  y + s);
      ctx.lineTo(x + s * 0.38, y - s * 0.08);
      ctx.lineTo(x - s * 0.06, y - s * 0.08);
      ctx.closePath(); ctx.fill();
    }

    _nodeClim(ctx, x, y, color) {
      const r = 18; this._nodeBase(ctx, x, y, r, color);
      const s = r * 0.62;
      ctx.strokeStyle = color; ctx.lineWidth = 1.5;
      // snowflake arms
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bx = x + Math.cos(a) * s, by = y + Math.sin(a) * s;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
        // branches
        const ma = Math.PI / 3.5;
        const bl = s * 0.38;
        const mx = x + Math.cos(a) * s * 0.55, my = y + Math.sin(a) * s * 0.55;
        ctx.beginPath();
        ctx.moveTo(mx + Math.cos(a + ma) * bl, my + Math.sin(a + ma) * bl);
        ctx.lineTo(mx, my);
        ctx.lineTo(mx + Math.cos(a - ma) * bl, my + Math.sin(a - ma) * bl);
        ctx.stroke();
      }
    }

    // ── text helpers ──────────────────────────────────────────────────────
    _label(ctx, x, y, text, color) {
      ctx.font = '700 8px Roboto Mono, monospace';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y);
    }

    _valLabel(ctx, x, y, watts, color) {
      ctx.font = '700 11px Roboto Mono, monospace';
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(Math.round(watts).toLocaleString('fr-FR') + ' W', x, y);
    }
  }

  if (!customElements.get('iron-man-energy-card')) {
    customElements.define('iron-man-energy-card', IronManEnergyCard);
    console.info(
      '%c IRON-MAN-ENERGY-CARD %c v' + VERSION + ' ',
      'color:#f39c12;background:#0a0a0a;font-weight:bold;padding:2px 6px;',
      'color:#0a0a0a;background:#f39c12;padding:2px 6px;'
    );
  }
})();
