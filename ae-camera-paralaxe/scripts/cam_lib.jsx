// ============================================================================
// ae-camera-paralaxe :: biblioteca de camera 3D e paralaxe para After Effects (ES3)
// O run.sh desta skill junta: lib.jsx (after-effects-scripting) + este arquivo + o script.
// Tudo com keyframes editaveis (sem expressoes), nomes em portugues, nulls de controle.
// ============================================================================

// ---- aleatorio reproduzivel ----------------------------------------------------------
var _SEED = 12345;
function semente(s) { _SEED = s || 12345; }
function rnd() { _SEED = (_SEED * 1103515245 + 12345) % 2147483648; return _SEED / 2147483648; }
function rr(a, b) { return a + (b - a) * rnd(); }

// ---- camera ---------------------------------------------------------------------------------
// Zoom do AE a partir da lente em mm (filme de 36 mm medido na horizontal, padrao do AE).
function zoomDaLente(mm, compW) { return compW * mm / 36; }

// CAM = { cam, orbita, travel, zoom, C }
//   CAM TRAVEL (null 3D)  : posicao/dolly. Em repouso fica em [W/2, H/2, Z0 da cena].
//   CAM ORBITA (null 3D)  : filho do travel, gira a camera em volta do ponto de foco (rotacao X/Y/Z).
//   CAMERA                : filha da orbita, em [0,0,-zoom], sem auto-orientacao. Zoom e foco ficam nela.
// Com o rig em repouso, uma camada em z=0 aparece a 100% exatamente como na arte.
var CAM = null;
function null3D(nome, cor) {
  var n = COMP.layers.addNull(COMP.duration);
  n.name = nome; n.threeDLayer = true;
  T(n).property("ADBE Anchor Point").setValue([0, 0, 0]);
  try { n.label = cor || 9; } catch (e) {}
  return n;
}
function camRig(mm) {
  var W = COMP.width, H = COMP.height, z = zoomDaLente(mm || 35, W), C = [W / 2, H / 2, 0];
  var travel = null3D("CAM TRAVEL", 9);
  T(travel).property("ADBE Position").setValue(C);
  var orb = null3D("CAM ORBITA", 9);
  orb.parent = travel;
  T(orb).property("ADBE Position").setValue([0, 0, 0]);
  var cam = COMP.layers.addCamera("CAMERA", [W / 2, H / 2]);
  cam.autoOrient = AutoOrientType.NO_AUTO_ORIENT;
  cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(z);
  cam.parent = orb;
  T(cam).property("ADBE Position").setValue([0, 0, -z]);
  T(cam).property("ADBE Orientation").setValue([0, 0, 0]);
  CAM = { cam: cam, orbita: orb, travel: travel, zoom: z, C: C };
  return CAM;
}

// ---- keyframes com suavizacao por chave ------------------------------------------------------------
// lista: [[t, valor, easeIn%, easeOut%], ...]  (ease 0 = linear naquele lado; "hold" = segura)
function chaves(prop, lista) {
  for (var i = 0; i < lista.length; i++) prop.setValueAtTime(lista[i][0], fitDims(prop, lista[i][1]));
  var dims = 1;
  if (!prop.isSpatial && (prop.propertyValueType == PropertyValueType.ThreeD || prop.propertyValueType == PropertyValueType.TwoD)) dims = prop.value.length;
  for (var j = 0; j < lista.length; j++) {
    var k = prop.nearestKeyIndex(lista[j][0]), ei = lista[j][2], eo = lista[j][3];
    if (ei === undefined) ei = 70; if (eo === undefined) eo = ei;
    if (ei == "hold") { prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); continue; }
    prop.setInterpolationTypeAtKey(k, ei ? KeyframeInterpolationType.BEZIER : KeyframeInterpolationType.LINEAR, eo ? KeyframeInterpolationType.BEZIER : KeyframeInterpolationType.LINEAR);
    if (ei || eo) {
      var a = [], b = [];
      for (var d = 0; d < dims; d++) { a.push(new KeyframeEase(0, Math.max(ei, 0.1))); b.push(new KeyframeEase(0, Math.max(eo, 0.1))); }
      prop.setTemporalEaseAtKey(k, a, b);
    }
    if (prop.isSpatial) { try { prop.setSpatialAutoBezierAtKey(k, true); } catch (e) {} }
  }
}

