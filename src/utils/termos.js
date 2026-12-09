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

/**
 * Nomes exibidos no card: título (científico, ou o 1º popular se não houver)
 * e os nomes populares que não viraram título.
 */
export function nomesDoCard(termo) {
  const cientifico = String(termo?.cientifico ?? '').trim()
  const populares = (termo?.populares || []).map(p => String(p ?? '').trim()).filter(Boolean)
  if (cientifico && cientifico !== '—') return { titulo: cientifico, populares }
  if (populares.length) return { titulo: populares[0], populares: populares.slice(1) }
  return { titulo: 'Termo sem nome', populares: [] }
}

/** '2026-09-22' → '22/09/2026'; vazio → null. */
export function formatarData(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ''))
  return m ? `${m[3]}/${m[2]}/${m[1]}` : null
}

/** Para sort(): atualizadoEm (AAAA-MM-DD) mais recente primeiro; termos sem data vão para o fim. */
export function compararRecentes(a, b) {
  return String(b?.atualizadoEm ?? '').localeCompare(String(a?.atualizadoEm ?? ''))
}
