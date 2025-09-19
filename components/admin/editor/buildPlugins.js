import {
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  markdownShortcutPlugin,
  linkPlugin,
  linkDialogPlugin,
  tablePlugin,
  codeBlockPlugin,
  toolbarPlugin,
  codeMirrorPlugin,
  jsxPlugin,
  imagePlugin,
  GenericJsxEditor
} from '@mdxeditor/editor'
import { jsxComponentDescriptors as baseJsxDescriptors } from '@/components/admin/editor/jsxDescriptors'
import EditorToolbar from '@/components/admin/editor/EditorToolbar'

export function buildMDXPlugins({ tenantId, onImageUpload, additionalJsxDescriptors = [] } = {}) {
  const jsxComponentDescriptors = (additionalJsxDescriptors?.length
    ? [...baseJsxDescriptors, ...additionalJsxDescriptors]
    : baseJsxDescriptors).map((d) => ({ ...d, Editor: GenericJsxEditor }))

  return [
    headingsPlugin(),
    listsPlugin(),
    quotePlugin(),
    thematicBreakPlugin(),
    markdownShortcutPlugin(),
    linkPlugin(),
    linkDialogPlugin(),
    tablePlugin(),
    codeBlockPlugin({ defaultCodeBlockLanguage: 'ts' }),
    codeMirrorPlugin({
      codeBlockLanguages: {
        ts: 'TypeScript',
        js: 'JavaScript',
        tsx: 'TSX',
        jsx: 'JSX',
        bash: 'Bash',
        json: 'JSON',
        yaml: 'YAML',
        python: 'Python'
      }
    }),
    imagePlugin({
      imageUploadHandler: async (file) => {
        if (typeof onImageUpload === 'function') return onImageUpload(file)
        return Promise.resolve(URL.createObjectURL(file))
      }
    }),
    jsxPlugin({ jsxComponentDescriptors }),
    toolbarPlugin({ toolbarContents: () => <EditorToolbar tenantId={tenantId} /> })
  ]
}