// ---- profundidade --------------------------------------------------------------------------------
// Coloca uma camada num plano de profundidade sem mudar como ela aparece com a camera em repouso:
// posicao e escala sao multiplicadas por k = (zoom + z) / zoom em volta do centro.
//   z  : profundidade local (positivo = mais longe, negativo = mais perto da camera)
//   P  : ponto da tela onde ela deve aparecer em repouso (padrao: centro)
//   Z0 : profundidade da cena (cada cena fica num trecho de Z; a camera viaja de uma para a outra)
//   sobra : escala extra para a camada cobrir as bordas quando a camera se mexe (1.0 = nenhuma)
//   zoomCena : amplia a cena inteira em volta do centro (escala E deslocamento), mantendo camadas alinhadas
function planoZ(l, z, P, Z0, sobra, zoomCena) {
  l.threeDLayer = true;
  var C = CAM.C, zc = zoomCena || 1, k = (CAM.zoom + z) / CAM.zoom, p = P || [C[0], C[1]];
  T(l).property("ADBE Position").setValue([C[0] + (p[0] - C[0]) * k * zc, C[1] + (p[1] - C[1]) * k * zc, (Z0 || 0) + z]);
  var s = T(l).property("ADBE Scale").value, f = k * (sobra || 1) * zc;
  T(l).property("ADBE Scale").setValue([s[0] * f, s[1] * f, 100]);
  return l;
}
// Largura/altura visiveis num plano z (em repouso)
function visivelEm(z) { var k = (CAM.zoom + z) / CAM.zoom; return [COMP.width * k, COMP.height * k]; }

// ---- sobra de borda ------------------------------------------------------------------------------
// Quanto a camera "ve alem" da arte num plano z, dado o recuo maximo (dzBack, px) e a rotacao maxima (graus).
function sobraNecessaria(z, dzBack, rotDeg) {
  return (CAM.zoom + z + Math.max(0, dzBack)) / (CAM.zoom + z) * (1 + 0.022 * Math.abs(rotDeg || 0)) * 1.03;
}
// Estende a camada para fora da tela com espelho, sem mudar a escala: em repouso a arte fica identica e,
// quando a camera recua ou gira, a borda e continuacao espelhada da imagem, nao um buraco.
// Feito numa pre-comp 2D (Motion Tile aplicado direto numa camada 3D e ordenado errado pelo AE: a camada
// passa a ser desenhada na frente de todas). Devolve o deslocamento [dx,dy] do conteudo na pre-comp,
// para mascaras feitas depois (ex.: furo) usarem as coordenadas da imagem original + deslocamento.
// Motion Tile: 4 largura de saida %, 5 altura de saida %, 6 espelhar bordas
function estenderEspelho(l, fator, pasta) {
  var src = l.source, w0 = src.width, h0 = src.height;
  var pw = Math.ceil(w0 * fator / 2) * 2, ph = Math.ceil(h0 * fator / 2) * 2;
  var pc = app.project.items.addComp(l.name + " (sobra)", pw, ph, 1, COMP.duration, COMP.frameRate);
  pc.parentFolder = folderByName(pasta || "Paralaxe 3D precomps", true);
  var inner = pc.layers.add(src, COMP.duration);
  inner.property("ADBE Transform Group").property("ADBE Position").setValue([pw / 2, ph / 2]);
  var fx = inner.property("ADBE Effect Parade").addProperty("ADBE Tile");
  fx.name = "sobra espelhada";
  fx.property(4).setValue(Math.ceil(fator * 100) + 2); fx.property(5).setValue(Math.ceil(fator * 100) + 2); fx.property(6).setValue(1);
  var a = T(l).property("ADBE Anchor Point").value, dx = (pw - w0) / 2, dy = (ph - h0) / 2;
  l.replaceSource(pc, false);
  T(l).property("ADBE Anchor Point").setValue([a[0] + dx, a[1] + dy, 0]);
  return [dx, dy];
}
// Folga que os movimentos pedem: recuo maximo atras do repouso e rotacao maxima
function folgaDosMovimentos(movs) {
  var back = 0, rot = 0, z = 0;
  for (var i = 0; i < movs.length; i++) {
    var m = movs[i], f = m.forca === undefined ? 1 : m.forca;
    if (m.tipo == "chegada") { back = Math.max(back, 450 * f); rot = Math.max(rot, 13 * f); }
    else if (m.tipo == "push" && (m.dist || 300) < 0) back = Math.max(back, -m.dist);
    else if (m.tipo == "orbita") rot = Math.max(rot, Math.abs(m.y || 8) + Math.abs(m.x || 0));
    else if (m.tipo == "balanco") rot = Math.max(rot, (m.amp || 0.6) * 1.6);
    else if (m.tipo == "pan") back = Math.max(back, Math.abs(m.dx || 0) + Math.abs(m.dy || 0));
  }
  return { back: back, rot: rot };
}

