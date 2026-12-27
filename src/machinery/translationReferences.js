const apiVersion = '2025-02-19'

/** @param {import('sanity').SanityClient} client */
export function withDrafts(client) {
  return client.withConfig({ apiVersion, perspective: 'drafts', useCdn: false })
}

// The drafts perspective exposes even draft-only documents by their published ID.
export function publishedId(id) {
  return id.replace(/^drafts\./, '')
}

export async function translatedReference(reference, referencedDoc, language, client) {
  const query = '*[translationId == $translationId && language == $language][0]._id'
  const params = { translationId: referencedDoc.translationId, language }

  // Strong references need a published target, even if it also has a draft.
  const published = await client.withConfig({
    apiVersion, perspective: 'published', useCdn: false
  }).fetch(query, params)
  if (published) return { ...reference, _ref: published }

  const draft = await withDrafts(client).fetch(query, params)
  if (!draft) throw new Error('Cannot translate reference with id ' + reference._ref)

  return {
    ...reference,
    _ref: draft,
    _weak: true,
    _strengthenOnPublish: { _type: referencedDoc._type }
  }
}
