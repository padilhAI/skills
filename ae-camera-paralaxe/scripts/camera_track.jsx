// camera_track.jsx :: 3D Camera Tracker num video filmado (passos 1, 2 e 4 da references/camera-track.md)
// uso:
//   run.sh camera_track.jsx '{"acao":"iniciar","comp":"MINHA COMP","camada":"clip.mp4"}'
//   run.sh camera_track.jsx '{"acao":"status","comp":"MINHA COMP","camada":"clip.mp4"}'   -> RESOLVIDO / ANALISANDO / NENHUM
//   run.sh camera_track.jsx '{"acao":"prender","comp":"MINHA COMP","texto":"1918","fonte":"BodoniModa-Italic","tam":200}'
// "Criar camera" nao tem API: e um clique no botao do efeito (ver referencia; ui_click.swift).
RUN(function () {
  var a = ARGS(), c = compByName(a.comp);
  if (!c) throw "comp nao encontrada: " + a.comp;
  function camada() {
    for (var i = 1; i <= c.numLayers; i++) if (c.layer(i).name == a.camada) return c.layer(i);
    throw "camada nao encontrada: " + a.camada;
  }
  if (a.acao == "iniciar") {
    var l = camada(), fx = l.property("ADBE Effect Parade");
    for (var k = fx.numProperties; k >= 1; k--) if (fx.property(k).matchName == "ADBE 3D Tracker") fx.property(k).remove();
    c.openInViewer();
    for (var j = 1; j <= c.numLayers; j++) c.layer(j).selected = false;
    l.selected = true;
    // id do menu Animacao > Rastrear camera: tenta pelo nome (pt/en) e cai no 3983
    var id = 0;
    try { id = app.findMenuCommandId("Rastrear câmera") || app.findMenuCommandId("Track Camera"); } catch (e) {}
    if (!id) id = 3983;
    app.executeCommand(id);
    var ok = !!l.property("ADBE Effect Parade").property("ADBE 3D Tracker");
    return ok ? "analise iniciada (comando " + id + "). Rode acao status ate RESOLVIDO." : "o comando " + id + " nao aplicou o tracker; use o menu Animacao > Rastrear camera";
  }
  if (a.acao == "status") {
    var t = camada().property("ADBE Effect Parade").property("ADBE 3D Tracker");
    if (!t) return "NENHUM";
    var e = "";
    try { e = t.property("ADBE 3D Tracker-0311").name; } catch (er) {}
    var q = ""; try { q = t.property("ADBE 3D Tracker-0001").name; } catch (er2) {}
    return (/[0-9]/.test(e) ? "RESOLVIDO" : "ANALISANDO") + " | " + q + " | " + e;
  }
  if (a.acao == "prender") {
    // depois do "Criar camera": null na origem + texto 3D filho dele (mover/escalar o null, nao o texto)
    var cam = null;
    for (var n = 1; n <= c.numLayers; n++) if (c.layer(n) instanceof CameraLayer && c.layer(n).property("ADBE Transform Group").property("ADBE Position").numKeys > 0) cam = c.layer(n);
    if (!cam) throw "nenhuma camera rastreada (com keyframes) na comp: clique em Criar camera primeiro";
    COMP = c;
    var nl = c.layers.addNull(c.duration); nl.name = "ORIGEM RASTREADA"; nl.threeDLayer = true;
    nl.property("ADBE Transform Group").property("ADBE Anchor Point").setValue([0, 0, 0]);
    nl.property("ADBE Transform Group").property("ADBE Position").setValue(a.origem || [0, 0, 0]);
    var tl = txt(a.texto || "TEXTO", a.texto || "TEXTO", a.fonte || "BodoniModa-Italic", a.tam || 160, hex(a.cor || "#FFFFFF"), false, [0, 0]);
    tl.threeDLayer = true; tl.parent = nl;
    tl.property("ADBE Transform Group").property("ADBE Position").setValue([0, 0, 0]);
    if (a.deitado) tl.property("ADBE Transform Group").property("ADBE Rotate X").setValue(-90);
    return "null ORIGEM RASTREADA + texto preso. Confira 3 quadros (entrada/meio/saida) e meca o deslize (references/camera-track.md).";
  }
  throw "acao: iniciar | status | prender";
});