// ---- importacao ----------------------------------------------------------------------------------
var _IMPORTADOS = {};
function importar(caminho, pasta) {
  if (_IMPORTADOS[caminho]) return _IMPORTADOS[caminho];
  var f = new File(caminho);
  if (!f.exists) throw "arquivo nao existe: " + caminho;
  var it = app.project.importFile(new ImportOptions(f));
  if (pasta) it.parentFolder = folderByName(pasta, true);
  _IMPORTADOS[caminho] = it;
  return it;
}
// Camada de imagem/video. ajuste: "cobrir" (preenche a tela), "conter", "original" (100%), numero = escala %
function camadaImagem(caminho, nome, ajuste, pasta) {
  var it = importar(caminho, pasta);
  var l = COMP.layers.add(it, COMP.duration);
  l.name = nome || it.name; l.motionBlur = false;
  var s = 100;
  if (ajuste == "cobrir") s = Math.max(COMP.width / it.width, COMP.height / it.height) * 100;
  else if (ajuste == "conter") s = Math.min(COMP.width / it.width, COMP.height / it.height) * 100;
  else if (typeof ajuste == "number") s = ajuste;
  T(l).property("ADBE Scale").setValue([s, s]);
  return l;
}

// ---- mascaras ------------------------------------------------------------------------------------
// Furo retangular (ex.: janela) para a camera atravessar: mascara invertida com borda suave.
function furo(l, x, y, w, h, suave, arred) {
  var src = l.source, sw = src ? src.width : COMP.width, sh = src ? src.height : COMP.height;
  var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
  m.name = "furo"; m.inverted = true;
  var shp = new Shape(), r = arred || 0;
  shp.vertices = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; shp.closed = true;
  m.property("ADBE Mask Shape").setValue(shp);
  m.property("ADBE Mask Feather").setValue([suave || 0, suave || 0]);
  return m;
}
function mascaraElipse(l, cx, cy, rx, ry, suave, invertida) {
  var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), k = 0.5523;
  var shp = new Shape();
  shp.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
  shp.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
  shp.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]];
  shp.closed = true;
  m.property("ADBE Mask Shape").setValue(shp);
  m.property("ADBE Mask Feather").setValue([suave || 0, suave || 0]);
  m.inverted = !!invertida;
  return m;
}

