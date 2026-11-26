/* Módulos interactivos de los temas 08, 11, 12, 13 y 16. Sin dependencias de servidor. */
(() => {
  "use strict";
  const $ = (id, root = document) => root.querySelector(id);
  const fmt = (x, d = 8) => Number(x).toLocaleString("es-PE", { maximumSignificantDigits: d });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const metric = (label, value) => `<div class="tema-metric"><span>${label}</span><strong>${value}</strong></div>`;

  const topics = {
    "08": {
      chapter: 4, chapterName: "Ajuste de curvas e interpolación", title: "Regresión por mínimos cuadrados",
      subtitle: "Ajusta una tendencia que resume mediciones con ruido, cuantifica qué tan bien representa los datos y decide cuándo una interpolación sería más adecuada.",
      formula: "y ≈ a₀ + a₁x", formulaSmall: "a₁ = Sₓᵧ / Sₓₓ · a₀ = ȳ − a₁x̄ · minimizar Σ(yᵢ − ŷᵢ)²",
      sections: [
        ["Regresión e interpolación responden preguntas distintas", "La interpolación construye una curva que pasa por todos los datos. La regresión busca una tendencia global y admite residuos, lo cual es útil cuando las mediciones contienen ruido. No obliga al modelo a pasar por cada punto.", "Si hay más observaciones que parámetros, normalmente el sistema queda sobredeterminado. Mínimos cuadrados elige los parámetros que minimizan la suma de cuadrados de los residuos."],
        ["Recta de mínimos cuadrados", "Para el modelo ŷ = a₀ + a₁x, cada residuo es eᵢ = yᵢ − ŷᵢ. El criterio minimiza S(a₀,a₁)=Σeᵢ². Al derivar S respecto de ambos parámetros aparecen las ecuaciones normales.", "Sₓₓ = Σ(xᵢ−x̄)², Sₓᵧ = Σ(xᵢ−x̄)(yᵢ−ȳ). Si Sₓₓ>0: a₁=Sₓᵧ/Sₓₓ y a₀=ȳ−a₁x̄."],
        ["Residuos y calidad del ajuste", "El residuo mantiene el signo de la diferencia entre medición y predicción. Un patrón curvo en los residuos puede revelar que una recta no describe bien el fenómeno.", "R² = 1 − SSE/SST compara la variación no explicada con la variación total. Un R² alto por sí solo no prueba causalidad, no valida extrapolaciones ni garantiza que el modelo sea apropiado."],
        ["Elegir y revisar el modelo", "La recta es apropiada si la relación es aproximadamente lineal en el intervalo de interés y los residuos no muestran estructura marcada. Un modelo polinómico puede capturar curvatura, pero añadir parámetros facilita el sobreajuste.", "Revisa unidades, valores atípicos, rango de los datos y residuos. Predice dentro del rango observado cuando sea posible; fuera de él se extrapola y la incertidumbre suele aumentar."]
      ],
      caseTitle: "Calibración lineal de un sensor de presión",
      caseText: "Un sensor entrega voltaje V y se compara con un patrón de presión P. Varias lecturas incluyen pequeñas fluctuaciones de medición; una recta de calibración permite convertir una nueva lectura a presión sin forzar que cada punto coincida exactamente.",
      caseSteps: ["Registra pares (Vᵢ, Pᵢ) y confirma que todos usan las mismas unidades.", "Calcula x̄, ȳ, Sₓₓ y Sₓᵧ; interpreta V como variable explicativa y P como respuesta.", "Obtén a₁=Sₓᵧ/Sₓₓ y a₀=ȳ−a₁x̄. El modelo calibrado es P̂=a₀+a₁V.", "Analiza residuos y R². Si queda un patrón sistemático, revisa el modelo en vez de confiar solo en R²."],
      caseConclusion: "El ajuste ofrece una calibración promedio respaldada por varias mediciones. La recta solo debe utilizarse en el intervalo de voltajes calibrado y tras revisar residuos.",
      calcTitle: "Ajusta tu propia recta",
      calcIntro: "Ingresa un par x,y por línea o separados por punto y coma. La herramienta calcula la recta y los residuos; los datos no salen de tu navegador.",
      calcForm: `<label class="wide form-label">Pares de datos (x, y)<textarea class="form-control" id="regDatos" rows="5" aria-describedby="regAyuda">0, 1.1\n1, 2.9\n2, 5.2\n3, 6.8\n4, 9.1</textarea><small id="regAyuda" class="form-text">Usa punto decimal. Separa x e y con coma.</small></label><label class="form-label">Predecir en x<input id="regX" class="form-control" type="number" step="any" value="2.5"></label><button class="btn btn-primary" type="submit">Calcular ajuste</button>`,
      calculate: calculateRegression,
      apps: [["Calibración", "Convertir la respuesta de un instrumento a una magnitud patrón, con intervalo y unidades explícitas."], ["Tendencias", "Resumir una relación aproximada entre dos magnitudes y comparar modelos candidatos."], ["Pronóstico local", "Estimar dentro del rango medido, después de comprobar residuos y supuestos."]],
      exercise: makeRegressionExercises
    },
    "11": {
      chapter: 4, chapterName: "Ajuste de curvas e interpolación", title: "Aproximación de Fourier",
      subtitle: "Representa una señal periódica como suma de senos y cosenos; aprende qué significan sus coeficientes, cómo truncar la serie y por qué aparecen oscilaciones cerca de un salto.",
      formula: "f(x) ≈ a₀/2 + Σ [aₙ cos(nx) + bₙ sin(nx)]", formulaSmall: "aₙ = (1/π)∫₋π^π f(x)cos(nx)dx · bₙ = (1/π)∫₋π^π f(x)sin(nx)dx",
      sections: [
        ["Una señal, varias frecuencias", "En el intervalo −π≤x≤π una función periódica suficientemente regular puede aproximarse mediante una combinación de componentes sinusoidales. Cada armónico n oscila n veces más rápido que el fundamental.", "La serie trigonométrica es a₀/2 + Σₙ₌₁∞[aₙcos(nx)+bₙsin(nx)]. Sus coeficientes se obtienen por proyección integral sobre senos y cosenos."],
        ["Simetría ahorra trabajo", "Si f es par, los coeficientes seno son cero; si f es impar, desaparecen el término constante y los cosenos. La simetría permite reducir integrales y anticipar qué armónicos estarán presentes.", "Onda cuadrada impar de amplitud A: f(x)=(4A/π)[sin x + sin(3x)/3 + sin(5x)/5 + …]. Solo aparecen armónicos impares."],
        ["Una serie truncada es una aproximación", "En una computadora solo se suman N términos. Añadir armónicos suele mejorar la representación global, pero aumenta el trabajo y no elimina de manera uniforme las oscilaciones cerca de discontinuidades.", "Cerca de un salto se observa el fenómeno de Gibbs: el sobreimpulso se concentra cada vez más cerca del salto, pero no desaparece por completo al aumentar N. En el salto, la serie converge al promedio de los límites laterales."],
        ["Coeficientes como contenido frecuencial", "La magnitud de cada par (aₙ,bₙ) informa cuánto contribuye una frecuencia. Para una señal medida, las integrales se reemplazan por sumas discretas y se debe cuidar el muestreo para evitar aliasing.", "La aproximación de Fourier es periódica por construcción. Si los extremos del intervalo no empalman, la extensión periódica introduce un salto y puede producir Gibbs aunque la señal original parezca suave dentro del intervalo."]
      ],
      caseTitle: "Síntesis de una onda cuadrada",
      caseText: "Un actuador conmuta entre −A y +A una vez por período. En lugar de enviar una señal discontinua ideal, se puede aproximar con una suma finita de armónicos para estudiar filtrado, respuesta y contenido de frecuencia.",
      caseSteps: ["Normaliza un período como −π<x<π y fija la amplitud A.", "La onda es impar: a₀=0 y aₙ=0. La integración de bₙ deja 4A/(nπ) para n impar y 0 para n par.", "Forma Sₙ(x)=(4A/π)Σ sin((2k−1)x)/(2k−1), con k=1,…,N.", "Evalúa varios N. Fuera de los saltos la suma se acerca a la señal; cerca de ellos queda un sobreimpulso característico."],
      caseConclusion: "La suma de Fourier aproxima la señal globalmente y revela su contenido armónico. En el salto no debe esperarse convergencia al valor unilateral +A o −A: el límite es el promedio, 0.",
      calcTitle: "Explora la reconstrucción de la onda",
      calcIntro: "Ajusta amplitud, cantidad de armónicos impares y posición x. Observa la suma parcial y compárala con el valor ideal de la onda cuadrada.",
      calcForm: `<label class="form-label">Amplitud A<input class="form-control" id="fourA" type="number" min="0.1" step="any" value="1"></label><label class="form-label">Armónicos impares N<input class="form-control" id="fourN" type="number" min="1" max="80" step="1" value="5"></label><label class="form-label">Posición x (rad)<input class="form-control" id="fourX" type="number" min="-3.14" max="3.14" step="any" value="1"></label><button class="btn btn-primary" type="submit">Reconstruir señal</button>`,
      calculate: calculateFourier,
      apps: [["Señales y sonido", "Separar una forma periódica en frecuencias para estudiar timbre, armónicos y filtrado."], ["Vibraciones", "Identificar frecuencias dominantes en respuestas periódicas de estructuras o máquinas."], ["Compresión aproximada", "Representar una señal suave con pocos coeficientes; las discontinuidades requieren cautela."]],
      exercise: makeFourierExercises
    },
    "12": {
      chapter: 5, chapterName: "Integración y derivación numérica", title: "Integración numérica",
      subtitle: "Aproxima integrales definidas con reglas de Newton–Cotes y extrapolación de Romberg, extiende la cuadratura a rectángulos y reconoce las condiciones de cada método.",
      formula: "∫ₐᵇ f(x)dx ≈ Σ wᵢ f(xᵢ)", formulaSmall: "Trapecio: O(h²) · Simpson 1/3: O(h⁴) · Romberg: extrapolación de T(h)",
      sections: [
        ["La integral como área acumulada", "La integral definida suma contribuciones locales. Si no existe una primitiva sencilla o solo se conocen muestras, una cuadratura reemplaza el área por áreas bajo polinomios sencillos.", "Con n subintervalos uniformes, h=(b−a)/n. Al reducir h aumenta el costo, pero normalmente disminuye el error de truncamiento mientras la función sea suficientemente suave."],
        ["Regla compuesta del trapecio", "En cada subintervalo, el integrando se aproxima por una recta. La suma compuesta usa los extremos una vez y los nodos interiores dos veces.", "Tₙ = h/2 [f(x₀)+2Σᵢ₌₁ⁿ⁻¹ f(xᵢ)+f(xₙ)]. Su error global es O(h²); es sencilla y admite cualquier n≥1."],
        ["Simpson 1/3 compuesta", "En cada par de subintervalos, una parábola interpola los tres nodos. La composición alterna pesos 4 y 2; por ello n debe ser par.", "Sₙ = h/3 [f₀+4f₁+2f₂+…+4fₙ₋₁+fₙ]. Para f suficientemente suave su error global es O(h⁴), y la regla es exacta para polinomios hasta grado 3."],
        ["Romberg y dominios bidimensionales", "Romberg comienza con trapecios cuyos pasos se van dividiendo entre dos. La extrapolación cancela términos pares del error; R(k,j)=R(k,j−1)+(R(k,j−1)−R(k−1,j−1))/(4ʲ−1).", "En un rectángulo se puede aplicar cuadratura en x e y, formando una regla producto. Integrar un polinomio de grado alto puede hacerse integrando su interpolante polinómico; Simpson es exacto hasta grado 3, mientras que grados superiores requieren más nodos o una regla adecuada. Integrar una función no es resolver una ecuación algebraica."],
        ["Tolerancia, suavidad y singularidades", "Más nodos no garantizan automáticamente más cifras si la función cambia bruscamente, tiene singularidades o se acumula redondeo. Conviene comparar mallas y revisar la convergencia.", "Si la función es periódica suave, trapecios compuestos puede ser muy preciso. Si hay un punto no suave, es preferible dividir el intervalo en ese punto o transformar el problema."]
      ],
      caseTitle: "Energía acumulada en un pulso",
      caseText: "La potencia de un proceso varía durante un pulso y se modela como P(t)=t² en 0≤t≤2. La energía es la integral de potencia en el tiempo: integrar datos de potencia da una estimación acumulada con unidades de energía.",
      caseSteps: ["Elige n=4 subintervalos: h=(2−0)/4=0.5; así n también es par para Simpson.", "Evalúa P(t)=t² en t=0, 0.5, 1, 1.5, 2: 0, 0.25, 1, 2.25, 4.", "Trapecio: T₄=0.5/2[0+2(0.25+1+2.25)+4]=2.75.", "Simpson: S₄=0.5/3[0+4(0.25)+2(1)+4(2.25)+4]=8/3≈2.6667. Aquí coincide con la integral exacta porque t² tiene grado menor que 3."],
      caseConclusion: "El trapecio sobreestima este ejemplo convexo y Simpson resulta exacto para el polinomio cuadrático. En datos reales sin fórmula exacta, comparar refinamientos de malla ayuda a juzgar la estabilidad.",
      calcTitle: "Compara trapecio, Simpson y Romberg",
      calcIntro: "Selecciona una función conocida, los límites y el número de subintervalos. Simpson exige un número par; Romberg muestra su tabla de extrapolación.",
      calcForm: `<label class="form-label">Función f(x)<select id="intFn" class="form-select"><option value="x2">x²</option><option value="x4">x⁴</option><option value="sin">sin(x)</option><option value="exp">eˣ</option><option value="cos">cos(x)</option></select></label><label class="form-label">Límite a<input id="intA" class="form-control" type="number" step="any" value="0"></label><label class="form-label">Límite b<input id="intB" class="form-control" type="number" step="any" value="2"></label><label class="form-label">Subintervalos n<input id="intN" class="form-control" type="number" min="2" max="256" step="1" value="4"></label><button class="btn btn-primary" type="submit">Integrar</button>`,
      extraCalc: `<div class="tema-subcalc"><h3><i class="bi bi-grid-3x3-gap me-2 text-primary"></i>Cuadratura producto en 2D</h3><p>Integra sobre un rectángulo [a,b]×[c,d] aplicando Simpson 1/3 en cada eje. n debe ser par.</p><form id="quad2DForm" class="tema-calc-form"><label class="form-label">Integrando<select id="quad2DFn" class="form-select"><option value="sum">1+x+y</option><option value="product">xy</option><option value="squares">x²+y²</option></select></label><label class="form-label">Límite x: a<input id="quadA" class="form-control" type="number" step="any" value="0"></label><label class="form-label">Límite x: b<input id="quadB" class="form-control" type="number" step="any" value="1"></label><label class="form-label">Límite y: c<input id="quadC" class="form-control" type="number" step="any" value="0"></label><label class="form-label">Límite y: d<input id="quadD" class="form-control" type="number" step="any" value="1"></label><label class="form-label">Subintervalos por eje<input id="quadN" class="form-control" type="number" min="2" max="64" step="2" value="4"></label><button class="btn btn-outline-primary" type="submit">Integrar en el rectángulo</button></form><div id="quad2DError" class="alert alert-danger mt-3" role="alert" hidden></div><div id="quad2DResult" class="tema-result" aria-live="polite"></div></div>`,
      calculate: calculateIntegration,
      apps: [["Energía y carga", "Integrar potencia o corriente en el tiempo para obtener energía o carga acumulada."], ["Áreas y volúmenes", "Estimar cantidades a partir de mediciones o integrandos sin antiderivada útil."], ["Cuadratura en 2D", "Integrar sobre regiones rectangulares aplicando una regla en cada eje o una cuadratura producto."]],
      exercise: makeIntegrationExercises
    },
    "13": {
      chapter: 5, chapterName: "Integración y derivación numérica", title: "Derivación numérica e interpolación",
      subtitle: "Deriva polinomios interpolantes, aproxima derivadas con diferencias finitas y compara sus errores con la diferenciación automática, incluso para órdenes superiores.",
      formula: "f′(x) ≈ [f(x+h) − f(x−h)]/(2h)", formulaSmall: "Diferencia centrada O(h²) · f″(x) ≈ [f(x−h)−2f(x)+f(x+h)]/h²",
      sections: [
        ["Derivar una aproximación o aproximar la derivada", "Si se construyó un polinomio interpolante Pₙ(x), sus derivadas se obtienen de forma algebraica y son derivadas exactas de Pₙ, aunque Pₙ solo aproxima a f.", "También pueden derivarse directamente las muestras mediante diferencias finitas. La precisión depende del espaciamiento, del patrón de nodos y de la suavidad del fenómeno."],
        ["Fórmulas y orden", "Adelante: [f(x+h)−f(x)]/h = f′(x)+O(h). Centrada: [f(x+h)−f(x−h)]/(2h)=f′(x)+O(h²). La versión centrada cancela términos de error de orden impar.", "Para la segunda derivada: [f(x−h)−2f(x)+f(x+h)]/h²=f″(x)+O(h²). Las derivadas superiores amplifican ruido porque implican restas y potencias mayores de 1/h."],
        ["Paso h: equilibrio entre errores", "Reducir h disminuye el error de truncamiento de una diferencia hacia adelante o centrada. Pero las restas de valores casi iguales pierden cifras y el redondeo crece al dividir por h o h².", "Por ello no conviene elegir h tan pequeño como sea posible. Se estima con varios pasos y se comprueba que haya una región de estabilidad; para datos ruidosos puede convenir suavizar primero."],
        ["Diferenciación automática", "La diferenciación automática aplica la regla de la cadena a las operaciones del programa y propaga derivadas junto con valores. No usa un incremento finito y no es lo mismo que derivar simbólicamente.", "Con números duales se propaga f(x+ε)=f(x)+f′(x)ε, con ε²=0. Da derivadas precisas hasta el redondeo para la función computada, aunque no elimina errores de medición ni problemas de mal condicionamiento."]
      ],
      caseTitle: "Velocidad a partir de la posición medida",
      caseText: "Un carro de ensayo recorre una trayectoria cuya posición aproximada cerca de t=2 s es s(t)=t³−2t. Para estimar velocidad instantánea con muestras se comparan diferencias hacia adelante y centradas con el valor analítico de referencia.",
      caseSteps: ["La velocidad es s′(t)=3t²−2; en t=2, la referencia exacta es 10 m/s.", "Con h=0.2, adelante: [s(2.2)−s(2)]/0.2 = 10.64 m/s.", "Centrada: [s(2.2)−s(1.8)]/0.4 = 10.04 m/s.", "La centrada queda más cerca porque su truncamiento es O(h²); la fórmula hacia adelante es O(h). Con mediciones ruidosas, reducir mucho h puede empeorar ambas estimaciones."],
      caseConclusion: "La diferencia centrada ofrece mayor orden para esta función suave y una malla interior disponible. En un extremo del intervalo solo se cuenta con datos a un lado; allí se usa una fórmula unilateral o se ajusta un interpolante local.",
      calcTitle: "Compara diferencias finitas y valor de referencia",
      calcIntro: "Elige una función, posición x, paso h y orden de derivada. El valor analítico sirve como control didáctico; en un problema experimental real podría no conocerse.",
      calcForm: `<label class="form-label">Función<select id="derFn" class="form-select"><option value="sin">sin(x)</option><option value="exp">eˣ</option><option value="poly">x³ + x</option></select></label><label class="form-label">Posición x<input id="derX" class="form-control" type="number" step="any" value="1"></label><label class="form-label">Paso h<input id="derH" class="form-control" type="number" min="0.000001" step="any" value="0.1"></label><label class="form-label">Orden de derivada<select id="derOrder" class="form-select"><option value="1">Primera</option><option value="2">Segunda</option><option value="3">Tercera</option><option value="4">Cuarta</option></select></label><button class="btn btn-primary" type="submit">Calcular diferencias</button>`,
      calculate: calculateDerivative,
      apps: [["Velocidad y aceleración", "Obtener cambio instantáneo de posición o cambio de velocidad a partir de una función o tabla."], ["Sensibilidad", "Estimar cómo cambia la salida de un modelo al modificar un parámetro."], ["Simulación científica", "Calcular gradientes y derivadas cuando el modelo se evalúa mediante un algoritmo."]],
      exercise: makeDerivativeExercises
    },
    "16": {
      chapter: 6, chapterName: "Ecuaciones diferenciales", title: "Introducción a las ecuaciones en derivadas parciales",
      subtitle: "Identifica qué distingue a una EDP de una EDO, reconoce condiciones iniciales y de frontera, y construye una primera solución por diferencias finitas para la ecuación del calor.",
      formula: "∂u/∂t = α ∂²u/∂x²", formulaSmall: "uᵢⁿ⁺¹ = uᵢⁿ + λ(uᵢ₋₁ⁿ − 2uᵢⁿ + uᵢ₊₁ⁿ) · λ=αΔt/Δx²",
      sections: [
        ["Qué describe una EDP", "Una ecuación diferencial parcial relaciona una función de varias variables independientes con sus derivadas parciales. Por ejemplo, la temperatura u(x,t) cambia tanto con la posición como con el tiempo.", "Una EDO depende de una variable independiente. En una EDP se deben especificar además las condiciones iniciales y de frontera para determinar una solución física concreta."],
        ["Tres familias importantes", "Las EDP elípticas suelen modelar estados estacionarios; las parabólicas describen difusión y evolución gradual; las hiperbólicas describen propagación de ondas y señales con velocidad finita.", "La ecuación del calor uₜ=αuₓₓ es parabólica; Laplace uₓₓ+uᵧᵧ=0 es elíptica; la onda uₜₜ=c²uₓₓ es hiperbólica. La clasificación orienta qué condiciones y esquemas pueden ser apropiados."],
        ["De continuo a una malla", "Se divide el espacio en nodos xᵢ=iΔx y el tiempo en niveles tⁿ=nΔt. Una diferencia central aproxima uₓₓ; una diferencia hacia adelante aproxima uₜ.", "Aplicadas al calor producen el esquema FTCS (adelante en tiempo, centrado en espacio): uᵢⁿ⁺¹=uᵢⁿ+λ(uᵢ₋₁ⁿ−2uᵢⁿ+uᵢ₊₁ⁿ), para nodos interiores."],
        ["Condiciones y estabilidad", "Una condición de Dirichlet fija temperatura en los extremos. Una condición de Neumann fija el flujo o la derivada normal. La condición inicial describe el perfil en t=0.", "Para el esquema explícito FTCS de la ecuación del calor 1D, la estabilidad requiere λ=αΔt/Δx²≤1/2. Si se excede, errores numéricos pueden crecer aunque la solución física sea suave. La condición de estabilidad es parte del método, no un detalle opcional."]
      ],
      caseTitle: "Difusión de calor en una barra",
      caseText: "Una barra aislada lateralmente parte caliente en el centro y sus extremos se mantienen a temperatura fija. El modelo 1D uₜ=αuₓₓ predice cómo se difunde el calor a lo largo del tiempo.",
      caseSteps: ["Fija los extremos (condición de Dirichlet) y establece el perfil inicial u(x,0).", "Elige Δx y Δt; calcula λ=αΔt/Δx² antes de avanzar.", "Para cada nodo interior calcula uᵢⁿ⁺¹=(1−2λ)uᵢⁿ+λuᵢ₋₁ⁿ+λuᵢ₊₁ⁿ.", "Comprueba λ≤1/2. La solución suaviza los picos y, si ambos extremos están fríos, la barra pierde calor progresivamente."],
      caseConclusion: "Este esquema explícito facilita ver la difusión paso a paso, pero su estabilidad impone una relación entre malla espacial y temporal. Una malla espacial más fina puede obligar a usar un paso temporal mucho menor.",
      calcTitle: "Simulador explícito del calor 1D",
      calcIntro: "Establece difusividad, malla y perfil inicial. El mapa de color representa temperatura a lo largo del espacio y el avance del tiempo. Los extremos se fijan a cero.",
      calcForm: `<label class="form-label">Difusividad α<input id="pdeAlpha" class="form-control" type="number" min="0.000001" step="any" value="1"></label><label class="form-label">Paso espacial Δx<input id="pdeDx" class="form-control" type="number" min="0.01" max="1" step="any" value="0.05"></label><label class="form-label">Paso temporal Δt<input id="pdeDt" class="form-control" type="number" min="0.000001" step="any" value="0.001"></label><label class="form-label">Pasos de tiempo<input id="pdeSteps" class="form-control" type="number" min="1" max="500" step="1" value="100"></label><button class="btn btn-primary" type="submit">Simular difusión</button>`,
      calculate: calculateHeat,
      apps: [["Transferencia de calor", "Predecir la evolución de temperaturas en barras, placas o componentes, según geometría y condiciones."], ["Potenciales", "Modelar campos estacionarios como temperatura de equilibrio o potencial eléctrico."], ["Ondas", "Describir vibraciones y propagación, respetando las condiciones iniciales y de frontera."]],
      exercise: makePDEExercises
    }
  };

  function renderTopic(id) {
    const t = topics[id];
    if (!t) return;
    const app = $("#app");
    const theory = t.sections.map(([title, p1, p2]) => `<div class="col-lg-6"><article class="tema-panel"><h3>${title}</h3><p>${p1}</p><div class="tema-math">${p2}</div></article></div>`).join("");
    const steps = t.caseSteps.map((s, i) => `<li class="tema-case-step"><b>${i + 1}</b><span>${s}</span></li>`).join("");
    const apps = t.apps.map(([title, text]) => `<div class="col-md-4"><article class="tema-insight"><strong>${title}</strong><span>${text}</span></article></div>`).join("");
    app.innerHTML = `<header class="header sticky-top"><nav class="navbar navbar-expand-xl" aria-label="Navegación principal"><div class="container-xl header-inner"><a href="../index.html" class="navbar-brand logo text-decoration-none"><span class="brand-icon"><i class="bi bi-cpu"></i></span><span class="sitename">Met<span>Num</span></span></a><button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navmenu" aria-label="Abrir menú"><span class="navbar-toggler-icon"></span></button><div class="collapse navbar-collapse" id="navmenu"><ul class="navbar-nav ms-auto align-items-xl-center"><li class="nav-item nav-course-item"><a href="../capitulo.html?capitulo=${t.chapter}" class="course-link"><i class="bi bi-arrow-left me-1"></i>Capítulo ${["", "I", "II", "III", "IV", "V", "VI"][t.chapter]}</a></li><li class="nav-item"><a href="#hero" class="nav-link">Inicio</a></li><li class="nav-item"><a href="#teoria" class="nav-link">Teoría</a></li><li class="nav-item"><a href="#caso" class="nav-link">Caso práctico</a></li><li class="nav-item"><a href="#calculadora" class="nav-link">Calculadora</a></li><li class="nav-item"><a href="#aplicaciones" class="nav-link">Aplicaciones</a></li><li class="nav-item"><a href="#autoevaluacion" class="nav-link">Autoevaluación</a></li></ul></div></div></nav></header>
    <main id="contenido"><section id="hero" class="hero"><div class="container"><div class="row gy-5 align-items-center"><div class="col-lg-6"><span class="tema-kicker">Capítulo ${["", "I", "II", "III", "IV", "V", "VI"][t.chapter]} · Tema ${id}</span><h1>${t.title}</h1><p class="lead mt-3">${t.subtitle}</p><div class="hero-buttons mt-4"><a class="btn btn-light btn-lg" href="#calculadora"><i class="bi bi-calculator me-2"></i>Probar la calculadora</a><a class="btn btn-outline-light btn-lg" href="#teoria">Estudiar la teoría</a></div></div><div class="col-lg-6"><div class="tema-formula-card"><span class="tema-formula-label">Idea central</span><div class="tema-formula">${t.formula}</div><p class="mb-0">Esta expresión resume el método principal del tema.</p><div class="tema-formula-small">${t.formulaSmall}</div></div></div></div></div></section>
    <section id="teoria" class="tema-section"><div class="container"><header class="tema-section-head"><span class="section-badge">Fundamentos</span><h2>Construye la idea paso a paso</h2><p>Conecta el modelo matemático con sus hipótesis, fórmulas y limitaciones antes de usarlo en un problema.</p></header><div class="row g-4">${theory}</div></div></section>
    <section id="caso" class="tema-section alt"><div class="container"><header class="tema-section-head"><span class="section-badge">Caso práctico</span><h2>${t.caseTitle}</h2><p>${t.caseText}</p></header><div class="tema-panel tema-case"><h3><i class="bi bi-list-ol me-2 text-primary"></i>Desarrollo del análisis</h3><ol class="list-unstyled mb-3">${steps}</ol><div class="alert alert-success mb-0"><strong>Conclusión:</strong> ${t.caseConclusion}</div></div></div></section>
    <section id="calculadora" class="tema-section"><div class="container"><header class="tema-section-head"><span class="section-badge">Calculadora / simulador</span><h2>${t.calcTitle}</h2><p>${t.calcIntro}</p></header><div class="tema-panel"><form id="calcForm" class="tema-calc-form">${t.calcForm}</form><div id="calcError" class="alert alert-danger mt-3" role="alert" hidden></div><div id="calcResult" class="tema-result" aria-live="polite"></div>${t.extraCalc||""}</div></div></section>
    <section id="aplicaciones" class="tema-section alt"><div class="container"><header class="tema-section-head"><span class="section-badge">Dónde se usa</span><h2>Del método a la ingeniería</h2></header><div class="row g-3">${apps}</div></div></section>
    <section id="autoevaluacion" class="tema-section"><div class="container"><header class="tema-section-head"><span class="section-badge">Autoevaluación de conocimientos</span><h2>Comprueba y practica</h2><p>Tres retos combinan comprensión y cálculo. Puedes leer la solución completa o abrir la práctica guiada, responder paso a paso y recibir pistas. Los valores numéricos cambian al generar una nueva serie.</p></header><div class="tema-exercise-toolbar"><div id="exerciseNav" class="tema-exercise-nav" role="group" aria-label="Selecciona un ejercicio"></div><button id="newExercises" type="button" class="btn btn-outline-secondary"><i class="bi bi-arrow-repeat me-1"></i>Nuevos valores</button></div><div id="exerciseArea" class="row g-4"></div></div></section></main>
    <footer class="tema-footer"><div class="container d-flex justify-content-between gap-3 flex-wrap"><span class="fw-bold">MetNum · Métodos Numéricos para Ingeniería</span><div class="d-flex gap-3"><a href="../capitulo.html?capitulo=${t.chapter}">← Volver al Capítulo ${["", "I", "II", "III", "IV", "V", "VI"][t.chapter]}</a><a href="#hero">Volver al inicio ↑</a></div></div></footer>`;
    $("#calcForm").addEventListener("submit", e => { e.preventDefault(); t.calculate(); });
    $("#calcForm").addEventListener("input", e => { if (e.target.matches("input,select,textarea")) { try { t.calculate(); } catch (_) { /* espera un valor válido */ } } });
    if($("#quad2DForm")){
      $("#quad2DForm").addEventListener("submit",e=>{e.preventDefault();calculate2D();});
      $("#quad2DForm").addEventListener("input",e=>{if(e.target.matches("input,select")){try{calculate2D();}catch(_){/* espera un valor válido */}}});
    }
    wireExercises(id, t);
  }

  function showCalcError(msg) { const e = $("#calcError"); e.textContent = msg; e.hidden = !msg; if (msg) $("#calcResult").innerHTML = ""; }
  function showCalc(html) { showCalcError(""); $("#calcResult").innerHTML = html; }
  function calculateRegression() {
    const rows = $("#regDatos").value.trim().split(/[\n;]+/).map(line => line.split(/[;,\s]+/).map(Number));
    if (rows.length < 2 || rows.some(r => r.length !== 2 || !r.every(Number.isFinite))) return showCalcError("Ingresa al menos dos pares x,y numéricos. Usa punto decimal y separa cada fila con salto de línea o punto y coma.");
    const n = rows.length, mx = rows.reduce((s, r) => s + r[0], 0) / n, my = rows.reduce((s, r) => s + r[1], 0) / n;
    const sxx = rows.reduce((s, r) => s + (r[0] - mx) ** 2, 0), sxy = rows.reduce((s, r) => s + (r[0] - mx) * (r[1] - my), 0);
    if (sxx <= Number.EPSILON * Math.max(1, Math.abs(mx))) return showCalcError("Todos los valores x son iguales; la pendiente no está definida.");
    const slope = sxy / sxx, intercept = my - slope * mx, pred = Number($("#regX").value);
    if (!Number.isFinite(pred)) return showCalcError("Ingresa un valor finito para la predicción.");
    const residuals = rows.map(([x, y]) => y - (intercept + slope * x)), sse = residuals.reduce((s, e) => s + e * e, 0), sst = rows.reduce((s, r) => s + (r[1] - my) ** 2, 0);
    const r2 = sst <= Number.EPSILON ? (sse <= Number.EPSILON ? 1 : NaN) : 1 - sse / sst;
    showCalc(`<strong>Modelo:</strong><div class="tema-math">ŷ = ${fmt(intercept)} ${slope < 0 ? "−" : "+"} ${fmt(Math.abs(slope))}x</div><div class="tema-result-grid">${metric("Pendiente a₁", fmt(slope))}${metric("Intercepto a₀", fmt(intercept))}${metric("R²", Number.isFinite(r2) ? fmt(r2) : "no definido")}${metric(`Predicción en x=${fmt(pred)}`, fmt(intercept + slope * pred))}</div><p class="mb-2"><strong>Residuos yᵢ−ŷᵢ:</strong> ${residuals.map(x => fmt(x)).join(", ")}</p><p class="mb-0 text-secondary">${pred < Math.min(...rows.map(r => r[0])) || pred > Math.max(...rows.map(r => r[0])) ? "La predicción está fuera del rango de x observados: es una extrapolación y debe interpretarse con cautela." : "La predicción está dentro del rango de x observados. Revisa además el patrón de residuos y las unidades."}</p>`);
  }
  function calculateFourier() {
    const A = Number($("#fourA").value), N = Number($("#fourN").value), x = Number($("#fourX").value);
    if (!(A > 0) || !Number.isInteger(N) || N < 1 || N > 80 || !Number.isFinite(x)) return showCalcError("Usa A>0, un entero entre 1 y 80 para N y una posición x finita.");
    let sum = 0; const terms = [];
    for (let k = 1; k <= N; k++) { const odd = 2 * k - 1, term = 4 * A / Math.PI * Math.sin(odd * x) / odd; sum += term; if (k <= 6) terms.push(`${fmt(term, 5)} (n=${odd})`); }
    const xr = ((x + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, atJump = Math.abs(Math.sin(xr)) < 1e-8;
    const exact = atJump ? 0 : Math.sin(xr) > 0 ? A : -A;
    showCalc(`<div class="tema-result-grid">${metric("Suma parcial Sₙ(x)", fmt(sum))}${metric("Valor ideal", atJump ? "promedio = 0" : fmt(exact))}${metric("Armónicos incluidos", `${N} impares · n=1…${2 * N - 1}`)}</div><p><strong>Primeros términos en esta posición:</strong> ${terms.join("; ")}${N > 6 ? "; …" : ""}</p><p class="mb-0 tema-warn">${atJump ? "Estás en una discontinuidad: la serie converge al promedio de los límites laterales, 0." : "La suma finita puede diferir del valor ideal; cerca de un salto aparece el sobreimpulso de Gibbs."}</p><canvas id="fourierPlot" class="tema-canvas mt-3" width="800" height="280" role="img" aria-label="Gráfico de la señal cuadrada y su suma parcial"></canvas>`);
    drawFourier(A, N);
  }
  function drawFourier(A, N) {
    const c = $("#fourierPlot"); if (!c) return; const ctx = c.getContext("2d"), w = c.width, h = c.height, pad = 35;
    ctx.clearRect(0, 0, w, h); ctx.strokeStyle = "#cbd5e1"; ctx.beginPath(); ctx.moveTo(pad, h / 2); ctx.lineTo(w - pad, h / 2); ctx.stroke();
    const px = x => pad + (x + Math.PI) / (2 * Math.PI) * (w - 2 * pad), py = y => h / 2 - y / (A * 1.35) * (h * .4);
    ctx.setLineDash([5, 5]); ctx.strokeStyle = "#94a3b8"; ctx.beginPath(); ctx.moveTo(px(-Math.PI), py(A)); ctx.lineTo(px(0), py(A)); ctx.moveTo(px(0), py(-A)); ctx.lineTo(px(Math.PI), py(-A)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = "#722f37"; ctx.lineWidth = 3; ctx.beginPath();
    for (let i = 0; i <= 600; i++) { const x = -Math.PI + i / 600 * 2 * Math.PI; let y = 0; for (let k = 1; k <= N; k++) { const n = 2 * k - 1; y += 4 * A / Math.PI * Math.sin(n * x) / n; } i ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)); }
    ctx.stroke();
  }
  const functions1D = { x2: x => x*x, x4: x => x**4, sin: Math.sin, exp: Math.exp, cos: Math.cos };
  const exactIntegrals = { x2:(a,b)=>(b**3-a**3)/3, x4:(a,b)=>(b**5-a**5)/5, sin:(a,b)=>Math.cos(a)-Math.cos(b), exp:(a,b)=>Math.exp(b)-Math.exp(a), cos:(a,b)=>Math.sin(b)-Math.sin(a) };
  function trap(f, a, b, n) { const h=(b-a)/n; let s=(f(a)+f(b))/2; for(let i=1;i<n;i++)s+=f(a+i*h); return h*s; }
  function simpson(f, a, b, n) { if(n%2) throw Error("Simpson 1/3 requiere un número par de subintervalos."); const h=(b-a)/n; let s=f(a)+f(b); for(let i=1;i<n;i++)s+=(i%2?4:2)*f(a+i*h); return h*s/3; }
  function calculateIntegration() {
    const f = functions1D[$("#intFn").value], a=Number($("#intA").value), b=Number($("#intB").value), n=Number($("#intN").value);
    if(!f||![a,b].every(Number.isFinite)||a===b||!Number.isInteger(n)||n<2||n>256)return showCalcError("Usa límites finitos y distintos, y un número entero de subintervalos entre 2 y 256.");
    if(n%2)return showCalcError("Simpson 1/3 requiere n par. Cambia n al siguiente entero par; trapecio y Romberg también quedan disponibles.");
    const T=trap(f,a,b,n), S=simpson(f,a,b,n), m=Math.min(6,Math.floor(Math.log2(n))); let R=Array.from({length:m+1},()=>Array(m+1).fill(null));
    for(let k=0;k<=m;k++){R[k][0]=trap(f,a,b,2**k);for(let j=1;j<=k;j++)R[k][j]=R[k][j-1]+(R[k][j-1]-R[k-1][j-1])/(4**j-1);}
    const rows=R.map((row,k)=>`<tr><th>${k} (${2**k} paneles)</th>${row.slice(0,k+1).map(x=>fmt(x)).map(v=>`<td>${v}</td>`).join("")}</tr>`).join("");
    const table=`<div class="tema-table-wrap mt-3"><table class="tema-table"><caption class="caption-top">Tabla triangular de Romberg; R(k,0) son trapecios refinados.</caption><thead><tr><th>k</th>${Array.from({length:m+1},(_,j)=>`<th>R(k,${j})</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
    const exact=exactIntegrals[$("#intFn").value](a,b);
    if(![T,S,R[m][m],exact].every(Number.isFinite))return showCalcError("El resultado excede el rango numérico para esos límites. Prueba con un intervalo menor.");
    showCalc(`<div class="tema-result-grid">${metric("Trapecio compuesto",fmt(T))}${metric("Simpson compuesto",fmt(S))}${metric(`Romberg R(${m},${m})`,fmt(R[m][m]))}</div><div class="tema-result-grid">${metric("Referencia analítica",fmt(exact))}${metric("Error |T−I|",fmt(Math.abs(T-exact)))}${metric("Error |S−I|",fmt(Math.abs(S-exact)))}</div><p class="mb-1"><strong>Pasos:</strong> h=(b−a)/n=${fmt((b-a)/n)}. Se integró en el sentido de a hacia b, así que los límites invertidos dan resultado negativo. Romberg usa su propia secuencia de mallas 1, 2, 4,… paneles; n controla el trapecio y Simpson mostrados arriba.</p>${table}<p class="tema-callout mt-3 mb-0">Una coincidencia entre reglas no demuestra por sí sola que todos los dígitos sean correctos. Refina la malla y compara estabilización; confirma suavidad en [a,b]. El ejemplo x⁴ permite observar que Simpson no es exacto para polinomios de grado 4.</p>`);
  }
  function calculate2D(){
    const kind=$("#quad2DFn").value,a=Number($("#quadA").value),b=Number($("#quadB").value),c=Number($("#quadC").value),d=Number($("#quadD").value),n=Number($("#quadN").value),error=$("#quad2DError"),out=$("#quad2DResult");
    if(![a,b,c,d].every(Number.isFinite)||a===b||c===d||!Number.isInteger(n)||n<2||n>64||n%2){error.textContent="Usa límites finitos y distintos y un número par de subintervalos entre 2 y 64.";error.hidden=false;out.innerHTML="";return;}
    const f=(x,y)=>kind==="sum"?1+x+y:kind==="product"?x*y:x*x+y*y,weight=i=>i===0||i===n?1:i%2?4:2,hx=(b-a)/n,hy=(d-c)/n;let total=0;
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)total+=weight(i)*weight(j)*f(a+i*hx,c+j*hy);
    const value=total*hx*hy/9;
    const exact=kind==="sum"?(b-a)*(d-c)+(b*b-a*a)/2*(d-c)+(d*d-c*c)/2*(b-a):kind==="product"?(b*b-a*a)*(d*d-c*c)/4:(b**3-a**3)/3*(d-c)+(b-a)*(d**3-c**3)/3;
    error.hidden=true;out.innerHTML=`<div class="tema-result-grid">${metric("Simpson producto 2D",fmt(value))}${metric("Referencia analítica",fmt(exact))}${metric("Error absoluto",fmt(Math.abs(value-exact)))}</div><p class="mb-0">Se aplicó Simpson en x y en y: el peso de cada nodo es el producto de sus pesos 1, 4 o 2. Para estos integrandos polinómicos de grado bajo, la regla producto es exacta salvo redondeo.</p>`;
  }
  const derivFns={sin:{f:Math.sin,d:[null,Math.cos,x=>-Math.sin(x),x=>-Math.cos(x),Math.sin]},exp:{f:Math.exp,d:[null,Math.exp,Math.exp,Math.exp,Math.exp]},poly:{f:x=>x**3+x,d:[null,x=>3*x*x+1,x=>6*x,x=>6,()=>0]}};
  function finiteDerivative(f,x,h,order){
    if(order===1)return (f(x+h)-f(x-h))/(2*h);
    if(order===2)return (f(x-h)-2*f(x)+f(x+h))/(h*h);
    if(order===3)return (f(x+2*h)-2*f(x+h)+2*f(x-h)-f(x-2*h))/(2*h**3);
    return (f(x-2*h)-4*f(x-h)+6*f(x)-4*f(x+h)+f(x+2*h))/(h**4);
  }
  function calculateDerivative(){
    const fn=derivFns[$("#derFn").value],x=Number($("#derX").value),h=Number($("#derH").value),order=Number($("#derOrder").value);
    if(!fn||![x,h].every(Number.isFinite)||h<=0||![1,2,3,4].includes(order)||Math.abs(x)>1e4||h>1e3)return showCalcError("Ingresa x finito (|x|≤10000), un paso h>0 (h≤1000) y un orden de 1 a 4.");
    const approx=finiteDerivative(fn.f,x,h,order), exact=fn.d[order](x), error=Math.abs(approx-exact);
    if(![approx,exact,error].every(Number.isFinite))return showCalcError("La función excede el rango numérico para estos valores. Prueba con x o h de menor magnitud.");
    showCalc(`<div class="tema-result-grid">${metric(`Diferencia centrada de orden ${order}`,fmt(approx))}${metric("Derivada analítica de referencia",fmt(exact))}${metric("Error absoluto observado",fmt(error))}</div><div class="tema-math">${order===1?"[f(x+h)−f(x−h)]/(2h)":order===2?"[f(x−h)−2f(x)+f(x+h)]/h²":order===3?"[f(x+2h)−2f(x+h)+2f(x−h)−f(x−2h)]/(2h³)":"[f(x−2h)−4f(x−h)+6f(x)−4f(x+h)+f(x+2h)]/h⁴"}</div><p class="mb-0 tema-warn">${h<1e-4?"Con h muy pequeño, el redondeo puede dominar. Prueba varios valores de h.":"Compara varios pasos: disminuir h reduce truncamiento solo hasta que el redondeo y la cancelación empiezan a dominar."} La derivada analítica aquí es una referencia didáctica.</p>`);
  }
  function calculateHeat(){
    const alpha=Number($("#pdeAlpha").value),dx=Number($("#pdeDx").value),dt=Number($("#pdeDt").value),steps=Number($("#pdeSteps").value),lambda=alpha*dt/dx**2;
    if(![alpha,dx,dt].every(Number.isFinite)||alpha<=0||dx<=0||dx>1||dt<=0||!Number.isInteger(steps)||steps<1||steps>500)return showCalcError("Usa α, Δx y Δt positivos, Δx≤1 y un entero de 1 a 500 pasos.");
    if(lambda>0.5)return showCalcError(`El esquema explícito no es estable con estos datos: λ=${fmt(lambda)}>0.5. Reduce Δt o aumenta Δx antes de simular.`);
    const nx=Math.round(1/dx); if(nx<2||nx>80)return showCalcError("El simulador requiere entre 2 y 80 intervalos espaciales; ajusta Δx.");
    const actualDx=1/nx, lam=alpha*dt/actualDx**2; if(lam>0.5)return showCalcError(`Al ajustar la malla a un intervalo unitario, λ=${fmt(lam)}>0.5. Reduce Δt.`);
    let u=Array.from({length:nx+1},(_,i)=>i===0||i===nx?0:100*Math.exp(-(((i/nx-.5)/.12)**2))), grid=[u.slice()];
    for(let k=0;k<steps;k++){const v=u.slice();for(let i=1;i<nx;i++)v[i]=u[i]+lam*(u[i-1]-2*u[i]+u[i+1]);u=v;if(k%Math.max(1,Math.floor(steps/60))===0||k===steps-1)grid.push(u.slice());}
    showCalc(`<div class="tema-result-grid">${metric("Número de Fourier λ",fmt(lam))}${metric("Condición de estabilidad","cumple λ≤0.5")}${metric("Tiempo simulado",`${fmt(steps*dt)} unidades`)}</div><canvas id="heatMap" class="tema-canvas" width="820" height="310" role="img" aria-label="Mapa de temperaturas en el espacio y el tiempo"></canvas><p class="small text-secondary mt-2 mb-0">Filas: avance temporal (inicio arriba, final abajo). Columnas: posición; los extremos permanecen a temperatura cero. Color claro = más caliente.</p>`);
    drawHeat(grid);
  }
  function drawHeat(grid){
    const c=$("#heatMap");if(!c)return;const ctx=c.getContext("2d"),w=c.width,h=c.height;
    for(let j=0;j<grid.length;j++)for(let i=0;i<grid[j].length;i++){const v=Math.max(0,Math.min(1,grid[j][i]/100));const hue=220-210*v;ctx.fillStyle=`hsl(${hue} 78% ${94-38*v}%)`;const x=i*w/grid[j].length,y=j*h/grid.length;ctx.fillRect(x,y,Math.ceil(w/grid[j].length)+1,Math.ceil(h/grid.length)+1);}
    ctx.strokeStyle="#334155";ctx.strokeRect(0,0,w,h);
  }

  const pick = a => a[Math.floor(Math.random()*a.length)];
  function q(title, prompt, answer, solution, steps, opts={}) { return {title,prompt,answer,solution,steps,type:opts.type||"number",tolerance:opts.tolerance||1e-5,options:opts.options||null}; }
  function makeRegressionExercises(){
    const b=pick([1,1.5,2,2.5,3]),a=pick([-1,0,1,2]);
    return [q("La idea del ajuste", "Hay más mediciones que parámetros en el modelo lineal. ¿Qué criterio define la recta de mínimos cuadrados?", "suma de cuadrados", "Se minimiza Σ(yᵢ−ŷᵢ)². Cuadrar los residuos evita que errores positivos y negativos se cancelen y penaliza más los residuos grandes.", [{prompt:"¿Qué se minimiza?",type:"choice",options:["Suma de residuos con signo","Suma de cuadrados de residuos","El mayor valor de x"],answer:1,hint:"Los residuos con signo podrían cancelarse."},{prompt:"¿Por qué se elevan al cuadrado?",type:"choice",options:["Para evitar cancelación de signos y penalizar desviaciones grandes","Para forzar que la recta pase por todos los puntos","Para que R² siempre sea 1"],answer:0,hint:"Considera lo que ocurriría al sumar +e y −e.",explain:"Los cuadrados son no negativos y penalizan más los desvíos mayores."}],{type:"choice",options:["Suma de cuadrados de los residuos","Suma de residuos con signo","Producto de las mediciones"]}),
      q("Calcula pendiente e intercepto", `Para los datos (−1, ${fmt(a-b)}), (0, ${fmt(a)}), (1, ${fmt(a+b)}), la recta sigue el patrón y=a+bx. ¿Cuánto vale la pendiente b?`, b, `Los datos son simétricos alrededor de x=0. La respuesta media es a en el centro y aumenta b por cada unidad que aumenta x; por eso a₁=${fmt(b)} y a₀=${fmt(a)}.`, [{prompt:"Calcula x̄ de −1, 0 y 1.",answer:0,hint:"Los extremos se cancelan."},{prompt:"Calcula ȳ de los tres valores y.",answer:a,hint:"El punto central es a y los desvíos −b,+b se cancelan."},{prompt:"Calcula Sₓᵧ/Sₓₓ para obtener la pendiente.",answer:b,hint:"Con estos datos simétricos el cociente se reduce a b."}]),
      q("Predicción y residuo", `Con ŷ=${fmt(a)}+${fmt(b)}x, estima y cuando x=2.`, a+2*b, `Sustituye x=2: ŷ=${fmt(a)}+${fmt(b)}·2=${fmt(a+2*b)}. Es una predicción del modelo, no una nueva observación; el residuo futuro no se conoce antes de medir.`, [{prompt:"¿Qué valor de x se sustituye?",answer:2,hint:"El enunciado pide estimar en x=2."},{prompt:"Calcula el término de pendiente a₁x.",answer:2*b,hint:`Multiplica ${fmt(b)} por 2.`},{prompt:"Suma intercepto y término de pendiente.",answer:a+2*b,hint:`Suma ${fmt(a)} y ${fmt(2*b)}.`}])];
  }
  function makeFourierExercises(){
    const A=pick([1,1.5,2,3]),x=pick([Math.PI/6,Math.PI/4,Math.PI/3]),n=pick([1,3,5]),first=4*A/Math.PI*Math.sin(x),term=4*A/Math.PI*Math.sin(n*x)/n;
    return [q("Simetría de la señal", "La onda cuadrada centrada entre −A y +A es impar. ¿Qué coeficientes se anulan por simetría?", "coseno", "Para una función impar en [−π,π], el producto f(x)cos(nx) es impar y su integral simétrica vale cero. También a₀=0. Pueden permanecer los coeficientes seno.", [{prompt:"¿La integral de una función impar en [−π,π] es…?",type:"choice",options:["Cero","El doble de la integral en [0,π]","Siempre π"],answer:0,hint:"Los aportes a izquierda y derecha se cancelan."},{prompt:"¿cos(nx) es par o impar?",type:"choice",options:["Par","Impar"],answer:0,hint:"cos(−nx)=cos(nx)."}],{type:"choice",options:["Los coeficientes coseno y el término constante","Solo los coeficientes seno","Ninguno"]}),
      q("Primer armónico", `Una onda cuadrada tiene amplitud A=${fmt(A)}. Calcula el primer armónico en x=π/2: 4A·sin(x)/π.`, 4*A/Math.PI, `Para n=1 y x=π/2, sin(π/2)=1. Así b₁ sin(x)=(4A/π)·1=${fmt(4*A/Math.PI)}.`, [{prompt:`Evalúa sin(π/2).`,answer:1,hint:"Es el máximo del seno."},{prompt:`Sustituye A=${fmt(A)} en 4A/π.`,answer:4*A/Math.PI,hint:"Multiplica A por 4 y divide entre π."}]),
      q("Aporte de un armónico impar", `Para A=${fmt(A)}, calcula bₙ sin(nx) en el armónico n=${n} y x=${fmt(x)} rad. Usa bₙ=4A/(nπ).`, term, `El aporte puntual es [4A/(nπ)]sin(nx). Con A=${fmt(A)}, n=${n} y x=${fmt(x)}, resulta ${fmt(term)}. Un coeficiente no es por sí solo el valor de la señal: debe multiplicarse por su seno y sumarse con otros términos.`, [{prompt:"Calcula el ángulo n·x.",answer:n*x,hint:`Multiplica ${n} por x.`},{prompt:"Calcula el coeficiente bₙ=4A/(nπ).",answer:4*A/(n*Math.PI),hint:"El denominador incluye n y π."},{prompt:"Multiplica bₙ por sin(nx).",answer:term,hint:"Evalúa el seno del ángulo del primer paso."}])];
  }
  function makeIntegrationExercises(){
    const b=pick([1,2,3,4]),n=pick([2,4,6]),trapx=b**3/2,exact=b**3/3;
    return [q("Condición de Simpson", "¿Qué condición debe cumplir el número n de subintervalos en Simpson compuesto 1/3?", "par", "La regla 1/3 trabaja sobre pares de subintervalos y usa nodos triples. Por eso el total n debe ser par.", [{prompt:"¿Cuántos subintervalos cubre un panel de Simpson 1/3?",type:"choice",options:["Uno","Dos","Tres"],answer:1,hint:"El panel tiene tres nodos equiespaciados."},{prompt:"Entonces el número total debe ser…",type:"choice",options:["Par","Impar"],answer:0,hint:"Los subintervalos se agrupan en pares."}],{type:"choice",options:["Par","Impar","Cualquier real"]}),
      q("Integral exacta de x²", `Calcula ∫₀^${b} x² dx, que también es la respuesta exacta para Simpson con n=${n}.`, exact, `Una primitiva de x² es x³/3. Al evaluar entre 0 y ${b}: ${b}³/3=${fmt(exact)}. Simpson 1/3 es exacto para cualquier polinomio de grado ≤3, siempre que n sea par.`, [{prompt:`Evalúa la primitiva en el extremo superior: ${b}³/3.`,answer:exact,hint:"Eleva b al cubo y divide entre tres."},{prompt:"¿Qué condición de n necesita Simpson compuesto?",type:"choice",options:["n par","n múltiplo de 3","n=1"],answer:0,hint:"Cada panel usa dos subintervalos.",explain:"n debe ser par para poder agrupar todos los intervalos de dos en dos."}]),
      q("Una aproximación con trapecio", `Usa un solo trapecio para ∫₀^${b}x²dx. Calcula T₁=h[f(0)+f(${b})]/2, con h=${b}.`, trapx, `f(0)=0 y f(${b})=${b}². Entonces T₁=${b}(0+${b}²)/2=${fmt(trapx)}. El valor exacto es ${fmt(exact)}; al ser x² convexa, la cuerda queda sobre la curva en este intervalo y el trapecio sobreestima.`, [{prompt:`Calcula f(${b})=${b}².`,answer:b*b,hint:"Eleva el límite superior al cuadrado."},{prompt:`Sustituye en T₁=${b}(f(0)+f(${b}))/2.`,answer:trapx,hint:"f(0)=0; multiplica por b y divide entre dos."},{prompt:`Compara T₁ con el valor exacto ${fmt(exact)}: ¿sobreestima?`,type:"choice",options:["Sí, porque T₁ es mayor","No, porque T₁ es menor","Son iguales"],answer:0,hint:"Compara los dos resultados numéricos."}])];
  }
  function makeDerivativeExercises(){
    const x=pick([1,2,3,4]),h=pick([0.1,0.2,0.5]),v=2*x,second=2;
    return [q("Polinomio interpolante", "Si los datos se representan exactamente por el interpolante P(x)=x²+2x, ¿cómo se obtiene la derivada del modelo?", "derivar el polinomio", "Se deriva algebraicamente P: P′(x)=2x+2. Es exacta para el polinomio interpolante, aunque puede diferir de la derivada de la función física original entre o fuera de los nodos.", [{prompt:"Deriva x² término a término.",type:"choice",options:["2x","x","2"],answer:0,hint:"Aplica la regla de la potencia."},{prompt:"¿Qué ocurre con la derivada de 2x?",type:"choice",options:["2","2x","0"],answer:0,hint:"La derivada de ax es a."}],{type:"choice",options:["Derivar el polinomio interpolante","Ajustar una regresión distinta","Usar siempre diferencia hacia adelante"]}),
      q("Primera derivada centrada", `Para f(x)=x², x=${x} y h=${h}, calcula [f(x+h)−f(x−h)]/(2h).`, v, `f(x+h)−f(x−h)=(x+h)²−(x−h)²=4xh. Al dividir por 2h queda 2x=${v}. Para un cuadrático, esta fórmula centrada coincide exactamente con la derivada.`, [{prompt:`Calcula (x+h)²−(x−h)²; simplifica simbólicamente.`,type:"choice",options:["4xh","2h²","2x²"],answer:0,hint:"Los términos x² y h² se cancelan al restar."},{prompt:`Divide 4xh entre 2h.`,answer:v,hint:"Se cancelan 2h y queda 2x."}]),
      q("Segunda derivada", `Con la misma función f(x)=x², usa [f(x−h)−2f(x)+f(x+h)]/h². ¿Qué resultado obtienes para x=${x}, h=${h}?`, second, `Al expandir (x−h)²−2x²+(x+h)², los términos con x se cancelan y queda 2h². Al dividir por h², la aproximación es 2; es exacta para x² salvo redondeo.`, [{prompt:"Al sumar los extremos, ¿cuánto queda antes del término −2x²?",type:"choice",options:["2x²+2h²","2x²−2h²","4xh"],answer:0,hint:"Expande ambas cuadráticas: los términos ±2xh se cancelan."},{prompt:"Resta 2x² y divide entre h².",answer:2,hint:"Queda 2h²/h²."}])];
  }
  function makePDEExercises(){
    const alpha=pick([0.5,1,2]),dx=pick([0.1,0.2,0.25]),dt=dx*dx/(4*alpha),lambda=alpha*dt/(dx*dx);
    return [q("Identifica el modelo", "La ecuación uₜ=αuₓₓ describe difusión de calor. ¿A qué familia de EDP pertenece?", "parabólica", "La ecuación del calor es parabólica. Las ecuaciones parabólicas modelan procesos difusivos y suavizan gradientes conforme avanza el tiempo.", [{prompt:"¿Qué proceso representa típicamente una EDP parabólica?",type:"choice",options:["Difusión","Estado potencial estacionario","Propagación ideal de ondas"],answer:0,hint:"Piensa en la evolución del calor."},{prompt:"¿La ecuación del calor tiene segunda derivada temporal?",type:"choice",options:["No, tiene primera derivada temporal","Sí, tiene segunda derivada temporal"],answer:0,hint:"Observa el subíndice t en uₜ."}],{type:"choice",options:["Parabólica","Elíptica","Hiperbólica"]}),
      q("Comprueba estabilidad", `Para α=${alpha} y Δx=${dx}, la condición FTCS es Δt≤Δx²/(2α). Calcula el Δt máximo.`, dx*dx/(2*alpha), `Despeja: Δtₘₐₓ=Δx²/(2α)=${dx}²/(2·${alpha})=${fmt(dx*dx/(2*alpha))}. Un paso mayor hace que λ supere 1/2 y puede volver inestable este esquema explícito.`, [{prompt:`Calcula Δx²=${dx}².`,answer:dx*dx,hint:"Eleva el paso espacial al cuadrado."},{prompt:`Calcula 2α=2·${alpha}.`,answer:2*alpha,hint:"Multiplica la difusividad por dos."},{prompt:"Divide Δx² entre 2α.",answer:dx*dx/(2*alpha),hint:"Usa los dos resultados anteriores."}]),
      q("Un paso de difusión", `En un nodo interior, λ=${fmt(lambda)} y los valores actuales son uᵢ₋₁=0, uᵢ=1, uᵢ₊₁=0. Calcula uᵢⁿ⁺¹.`, 1-2*lambda, `FTCS: uᵢⁿ⁺¹=uᵢⁿ+λ(uᵢ₋₁−2uᵢ+uᵢ₊₁)=1+${fmt(lambda)}(0−2+0)=${fmt(1-2*lambda)}. El pico central baja: el calor se difunde hacia los vecinos.`, [{prompt:"Calcula el laplaciano discreto 0−2·1+0.",answer:-2,hint:"El valor central se resta dos veces."},{prompt:`Multiplica λ por −2: ${fmt(lambda)}·(−2).`,answer:-2*lambda,hint:"El resultado es negativo."},{prompt:"Suma el cambio al valor central inicial 1.",answer:1-2*lambda,hint:"Resta la pérdida al uno inicial."}])];
  }

  let currentExercises=[], currentIndex=0, attempts=0, finalAttempts=0, stepIndex=0;
  function wireExercises(id,t){
    const build=()=>{currentExercises=t.exercise();currentIndex=0;renderExerciseNav();renderExercise();};
    $("#newExercises").addEventListener("click",build);build();
  }
  function renderExerciseNav(){
    $("#exerciseNav").innerHTML=currentExercises.map((e,i)=>`<button class="btn btn-outline-secondary ${i===currentIndex?"active":""}" data-ex="${i}" type="button">Reto ${i+1}</button>`).join("");
    $("#exerciseNav").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{currentIndex=Number(b.dataset.ex);renderExerciseNav();renderExercise();}));
  }
  function renderExercise(){
    attempts=0;finalAttempts=0;stepIndex=0;const e=currentExercises[currentIndex];
    const choices=e.options?`<div class="d-grid gap-2">${e.options.map((o,i)=>`<label class="form-check tema-answer-option"><input class="form-check-input" type="radio" name="answer" value="${i}"><span class="form-check-label">${esc(o)}</span></label>`).join("")}</div>`:`<label for="exerciseAnswer" class="form-label">Tu respuesta <span class="text-secondary">(valor numérico)</span></label><input id="exerciseAnswer" class="form-control" type="number" step="any" inputmode="decimal" aria-describedby="answerHelp"><small id="answerHelp" class="form-text">Se acepta una diferencia pequeña por redondeo.</small>`;
    $("#exerciseArea").innerHTML=`<div class="col-12"><article class="tema-panel tema-exercise-card"><header class="tema-exercise-heading"><span class="tema-badge text-bg-light">Reto ${currentIndex+1} de 3</span><h3>${e.title}</h3><p>${e.prompt}</p></header><div class="tema-exercise-body"><div class="tema-exercise-layout"><div class="tema-answer-box"><h4 class="h6 fw-bold">Resuelve</h4>${choices}<div class="d-flex flex-wrap gap-2 mt-3"><button id="checkAnswer" class="btn btn-primary" type="button">Comprobar</button><button id="showSolution" class="btn btn-outline-primary" type="button"><i class="bi bi-book me-1"></i>Leer desarrollo completo</button><button id="openGuide" class="btn btn-outline-danger" type="button"><i class="bi bi-signpost-2 me-1"></i>Practicar desarrollo guiado</button></div><div id="answerFeedback" class="tema-feedback" aria-live="polite"></div><div id="fullSolution" class="tema-solution"><strong>Desarrollo completo.</strong> ${e.solution}</div></div><aside id="guideBox" class="tema-guide-box" aria-label="Desarrollo guiado"><div class="tema-guide-top"><strong><i class="bi bi-stars me-1"></i>Vamos paso a paso</strong><button id="closeGuide" class="btn btn-sm btn-outline-secondary" type="button" aria-label="Cerrar práctica guiada">Cerrar</button></div><div id="guideProgress" class="tema-progress"><span></span></div><p id="guideCount" class="small text-secondary"></p><div id="stepContent"></div><div id="stepFeedback" class="tema-feedback" aria-live="polite"></div><div id="stepFinish" class="tema-finish"></div><div class="d-flex gap-2 mt-3"><button id="checkStep" class="btn btn-primary btn-sm" type="button">Comprobar paso</button><button id="continueStep" class="btn btn-success btn-sm" type="button" hidden>Siguiente paso <i class="bi bi-arrow-right ms-1"></i></button></div></aside></div></div></article></div>`;
    $("#showSolution").addEventListener("click",()=>$("#fullSolution").classList.toggle("show"));
    $("#openGuide").addEventListener("click",()=>{ $("#guideBox").classList.add("show");renderStep();$("#guideBox").scrollIntoView({behavior:"smooth",block:"nearest"}); });
    $("#closeGuide").addEventListener("click",()=>$("#guideBox").classList.remove("show"));
    $("#checkAnswer").addEventListener("click",checkFinalAnswer);
    $("#checkStep").addEventListener("click",checkGuidedStep);
    $("#continueStep").addEventListener("click",()=>{stepIndex++;attempts=0;renderStep();});
  }
  function parseChoice(container){const r=$("input[name=answer]:checked",container);return r?Number(r.value):null;}
  function correct(value,step){
    if(step.type==="choice")return Number(value)===step.answer;
    const n=Number(value);return value!==""&&Number.isFinite(n)&&Math.abs(n-step.answer)<=Math.max(step.tolerance||1e-5,Math.abs(step.answer)*1e-5);
  }
  function readFinalAnswer(){const e=currentExercises[currentIndex];return e.options?parseChoice(document):($("#exerciseAnswer")?.value??"");}
  function checkFinalAnswer(){
    const e=currentExercises[currentIndex],value=readFinalAnswer(),box=$("#answerFeedback");box.className="tema-feedback show";
    if(value===null||value===""){box.classList.add("retry");box.textContent="Elige una opción o escribe un valor antes de comprobar.";return;}
    finalAttempts++;
    // En los retos conceptuales la primera alternativa es la correcta.
    const ok=e.options?value===0:correct(value,{type:"number",answer:e.answer,tolerance:e.tolerance});
    box.classList.add(ok?"ok":"retry");box.textContent=ok?"¡Correcto! Ya identificaste la idea clave.":`Aún no coincide. ${finalAttempts<3?"Revisa la fórmula y prueba otra vez; también puedes abrir la práctica guiada para recibir una pista.":"Llevas tres intentos; puedes consultar el desarrollo completo o avanzar paso a paso en la práctica guiada."}`;
  }
  function renderStep(){
    const e=currentExercises[currentIndex],total=e.steps.length;
    $("#stepFeedback").className="tema-feedback";$("#stepFeedback").textContent="";$("#stepFinish").className="tema-finish";$("#continueStep").hidden=true;$("#checkStep").hidden=false;$("#checkStep").disabled=false;
    if(stepIndex>=total){$("#guideCount").textContent="Desarrollo guiado completado";$("#guideProgress span").style.width="100%";$("#stepContent").innerHTML="";$("#stepFeedback").className="tema-feedback";$("#stepFinish").classList.add("show");$("#stepFinish").innerHTML=`<strong>¡Lo lograste!</strong> Terminaste el razonamiento. ${e.solution}`;$("#checkStep").hidden=true;$("#continueStep").hidden=true;return;}
    const s=e.steps[stepIndex];
    $("#guideCount").textContent=`Paso ${stepIndex+1} de ${total} · Cada intento te acerca a la solución.`;
    $("#guideProgress span").style.width=`${(stepIndex/total)*100}%`;
    const input=s.type==="choice"?`<div class="d-grid gap-2 mt-2">${s.options.map((o,i)=>`<label class="form-check"><input class="form-check-input" type="radio" name="stepAnswer" value="${i}"><span class="form-check-label">${esc(o)}</span></label>`).join("")}</div>`:`<label class="form-label mt-2" for="stepAnswer">Tu respuesta</label><input id="stepAnswer" class="form-control" type="number" step="any" inputmode="decimal">`;
    $("#stepContent").innerHTML=`<div class="tema-step-prompt">${s.prompt}${input}</div>`;
  }
  function readStepAnswer(s){if(s.type==="choice"){const r=$("input[name=stepAnswer]:checked");return r?Number(r.value):null;}return $("#stepAnswer")?.value??"";}
  function checkGuidedStep(){
    const e=currentExercises[currentIndex],s=e.steps[stepIndex],value=readStepAnswer(s),fb=$("#stepFeedback");if(value===null||value===""){fb.className="tema-feedback show retry";fb.textContent="Escribe tu resultado o selecciona una alternativa para continuar.";return;}
    attempts++;const ok=correct(value,s);fb.className=`tema-feedback show ${ok?"ok":"retry"}`;
    if(ok){fb.innerHTML=`¡Bien! ${s.explain||"Ese paso está correcto."}`;$("#checkStep").hidden=true;$("#continueStep").hidden=false;$("#guideProgress span").style.width=`${((stepIndex+1)/e.steps.length)*100}%`;}
    else if(attempts<3){fb.innerHTML=`Todavía no. ${s.hint?`<br><strong>Pista:</strong> ${s.hint}`:"Revisa los datos y prueba de nuevo."} <br><span class="small">Intento ${attempts} de 3.</span>`;}
    else{fb.innerHTML=`No pasa nada: puedes avanzar sin bloquearte. <strong>Resultado del paso:</strong> ${esc(s.type==="choice"?s.options[s.answer]:fmt(s.answer))}. ${s.explain||""}`;$("#checkStep").hidden=true;$("#continueStep").hidden=false;}
  }
  renderTopic(document.body.dataset.tema);
})();
