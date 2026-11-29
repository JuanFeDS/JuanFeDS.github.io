/* Motor de láminas HTML de la marca (RFC-011, H3).
   Navegación por teclado, escala del escenario, pasos de revelado, marcador de avance,
   numeración (cuerpo 1..n y apéndice A-1..), gráficos por lámina con las recetas del set,
   vista general e impresión a PDF (una lámina por página).

   Teclas: → ↓ espacio avanzan (primero los pasos de la lámina), ← ↑ retroceden,
   Inicio y Fin saltan, O abre la vista general, F la pantalla completa.
   Con #imprimir (o al imprimir) se muestra todo sin animar. Con ?estatico se ven todos los pasos
   y no hay transiciones (útil para capturas). */
(function (global) {
  "use strict";

  var laminas = Array.prototype.slice.call(document.querySelectorAll(".lamina"));
  var escenario = document.querySelector(".escenario");
  var reducir = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var imprimiendo = global.location.hash === "#imprimir" || global.matchMedia("print").matches;
  var hayGraficos = typeof global.echarts !== "undefined" && typeof global.MarcaGraficos !== "undefined" && typeof global.RecetasMarca !== "undefined";
  var parametros = new global.URLSearchParams(global.location.search);
  var estatico = parametros.has("estatico");
  var ESCALA_GRAFICO = 1.8;
  var CLAVES_ESCALABLES = ["fontSize", "symbolSize", "itemWidth", "itemHeight", "nameGap", "distance", "lineHeight", "length", "barWidth", "top", "right", "bottom", "left"];
  var actual = 0;
  var pasoActual = 0;
  var instancias = [];
  var dibujadas = new Set();

  if (hayGraficos) { global.MarcaGraficos.registrar(global.echarts); }

  /* Los gráficos de las recetas están pensados para ~600 px; en una lámina de 1920 px todo se agranda. */
  function agrandar(valor, factor, clave, padre) {
    if (Array.isArray(valor)) { return valor.map(function (v) { return agrandar(v, factor, clave, padre); }); }
    if (valor && typeof valor === "object") {
      var copia = {};
      Object.keys(valor).forEach(function (k) { copia[k] = agrandar(valor[k], factor, k, clave); });
      return copia;
    }
    var escalable = CLAVES_ESCALABLES.indexOf(clave) >= 0 || (clave === "width" && padre === "lineStyle");
    var claveDeMargen = ["top", "right", "bottom", "left"].indexOf(clave) >= 0;
    if (typeof valor === "number" && escalable && (!claveDeMargen || padre === "grid")) { return valor * factor; }
    return valor;
  }

  function escalar() {
    escenario.style.setProperty("--escala", Math.min(global.innerWidth / 1920, global.innerHeight / 1080));
  }

  function tituloDe(lamina) {
    var titulo = lamina.querySelector("h1, h2, blockquote");
    return titulo ? titulo.textContent.replace(/\s+/g, " ").trim() : "(sin título)";
  }

  function numerar() {
    var apendices = 0;
    laminas.forEach(function (lamina, indice) {
      var pagina = lamina.querySelector(".pagina");
      if (!pagina) { return; }
      if (lamina.dataset.tipo === "apendice") { apendices += 1; pagina.textContent = "A-" + apendices; }
      else { pagina.textContent = String(indice + 1); }
    });
  }

  function marcadores() {
    var secciones = [];
    laminas.forEach(function (lamina) { var s = lamina.dataset.seccion; if (s && secciones.indexOf(s) < 0) { secciones.push(s); } });
    if (secciones.length < 2) { return; }
    laminas.forEach(function (lamina) {
      var propia = lamina.dataset.seccion;
      if (!propia || lamina.classList.contains("portada") || lamina.classList.contains("cierre")) { return; }
      var caja = document.createElement("div");
      caja.className = "marcador";
      caja.innerHTML = secciones.map(function (s) { return '<span class="' + (s === propia ? "aqui" : "") + '">' + s + "</span>"; }).join("");
      lamina.appendChild(caja);
    });
  }

  function pasosDe(lamina) {
    var maximo = 0;
    lamina.querySelectorAll("[data-paso]").forEach(function (nodo) { maximo = Math.max(maximo, Number(nodo.dataset.paso)); });
    return maximo;
  }

  function mostrarPasos(lamina, paso) {
    lamina.querySelectorAll("[data-paso]").forEach(function (nodo) { nodo.classList.toggle("visto", Number(nodo.dataset.paso) <= paso); });
  }

  function dibujarGraficos(lamina, sinAnimar) {
    if (!hayGraficos) { return; }
    var oscura = lamina.classList.contains("oscuro");
    var modo = global.MarcaGraficos.tema.modos[oscura ? "oscuro" : "claro"];
    lamina.querySelectorAll("[data-receta]").forEach(function (nodo) {
      if (dibujadas.has(nodo)) { return; }
      var receta = global.RecetasMarca.porId(nodo.dataset.receta);
      if (!receta) { return; }
      var datos = nodo.dataset.datos ? JSON.parse(nodo.dataset.datos) : undefined;
      dibujadas.add(nodo);
      if (receta.tipo === "html") { nodo.innerHTML = receta.html(datos); return; }
      var grafico = global.echarts.init(nodo, global.MarcaGraficos.nombreTema(oscura), { renderer: "svg" });
      var base = agrandar(receta.opcion(modo, datos), ESCALA_GRAFICO, "", "");
      base.textStyle = Object.assign({ fontSize: 13 * ESCALA_GRAFICO }, base.textStyle);
      var opciones = global.MarcaGraficos.opciones(base);
      if (sinAnimar || reducir || imprimiendo) { opciones.animation = false; }
      grafico.setOption(opciones);
      instancias.push(grafico);
    });
  }

  function contarCifras(lamina) {
    lamina.querySelectorAll(".numero-grande[data-hasta]").forEach(function (nodo) {
      var hasta = Number(nodo.dataset.hasta);
      var prefijo = nodo.dataset.prefijo || "";
      var sufijo = nodo.dataset.sufijo || "";
      if (reducir || imprimiendo || estatico) { nodo.textContent = prefijo + hasta + sufijo; return; }
      var inicio = global.performance.now();
      var duracion = global.MarcaGraficos ? global.MarcaGraficos.tema.animacion.entrada : 900;
      var paso = function (ahora) {
        var avance = Math.min(Math.max((ahora - inicio) / duracion, 0), 1);
        nodo.textContent = prefijo + Math.round(hasta * (1 - Math.pow(1 - avance, 4))) + sufijo;
        if (avance < 1) { global.requestAnimationFrame(paso); }
      };
      global.requestAnimationFrame(paso);
    });
  }

  function ir(indice, paso) {
    indice = Math.max(0, Math.min(laminas.length - 1, indice));
    laminas.forEach(function (lamina, i) { lamina.classList.toggle("activa", i === indice); });
    actual = indice;
    pasoActual = estatico ? 99 : (paso === undefined ? 0 : paso);
    mostrarPasos(laminas[actual], pasoActual);
    dibujarGraficos(laminas[actual]);
    contarCifras(laminas[actual]);
    if (global.location.hash !== "#" + (actual + 1) && !imprimiendo) { global.history.replaceState(null, "", "#" + (actual + 1)); }
    var lista = document.querySelectorAll(".indice li");
    lista.forEach(function (item, i) { item.classList.toggle("aqui", i === actual); });
  }

  function siguiente() {
    if (pasoActual < pasosDe(laminas[actual])) { pasoActual += 1; mostrarPasos(laminas[actual], pasoActual); return; }
    if (actual < laminas.length - 1) { ir(actual + 1, 0); }
  }

  function anterior() {
    if (pasoActual > 0) { pasoActual -= 1; mostrarPasos(laminas[actual], pasoActual); return; }
    if (actual > 0) { ir(actual - 1, pasosDe(laminas[actual - 1])); }
  }

  function construirIndice() {
    var contenedor = document.createElement("div");
    contenedor.className = "indice";
    contenedor.innerHTML = "<h2>Vista general</h2><ol>" + laminas.map(function (lamina, i) {
      return '<li data-i="' + i + '"><span class="n">' + (i + 1) + '</span><span>' + tituloDe(lamina) + '</span><span class="t">' + (lamina.dataset.tipo || "") + "</span></li>";
    }).join("") + "</ol>";
    contenedor.addEventListener("click", function (evento) {
      var item = evento.target.closest("li");
      if (item) { ir(Number(item.dataset.i)); contenedor.classList.remove("abierto"); }
    });
    document.body.appendChild(contenedor);
    return contenedor;
  }

  function construirControles(indice) {
    var cajas = document.createElement("div");
    cajas.className = "controles";
    cajas.innerHTML = '<button type="button" data-a="ant">‹</button><button type="button" data-a="sig">›</button><button type="button" data-a="ind">Vista general</button><button type="button" data-a="pant">Pantalla completa</button>';
    cajas.addEventListener("click", function (evento) {
      var accion = evento.target.dataset.a;
      if (accion === "ant") { anterior(); } else if (accion === "sig") { siguiente(); }
      else if (accion === "ind") { indice.classList.toggle("abierto"); }
      else if (accion === "pant") { alternarPantallaCompleta(); }
    });
    document.body.appendChild(cajas);
  }

  function alternarPantallaCompleta() {
    if (document.fullscreenElement) { document.exitFullscreen(); } else { document.documentElement.requestFullscreen(); }
  }

  function prepararImpresion() {
    laminas.forEach(function (lamina) { mostrarPasos(lamina, 99); dibujarGraficos(lamina, true); });
  }

  if (estatico) { document.body.classList.add("estatico"); }
  numerar();
  marcadores();
  var indice = construirIndice();
  construirControles(indice);
  escalar();
  global.addEventListener("resize", function () { escalar(); instancias.forEach(function (g) { g.resize(); }); });
  global.addEventListener("beforeprint", prepararImpresion);
  global.addEventListener("hashchange", function () { var n = parseInt(global.location.hash.slice(1), 10); if (n && n - 1 !== actual) { ir(n - 1); } });
  global.addEventListener("keydown", function (evento) {
    if (evento.metaKey || evento.ctrlKey || evento.altKey) { return; }
    var tecla = evento.key;
    if (tecla === "ArrowRight" || tecla === "ArrowDown" || tecla === " " || tecla === "PageDown") { evento.preventDefault(); siguiente(); }
    else if (tecla === "ArrowLeft" || tecla === "ArrowUp" || tecla === "PageUp") { evento.preventDefault(); anterior(); }
    else if (tecla === "Home") { ir(0); }
    else if (tecla === "End") { ir(laminas.length - 1); }
    else if (tecla === "o" || tecla === "O" || tecla === "Escape") { indice.classList.toggle("abierto", tecla !== "Escape" && !indice.classList.contains("abierto")); }
    else if (tecla === "f" || tecla === "F") { alternarPantallaCompleta(); }
  });

  if (imprimiendo) { prepararImpresion(); document.body.classList.add("imprimiendo"); }
  var inicial = parseInt(global.location.hash.slice(1), 10);
  ir(inicial ? inicial - 1 : 0);

  global.DeckMarca = { ir: ir, siguiente: siguiente, anterior: anterior, total: laminas.length, estado: function () { return { lamina: actual + 1, paso: pasoActual }; } };
})(window);
