// Where each lote sits on the model and on the flat fallback map.
// 3 columns x 2 rows, separated by 0.22-wide roads.
const COLUMNAS = [2.2, 1.7, 2.0]
const FILAS = [1.9, 2.0]
const CAMINO = .22

function centros(medidas) {
  const total = medidas.reduce((a, b) => a + b, 0) + CAMINO * (medidas.length - 1)
  let cursor = -total / 2
  return medidas.map((m) => {
    const centro = cursor + m / 2
    cursor += m + CAMINO
    return centro
  })
}

const X = centros(COLUMNAS)
const Z = centros(FILAS)

export const GRILLA = { columnas: COLUMNAS, filas: FILAS }

/** id de lote → { x, z, w, d } en unidades de la escena. */
export const LAYOUT = Object.fromEntries([1, 2, 3, 4, 5, 6].map((id) => {
  const c = (id - 1) % 3
  const f = Math.floor((id - 1) / 3)
  return [id, { x: X[c], z: Z[f], w: COLUMNAS[c], d: FILAS[f] }]
}))
