import { v4 as uuid } from 'uuid'
import { createLanguageFieldComponent } from './components/Language'
import { addFields as addSchemaFields } from '../schema.js'
import apiVersion from './apiVersion'

/** @param {import('./types').Config} config */
export function addFields(config) {
  const languageCount = Object.values(config.multiLanguage.languages ?? {}).length

  return addSchemaFields(config, type => ({
    language: {
      components: { field: createLanguageFieldComponent(config) },
      hidden: languageCount <= 1,
      initialValue: async (_, context) => {
        const client = context.getClient({ apiVersion })
        return (
          (await getParentRefLanguageHack(client)) ??
          (await config.getDefaultLanguage?.({ sanityClient: client, currentUser: context.currentUser, schema: type })) ??
          config.multiLanguage.defaultLanguage
        )
      },
    },
    translationId: {
      hidden: ({ currentUser }) => !currentUser.roles.some(x => x.name === 'administrator'),
      initialValue: () => uuid(),
      options: { kaliber: { duplicate: () => uuid() } },
    },
  }))
}

async function getParentRefLanguageHack(client) {
  const segments = decodeURIComponent(window.location.pathname).split(';')
  if (segments.length === 1) return

  const [lastSegment] = segments.slice(-1)
  const [id] = lastSegment.split(',')

  return client.fetch(
    `*[references($id)][0].language`,
    { id }
  )
}