// ---- elementos prontos ---------------------------------------------------------------------------
function solido(nome, cor, w_, h_) {
  var s = COMP.layers.addSolid(hex(cor || "#000000"), nome, w_ || COMP.width, h_ || COMP.height, 1, COMP.duration);
  s.motionBlur = false; return s;
}
// Fundo em degrade radial (centro claro -> borda escura). Effect Gradient Ramp: 1 inicio, 2 cor, 3 fim, 4 cor, 5 forma
function fundoRadial(nome, corCentro, corBorda, escala) {
  var e = escala || 2.2, s = solido(nome || "fundo degrade", "#000000", Math.round(COMP.width * e), Math.round(COMP.height * e));
  var fx = s.property("ADBE Effect Parade").addProperty("ADBE Ramp");
  var w_ = s.source.width, h_ = s.source.height;
  fx.property(1).setValue([w_ / 2, h_ * 0.45]); fx.property(2).setValue(hex(corCentro));
  fx.property(3).setValue([w_ / 2 + Math.max(w_, h_) * 0.42, h_ * 0.45]); fx.property(4).setValue(hex(corBorda));
  fx.property(5).setValue(2);
  return s;
}
// Vinheta 2D por cima de tudo (nao reage a camera)
function vinheta(forca, suave) {
  var v = solido("vinheta", "#000000");
  mascaraElipse(v, COMP.width / 2, COMP.height / 2, COMP.width * 0.62, COMP.height * 0.6, suave || COMP.width * 0.45, true);
  T(v).property("ADBE Opacity").setValue(forca || 70);
  return v;
}
// Faixa escura 2D (degrade por mascara suave) atras das legendas, para leitura sobre foto clara.
// lado "base" ou "topo"; altura em px; forca = opacidade %
function faixaEscura(lado, altura, forca) {
  var W = COMP.width, H = COMP.height, h = altura || H * 0.4, l = solido("faixa escura " + (lado || "base"), "#000000");
  var m = l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), shp = new Shape(), y0 = lado == "topo" ? -200 : H - h, y1 = lado == "topo" ? h : H + 200;
  shp.vertices = [[-200, y0], [W + 200, y0], [W + 200, y1], [-200, y1]]; shp.closed = true;
  m.property("ADBE Mask Shape").setValue(shp);
  m.property("ADBE Mask Feather").setValue([0, h * 0.55]);
  T(l).property("ADBE Opacity").setValue(forca || 60);
  return l;
}
// Grao de filme (camada de ajuste 2D)
function grao(quant) {
  var a = COMP.layers.addSolid([0.5, 0.5, 0.5], "grao", COMP.width, COMP.height, 1, COMP.duration);
  a.adjustmentLayer = true;
  var fx = a.property("ADBE Effect Parade").addProperty("ADBE Noise");
  fx.property(1).setValue(quant || 4);
  // 2 = ruido colorido (desligar), 3 = recorte (LIGAR: sem ele o ruido "da a volta" e pinta azul nas
  // sombras e verde nos brancos)
  try { fx.property(2).setValue(0); fx.property(3).setValue(1); } catch (e) {}
  return a;
}
// Particulas 3D (poeira/bokeh) espalhadas entre zMin e zMax, subindo devagar. Modo de mescla: adicionar.
function particulas(n, zMin, zMax, opt) {
  opt = opt || {};
  var cor = hex(opt.cor || "#FFE7C2"), tam = opt.tam || [3, 9], sobe = opt.sobe || 25, op = opt.opacidade || [35, 85];
  var Z0 = opt.Z0 || 0, out = [];
  for (var i = 0; i < n; i++) {
    var z = rr(zMin, zMax), vis = visivelEm(z), d = rr(tam[0], tam[1]);
    var l = COMP.layers.addShape(); l.name = (opt.nome || "particula") + " " + (i + 1); l.motionBlur = false;
    ellipse(l, d, cor, [0, 0], "ponto");
    l.threeDLayer = true; l.blendingMode = BlendingMode.ADD;
    var bl = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); bl.property(1).setValue(d * (opt.desfoque || 0.8));
    var x = CAM.C[0] + rr(-0.6, 0.6) * vis[0], y = CAM.C[1] + rr(-0.6, 0.6) * vis[1];
    var dur = COMP.duration, sy = sobe * rr(0.5, 1.5) * (CAM.zoom + z) / CAM.zoom;
    chaves(T(l).property("ADBE Position"), [[0, [x, y, Z0 + z], 0], [dur, [x + rr(-20, 20), y - sy * dur, Z0 + z], 0]]);
    var o = rr(op[0], op[1]);
    chaves(T(l).property("ADBE Opacity"), [[0, 0, 0], [rr(0.3, 1.2), o, 0], [dur - 0.3, o, 0], [dur, 0, 0]]);
    try { l.shy = true; } catch (e) {}
    out.push(l);
  }
  return out;
}
// Raios de luz (god rays) quentes, mescla adicionar, respirando devagar
function raiosLuz(P, ang, cor, n, z, Z0) {
  var l = COMP.layers.addShape(); l.name = "raios de luz"; l.motionBlur = false;
  var c = hex(cor || "#FFD9A0"), k = n || 5;
  for (var i = 0; i < k; i++) rect(l, rr(30, 90), COMP.height * 1.8, 0, c, [rr(-160, 160), 0], "raio " + (i + 1));
  T(l).property("ADBE Rotate Z").setValue(ang || 25);
  l.blendingMode = BlendingMode.ADD;
  var bl = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); bl.property(1).setValue(60);
  planoZ(l, z || -50, P, Z0);
  var d = COMP.duration;
  chaves(T(l).property("ADBE Opacity"), [[0, 18, 60], [d * 0.35, 34, 60], [d * 0.7, 20, 60], [d, 30, 60]]);
  return l;
}
// Objeto escuro e desfocado passando rente a camera (transicao/primeiro plano)
function passagemFrente(t, dur, lado, Z0, cor) {
  var l = COMP.layers.addShape(); l.name = "passagem frente"; l.motionBlur = false;
  ellipse(l, COMP.height * 0.9, hex(cor || "#050403"), [0, 0], "massa");
  l.threeDLayer = true;
  var bl = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); bl.property(1).setValue(120);
  var z = -CAM.zoom * 0.55, vis = visivelEm(z), s = lado == "esq" ? -1 : 1;
  var y = CAM.C[1], x0 = CAM.C[0] + s * vis[0] * 1.1, x1 = CAM.C[0] - s * vis[0] * 1.1;
  chaves(T(l).property("ADBE Position"), [[t, [x0, y, (Z0 || 0) + z], 40], [t + (dur || 0.6), [x1, y, (Z0 || 0) + z], 40]]);
  l.inPoint = Math.max(0, t - 0.05); l.outPoint = Math.min(COMP.duration, t + (dur || 0.6) + 0.05);
  return l;
}
// Brilho (Glow) suave: 2 limiar, 3 raio, 4 intensidade
function brilho(l, raio, inten) {
  var fx = l.property("ADBE Effect Parade").addProperty("ADBE Glo2");
  try { fx.property(2).setValue(55); fx.property(3).setValue(raio || 30); fx.property(4).setValue(inten || 0.8); } catch (e) {}
  return fx;
}

