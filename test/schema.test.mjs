import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addFields } from '../schema.js'

const title = { name: 'title', type: 'string' }
const page = { name: 'page', options: { kaliber: { multiLanguage: true } }, fields: [title] }

test('adds the two stored fields ahead of the original fields without mutating the document', () => {
  const withFields = addFields({ languageFieldTitle: 'Language' })(page)
  assert.deepEqual(withFields.fields, [
    { title: 'Language', name: 'language', type: 'string', readOnly: true },
    { title: 'Vertalings ID', name: 'translationId', type: 'string', of: [{ type: 'string' }], readOnly: true },
    title,
  ])
  assert.deepEqual(page.fields, [title])
  assert.throws(() => addFields()(withFields), /already contains/)
})

test('asks for Studio properties only for opted-in documents and passes the original document', () => {
  const article = { name: 'article', fields: [] }
  const input = () => {}
  let calls = 0
  const decorate = addFields({}, doc => {
    calls++
    assert.equal(doc, page)
    return { language: { components: { field: input } } }
  })
  assert.equal(decorate(article), article)
  assert.equal(calls, 0)
  assert.equal(decorate(page).fields[0].components.field, input)
  assert.equal(calls, 1)
})
