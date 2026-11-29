/* Marca v0.7.0. Generado por `python -m marca construir`: no editar a mano.
   Uso: MarcaGraficos.registrar(echarts);
   echarts.init(nodo, MarcaGraficos.nombreTema(oscuro)).
   El tema independiente de librería está en MarcaGraficos.tema. */
(function (global) {
  "use strict";
  var TEMA = {
  "paletas": {
    "categorica": [
      "#2a5dfa",
      "#ffbc36",
      "#4eccd3",
      "#d13d91",
      "#bd7fe8",
      "#137738",
      "#d24c49",
      "#53be70"
    ],
    "seriesFiables": 6,
    "secuencial": [
      "#dde8ff",
      "#c0d4ff",
      "#99baff",
      "#6e9aff",
      "#487bff",
      "#1842d2",
      "#041783"
    ],
    "divergente": [
      "#1842d2",
      "#487bff",
      "#99baff",
      "#e1e8f7",
      "#f5aa00",
      "#b97600",
      "#7d4c00"
    ]
  },
  "modos": {
    "claro": {
      "fondo": "#f7faff",
      "superficie": "#ffffff",
      "elevado": "#eff5ff",
      "texto": "#282e39",
      "textoSecundario": "#505868",
      "textoTenue": "#666f80",
      "borde": "#ccd4e6",
      "bordeFuerte": "#7d8699",
      "cuadricula": "#ccd4e6",
      "resalte": "#285bf5",
      "senal": "#bb78fe",
      "apagado": "#959fb1",
      "estados": {
        "exito": "#006b2d",
        "aviso": "#894400",
        "error": "#a21921",
        "info": "#005ca0"
      }
    },
    "oscuro": {
      "fondo": "#071027",
      "superficie": "#0e1629",
      "elevado": "#1a2438",
      "texto": "#eff5ff",
      "textoSecundario": "#b2bbcd",
      "textoTenue": "#8a92a4",
      "borde": "#262e3d",
      "bordeFuerte": "#7d8699",
      "cuadricula": "#262e3d",
      "resalte": "#6e9aff",
      "senal": "#bb78fe",
      "apagado": "#666f80",
      "estados": {
        "exito": "#7cd591",
        "aviso": "#f9ad00",
        "error": "#ff8d85",
        "info": "#68c6ff"
      }
    }
  },
  "tipografia": {
    "familia": {
      "titulares": "\"Bricolage Grotesque\", \"Bricolage Grotesque Variable\", system-ui, sans-serif",
      "cuerpo": "\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", system-ui, sans-serif",
      "mono": "\"JetBrains Mono\", ui-monospace, monospace"
    },
    "tamano": {
      "2xs": 10.24,
      "xs": 12.8,
      "base": 16,
      "lg": 20.0,
      "xl": 25.0
    },
    "peso": {
      "normal": 400,
      "seminegrita": 600,
      "extranegrita": 800
    }
  },
  "trazo": {
    "linea": 3,
    "punto": 6,
    "borde": 1,
    "radioBarra": 4.0
  },
  "margenes": {
    "arriba": 48,
    "derecha": 40.0,
    "abajo": 40.0,
    "izquierda": 48
  },
  "animacion": {
    "entrada": 900,
    "media": 300,
    "escalonado": 70,
    "curvaEntrada": [
      0.2,
      0.8,
      0.2,
      1
    ]
  }
};
  var TEMAS = {
  "claro": {
    "color": [
      "#2a5dfa",
      "#ffbc36",
      "#4eccd3",
      "#d13d91",
      "#bd7fe8",
      "#137738",
      "#d24c49",
      "#53be70"
    ],
    "backgroundColor": "transparent",
    "textStyle": {
      "fontFamily": "\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", system-ui, sans-serif",
      "color": "#505868",
      "fontSize": 12.8
    },
    "title": {
      "textStyle": {
        "fontFamily": "\"Bricolage Grotesque\", \"Bricolage Grotesque Variable\", system-ui, sans-serif",
        "fontWeight": 800,
        "color": "#282e39",
        "fontSize": 20.0
      },
      "subtextStyle": {
        "color": "#505868",
        "fontFamily": "\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", system-ui, sans-serif"
      }
    },
    "legend": {
      "textStyle": {
        "color": "#505868"
      }
    },
    "tooltip": {
      "backgroundColor": "#eff5ff",
      "borderColor": "#7d8699",
      "borderWidth": 1,
      "textStyle": {
        "color": "#282e39",
        "fontFamily": "\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", system-ui, sans-serif"
      },
      "extraCssText": "box-shadow:none;"
    },
    "line": {
      "lineStyle": {
        "width": 3
      },
      "symbol": "circle",
      "symbolSize": 6,
      "smooth": false
    },
    "visualMap": {
      "color": [
        "#041783",
        "#1842d2",
        "#487bff",
        "#6e9aff",
        "#99baff",
        "#c0d4ff",
        "#dde8ff"
      ]
    },
    "animation": true,
    "animationDuration": 900,
    "animationDurationUpdate": 300,
    "animationEasing": "quarticOut",
    "categoryAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#505868"
      },
      "splitLine": {
        "show": false,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "nameTextStyle": {
        "color": "#505868"
      }
    },
    "valueAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#505868"
      },
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "nameTextStyle": {
        "color": "#505868"
      }
    },
    "logAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#505868"
      },
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "nameTextStyle": {
        "color": "#505868"
      }
    },
    "timeAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#505868"
      },
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#ccd4e6"
        }
      },
      "nameTextStyle": {
        "color": "#505868"
      }
    }
  },
  "oscuro": {
    "color": [
      "#2a5dfa",
      "#ffbc36",
      "#4eccd3",
      "#d13d91",
      "#bd7fe8",
      "#137738",
      "#d24c49",
      "#53be70"
    ],
    "backgroundColor": "transparent",
    "textStyle": {
      "fontFamily": "\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", system-ui, sans-serif",
      "color": "#b2bbcd",
      "fontSize": 12.8
    },
    "title": {
      "textStyle": {
        "fontFamily": "\"Bricolage Grotesque\", \"Bricolage Grotesque Variable\", system-ui, sans-serif",
        "fontWeight": 800,
        "color": "#eff5ff",
        "fontSize": 20.0
      },
      "subtextStyle": {
        "color": "#b2bbcd",
        "fontFamily": "\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", system-ui, sans-serif"
      }
    },
    "legend": {
      "textStyle": {
        "color": "#b2bbcd"
      }
    },
    "tooltip": {
      "backgroundColor": "#1a2438",
      "borderColor": "#7d8699",
      "borderWidth": 1,
      "textStyle": {
        "color": "#eff5ff",
        "fontFamily": "\"Plus Jakarta Sans\", \"Plus Jakarta Sans Variable\", system-ui, sans-serif"
      },
      "extraCssText": "box-shadow:none;"
    },
    "line": {
      "lineStyle": {
        "width": 3
      },
      "symbol": "circle",
      "symbolSize": 6,
      "smooth": false
    },
    "visualMap": {
      "color": [
        "#041783",
        "#1842d2",
        "#487bff",
        "#6e9aff",
        "#99baff",
        "#c0d4ff",
        "#dde8ff"
      ]
    },
    "animation": true,
    "animationDuration": 900,
    "animationDurationUpdate": 300,
    "animationEasing": "quarticOut",
    "categoryAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#b2bbcd"
      },
      "splitLine": {
        "show": false,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "nameTextStyle": {
        "color": "#b2bbcd"
      }
    },
    "valueAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#b2bbcd"
      },
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "nameTextStyle": {
        "color": "#b2bbcd"
      }
    },
    "logAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#b2bbcd"
      },
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "nameTextStyle": {
        "color": "#b2bbcd"
      }
    },
    "timeAxis": {
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "axisTick": {
        "show": false
      },
      "axisLabel": {
        "color": "#b2bbcd"
      },
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#262e3d"
        }
      },
      "nameTextStyle": {
        "color": "#b2bbcd"
      }
    }
  }
};
  function reducirMovimiento() {
    return global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function registrar(echarts) {
    echarts.registerTheme("marca-claro", TEMAS.claro);
    echarts.registerTheme("marca-oscuro", TEMAS.oscuro);
  }
  function nombreTema(oscuro) {
    return oscuro ? "marca-oscuro" : "marca-claro";
  }
  function opciones(base) {
    var resultado = Object.assign({}, base);
    if (reducirMovimiento()) {
      resultado.animation = false;
    } else {
      resultado.animationDelay = function (indice) {
        return indice * TEMA.animacion.escalonado;
      };
    }
    return resultado;
  }
  global.MarcaGraficos = {
    tema: TEMA, temas: TEMAS, registrar: registrar,
    nombreTema: nombreTema, opciones: opciones
  };
})(window);