// Nevoa/nuvem (Fractal Noise) num plano que a camera atravessa: cobre a troca de cena.
// Fractal Noise: 1 tipo, 2 ruido, 3 inverter, 4 contraste, 5 brilho ... Evolucao achada por nome interno.
function nevoa(zAbs, t0, t1, cor) {
  var vis = [COMP.width * 4, COMP.height * 4];
  var l = solido("nevoa", cor || "#D8D2C8", Math.round(vis[0]), Math.round(vis[1]));
  var fx = l.property("ADBE Effect Parade").addProperty("ADBE Fractal Noise");
  try { fx.property("ADBE Fractal Noise-0004").setValue(110); fx.property("ADBE Fractal Noise-0005").setValue(-25); } catch (e) {}
  try { chaves(fx.property("ADBE Fractal Noise-0023"), [[t0, 0, 0], [t1, 160, 0]]); } catch (e2) {}
  l.blendingMode = BlendingMode.SCREEN;
  l.threeDLayer = true;
  T(l).property("ADBE Position").setValue([CAM.C[0], CAM.C[1], zAbs]);
  var m = (t0 + t1) / 2;
  chaves(T(l).property("ADBE Opacity"), [[t0, 0, 0], [m, 55, 60, 0], [t1, 0, 0]]);
  l.inPoint = Math.max(0, t0 - 0.1); l.outPoint = Math.min(COMP.duration, t1 + 0.1);
  return l;
}
// Momento em que a camera chega a "dist" px antes do plano zAbs (amostrando o CAM TRAVEL)
function tempoAteZ(zAbs, dist) {
  var tp = T(CAM.travel).property("ADBE Position"), fps = COMP.frameRate;
  for (var f = 0; f <= COMP.duration * fps; f++) { var t = f / fps; if (tp.valueAtTime(t, false)[2] - CAM.zoom >= zAbs - dist) return t; }
  return null;
}

