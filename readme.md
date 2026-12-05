# Kaliber Sanity Multi Language Plugin

Document level translations.

## Installation

```
> yarn add @kaliber/sanity-plugin-multi-language
```

## Schema-only usage

A generator can import `addFields` from `@kaliber/sanity-plugin-multi-language/schema.js`
and apply it to the same document definitions as Studio. This entry adds the stored
language and translation ID fields without loading Studio or React. Keep the package
root import in Studio for the language component and initial-value callbacks.

## Usage

`sanity.config.js`

```js
import { addFields as addMultiLanguageFields } from '@kaliber/sanity-plugin-multi-language'

defineConfig({
  plugins: [
    deskTool({
      defaultDocumentNode: (S, context) => {
        const getClient = context.getClient.bind(context)

        const views = [
          S.view.form(),
          typeHasLanguage(context) && S.view
            .component(Translations)
            .options({ multiLanguage, reportError })
            .title('Translations'),

        ].filter(Boolean)

        return S.document().views(views)
      }
    }),
  ],
  schema: {
      types: (prev, context) => prev
        .concat(schemaTypes)
        .map(addMultiLanguageFields({ multiLanguage: clientConfig.multiLanguage, reportError })),
    },
})
```


`schema/documents/page.js`

```js
export const page = {
  type: 'document',
  name: 'page',
  title: 'Page',
  options: {
    kaliber: {
      multiLanguage: true,
      ...
    },
    ...
  },
  ...
}
```

### Custom Document ID Generator

By default, new translations are created with a random UUID (`drafts.{uuid}`). You can customize this behavior by providing a `multiLanguageNewDocumentId` function in your schema options:
```js
export const page = {
  type: 'document',
  name: 'page',
  title: 'Page',
  options: {
    kaliber: {
      multiLanguage: true,
      multiLanguageNewDocumentId: ({ currentId, currentLanguage, newLanguage }) => {
        // Example: Replace language code in the document ID
        return currentId.replace(new RegExp(`_${currentLanguage}$`), `_${newLanguage}`)
      }
    }
  },
  ...
}
```

**Parameters:**
- `currentId` - The ID of the source document
- `currentLanguage` - The language code of the source document
- `newLanguage` - The language code for the new translation

**Returns:** A string to be used as the new document ID

This is useful when you want predictable IDs based on language codes, making it easier to find related translations programmatically.

### Config
_config.multiLanguage_
```js
{
  defaultLanguage: 'nl',
  languages: {
    nl: {
      title: 'Dutch',
      adjective: 'dutch',
      language: 'nl',
      icu: 'nl_NL'
    },
    en: {
      title: 'English',
      adjective: 'english',
      language: 'en',
      icu: 'en_US'
    }
  },
}
```

## Development

In this plugin:
```
> pnpm
> pnpm pack
```

In your project:
```
> file:[LINK_TO_TGZ_FILE]
```

## Publish

```
pnpm publish
git push
git push --tags
```
---
![](https://media.giphy.com/media/3orif0Pxk3I4WQj46k/giphy.gif)
