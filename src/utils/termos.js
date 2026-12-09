// src/utils/termos.js
// Funções puras sobre termos (sem dependências, testáveis com `node --test`).

const COM_ACENTO = 'áàâãäéèêëíìîïóòôõöúùûüçñ'
const SEM_ACENTO = 'aaaaaeeeeiiiiooooouuuucn'

/** Texto minúsculo, sem acentos e sem espaços nas pontas. */
export function normalizar(texto) {
  let s = String(texto ?? '').toLowerCase().trim()
  // normalize pode não existir (ou não decompor) em alguns motores JS do celular;
  // por isso há também a troca letra a letra abaixo.
  if (typeof s.normalize === 'function') s = s.normalize('NFD').replace(/[̀-ͯ]/g, '')
  let out = ''
  for (const ch of s) {
    const i = COM_ACENTO.indexOf(ch)
    out += i === -1 ? ch : SEM_ACENTO[i]
  }
  return out
}

/** O termo bate com a busca pelo nome científico ou por algum popular? */
export function termoCorresponde(termo, busca) {
  const q = normalizar(busca)
  if (!q) return true
  if (normalizar(termo?.cientifico).includes(q)) return true
  return (termo?.populares || []).some(p => normalizar(p).includes(q))
}
