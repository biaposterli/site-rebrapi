// Abertura animada: toca sempre que alguém abre o site (não ao navegar entre as páginas).
// A rede nasce em Brasília e se espalha pelo Brasil, fotos surgem nas regiões, tudo se recolhe no selo
// e uma cortina com borda em onda sobe revelando o site, que carregou por trás.
// Tem "Pular abertura" (e a tecla Esc). Não toca quando o aparelho pede menos movimento.
(function () {
  var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  if ((mq && mq.matches) || !document.body || !window.requestAnimationFrame || !Element.prototype.animate) return;

  var BR = [[0.35,0.0169],[0.3083,0.0494],[0.2847,0.0523],[0.2639,0.0452],[0.2431,0.0537],[0.2361,0.0607],[0.2361,0.0749],[0.2431,0.0876],[0.2458,0.113],[0.2361,0.1229],[0.2139,0.1215],[0.1875,0.1003],[0.1736,0.1003],[0.15,0.1073],[0.1236,0.1243],[0.1153,0.1384],[0.1236,0.1653],[0.1097,0.1836],[0.1097,0.1921],[0.1264,0.2232],[0.1208,0.2486],[0.1167,0.2542],[0.1111,0.25],[0.0931,0.2514],[0.0792,0.2627],[0.0472,0.274],[0.0389,0.2853],[0.0361,0.3065],[0.0208,0.3263],[0.0167,0.3489],[0.0444,0.3955],[0.0722,0.4124],[0.0958,0.4138],[0.1,0.4294],[0.1097,0.4364],[0.125,0.4407],[0.1653,0.4379],[0.2139,0.411],[0.2208,0.4435],[0.2389,0.459],[0.2792,0.476],[0.3125,0.4986],[0.3389,0.5028],[0.3417,0.5198],[0.3361,0.5381],[0.3417,0.5508],[0.3556,0.5593],[0.3778,0.5621],[0.3875,0.5833],[0.4028,0.596],[0.3917,0.6412],[0.3917,0.6638],[0.4014,0.6992],[0.4403,0.7119],[0.4653,0.7486],[0.4847,0.7585],[0.4958,0.7895],[0.4958,0.8023],[0.4875,0.8136],[0.4681,0.822],[0.4375,0.8475],[0.4153,0.8898],[0.4208,0.8969],[0.4792,0.928],[0.4944,0.959],[0.5153,0.9802],[0.5264,0.9816],[0.5458,0.9703],[0.6111,0.8715],[0.6306,0.8347],[0.6458,0.791],[0.6653,0.7669],[0.7333,0.7331],[0.7847,0.7274],[0.8111,0.7076],[0.8292,0.6568],[0.8625,0.5904],[0.8681,0.5014],[0.9042,0.4421],[0.9639,0.3701],[0.9722,0.3489],[0.9736,0.3263],[0.9625,0.2938],[0.9472,0.274],[0.9097,0.2698],[0.85,0.226],[0.8208,0.2189],[0.75,0.2133],[0.7278,0.2316],[0.7194,0.2246],[0.7236,0.1963],[0.7153,0.1836],[0.6625,0.1709],[0.6028,0.1412],[0.6,0.1144],[0.5611,0.0466],[0.5403,0.0508],[0.5194,0.0833],[0.5111,0.089],[0.4639,0.0862],[0.4514,0.0904],[0.4389,0.1059],[0.4042,0.1045],[0.3819,0.1102],[0.3722,0.0975],[0.3778,0.065],[0.375,0.0438],[0.3625,0.024]], ASP = 1.0169, BSB = [0.66, 0.54];
  var BASE = "assets/img/abertura/";
  var SOBE = 2580, ESPERA_MAX = 4500; // a cortina sobe aos 2,6 s, ou quando o site estiver pronto (no máximo 4,5 s)
  var FOTOS = [["foto-1", .36, .2], ["foto-2", .86, .3], ["foto-3", .73, .69], ["foto-4", .53, .88]];

  var vin = document.createElement("div");
  vin.className = "abertura";
  vin.innerHTML =
    '<canvas aria-hidden="true"></canvas>' +
    FOTOS.map(function (f) { return '<div class="abertura-bolha" aria-hidden="true"><img alt="" src="' + BASE + f[0] + '.webp"></div>'; }).join("") +
    '<div class="abertura-marca" aria-hidden="true"><div class="abertura-selo"><img alt="" src="' + BASE + 'selo.webp"></div>' +
    '<img class="abertura-nome" alt="" src="' + BASE + 'nome.webp"><p>Rede Brasileira de Parasitoses Intestinais</p></div>' +
    '<button class="abertura-pular" type="button">Pular abertura</button>' +
    '<div class="abertura-progresso" aria-hidden="true"><i></i></div>' +
    '<svg class="abertura-onda" viewBox="0 0 1440 110" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H1440 V40 C 1200 0, 960 0, 720 50 S 240 110, 0 50 Z" fill="#10232B"/><path d="M1440 40 C 1200 0, 960 0, 720 50 S 240 110, 0 50" fill="none" stroke="#8C2F2E" stroke-width="7" vector-effect="non-scaling-stroke"/></svg>';
  document.body.insertBefore(vin, document.body.firstChild);
  document.documentElement.classList.add("abertura-ativa");

  var cv = vin.querySelector("canvas"), cx = cv.getContext("2d");
  var bolhas = [].slice.call(vin.querySelectorAll(".abertura-bolha"));
  var selo = vin.querySelector(".abertura-selo"), nome = vin.querySelector(".abertura-nome"), sub = vin.querySelector(".abertura-marca p");
  var barra = vin.querySelector(".abertura-progresso i"), pular = vin.querySelector(".abertura-pular");
  var W = 0, H = 0, nos = [], arestas = [], forma = null, t0 = 0, raf = 0, saindo = false, anims = [];

  function cl(x) { return Math.min(Math.max(x, 0), 1); }
  function ease(x) { return 1 - Math.pow(1 - cl(x), 3); }
  function eio(x) { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function pop(x) { x = cl(x); var c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function dentro(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; } return c; }
  function rnd(s) { return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; }

  function montar() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var fh = Math.min(H * 0.74, W * 0.92 / ASP), fw = fh * ASP;
    forma = { x: W / 2 - fw / 2, y: H / 2 - fh / 2 };
    forma.P = BR.map(function (q) { return [forma.x + q[0] * fw, forma.y + q[1] * fh]; });
    var R = rnd(11), bs = { x: forma.x + BSB[0] * fw, y: forma.y + BSB[1] * fh };
    nos = [{ x: bs.x, y: bs.y, r: 7, cor: "#D98A82" }];
    var minD = fw / 12, k = 0;
    while (nos.length < 80 && k++ < 8000) {
      var x = forma.x + R() * fw, y = forma.y + R() * fh, perto = false;
      if (!dentro(forma.P, x, y)) continue;
      for (var i = 0; i < nos.length; i++) if (Math.hypot(nos[i].x - x, nos[i].y - y) < minD) { perto = true; break; }
      if (perto) continue;
      var q = R();
      nos.push({ x: x, y: y, r: q > .9 ? 4.6 : q > .76 ? 3.4 : 2.4, cor: q > .9 ? "#D98A82" : q > .82 ? "#7FB898" : "#F3EBE0" });
    }
    var maxd = Math.max.apply(null, nos.map(function (n) { return dist(n, bs); }));
    nos.forEach(function (n) { n.d = dist(n, bs) / maxd; });
    arestas = [];
    nos.forEach(function (a) {
      nos.filter(function (b) { return b !== a; }).sort(function (p, q) { return dist(a, p) - dist(a, q); }).slice(0, 3).forEach(function (b) {
        if (dist(a, b) > fw / 4) return;
        var p = a.d < b.d ? a : b, q = a.d < b.d ? b : a;
        if (!arestas.some(function (e) { return e.p === p && e.q === q; })) arestas.push({ p: p, q: q });
      });
    });
    var L = 0;
    forma.P.forEach(function (p, i) { var q = forma.P[(i + 1) % forma.P.length]; L += Math.hypot(q[0] - p[0], q[1] - p[1]); });
    forma.L = L;
    var tam = Math.max(56, Math.min(96, fw * .17));
    bolhas.forEach(function (el, i) {
      var alvo = { x: forma.x + FOTOS[i][1] * fw, y: forma.y + FOTOS[i][2] * fh };
      var n = nos.reduce(function (m, o) { return dist(o, alvo) < dist(m, alvo) ? o : m; });
      el.style.left = n.x + "px"; el.style.top = n.y + "px"; el.style.setProperty("--b", tam + "px");
    });
  }

  // t em ms. De 1480 a 2000 ms o mapa encolhe para o centro e some, dando lugar ao selo.
  function desenhar(t) {
    cx.clearRect(0, 0, W, H);
    var s = 1 - eio((t - 1480) / 520) * 0.72, alfa = 1 - ease((t - 1560) / 420);
    if (alfa <= 0) return;
    cx.save(); cx.translate(W / 2, H / 2); cx.scale(s, s); cx.translate(-W / 2, -H / 2);
    var pc = ease((t - 120) / 1200);
    if (pc > 0) {
      cx.globalAlpha = alfa; cx.strokeStyle = "rgba(127,184,152,.7)"; cx.lineWidth = 2.2 / s; cx.lineJoin = "round";
      cx.setLineDash([forma.L * pc, forma.L]); cx.beginPath();
      forma.P.forEach(function (p, i) { if (i) cx.lineTo(p[0], p[1]); else cx.moveTo(p[0], p[1]); });
      cx.closePath(); cx.stroke(); cx.setLineDash([]);
      cx.fillStyle = "rgba(243,235,224," + (.04 * pc) + ")"; cx.fill();
    }
    arestas.forEach(function (e) {
      var pe = ease((t - e.q.d * 1100) / 320); if (pe <= 0) return;
      cx.globalAlpha = alfa; cx.strokeStyle = "rgba(243,235,224,.34)"; cx.lineWidth = 1.3 / s;
      cx.beginPath(); cx.moveTo(e.p.x, e.p.y); cx.lineTo(e.p.x + (e.q.x - e.p.x) * pe, e.p.y + (e.q.y - e.p.y) * pe); cx.stroke();
    });
    nos.forEach(function (n, i) {
      var k = pop((t - n.d * 1100) / 280); if (k <= 0) return;
      cx.fillStyle = n.cor; cx.globalAlpha = alfa * .95;
      cx.beginPath(); cx.arc(n.x, n.y, Math.max(0, n.r * k / Math.sqrt(s)), 0, 7); cx.fill();
      if (i === 0 && t < 1400) {
        var q = ease(t / 900); cx.globalAlpha = alfa * .55 * (1 - q); cx.strokeStyle = "#D98A82"; cx.lineWidth = 2;
        cx.beginPath(); cx.arc(n.x, n.y, 7 + q * 80, 0, 7); cx.stroke();
      }
    });
    cx.restore();
  }

  function sitePronto() { return !!document.querySelector("#app .pagina"); }
  function quadro(agora) {
    var t = agora - t0;
    desenhar(t);
    barra.style.transform = "scaleX(" + cl(t / SOBE) + ")";
    if (!saindo && t >= SOBE && (sitePronto() || t >= ESPERA_MAX)) revelar(false);
    raf = requestAnimationFrame(quadro);
  }
  function anima(el, k, o) { o.fill = o.fill || "both"; var a = el.animate(k, o); anims.push(a); return a; }

  function revelar(rapido) {
    if (saindo) return;
    saindo = true;
    var dur = rapido ? 400 : 650;
    var a = vin.animate([{ transform: "translateY(0)" }, { transform: "translateY(calc(-100% - 120px))" }], { duration: dur, easing: "cubic-bezier(.7,0,.25,1)", fill: "forwards" });
    document.documentElement.classList.remove("abertura-ativa");
    var app = document.getElementById("app");
    if (app) app.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: dur * .4, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    a.onfinish = terminar;
  }
  function terminar() {
    cancelAnimationFrame(raf);
    anims.forEach(function (x) { x.cancel(); });
    removeEventListener("keydown", tecla); removeEventListener("resize", redimensionar);
    vin.remove();
    document.documentElement.classList.remove("abertura-ativa");
  }
  function tecla(e) { if (e.key === "Escape") revelar(true); }
  function redimensionar() { if (!saindo) montar(); }

  pular.addEventListener("click", function () { revelar(true); });
  addEventListener("keydown", tecla);
  addEventListener("resize", redimensionar);

  montar();
  t0 = performance.now();
  raf = requestAnimationFrame(quadro);
  var mola = "cubic-bezier(.2,.9,.25,1.2)";
  bolhas.forEach(function (b, i) {
    var dx = W / 2 - parseFloat(b.style.left), dy = H / 2 - parseFloat(b.style.top);
    anima(b, [
      { opacity: 0, transform: "translate(-50%,-50%) scale(.2)", offset: 0 },
      { opacity: 0, transform: "translate(-50%,-50%) scale(.2)", offset: (600 + i * 130) / 2000 },
      { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: (980 + i * 130) / 2000 },
      { opacity: 1, transform: "translate(-50%,-50%) scale(1)", offset: .74 },
      { opacity: 0, transform: "translate(calc(-50% + " + dx + "px),calc(-50% + " + dy + "px)) scale(.3)", offset: 1 }
    ], { duration: 2000, easing: "ease-in-out" });
  });
  anima(selo, [{ opacity: 0, transform: "scale(.4) rotate(-60deg)" }, { opacity: 1, transform: "none" }], { duration: 450, delay: 1640, easing: mola });
  anima(nome, [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 1860, easing: "cubic-bezier(.2,.8,.2,1)" });
  anima(sub, [{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 2020 });
})();