// Sombra suave para leitura (Drop Shadow: 1 cor, 2 opacidade, 3 direcao, 4 distancia, 5 suavidade)
function sombra(l, opac, suave, dist) {
  var fx = l.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
  try {
    var po = fx.property(2), o = opac || 80;
    po.setValue(po.hasMax && po.maxValue > 100 ? o * 2.55 : o);
    fx.property(4).setValue(dist === undefined ? 4 : dist); fx.property(5).setValue(suave || 28);
  } catch (e) {}
  return fx;
}

// ---- texto 3D --------------------------------------------------------------------------------------
// Texto em 3D por caractere, entrando letra a letra (vem da frente da camera, girando em Y).
// tipo: "letras" (padrao) | "sobe" | "fade"
function texto3D(nome, s, fonte, tam, cor, P, z, Z0, entrada, tracking) {
  var l = txt(nome, s, fonte, tam, hex(cor || "#FFFFFF"), false, [CAM.C[0], CAM.C[1]], null, tracking);
  planoZ(l, z || 0, P, Z0);
  if (entrada) animarEntradaTexto(l, entrada);
  return l;
}
function animarEntradaTexto(l, e) {
  var t0 = e.de || 0, d = e.dur || 1, tipo = e.tipo || "letras";
  if (tipo == "letras") {
    try { l.threeDPerChar = true; } catch (er) {}
    var an = l.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
    an.name = "entrada letras";
    var pr = an.property("ADBE Text Animator Properties");
    pr.addProperty("ADBE Text Opacity").setValue(0);
    try { pr.addProperty("ADBE Text Position 3D").setValue([0, 40, -(e.vem || 400)]); } catch (er2) { pr.addProperty("ADBE Text Position").setValue([0, 40]); }
    try { pr.addProperty("ADBE Text Rotation Y").setValue(e.giro === undefined ? 75 : e.giro); } catch (er3) {}
    var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
    chaves(sel.property("ADBE Text Percent Start"), [[t0, 0, 0, 30], [t0 + d, 100, 60, 0]]);
    // forma quadrada (padrao) com Inicio 0->100 = revela da esquerda para a direita. NAO usar "Rampa
    // para cima" (3): inverte e as letras ficam escondidas.
  } else if (tipo == "sobe") {
    var p = T(l).property("ADBE Position"), v = p.value;
    chaves(p, [[t0, [v[0], v[1] + 80, v[2]], 0, 0], [t0 + d, v, 0, 75]]);
    chaves(T(l).property("ADBE Opacity"), [[t0, 0, 0], [t0 + d * 0.6, 100, 0]]);
  } else {
    chaves(T(l).property("ADBE Opacity"), [[t0, 0, 0], [t0 + d, 100, 0]]);
  }
}

