// ============================================================================
// build_cena.jsx :: monta uma comp inteira de paralaxe 3D a partir de um JSON (spec).
// uso:  run.sh build_cena.jsx /caminho/spec.json
// O spec descreve comp, camera, cenas (cada uma num trecho de Z) e camadas. Ver references/spec.md.
// A comp e recriada do zero a cada execucao (so mexe na comp com o nome do spec, na pasta do spec).
// ============================================================================
RUN(function () {
  var a = ARGS();
  var f = new File(a.spec); if (!f.exists) throw "spec nao encontrado: " + a.spec;
  f.encoding = "UTF-8"; f.open("r"); var txtSpec = f.read(); f.close();
  var S = eval("(" + txtSpec + ")");
  var c = S.comp || {}, pasta = c.pasta || "Paralaxe 3D";
  app.beginUndoGroup("ae-camera-paralaxe: " + (c.nome || "cena"));
  // limpa as pre-comps de sobra que este spec criou antes (so dentro da pasta de precomps desta skill)
  var pf = folderByName(pasta + " precomps", false);
  if (pf) for (var q = pf.numItems; q >= 1; q--) { var pi = pf.item(q); if (pi instanceof CompItem && / \(sobra\)$/.test(pi.name) && pi.usedIn.length <= 1) pi.remove(); }
  freshComp(c.nome || "PARALAXE", pasta, c.w || 1080, c.h || 1920, c.fps || 30, c.dur || 8, c.fundo || "#000000");
  // Renderizador "Advanced 3D" (ADBE Calder): o Classico 3D ordena errado camadas grandes/pre-comps e
  // desenha a cena de tras por cima da da frente. O Advanced 3D usa profundidade real e DOF bonito.
  try { COMP.renderer = c.renderer || "ADBE Calder"; } catch (e) { WARN.push("renderer Advanced 3D indisponivel: " + COMP.renderer); }
  semente(S.semente || 7);
  var cam = S.camera || {};
  camRig(cam.mm || 35);

  var cenas = S.cenas || [{ camadas: S.camadas || [] }];
  var cenasZ = [], Zacc = 0;
  for (var i = 0; i < cenas.length; i++) { if (cenas[i].z0 !== undefined) Zacc = cenas[i].z0; cenasZ.push(Zacc); Zacc += cenas[i].vao || 1800; }

  var folga = folgaDosMovimentos(cam.movimentos || [{ tipo: "chegada", forca: 1 }]);
  var overlays = [], log = [], saida = [], camadasDaCena = [], texCena = [];
  for (var ci = 0; ci < cenas.length; ci++) {
    var cena = cenas[ci], Z0 = cenasZ[ci], cl = cena.camadas || [], minhas = [];
    // plano mais distante desta cena (o fundo) e o plano de saida da cena anterior
    var zFar = 0, furoZ = null;
    for (var q2 = 0; q2 < cl.length; q2++) if ((cl[q2].tipo || "imagem") == "imagem") { zFar = Math.max(zFar, cl[q2].z || 0); if (cl[q2].furo) furoZ = Z0 + (cl[q2].z || 0); }
    saida.push(furoZ !== null ? { z: furoZ, furo: true } : { z: Z0 + zFar, furo: false });
    // cena alcancada atravessando a anterior: ampliar a cena inteira para cobrir a tela no instante em que a
    // camera passa pelo plano de saida da anterior (corta um pouco a imagem em repouso)
    // So quando a camera atravessa um FURO (janela) da cena anterior a cena seguinte precisa cobrir a tela
    // no instante da passagem -> amplia a cena inteira. Nas trocas por dissolve, a borda espelhada do fundo
    // ja cobre a tela durante a viagem, sem cortar a foto.
    var zc = 1;
    if (ci > 0 && saida[ci - 1].furo) zc = Math.max(1, (Z0 + zFar - saida[ci - 1].z) / (CAM.zoom + zFar) * 1.06);
    if (cena.zoom) zc = cena.zoom;
    if (zc > 1) log.push("cena " + (ci + 1) + ": ampliada " + zc.toFixed(2) + "x para cobrir a passagem");
    for (var li = 0; li < cl.length; li++) {
      var d = cl[li], l = null, tipo = d.tipo || "imagem";
      if (tipo == "vinheta" || tipo == "grao" || tipo == "faixa" || tipo == "escurecer") { overlays.push(d); continue; }
      if (tipo == "imagem") {
        l = camadaImagem(d.arquivo, d.nome, d.ajuste || "cobrir", pasta + " midia");
        var cobre = (d.ajuste == "cobrir" || !d.ajuste), zl = d.z || 0, off = [0, 0];
        if (cobre && d.sobra === undefined) {
          // fundo opaco: estende com espelho o quanto os movimentos de camera pedem (arte em repouso igual)
          var fEsp = sobraNecessaria(zl, folga.back, folga.rot);
          off = estenderEspelho(l, fEsp, pasta + " precomps");
          log.push("  sobra espelhada " + l.name + ": " + fEsp.toFixed(2));
        }
        planoZ(l, zl, d.pos, Z0, typeof d.sobra == "number" ? d.sobra : 1, zc);
        if (d.furo) furo(l, d.furo[0] + off[0], d.furo[1] + off[1], d.furo[2], d.furo[3], d.furo[4] || 6);
      } else if (tipo == "gradiente") {
        l = fundoRadial(d.nome || "fundo degrade", d.cores[0], d.cores[1], d.escala);
        planoZ(l, d.z || 1500, d.pos, Z0, 1);
      } else if (tipo == "solido") {
        l = solido(d.nome || "solido", d.cor, d.w, d.h);
        planoZ(l, d.z || 0, d.pos, Z0, d.sobra || 1.1);
      } else if (tipo == "texto") {
        l = texto3D(d.nome || d.texto, d.texto, d.fonte || "BodoniModa-Regular", d.tam || 140, d.cor || "#FFFFFF", d.pos, d.z || 0, Z0, d.entrada, d.tracking);
        d.entrada = null;   // ja animado
      } else if (tipo == "particulas") {
        var ps = particulas(d.n || 40, d.zMin === undefined ? -300 : d.zMin, d.zMax === undefined ? 900 : d.zMax, { cor: d.cor, tam: d.tam, sobe: d.sobe, opacidade: d.opacidade, Z0: Z0, nome: d.nome, desfoque: d.desfoque });
        continue;
      } else if (tipo == "raios") {
        l = raiosLuz(d.pos, d.angulo, d.cor, d.n, d.z, Z0);
      } else if (tipo == "passagem") {
        l = passagemFrente(d.de, d.dur, d.lado, Z0, d.cor);
        continue;
      } else throw "tipo de camada desconhecido: " + tipo;
      if (!l) continue;
      if (d.nome) l.name = d.nome;
      if (d.mescla) l.blendingMode = BlendingMode[d.mescla];
      if (d.opacidade !== undefined) T(l).property("ADBE Opacity").setValue(d.opacidade);
      if (d.desfoque) { var b = l.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2"); b.property(1).setValue(d.desfoque); }
      if (d.sombra) sombra(l, d.sombra.opacidade, d.sombra.suave, d.sombra.dist);
      if (d.brilho) brilho(l, d.brilho.raio, d.brilho.intensidade);
      if (d.rot) { T(l).property("ADBE Rotate X").setValue(d.rot[0] || 0); T(l).property("ADBE Rotate Y").setValue(d.rot[1] || 0); T(l).property("ADBE Rotate Z").setValue(d.rot[2] || 0); }
      if (d.entrada) animarEntrada(l, d.entrada);
      if (d.saida) chaves(T(l).property("ADBE Opacity"), [[d.saida.de, T(l).property("ADBE Opacity").valueAtTime(d.saida.de, false), 0], [d.saida.de + (d.saida.dur || 0.4), 0, 0]]);
      if (d.flutua) {   // flutuacao lenta (objetos de colagem): sobe/desce e gira um pouco, keyframes
        var p = T(l).property("ADBE Position"), v = p.value, amp = d.flutua.amp || 18, per = d.flutua.periodo || 3.2, fl = [];
        for (var t = 0, s = 1; t <= COMP.duration + 0.001; t += per / 2, s = -s) fl.push([t, [v[0], v[1] + s * amp, v[2]], 60, 60]);
        chaves(p, fl);
        if (d.flutua.giro) chaves(T(l).property("ADBE Rotate Z"), [[0, -d.flutua.giro, 0, 0], [COMP.duration, d.flutua.giro, 0, 0]]);
      }
      if (d.de !== undefined) l.inPoint = d.de;
      if (d.ate !== undefined) l.outPoint = d.ate;
      if (tipo != "texto") minhas.push(l); else texCena.push(l);
      log.push(l.name + " z=" + (Z0 + (d.z || 0)));
    }
    camadasDaCena.push(minhas);
  }
  aplicarMovimentos(cam.movimentos || [{ tipo: "chegada", de: 0, ate: COMP.duration, forca: 1 }], cenasZ);
  // Troca de cena sem furo: a cena anterior se dissolve logo antes de a camera alcancar o fundo dela
  // (a seguinte ja esta atras, ampliada para cobrir) e, se pedido, uma nevoa cobre a passagem.
  for (var k2 = 1; k2 < cenas.length; k2++) {
    if (saida[k2 - 1].furo) continue;
    // dissolve durante a viagem "ir" ate esta cena: da fracao 0.3 a 0.75 do trecho (ajustavel por cena)
    var mv = null, ms = cam.movimentos || [];
    for (var q3 = 0; q3 < ms.length; q3++) if (ms[q3].tipo == "ir" && ms[q3].cena == k2) mv = ms[q3];
    if (!mv) continue;
    var fr = cenas[k2 - 1].dissolveFracao || [0.3, 0.75];
    var t1 = mv.de + (mv.ate - mv.de) * fr[1];
    var t0 = mv.de + (mv.ate - mv.de) * fr[0], lst = camadasDaCena[k2 - 1];
    for (var m2 = 0; m2 < lst.length; m2++) {
      var op = T(lst[m2]).property("ADBE Opacity");
      chaves(op, [[t0, op.valueAtTime(t0, false), 0], [t1, 0, 0]]);
    }
    if (cenas[k2 - 1].nevoa) nevoa(saida[k2 - 1].z - 120, t0 - 0.2, t1 + 0.35, cenas[k2 - 1].nevoa === true ? null : cenas[k2 - 1].nevoa);
    log.push("troca cena " + k2 + " -> " + (k2 + 1) + ": dissolve " + t0.toFixed(2) + "-" + t1.toFixed(2) + " s");
  }
  if (cam.dof) dofSegue(cam.dof.focoZ || 0, cam.dof.abertura, cam.dof.blur, 0.25, cenasZ);
  if (cam.motionBlur) { COMP.motionBlur = true; for (var k = 1; k <= COMP.numLayers; k++) { try { COMP.layer(k).motionBlur = true; } catch (e) {} } }
  // Ordem de cima para baixo: grao, vinheta, TEXTOS, faixa escura, escurecer, cena 3D.
  // (2D por cima de 3D apaga a legenda; os textos sobem para cima da faixa e ficam sempre legiveis)
  for (var oi = 0; oi < overlays.length; oi++) {
    var ov = overlays[oi];
    if (ov.tipo == "escurecer") { var es = solido("escurecer", ov.cor || "#000000"); T(es).property("ADBE Opacity").setValue(ov.forca || 20); }
    else if (ov.tipo == "faixa") faixaEscura(ov.lado, ov.altura, ov.forca);
  }
  for (var ti = texCena.length - 1; ti >= 0; ti--) texCena[ti].moveToBeginning();
  for (var oj = 0; oj < overlays.length; oj++) {
    if (overlays[oj].tipo == "vinheta") vinheta(overlays[oj].forca, overlays[oj].suave);
    else if (overlays[oj].tipo == "grao") grao(overlays[oj].quant);
  }
  try { COMP.hideShyLayers = true; } catch (e) {}
  COMP.openInViewer();
  app.endUndoGroup();
  return "comp '" + COMP.name + "' pronta | zoom " + Math.round(CAM.zoom) + " | cenas Z0=" + cenasZ.join(",") + " | " + COMP.numLayers + " camadas\n" + log.join("\n");
});
