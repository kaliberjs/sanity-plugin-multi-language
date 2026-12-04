// Studio supplies editor properties per document. Schema readers need only the stored fields.
/**
 * @param {{ languageFieldTitle?: string, translationIdFieldTitle?: string }} [config]
 * @param {(type: any) => { language?: object, translationId?: object }} [editorFields]
 */
export function addFields(config = {}, editorFields = () => ({})) {
  return type => {
    if (!type.options?.kaliber?.multiLanguage) return type
    if (type.fields.some(x => ['language', 'translationId'].includes(x.name))) {
      throw new Error(`Your '${type.name}' schema already contains a \`language\` or \`translationId\` field. Remove these fields before enabling multiLanguage.`)
    }

    const { language, translationId } = editorFields(type)
    return {
      ...type,
      fields: [
        { title: config.languageFieldTitle ?? 'Taal', name: 'language', type: 'string', readOnly: true, ...language },
        { title: config.translationIdFieldTitle ?? 'Vertalings ID', name: 'translationId', type: 'string',
          of: [{ type: 'string' }], readOnly: true, ...translationId },
        ...type.fields,
      ],
    }
  }
}
