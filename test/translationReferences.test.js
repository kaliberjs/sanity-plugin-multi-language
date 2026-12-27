import assert from 'node:assert/strict'
import test from 'node:test'

import { publishedId, translatedReference } from '../src/machinery/translationReferences.js'

const source = { _type: 'article', translationId: 'group' }
const reference = { _type: 'reference', _ref: 'original', _key: 'key' }

function clientFor({ published, drafts }) {
  return {
    withConfig({ perspective, useCdn }) {
      assert.equal(useCdn, false)
      return {
        async fetch(query, params) {
          assert.deepEqual(params, { translationId: 'group', language: 'nl' })
          return { published, drafts }[perspective]
        }
      }
    }
  }
}

test('normalize inline reference IDs for draft queries', () => {
  assert.equal(publishedId('drafts.original'), 'original')
  assert.equal(publishedId('original'), 'original')
})

test('a published target stays strong even when it has draft edits', async () => {
  const client = clientFor({ published: 'translation', drafts: 'translation' })
  const result = await translatedReference(reference, source, 'nl', client)
  assert.deepEqual(result, { ...reference, _ref: 'translation' })
})

test('a draft-only target is strengthened on publish', async () => {
  const client = clientFor({ drafts: 'translation' })
  const result = await translatedReference(reference, source, 'nl', client)
  assert.deepEqual(result, {
    ...reference,
    _ref: 'translation',
    _weak: true,
    _strengthenOnPublish: { _type: 'article' }
  })
})

test('a missing translation reports the original reference', async () => {
  await assert.rejects(translatedReference(reference, source, 'nl', clientFor({})), /original/)
})
