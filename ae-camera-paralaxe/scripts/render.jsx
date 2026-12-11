// Renderiza a comp (ou um trecho) em H.264 pela fila de render, para conferir.
// uso: run.sh render.jsx '{"comp":"X","out":"/abs/x.mp4","half":true,"start":0,"dur":4,"qa":false}'
//   qa: true troca a cor de fundo da comp por magenta durante o render. Depois qa_bordas.py procura
//       magenta nos quadros: e o lugar onde a camera mostrou a borda de alguma camada (buraco no quadro).
// Itens que ja estavam na fila sao so desmarcados, nao apagados. Nomes de modelos variam com o idioma
// do AE; procura qualquer modelo de saida com "H.264".
RUN(function () {
  var a = ARGS(), c = compByName(a.comp);
  if (!c) throw "comp nao encontrada: " + a.comp;
  if (!a.out) throw "passe out: caminho absoluto .mp4";
  var bg = c.bgColor;
  if (a.qa) c.bgColor = [1, 0, 1];
  var rq = app.project.renderQueue;
  for (var i = rq.numItems; i >= 1; i--) if (rq.item(i).status != RQItemStatus.DONE) rq.item(i).render = false;
  var it = rq.items.add(c);
  var rt = it.templates;
  for (var r = 0; r < rt.length; r++) if (/Best|Melhor/i.test(rt[r])) { it.applyTemplate(rt[r]); break; }
  try { it.setSettings({ "Resolution": a.half === false ? [1, 1] : [2, 2] }); } catch (e) {}
  if (a.start !== undefined) it.timeSpanStart = a.start;
  if (a.dur !== undefined) it.timeSpanDuration = a.dur;
  var om = it.outputModule(1), tpl = null, tl = om.templates;
  for (var t = 0; t < tl.length; t++) if (/H\.264/.test(tl[t]) && /Match|Corresp|Combin/i.test(tl[t])) { tpl = tl[t]; break; }
  if (!tpl) for (var t2 = 0; t2 < tl.length; t2++) if (/H\.264/.test(tl[t2])) { tpl = tl[t2]; break; }
  if (!tpl) { c.bgColor = bg; it.remove(); throw "sem modelo H.264; modelos: " + tl.join(" | "); }
  om.applyTemplate(tpl);
  var out = new File(a.out); if (out.exists) out.remove(); om.file = out;
  var s = new Date().getTime();
  try { rq.render(); } finally { c.bgColor = bg; }
  var ok = out.exists; it.remove();
  return "renderizado=" + ok + " " + a.out + " (" + ((new Date().getTime() - s) / 1000) + " s, modelo " + tpl + ")";
});
