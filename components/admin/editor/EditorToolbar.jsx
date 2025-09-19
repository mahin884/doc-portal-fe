'use client'

import React from 'react'
import {
  UndoRedo,
  BoldItalicUnderlineToggles,
  CreateLink,
  BlockTypeSelect,
  ConditionalContents,
  ChangeCodeMirrorLanguage,
  InsertImage,
  InsertCodeBlock
} from '@mdxeditor/editor'
import OpenApiPicker from './OpenApiPicker'

const EditorToolbar = ({ tenantId, onInserted }) => {
  return (
    <>
      <UndoRedo />
      <BoldItalicUnderlineToggles />
      <CreateLink />
      <BlockTypeSelect />
      <ConditionalContents
        options={[
          { when: (e) => e?.editorType === 'codeblock', contents: () => <ChangeCodeMirrorLanguage /> },
          {
            fallback: () => (
              <>
                <InsertImage />
                <InsertCodeBlock />
              </>
            )
          }
        ]}
      />
      <OpenApiPicker tenantId={tenantId} onInserted={onInserted} />
    </>
  )
}

export default EditorToolbar