// ---- entradas genericas para camadas ------------------------------------------------------------
// tipo: "fade" | "sobe" (vem de baixo) | "escala" (de 80% a 100%) | "moeda" (gira em Y)
function animarEntrada(l, e) {
  var t0 = e.de || 0, d = e.dur || 0.8, tipo = e.tipo || "fade", tr = T(l);
  chaves(tr.property("ADBE Opacity"), [[t0, 0, 0], [t0 + Math.min(d, 0.5), tr.property("ADBE Opacity").value || 100, 0]]);
  if (tipo == "sobe") {
    var p = tr.property("ADBE Position"), v = p.value, dy = e.dist || COMP.height * 0.25;
    chaves(p, [[t0, [v[0], v[1] + dy, v[2]], 0, 0], [t0 + d, v, 0, 80]]);
  } else if (tipo == "escala") {
    var sp = tr.property("ADBE Scale"), sv = sp.value;
    chaves(sp, [[t0, [sv[0] * 0.8, sv[1] * 0.8, sv[2]], 0, 0], [t0 + d, sv, 0, 80]]);
  } else if (tipo == "moeda") {
    chaves(tr.property("ADBE Rotate Y"), [[t0, -540, 0, 0], [t0 + d, 0, 0, 85]]);
  }
}

// ---- movimentos de camera -------------------------------------------------------------------------
// Todos geram keyframes no CAM TRAVEL (posicao) e na CAM ORBITA (rotacoes). Valores relativos a cena.
// m.tipo:
//   "chegada"  : comeca afastada e inclinada e endireita ate o repouso (o fim e a arte). forca 0..2
//   "push"     : avanca dist px para dentro da cena (dist negativo = recua)
//   "ir"       : viaja ate o repouso da cena m.cena (atravessa o furo/janela da cena anterior)
//   "orbita"   : gira m.y graus em Y (e m.x em X) ao longo do trecho
//   "balanco"  : camera na mao, oscilacao pequena (amp em graus)
//   "pan"      : desloca m.dx/m.dy px
function aplicarMovimentos(movs, cenasZ) {
  var tz = [], rx = [], ry = [], rz = [], px = [], py = [];
  var z = cenasZ[0] || 0, x = CAM.C[0], y = CAM.C[1];
  for (var i = 0; i < movs.length; i++) {
    var m = movs[i], a = m.de, b = m.ate, f = m.forca === undefined ? 1 : m.forca, ez = m.ease === undefined ? 70 : m.ease;
    if (m.tipo == "chegada") {
      tz.push([a, z - 450 * f, 0, ez]); tz.push([b, z, ez, ez]);
      ry.push([a, 12 * f, 0, ez]); ry.push([b, 0, ez, ez]);
      rx.push([a, -6 * f, 0, ez]); rx.push([b, 0, ez, ez]);
      rz.push([a, -2.5 * f, 0, ez]); rz.push([b, 0, ez, ez]);
    } else if (m.tipo == "push") {
      tz.push([a, z, ez, ez]); z += (m.dist || 300); tz.push([b, z, ez, ez]);
    } else if (m.tipo == "ir") {
      tz.push([a, z, ez, ez]); z = cenasZ[m.cena] || z; tz.push([b, z, ez, ez]);
    } else if (m.tipo == "pan") {
      px.push([a, x, ez, ez]); py.push([a, y, ez, ez]);
      x += (m.dx || 0); y += (m.dy || 0);
      px.push([b, x, ez, ez]); py.push([b, y, ez, ez]);
    } else if (m.tipo == "orbita") {
      ry.push([a, 0, ez, ez]); ry.push([b, m.y || 8, ez, ez]);
      if (m.x) { rx.push([a, 0, ez, ez]); rx.push([b, m.x, ez, ez]); }
    }
  }
  if (tz.length) chaves(T(CAM.travel).property("ADBE Position"), mergeXYZ(tz, px, py));
  // balanco: soma oscilacoes leves na rotacao Z/X da orbita
  for (var j = 0; j < movs.length; j++) if (movs[j].tipo == "balanco") {
    var mb = movs[j], amp = mb.amp || 0.6, passo = mb.passo || 0.9;
    for (var t = mb.de; t <= mb.ate + 0.001; t += passo) { rz.push([t, rr(-amp, amp), 55, 55]); rx.push([t, rr(-amp, amp) * 0.6, 55, 55]); }
  }
  if (rx.length) chaves(T(CAM.orbita).property("ADBE Rotate X"), somaPorTempo(rx));
  if (ry.length) chaves(T(CAM.orbita).property("ADBE Rotate Y"), somaPorTempo(ry));
  if (rz.length) chaves(T(CAM.orbita).property("ADBE Rotate Z"), somaPorTempo(rz));
}
// junta chaves de z com pan x/y numa lista de posicoes [x,y,z]
function mergeXYZ(tz, px, py) {
  var ts = {}, out = [], i;
  function valAt(list, t, def) {   // valor linear interpolado de uma lista [t,v]
    if (!list.length) return def;
    var s = list.slice(0).sort(function (p, q) { return p[0] - q[0]; });
    if (t <= s[0][0]) return s[0][1];
    for (var k = 1; k < s.length; k++) if (t <= s[k][0]) { var u = (t - s[k - 1][0]) / Math.max(1e-6, s[k][0] - s[k - 1][0]); return s[k - 1][1] + (s[k][1] - s[k - 1][1]) * u; }
    return s[s.length - 1][1];
  }
  var all = tz.concat(px, py);
  for (i = 0; i < all.length; i++) ts[String(Math.round(all[i][0] * 1000))] = all[i];
  for (var key in ts) {
    var t = ts[key][0];
    out.push([t, [valAt(px, t, CAM.C[0]), valAt(py, t, CAM.C[1]), valAt(tz, t, 0)], ts[key][2], ts[key][3]]);
  }
  out.sort(function (p, q) { return p[0] - q[0]; });
  return out;
}
function somaPorTempo(list) {
  var m = {}, out = [];
  for (var i = 0; i < list.length; i++) {
    var k = String(Math.round(list[i][0] * 1000));
    if (m[k]) m[k][1] += list[i][1]; else m[k] = [list[i][0], list[i][1], list[i][2], list[i][3]];
  }
  for (var key in m) out.push(m[key]);
  out.sort(function (p, q) { return p[0] - q[0]; });
  return out;
}

