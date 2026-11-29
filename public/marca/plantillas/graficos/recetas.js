/* Recetas de gráficos de la marca (RFC-011, H2).
   El set sale de Storytelling with Data (Cole Nussbaumer Knaflic): los 12 gráficos base del libro
   más cinco complementarios de su guía de gráficos. Cada receta sigue las reglas de
   fundamentos/dataviz.md: una cosa resaltada y el resto atenuado, etiquetado directo, sin leyenda,
   sin rejilla innecesaria, sin 3D, sin dona/pastel y sin eje secundario.

   Requiere ECharts y dist/marca-graficos.js. Uso:
     const receta = RecetasMarca.porId('barras-horizontales');
     if (receta.tipo === 'echarts') grafico.setOption(MarcaGraficos.opciones(receta.opcion(modo)));
     else contenedor.innerHTML = receta.html();
   `modo` es MarcaGraficos.tema.modos.claro o .oscuro. Cada receta trae `ejemplo` con la forma
   de los datos y recibe los suyos como segundo argumento. */
(function (global) {
  "use strict";

  var formato = new Intl.NumberFormat("es", { useGrouping: "always" });
  var num = function (valor) { return formato.format(valor); };
  var tema = function () { return global.MarcaGraficos.tema; };
  var mono = function () { return tema().tipografia.familia.mono; };

  function mezclar(hexA, hexB, parte) {
    function canal(hex, inicio) { return parseInt(hex.slice(inicio, inicio + 2), 16); }
    var salida = [1, 3, 5].map(function (inicio) {
      var valor = Math.round(canal(hexA, inicio) * (1 - parte) + canal(hexB, inicio) * parte);
      return valor.toString(16).padStart(2, "0");
    });
    return "#" + salida.join("");
  }
  function grises(modo) {
    return { oscuro: modo.apagado, claro: mezclar(modo.apagado, modo.fondo, 0.5), muyClaro: mezclar(modo.apagado, modo.fondo, 0.75) };
  }

  function luminancia(hex) {
    var canales = [1, 3, 5].map(function (inicio) {
      var valor = parseInt(hex.slice(inicio, inicio + 2), 16) / 255;
      return valor <= 0.03928 ? valor / 12.92 : Math.pow((valor + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2];
  }
  function razonContraste(hexA, hexB) {
    var a = luminancia(hexA); var b = luminancia(hexB);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }
  /* Texto blanco o azul noche, el que mejor contraste dé sobre el relleno (a mitad de la escala ninguno llega a 4,5:1 con el texto normal). */
  function textoSobre(relleno) {
    var claro = tema().modos.claro.superficie; var oscuro = tema().modos.oscuro.fondo;
    return razonContraste(relleno, claro) >= razonContraste(relleno, oscuro) ? claro : oscuro;
  }
  /* Radio de las esquinas solo en el extremo libre de una barra (nunca entre segmentos apilados). */
  function radio() { return tema().trazo.radioBarra; }
  function extremo(horizontal) { var r = radio(); return horizontal ? [0, r, r, 0] : [r, r, 0, 0]; }
  /* Datos de una serie apilada: solo el último segmento de cada categoría lleva esquinas redondeadas. */
  function apilado(todas, indiceSerie, horizontal) {
    return todas[indiceSerie].map(function (valor, categoria) {
      var ultimo = -1;
      todas.forEach(function (serie, i) { if (serie[categoria] != null && serie[categoria] > 0) { ultimo = i; } });
      return { value: valor, itemStyle: { borderRadius: ultimo === indiceSerie ? extremo(horizontal) : 0 } };
    });
  }
  /* Color intermedio de una escala ordenada para un valor normalizado entre 0 y 1. */
  function colorEscala(escala, parte) {
    var posicion = Math.min(Math.max(parte, 0), 1) * (escala.length - 1); var i = Math.min(Math.floor(posicion), escala.length - 2);
    return mezclar(escala[i], escala[i + 1], posicion - i);
  }

  var ENTIDADES = ["Agentes", "RAG", "MCP", "Razonamiento", "Multimodal", "Evaluación", "Cuantización"];
  var MENCIONES = [1284, 902, 311, 268, 254, 190, 127];
  var SEMANAS = ["S41", "S42", "S43", "S44", "S45", "S46"];
  var SERIES = {
    Agentes: [980, 1040, 1105, 1170, 1230, 1284],
    RAG: [880, 890, 895, 900, 898, 902],
    MCP: [40, 62, 95, 150, 224, 311],
    Razonamiento: [180, 205, 220, 240, 255, 268]
  };

  function ejes(modo) {
    return {
      cat: { type: "category", axisLine: { lineStyle: { color: modo.bordeFuerte } }, axisTick: { show: false }, axisLabel: { color: modo.textoSecundario } },
      valorOculto: { type: "value", show: false, splitLine: { show: false } }
    };
  }

  var RECETAS = [];
  function agregar(receta) { RECETAS.push(receta); }

  /* ---------- Set base: los 12 del libro ---------- */

  agregar({
    id: "texto-simple", nombre: "Texto simple", grupo: "base", frecuencia: 8, tipo: "html",
    cuando: "Una o dos cifras que la audiencia debe llevarse. Un número grande vale más que un gráfico.",
    ejemplo: { cifra: "+39 %", frase: "MCP frente a la semana anterior", contexto: "de 224 a 311 menciones ponderadas" },
    html: function (d) {
      d = d || this.ejemplo;
      return '<div style="padding:1.2rem 0"><div style="font-family:var(--marca-tipografia-familia-titulares);font-weight:800;font-size:4.2rem;line-height:1;letter-spacing:-.03em;color:var(--marca-marca-texto)">' + d.cifra + '</div>' +
        '<div style="margin-top:.6rem;font-size:1.15rem;font-weight:600">' + d.frase + '</div>' +
        '<div style="margin-top:.2rem;color:var(--marca-texto-tenue);font-size:.85rem">' + d.contexto + '</div></div>';
    }
  });

  agregar({
    id: "tabla", nombre: "Tabla", grupo: "base", frecuencia: 1, tipo: "html",
    cuando: "Cuando la audiencia va a buscar valores concretos, o hay varias unidades de medida a la vez.",
    ejemplo: { filas: [["Agentes", 1284, "+18,2 %", "en alza"], ["RAG", 902, "+2,1 %", "estable"], ["MCP", 311, "+38,8 %", "emergente"], ["Razonamiento", 268, "+5,1 %", "estable"], ["Multimodal", 254, "+2,6 %", "estable"]], resaltar: 2 },
    html: function (d) {
      d = d || this.ejemplo;
      var celda = 'padding:.45rem .6rem;border-bottom:1px solid var(--marca-borde-suave);';
      var encabezado = '<tr style="color:var(--marca-texto-tenue);font-size:.72rem;letter-spacing:.08em;text-transform:uppercase"><th style="' + celda + 'text-align:left;font-weight:600">Entidad</th><th style="' + celda + 'text-align:right;font-weight:600">Menciones</th><th style="' + celda + 'text-align:right;font-weight:600">Cambio</th><th style="' + celda + 'text-align:left;font-weight:600">Estado</th></tr>';
      var filas = d.filas.map(function (fila, i) {
        var fondo = i === d.resaltar ? "background:var(--marca-marca-suave);color:var(--marca-marca-sobre-suave);font-weight:700;" : "";
        return '<tr style="' + fondo + '"><td style="' + celda + '">' + fila[0] + '</td><td style="' + celda + "text-align:right;font-family:var(--marca-tipografia-familia-mono)\">" + num(fila[1]) + '</td><td style="' + celda + "text-align:right;font-family:var(--marca-tipografia-familia-mono)\">" + fila[2] + '</td><td style="' + celda + '">' + fila[3] + '</td></tr>';
      }).join("");
      return '<table style="width:100%;border-collapse:collapse;font-size:.88rem">' + encabezado + filas + "</table>";
    }
  });

  agregar({
    id: "mapa-de-calor", nombre: "Mapa de calor", grupo: "base", frecuencia: 3, tipo: "echarts",
    cuando: "Ver patrones en una tabla grande: dónde está lo alto y lo bajo entre dos categorías.",
    ejemplo: { filas: ["Agentes", "RAG", "MCP", "Razonamiento", "Multimodal"], columnas: SEMANAS, valores: [[62, 70, 74, 80, 88, 96], [60, 61, 61, 62, 61, 62], [4, 8, 14, 30, 58, 100], [30, 34, 36, 40, 44, 46], [28, 31, 33, 35, 37, 40]] },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var datos = []; var escala = tema().paletas.secuencial;
      var plano = [].concat.apply([], d.valores); var minimo = Math.min.apply(null, plano); var maximo = Math.max.apply(null, plano);
      d.valores.forEach(function (fila, i) {
        fila.forEach(function (valor, j) {
          var relleno = colorEscala(escala, (valor - minimo) / (maximo - minimo || 1));
          datos.push({ value: [j, i, valor], itemStyle: { color: relleno }, label: { color: textoSobre(relleno) } });
        });
      });
      return {
        grid: { top: 6, right: 8, bottom: 26, left: 8, containLabel: true },
        xAxis: { type: "category", data: d.columnas, axisLine: { show: false }, axisTick: { show: false }, splitLine: { show: false } },
        yAxis: { type: "category", data: d.filas, inverse: true, axisLine: { show: false }, axisTick: { show: false }, splitLine: { show: false } },
        series: [{ type: "heatmap", data: datos, itemStyle: { borderColor: modo.fondo, borderWidth: 3, borderRadius: 3 }, label: { show: true, fontFamily: mono(), fontSize: 11 } }]
      };
    }
  });

  agregar({
    id: "dispersion", nombre: "Dispersión", grupo: "base", frecuencia: 1, tipo: "echarts",
    cuando: "Ver la relación entre dos medidas y detectar atípicos. Se resalta un grupo o un punto.",
    ejemplo: { nombres: ["Agentes", "MCP", "RAG"], grupos: [[[1284, 18], [902, 2], [268, 5], [254, 3], [190, -4], [127, -12]], [[150, 6], [210, -3], [310, 39], [95, 12], [60, 9], [75, 7]], [[560, 8], [420, 4], [380, -2], [700, 10], [510, 1], [330, 6]]], resaltar: 1, etiquetas: ["MCP"] },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo);
      var series = d.grupos.map(function (puntos, i) {
        var activo = i === d.resaltar;
        return { type: "scatter", name: d.nombres[i], data: puntos, symbolSize: activo ? 11 : 8, z: activo ? 3 : 2, itemStyle: { color: activo ? modo.resalte : g.oscuro, opacity: activo ? 1 : 0.55 },
          label: activo ? { show: true, position: "right", color: modo.resalte, fontWeight: 700, formatter: function (p) { return p.dataIndex === 2 ? d.nombres[i] : ""; } } : { show: false } };
      });
      return {
        grid: { top: 10, right: 40, bottom: 34, left: 46 },
        xAxis: { type: "value", name: "menciones", nameLocation: "middle", nameGap: 22, splitLine: { show: false } },
        yAxis: { type: "value", name: "cambio semanal (%)", nameGap: 12 },
        series: series
      };
    }
  });

  agregar({
    id: "linea", nombre: "Línea", grupo: "base", frecuencia: 16, tipo: "echarts",
    cuando: "Series continuas en el tiempo. Una línea resaltada, el resto en gris, con el nombre al final.",
    ejemplo: { semanas: SEMANAS, series: SERIES, resaltar: "MCP" },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var e = ejes(modo);
      return {
        grid: { top: 10, right: 92, bottom: 24, left: 8, containLabel: true },
        xAxis: Object.assign({ data: d.semanas, boundaryGap: false }, e.cat),
        yAxis: { type: "value", axisLine: { show: false }, axisLabel: { formatter: num } },
        series: Object.keys(d.series).map(function (nombre) {
          var activo = nombre === d.resaltar; var color = activo ? modo.resalte : g.oscuro;
          return { type: "line", name: nombre, data: d.series[nombre], color: color, lineStyle: { color: color, width: activo ? 4 : 2.5 }, itemStyle: { color: color }, symbolSize: activo ? 7 : 5, z: activo ? 3 : 2,
            endLabel: { show: true, formatter: "{a}", color: activo ? color : modo.textoSecundario, fontWeight: 700 }, labelLayout: { moveOverlap: "shiftY" } };
        })
      };
    }
  });

  agregar({
    id: "slopegraph", nombre: "Slopegraph", grupo: "base", frecuencia: 8, tipo: "echarts",
    cuando: "Comparar dos momentos entre varias categorías: quién sube, quién baja y cuánto.",
    ejemplo: { desde: "S41", hasta: "S46", series: { Agentes: [980, 1284], RAG: [880, 902], Razonamiento: [180, 268], MCP: [40, 311] }, resaltar: "MCP" },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo);
      return {
        grid: { top: 14, right: 130, bottom: 24, left: 130 },
        xAxis: { type: "category", data: [d.desde, d.hasta], boundaryGap: false, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: modo.textoSecundario, fontWeight: 700 } },
        yAxis: { type: "value", show: false, splitLine: { show: false } },
        series: Object.keys(d.series).map(function (nombre) {
          var activo = nombre === d.resaltar; var color = activo ? modo.resalte : g.oscuro; var v = d.series[nombre];
          var rotulo = { show: true, color: activo ? color : modo.textoSecundario, fontWeight: activo ? 700 : 500, fontFamily: mono(), fontSize: 11 };
          return { type: "line", name: nombre, color: color, lineStyle: { color: color, width: activo ? 4 : 2.5 }, itemStyle: { color: color }, symbolSize: 7, z: activo ? 3 : 2,
            data: [{ value: v[0], label: Object.assign({ position: "left", formatter: nombre + "  " + num(v[0]) }, rotulo) }, { value: v[1], label: Object.assign({ position: "right", formatter: num(v[1]) + "  " + nombre }, rotulo) }],
            labelLayout: { moveOverlap: "shiftY" } };
        })
      };
    }
  });

  agregar({
    id: "barras-verticales", nombre: "Barras verticales", grupo: "base", frecuencia: 10, tipo: "echarts",
    cuando: "Pocas categorías o periodos, y el valor importa. Siempre parten de cero.",
    ejemplo: { categorias: SEMANAS, valores: [1900, 1992, 2095, 2220, 2352, 2497], resaltar: [5] },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var e = ejes(modo);
      return {
        grid: { top: 26, right: 8, bottom: 24, left: 8 },
        xAxis: Object.assign({ data: d.categorias }, e.cat), yAxis: e.valorOculto,
        series: [{ type: "bar", barWidth: "58%", itemStyle: { borderRadius: extremo(false) }, data: d.valores.map(function (v, i) { return { value: v, itemStyle: { color: d.resaltar.indexOf(i) >= 0 ? modo.resalte : g.oscuro } }; }),
          label: { show: true, position: "top", color: modo.texto, fontFamily: mono(), fontSize: 11, formatter: function (p) { return num(p.value); } } }]
      };
    }
  });

  agregar({
    id: "barras-verticales-apiladas", nombre: "Barras verticales apiladas", grupo: "base", frecuencia: 8, tipo: "echarts",
    cuando: "Las partes de un total a lo largo del tiempo. Resalta una sola parte, la que va pegada a la base.",
    ejemplo: { categorias: SEMANAS, series: { MCP: SERIES.MCP, Razonamiento: SERIES.Razonamiento, RAG: SERIES.RAG }, resaltar: "MCP" },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var e = ejes(modo); var grisesLista = [g.oscuro, g.claro, g.muyClaro]; var tono = 0;
      var nombres = Object.keys(d.series); var todas = nombres.map(function (n) { return d.series[n]; });
      return {
        grid: { top: 10, right: 78, bottom: 24, left: 8 },
        xAxis: Object.assign({ data: d.categorias }, e.cat), yAxis: e.valorOculto,
        series: nombres.map(function (nombre, indice) {
          var activo = nombre === d.resaltar; var color = activo ? modo.resalte : grisesLista[tono++ % 3];
          return { type: "bar", name: nombre, stack: "total", barWidth: "56%", data: apilado(todas, indice, false), itemStyle: { color: color, borderColor: modo.fondo, borderWidth: 1 },
            label: { show: true, position: "right", distance: 6, color: activo ? color : modo.textoSecundario, fontWeight: 700, formatter: function (p) { return p.dataIndex === d.categorias.length - 1 ? nombre : ""; }, fontSize: 11 } };
        })
      };
    }
  });

  agregar({
    id: "cascada", nombre: "Cascada", grupo: "base", frecuencia: 2, tipo: "echarts",
    cuando: "Explicar cómo se llega de un valor inicial a uno final: qué sumó y qué restó.",
    ejemplo: { inicio: ["S45", 3000], pasos: [["Agentes", 54], ["RAG", 4], ["MCP", 87], ["Razonamiento", -9], ["Otros", 200]], fin: "S46", resaltar: "MCP" },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var acumulado = d.inicio[1]; var categorias = [d.inicio[0]]; var base = [0]; var sube = [null]; var baja = [null]; var clave = [null]; var total = [d.inicio[1]];
      d.pasos.forEach(function (paso) {
        categorias.push(paso[0]); total.push(null);
        var siguiente = acumulado + paso[1];
        base.push(Math.min(acumulado, siguiente));
        sube.push(paso[1] > 0 && paso[0] !== d.resaltar ? paso[1] : null); clave.push(paso[0] === d.resaltar ? paso[1] : null); baja.push(paso[1] < 0 ? -paso[1] : null);
        acumulado = siguiente;
      });
      categorias.push(d.fin); base.push(0); sube.push(null); baja.push(null); clave.push(null); total.push(acumulado);
      var e = ejes(modo);
      var suave = { borderRadius: 2 };
      function rotulo(color, signo) { return { show: true, position: "top", color: color, fontFamily: mono(), fontSize: 11, formatter: function (p) { return p.value == null ? "" : signo + num(p.value); } }; }
      return {
        grid: { top: 26, right: 8, bottom: 24, left: 8 },
        xAxis: Object.assign({ data: categorias }, e.cat, { axisLabel: { color: modo.textoSecundario, interval: 0, fontSize: 10 } }), yAxis: { type: "value", show: false, min: d.inicio[1] * 0.9, splitLine: { show: false } },
        series: [
          { type: "bar", stack: "c", silent: true, data: base, itemStyle: { color: "transparent" } },
          { type: "bar", stack: "c", name: "total", data: total, barWidth: "58%", itemStyle: Object.assign({ color: modo.texto }, suave), label: { show: true, position: "top", color: modo.texto, fontFamily: mono(), fontSize: 11, formatter: function (p) { return p.value == null ? "" : num(p.value); } } },
          { type: "bar", stack: "c", name: "suma", data: sube, itemStyle: Object.assign({ color: g.oscuro }, suave), label: rotulo(modo.textoSecundario, "+") },
          { type: "bar", stack: "c", name: "clave", data: clave, itemStyle: Object.assign({ color: modo.resalte }, suave), label: rotulo(modo.resalte, "+") },
          { type: "bar", stack: "c", name: "resta", data: baja, itemStyle: Object.assign({ color: modo.estados.error }, suave), label: rotulo(modo.estados.error, "−") }
        ]
      };
    }
  });

  agregar({
    id: "barras-horizontales", nombre: "Barras horizontales", grupo: "base", frecuencia: 27, tipo: "echarts",
    cuando: "La opción por defecto: comparar categorías, sobre todo con nombres largos. Ordenadas y desde cero.",
    ejemplo: { categorias: ENTIDADES, valores: MENCIONES, resaltar: [0, 1] },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo);
      return {
        grid: { top: 6, right: 48, bottom: 6, left: 8, containLabel: true },
        xAxis: { type: "value", show: false, splitLine: { show: false } },
        yAxis: { type: "category", inverse: true, data: d.categorias, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: modo.texto, fontSize: 12 } },
        series: [{ type: "bar", barWidth: "58%", itemStyle: { borderRadius: extremo(true) }, data: d.valores.map(function (v, i) { return { value: v, itemStyle: { color: d.resaltar.indexOf(i) >= 0 ? modo.resalte : g.oscuro } }; }),
          label: { show: true, position: "right", color: modo.texto, fontFamily: mono(), fontSize: 11, formatter: function (p) { return num(p.value); } } }]
      };
    }
  });

  agregar({
    id: "barras-horizontales-apiladas", nombre: "Barras horizontales apiladas", grupo: "base", frecuencia: 14, tipo: "echarts",
    cuando: "La composición de cada categoría (por ejemplo, de qué fuente viene). Una parte resaltada, al inicio.",
    ejemplo: { categorias: ["Agentes", "RAG", "MCP", "Razonamiento"], series: { arXiv: [420, 310, 40, 130], "Hacker News": [510, 330, 150, 90], GitHub: [354, 262, 121, 48] }, resaltar: "GitHub" },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var grisesLista = [g.oscuro, g.claro]; var tono = 0; var nombres = Object.keys(d.series);
      var todas = nombres.map(function (n) { return d.series[n]; });
      return {
        grid: { top: 22, right: 12, bottom: 6, left: 8, containLabel: true },
        xAxis: { type: "value", show: false, splitLine: { show: false } },
        yAxis: { type: "category", inverse: true, data: d.categorias, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: modo.texto } },
        series: nombres.map(function (nombre, indice) {
          var activo = nombre === d.resaltar; var color = activo ? modo.resalte : grisesLista[tono++ % 2];
          return { type: "bar", name: nombre, stack: "t", barWidth: "52%", data: apilado(todas, indice, true), itemStyle: { color: color, borderColor: modo.fondo, borderWidth: 1 },
            label: { show: true, position: "top", distance: 4, color: activo ? color : modo.textoSecundario, fontWeight: 700, fontSize: 11, formatter: function (p) { return p.dataIndex === 0 ? nombre : ""; } } };
        })
      };
    }
  });

  agregar({
    id: "area-cuadrada", nombre: "Área cuadrada", grupo: "base", frecuencia: 2, tipo: "html",
    cuando: "Comparar magnitudes muy distintas, donde las barras no darían abasto. El área manda, no el lado.",
    ejemplo: { items: [["Agentes", 1284], ["RAG", 902], ["MCP", 311]], resaltar: "MCP" },
    html: function (d) {
      d = d || this.ejemplo; var maximo = Math.max.apply(null, d.items.map(function (i) { return i[1]; })); var lado = 150;
      var celdas = d.items.map(function (item) {
        var l = Math.max(18, Math.round(lado * Math.sqrt(item[1] / maximo))); var activo = item[0] === d.resaltar;
        return '<div style="display:flex;flex-direction:column;align-items:flex-start;gap:.35rem"><div style="width:' + l + 'px;height:' + l + 'px;background:' + (activo ? "var(--marca-azul-500)" : "var(--marca-neutro-400)") + ';border-radius:3px"></div>' +
          '<div style="font-size:.78rem;color:var(--marca-texto-secundario)"><b style="color:var(--marca-texto-principal)">' + item[0] + '</b> <span style="font-family:var(--marca-tipografia-familia-mono)">' + num(item[1]) + "</span></div></div>";
      }).join("");
      return '<div style="display:flex;gap:1.1rem;align-items:flex-end;flex-wrap:wrap;padding:.4rem 0">' + celdas + "</div>";
    }
  });

  /* ---------- Complementarios (de la guía de gráficos del libro) ---------- */

  agregar({
    id: "sankey", nombre: "Diagrama de Sankey", grupo: "complementario", tipo: "echarts",
    cuando: "Cómo se reparte un flujo entre etapas: de qué fuente viene cada entidad y a qué estado llega.",
    ejemplo: { enlaces: [["arXiv", "Agentes", 420], ["arXiv", "RAG", 310], ["arXiv", "MCP", 40], ["Hacker News", "Agentes", 510], ["Hacker News", "RAG", 330], ["Hacker News", "MCP", 150], ["GitHub", "Agentes", 354], ["GitHub", "RAG", 262], ["GitHub", "MCP", 121], ["Agentes", "en alza", 1284], ["RAG", "estable", 902], ["MCP", "emergente", 311]], resaltar: "MCP" },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var nombres = {}; var destino = d.resaltar;
      d.enlaces.forEach(function (e) { nombres[e[0]] = 1; nombres[e[1]] = 1; });
      var estados = { "en alza": 1, estable: 1, emergente: 1 };
      var enRuta = {}; enRuta[destino] = 1; d.enlaces.forEach(function (e) { if (e[1] === destino) enRuta[e[0]] = 1; if (e[0] === destino) enRuta[e[1]] = 1; });
      return {
        series: [{ type: "sankey", left: 8, right: 70, top: 8, bottom: 8, nodeWidth: 12, nodeGap: 12, draggable: false, emphasis: { focus: "adjacency" },
          data: Object.keys(nombres).map(function (n) { return { name: n, itemStyle: { color: enRuta[n] ? modo.resalte : g.oscuro, borderWidth: 0 } }; }),
          links: d.enlaces.map(function (e) { var activo = e[0] === destino || e[1] === destino; return { source: e[0], target: e[1], value: e[2], lineStyle: { color: activo ? modo.resalte : g.oscuro, opacity: activo ? 0.55 : 0.22 } }; }),
          label: { color: modo.texto, fontSize: 11 }, lineStyle: { curveness: 0.5 } }]
      };
    }
  });

  agregar({
    id: "treemap", nombre: "Treemap", grupo: "complementario", tipo: "echarts",
    cuando: "Muchas partes de un todo, donde importa el peso relativo y no el valor exacto. Lo pequeño se agrupa en «Otros».",
    ejemplo: { items: ENTIDADES.map(function (n, i) { return [n, MENCIONES[i]]; }), resaltar: [0, 1], minimoPorcentaje: 9 },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var total = d.items.reduce(function (suma, item) { return suma + item[1]; }, 0);
      var grandes = []; var pequenos = [];
      d.items.forEach(function (item, i) { (item[1] / total * 100 >= d.minimoPorcentaje ? grandes : pequenos).push({ item: item, indice: i }); });
      var nodos = grandes.map(function (entrada) {
        var activo = d.resaltar.indexOf(entrada.indice) >= 0; var relleno = activo ? modo.resalte : g.claro;
        return { name: entrada.item[0], value: entrada.item[1], itemStyle: { color: relleno }, label: { color: textoSobre(relleno) } };
      });
      if (pequenos.length) {
        var suma = pequenos.reduce(function (acumulado, entrada) { return acumulado + entrada.item[1]; }, 0);
        nodos.push({ name: "Otros (" + pequenos.length + ")", value: suma, itemStyle: { color: g.muyClaro }, label: { color: textoSobre(g.muyClaro) } });
      }
      return {
        series: [{ type: "treemap", roam: false, nodeClick: false, breadcrumb: { show: false }, left: 0, right: 0, top: 0, bottom: 0, width: "100%", height: "100%",
          itemStyle: { borderColor: modo.fondo, borderWidth: 2, gapWidth: 2, borderRadius: 3 },
          label: { fontSize: 12, formatter: "{b}\n{c}", fontFamily: mono(), overflow: "break" }, data: nodos }]
      };
    }
  });

  agregar({
    id: "bala", nombre: "Gráfico de bala", grupo: "complementario", tipo: "echarts",
    cuando: "Comparar un resultado contra una meta y contra rangos de referencia (malo, aceptable, bueno).",
    ejemplo: { metricas: ["Relevancia", "Cobertura", "Sin duplicados"], actual: [72, 55, 96], meta: [60, 70, 95], rangos: [50, 30, 20] },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var tonos = [g.oscuro, g.claro, g.muyClaro];
      var bandas = d.rangos.map(function (ancho, i) { return { type: "bar", stack: "r", silent: true, barWidth: "62%", data: d.metricas.map(function () { return ancho; }), itemStyle: { color: tonos[i], opacity: i === 0 ? 0.55 : 1 } }; });
      return {
        grid: { top: 6, right: 40, bottom: 6, left: 8, containLabel: true },
        xAxis: { type: "value", min: 0, max: 100, show: false, splitLine: { show: false } },
        yAxis: { type: "category", inverse: true, data: d.metricas, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: modo.texto } },
        series: bandas.concat([
          { type: "bar", barGap: "-100%", barWidth: "24%", z: 3, data: d.actual, itemStyle: { color: modo.resalte }, label: { show: true, position: "right", distance: 10, color: modo.texto, fontFamily: mono(), fontSize: 11, formatter: function (p) { return p.value + " %"; } } },
          { type: "scatter", z: 4, symbol: "rect", symbolSize: [3, 26], data: d.meta.map(function (m, i) { return [m, i]; }), itemStyle: { color: modo.texto }, silent: true }
        ])
      };
    }
  });

  agregar({
    id: "puntos", nombre: "Gráfico de puntos", grupo: "complementario", tipo: "echarts",
    cuando: "Comparar dos momentos o grupos por categoría con más precisión y menos tinta que las barras.",
    ejemplo: { categorias: ["Agentes", "RAG", "MCP", "Razonamiento", "Multimodal"], antes: [980, 880, 40, 180, 160], despues: [1284, 902, 311, 268, 254], etiquetaAntes: "S41", etiquetaDespues: "S46", resaltar: 2 },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo);
      return {
        grid: { top: 22, right: 20, bottom: 6, left: 8, containLabel: true },
        xAxis: { type: "value", show: false, min: 0, splitLine: { show: false } },
        yAxis: { type: "category", inverse: true, data: d.categorias, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: modo.texto } },
        series: [
          { type: "bar", stack: "v", silent: true, barWidth: 3, data: d.antes.map(function (a, i) { return Math.min(a, d.despues[i]); }), itemStyle: { color: "transparent" } },
          { type: "bar", stack: "v", silent: true, barWidth: 3, data: d.antes.map(function (a, i) { return Math.abs(d.despues[i] - a); }), itemStyle: { color: g.claro } },
          { type: "scatter", name: d.etiquetaAntes, data: d.antes.map(function (a, i) { return [a, i]; }), symbolSize: 11, itemStyle: { color: g.oscuro },
            label: { show: true, position: "top", color: modo.textoSecundario, fontSize: 10, formatter: function (p) { return p.dataIndex === 0 ? d.etiquetaAntes : ""; } } },
          { type: "scatter", name: d.etiquetaDespues, data: d.despues.map(function (a, i) { return { value: [a, i], itemStyle: { color: i === d.resaltar ? modo.resalte : g.oscuro } }; }), symbolSize: 13,
            label: { show: true, position: "top", color: modo.resalte, fontWeight: 700, fontSize: 10, formatter: function (p) { return p.dataIndex === 0 ? d.etiquetaDespues : ""; } } }
        ]
      };
    }
  });

  agregar({
    id: "unidades", nombre: "Gráfico de unidades", grupo: "complementario", tipo: "html",
    cuando: "Una proporción que la audiencia debe sentir: «66 de cada 100». Cada cuadro es una unidad.",
    ejemplo: { total: 100, destacadas: 66, frase: "66 de cada 100 menciones hablan de agentes o de RAG" },
    html: function (d) {
      d = d || this.ejemplo; var celdas = "";
      for (var i = 0; i < d.total; i++) { celdas += '<i style="display:block;aspect-ratio:1;border-radius:2px;background:' + (i < d.destacadas ? "var(--marca-azul-500)" : "var(--marca-neutro-300)") + '"></i>'; }
      return '<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px;max-width:' + (d.ancho || 15) + 'rem">' + celdas + '</div><div style="margin-top:.7rem;font-size:.9rem;font-weight:600;max-width:20rem">' + d.frase + "</div>";
    }
  });

  agregar({
    id: "radar", nombre: "Radar", grupo: "complementario", tipo: "echarts", asterisco: true,
    nota: "* El libro desaconseja el radar (cuesta comparar áreas y ángulos). Está aquí por preferencia de Juan: úsalo con pocas series, pocos ejes y los ejes ordenados.",
    cuando: "El perfil de una o dos cosas a lo largo de varias dimensiones comparables. Máximo dos series y cinco o seis ejes.",
    ejemplo: { indicadores: ["Menciones", "Crecimiento", "Fuentes", "Código", "Papers"], series: { Agentes: [90, 45, 80, 70, 85], MCP: [30, 95, 55, 85, 40] }, resaltar: "MCP" },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo);
      return {
        legend: { top: 0, icon: "roundRect", itemWidth: 14, itemHeight: 5, textStyle: { color: modo.textoSecundario, fontSize: 11 } },
        radar: { radius: "62%", center: ["50%", "56%"], shape: "polygon", indicator: d.indicadores.map(function (nombre) { return { name: nombre, max: 100 }; }),
          axisName: { color: modo.texto, fontSize: 12 }, splitNumber: 4, splitLine: { lineStyle: { color: modo.cuadricula } }, splitArea: { show: false }, axisLine: { lineStyle: { color: modo.cuadricula } } },
        series: [{ type: "radar", symbol: "circle", symbolSize: 6,
          data: Object.keys(d.series).map(function (nombre) {
            var activo = nombre === d.resaltar; var color = activo ? modo.resalte : g.oscuro;
            return { name: nombre, value: d.series[nombre], z: activo ? 3 : 2, itemStyle: { color: color }, lineStyle: { color: color, width: activo ? 3.5 : 2.5 }, areaStyle: { color: color, opacity: activo ? 0.2 : 0.08 } };
          }) }]
      };
    }
  });

  agregar({
    id: "embudo", nombre: "Embudo", grupo: "complementario", tipo: "echarts",
    cuando: "Cómo se va filtrando algo etapa por etapa: cuánto entra, cuánto queda y qué parte pasa a la siguiente.",
    ejemplo: { etapas: [["Elementos recogidos", 3336], ["Sin duplicados", 2410], ["Clasificados", 1500], ["Relevantes", 240], ["En el resumen", 60]] },
    opcion: function (modo, d) {
      d = d || this.ejemplo; var g = grises(modo); var ultimo = d.etapas.length - 1;
      var datos = d.etapas.map(function (etapa, i) {
        var anterior = i === 0 ? null : d.etapas[i - 1][1]; var relleno = i === ultimo ? modo.resalte : mezclar(g.muyClaro, g.oscuro, i / Math.max(ultimo - 1, 1));
        var detalle = anterior ? "  (" + Math.round(etapa[1] / anterior * 100) + " % del paso anterior)" : "";
        return { name: etapa[0], value: etapa[1], itemStyle: { color: relleno }, label: { formatter: etapa[0] + "\n" + num(etapa[1]) + detalle, color: i === ultimo ? modo.resalte : modo.texto, fontWeight: i === ultimo ? 700 : 500 } };
      });
      return {
        series: [{ type: "funnel", sort: "none", funnelAlign: "left", left: 4, top: 6, bottom: 6, width: "46%", gap: 4, minSize: "6%", maxSize: "100%",
          itemStyle: { borderWidth: 0 }, label: { show: true, position: "right", fontSize: 11, fontFamily: mono(), lineHeight: 15 }, labelLine: { show: true, length: 14, lineStyle: { color: modo.bordeFuerte } }, data: datos }]
      };
    }
  });

  global.RecetasMarca = {
    todas: RECETAS,
    base: RECETAS.filter(function (r) { return r.grupo === "base"; }),
    complementarias: RECETAS.filter(function (r) { return r.grupo === "complementario"; }),
    porId: function (id) { return RECETAS.filter(function (r) { return r.id === id; })[0]; }
  };
})(window);
