"use strict";

/*
 * Código de referencia: errores al sumar números en float32 y float64.
 *
 * Para probarlo:
 * 1. Cambia los valores de CONFIGURACION.
 * 2. Ejecuta este archivo con Node.js o pégalo en la consola del navegador.
 * 3. Revisa la tabla: una diferencia menor indica un resultado más cercano
 *    a la referencia de float64.
 */
const CONFIGURACION = {
  cantidad: 200000,
  valorPromedio: 1000000,
  cambioMaximo: 2
};

function crearDatos({ cantidad, valorPromedio, cambioMaximo }) {
  const valores64 = new Float64Array(cantidad);
  const valores32 = new Float32Array(cantidad);
  const cambios32 = new Float32Array(cantidad);

  for (let i = 0; i < cantidad; i++) {
    const cambio = 0.01 + ((i * 13) % 100) * (cambioMaximo / 100);
    const valor = valorPromedio + cambio;

    valores64[i] = valor;
    valores32[i] = Math.fround(valor);
    cambios32[i] = Math.fround(cambio);
  }

  return { valores64, valores32, cambios32 };
}

function sumarFloat32(valores) {
  let suma = 0;

  // Cada suma intermedia se redondea a la precisión de float32.
  for (const valor of valores) {
    suma = Math.fround(suma + valor);
  }

  return suma;
}

function sumarKahanFloat32(valores) {
  let suma = 0;
  let compensacion = 0;

  // La compensación guarda parte de lo que se pierde al redondear.
  for (const valor of valores) {
    const corregido = Math.fround(valor - compensacion);
    const siguiente = Math.fround(suma + corregido);

    compensacion = Math.fround(Math.fround(siguiente - suma) - corregido);
    suma = siguiente;
  }

  return suma;
}

function sumarPorParesFloat32(valores, inicio = 0, fin = valores.length) {
  const cantidad = fin - inicio;

  if (cantidad <= 16) {
    let suma = 0;

    for (let i = inicio; i < fin; i++) {
      suma = Math.fround(suma + valores[i]);
    }

    return suma;
  }

  // Divide los valores en dos grupos, suma cada uno y luego combina los resultados.
  const medio = inicio + Math.floor(cantidad / 2);
  const sumaIzquierda = sumarPorParesFloat32(valores, inicio, medio);
  const sumaDerecha = sumarPorParesFloat32(valores, medio, fin);

  return Math.fround(sumaIzquierda + sumaDerecha);
}

function sumarFloat64(valores) {
  let suma = 0;

  for (const valor of valores) {
    suma += valor;
  }

  return suma;
}

function sumarNeumaierFloat64(valores) {
  let suma = 0;
  let compensacion = 0;

  // Esta suma compensada sirve como referencia de mayor precisión.
  for (const valor of valores) {
    const siguiente = suma + valor;

    if (Math.abs(suma) >= Math.abs(valor)) {
      compensacion += (suma - siguiente) + valor;
    } else {
      compensacion += (valor - siguiente) + suma;
    }

    suma = siguiente;
  }

  return suma + compensacion;
}

function sumarConBaseSeparada(cambios, valorPromedio) {
  const baseTotal = Math.fround(cambios.length * valorPromedio);
  const sumaCambios = sumarFloat32(cambios);

  return Math.fround(baseTotal + sumaCambios);
}

function ejecutarComparacion() {
  const datos = crearDatos(CONFIGURACION);
  const referencia = sumarNeumaierFloat64(datos.valores64);
  const metodos = [
    ["Suma normal (float32)", () => sumarFloat32(datos.valores32)],
    ["Kahan (float32)", () => sumarKahanFloat32(datos.valores32)],
    ["Suma por pares (float32)", () => sumarPorParesFloat32(datos.valores32)],
    [
      "Base por separado (float32)",
      () => sumarConBaseSeparada(datos.cambios32, CONFIGURACION.valorPromedio)
    ],
    ["Suma normal (float64)", () => sumarFloat64(datos.valores64)],
    ["Referencia Neumaier (float64)", () => referencia]
  ];

  return metodos.map(([metodo, calcular]) => {
    const resultado = calcular();
    const diferencia = Math.abs(referencia - resultado);

    return {
      metodo,
      resultado,
      diferencia,
      diferenciaPorcentaje: referencia === 0 ? 0 : (diferencia / Math.abs(referencia)) * 100
    };
  });
}

const resultadosComparacion = ejecutarComparacion();
globalThis.resultadosComparacion = resultadosComparacion;
console.table(resultadosComparacion);