// ---- profundidade de campo ------------------------------------------------------------------------
// Liga DOF e faz o foco acompanhar a distancia ate o plano focoZ (na cena Z0) durante o movimento:
// amostra o CAM TRAVEL a cada "passo" segundos e grava chaves lineares de Focus Distance.
// Com varias cenas (cenasZ = [Z0 da cena 1, Z0 da cena 2, ...]), o foco vai para a primeira cena que
// ainda esta na frente da camera: assim, ao atravessar a janela, o foco passa para a cena seguinte.
function dofSegue(focoLocal, abertura, blur, passo, cenasZ) {
  var o = CAM.cam.property("ADBE Camera Options Group"), zs = cenasZ || [0];
  o.property("ADBE Camera Depth of Field").setValue(1);
  try { o.property("ADBE Camera Aperture").setValue(abertura || 60); } catch (e) {}
  try { o.property("ADBE Camera Blur Level").setValue(blur || 100); } catch (e) {}   // oculto no Advanced 3D
  var fd = o.property("ADBE Camera Focus Distance"), tp = T(CAM.travel).property("ADBE Position"), p = passo || 0.25, list = [];
  for (var t = 0; t <= COMP.duration + 0.001; t += p) {
    var camZ = tp.valueAtTime(t, false)[2] - CAM.zoom, alvo = null;
    for (var i = 0; i < zs.length; i++) { var a = zs[i] + (focoLocal || 0); if (a > camZ + 60 && (alvo === null || a < alvo)) alvo = a; }
    if (alvo === null) alvo = zs[zs.length - 1] + (focoLocal || 0);
    list.push([t, Math.max(10, alvo - camZ), 0, 0]);
  }
  chaves(fd, list);
}
