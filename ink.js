/* ============================================================
   InkCanvas — S Pen / stylus çizim modülü
   ------------------------------------------------------------
   Pointer Events tabanlı; S Pen basınç (pressure) desteği,
   coalesced events ile yüksek örnekleme (S Pen 120Hz+),
   avuç içi reddi (palm rejection) içerir.

   Vuruşlar (strokes) veri olarak saklanır:
     stroke = { type: 'pen'|'touch'|'mouse', points: [{x, y, p}] }
   Bu sayede ileride kaydetme, tekrar oynatma veya el yazısı
   tanıma (handwriting recognition) eklenebilir.
   ============================================================ */

class InkCanvas {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.strokes = [];          // tamamlanmış vuruşlar
    this.activeStroke = null;   // çizilmekte olan vuruş
    this.activePointerId = null;
    this.baseWidth = opts.baseWidth || 7;     // CSS px cinsinden temel kalınlık
    this.color = opts.color || "#1F2430";
    this.penSeen = false;       // bir kez kalem görüldüyse dokunmayı yok say
    this.dpr = 1;

    this._onDown = this._onDown.bind(this);
    this._onMove = this._onMove.bind(this);
    this._onUp = this._onUp.bind(this);
    this._onResize = this._onResize.bind(this);

    canvas.addEventListener("pointerdown", this._onDown);
    canvas.addEventListener("pointermove", this._onMove);
    canvas.addEventListener("pointerup", this._onUp);
    canvas.addEventListener("pointercancel", this._onUp);
    canvas.addEventListener("pointerleave", this._onUp);
    window.addEventListener("resize", this._onResize);

    this._onResize();
  }

  setColor(color) {
    this.color = color;
    this.redraw();
  }

  clear() {
    this.strokes = [];
    this.activeStroke = null;
    this.redraw();
  }

  undo() {
    this.strokes.pop();
    this.redraw();
  }

  get isEmpty() {
    return this.strokes.length === 0 && !this.activeStroke;
  }

  /* ---------- iç mekanizma ---------- */

  _onResize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.redraw();
  }

  // Overlay görünür olduktan sonra çağrılmalı (boyutlar oturunca)
  fit() { this._onResize(); }

  _accepts(e) {
    // Kalem her zaman kabul; kalem hiç görülmediyse dokunma/fare de kabul.
    if (e.pointerType === "pen") {
      this.penSeen = true;
      return true;
    }
    if (e.pointerType === "touch" && this.penSeen) return false; // avuç içi reddi
    return true;
  }

  _point(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      p: (e.pointerType === "pen" && e.pressure > 0) ? e.pressure : 0.5,
    };
  }

  _onDown(e) {
    if (!this._accepts(e) || this.activePointerId !== null) return;
    e.preventDefault();
    this.activePointerId = e.pointerId;
    try { this.canvas.setPointerCapture(e.pointerId); } catch {}
    this.activeStroke = { type: e.pointerType, points: [this._point(e)] };
  }

  _onMove(e) {
    if (e.pointerId !== this.activePointerId || !this.activeStroke) return;
    e.preventDefault();
    // Coalesced events: dokunma/kalem örneklemesi ekran tazelemesinden
    // hızlı olabilir; ara noktaları da al ki çizgi pürüzsüz olsun.
    // (Bazı ortamlarda boş dizi dönebilir — o zaman olayın kendisini kullan.)
    let events = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    if (!events.length) events = [e];
    const pts = this.activeStroke.points;
    const startIdx = Math.max(0, pts.length - 1);
    for (const ce of events) pts.push(this._point(ce));
    this._drawSegment(pts, startIdx);
  }

  _onUp(e) {
    if (e.pointerId !== this.activePointerId) return;
    if (this.activeStroke && this.activeStroke.points.length > 0) {
      // Tek nokta = dokunuş → nokta olarak çiz
      if (this.activeStroke.points.length === 1) this._drawDot(this.activeStroke.points[0]);
      this.strokes.push(this.activeStroke);
    }
    this.activeStroke = null;
    this.activePointerId = null;
  }

  _drawDot(pt) {
    const ctx = this.ctx;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(pt.x * this.dpr, pt.y * this.dpr, this._widthFor(pt.p) / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  _widthFor(p) {
    // Basınç 0..1 → kalınlık 0.35x..1.6x
    return this.baseWidth * (0.35 + p * 1.25) * this.dpr;
  }

  // pts[from]'dan itibaren ekleme yaparak çiz (tam yeniden çizim yok)
  _drawSegment(pts, from) {
    const ctx = this.ctx;
    ctx.strokeStyle = this.color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const d = this.dpr;
    for (let i = Math.max(1, from); i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      ctx.beginPath();
      ctx.lineWidth = this._widthFor((a.p + b.p) / 2);
      if (i === 1) {
        ctx.moveTo(a.x * d, a.y * d);
        ctx.lineTo(b.x * d, b.y * d);
      } else {
        const prev = pts[i - 2];
        const pmx = (prev.x + a.x) / 2, pmy = (prev.y + a.y) / 2;
        ctx.moveTo(pmx * d, pmy * d);
        ctx.quadraticCurveTo(a.x * d, a.y * d, mx * d, my * d);
      }
      ctx.stroke();
    }
  }

  redraw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const paint = (s) => {
      if (s.points.length === 1) this._drawDot(s.points[0]);
      else this._drawSegment(s.points, 1);
    };
    for (const s of this.strokes) paint(s);
    if (this.activeStroke) paint(this.activeStroke);
  }

  destroy() {
    this.canvas.removeEventListener("pointerdown", this._onDown);
    this.canvas.removeEventListener("pointermove", this._onMove);
    this.canvas.removeEventListener("pointerup", this._onUp);
    this.canvas.removeEventListener("pointercancel", this._onUp);
    this.canvas.removeEventListener("pointerleave", this._onUp);
    window.removeEventListener("resize", this._onResize);
  }
}
