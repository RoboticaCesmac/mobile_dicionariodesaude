import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

// O app é "type": "commonjs", mas o código-fonte usa `export` (o Metro/Babel converte).
// Aqui carregamos o arquivo como módulo ES sem mexer na configuração do app.
const src = readFileSync(new URL('./termos.js', import.meta.url), 'utf8')
const { normalizar, termoCorresponde, nomesDoCard } = await import('data:text/javascript,' + encodeURIComponent(src))

test('normalizar tira acento, maiúscula e espaços', () => {
  assert.equal(normalizar('  Cefaléia '), 'cefaleia')
  assert.equal(normalizar(undefined), '')
})

test('busca com acento e maiúscula acha científico sem acento', () => {
  assert.equal(termoCorresponde({ cientifico: 'cefaleia', populares: [] }, 'CEFALÉIA'), true)
})

test('busca com cedilha acha popular sem cedilha', () => {
  assert.equal(termoCorresponde({ cientifico: 'enxa', populares: ['Dor de cabeca'] }, 'cabeça'), true)
})

test('busca sem correspondência', () => {
  assert.equal(termoCorresponde({ cientifico: '', populares: ['Cobreiro'] }, 'herpes'), false)
})

test('busca vazia e populares ausente', () => {
  assert.equal(termoCorresponde({ cientifico: 'X' }, ''), true)
})

test('normalizar funciona sem String.prototype.normalize', () => {
  const original = String.prototype.normalize
  delete String.prototype.normalize
  try {
    assert.equal(normalizar('Cefaléia Coração'), 'cefaleia coracao')
  } finally {
    String.prototype.normalize = original
  }
})

test('card: científico no título e populares embaixo', () => {
  assert.deepEqual(
    nomesDoCard({ cientifico: 'Cefaleia', populares: ['dor de cabeça', 'enxaqueca'] }),
    { titulo: 'Cefaleia', populares: ['dor de cabeça', 'enxaqueca'] },
  )
})

test('card: sem científico, 1º popular vira título', () => {
  assert.deepEqual(nomesDoCard({ cientifico: '', populares: ['Cobreiro'] }), { titulo: 'Cobreiro', populares: [] })
})

test('card: travessão conta como sem científico', () => {
  assert.deepEqual(nomesDoCard({ cientifico: '—', populares: ['A', 'B'] }), { titulo: 'A', populares: ['B'] })
})

test('card: termo vazio', () => {
  assert.deepEqual(nomesDoCard({}), { titulo: 'Termo sem nome', populares: [] })
})
