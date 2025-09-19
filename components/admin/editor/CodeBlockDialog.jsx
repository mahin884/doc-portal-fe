'use client'

import React, { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { CompactSelect } from '@/components/custom/form-utils/compact-forms'

const languages = [
  'typescript', 'tsx', 'javascript', 'jsx', 'bash', 'json', 'yaml', 'python', 'go', 'java', 'rust', 'c', 'cpp', 'csharp', 'php', 'ruby', 'swift', 'kotlin', 'scala', 'html', 'css', 'sql', 'mermaid'
]

// Language items for select dropdown
const languageItems = languages.map(lang => ({
  value: lang,
  label: lang === 'mermaid' ? 'Mermaid (Diagrams)' : lang.charAt(0).toUpperCase() + lang.slice(1)
}))

const defaultSnippets = {
  typescript: 'export function demo(name: string) {\n  return `Hello, ${name}!`\n}',
  tsx: 'export const Component = ({ name }: { name: string }) => {\n  return <div>Hello, {name}!</div>\n}',
  javascript: 'export function demo(name) {\n  return `Hello, ${name}!`\n}',
  jsx: 'export const Component = ({ name }) => {\n  return <div>Hello, {name}!</div>\n}',
  bash: 'echo "Hello world"\nls -la',
  json: '{\n  "message": "Hello world",\n  "timestamp": "2024-01-01T00:00:00Z"\n}',
  yaml: 'message: Hello world\ntimestamp: 2024-01-01T00:00:00Z',
  python: 'def demo(name: str) -> str:\n    return f"Hello, {name}!"\n\nif __name__ == "__main__":\n    print(demo("World"))',
  go: 'package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}',
  java: 'public class Demo {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}',
  rust: 'fn main() {\n    println!("Hello, World!");\n}',
  mermaid: 'graph TD\n    A[Start] --> B{Is it working?}\n    B -->|Yes| C[Great!]\n    B -->|No| D[Debug]\n    D --> B',
}

const CodeBlockDialog = ({ open, onClose, onInsert }) => {
  const [lang, setLang] = useState('typescript')
  const [content, setContent] = useState(defaultSnippets.typescript)

  const onLangChange = (value) => {
    setLang(value)
    if (defaultSnippets[value]) {
      setContent(defaultSnippets[value])
    } else {
      // For languages without default snippets, provide a basic template
      setContent('// Add your code here')
    }
  }

  const handleInsert = () => {
    if (!content.trim()) return
    onInsert?.({ lang, content })
    onClose?.()
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose?.()}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Insert Code Block</DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-4 min-h-0">
          <div className="w-full max-w-xs">
            <CompactSelect
              value={lang}
              onValueChange={onLangChange}
              label="Language"
              items={languageItems}
            />
          </div>

          <div className="flex-1 flex flex-col min-h-0">
            <label className="text-sm font-medium mb-2">
              {lang === 'mermaid' ? 'Diagram Definition' : 'Code Content'}
            </label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 font-mono text-sm min-h-[300px] resize-none"
              placeholder={lang === 'mermaid'
                ? 'Enter your Mermaid diagram definition...'
                : 'Enter your code here...'
              }
            />
            {lang === 'mermaid' && (
              <p className="text-xs text-muted-foreground mt-1">
                Learn more about Mermaid syntax at{' '}
                <a
                  href="https://mermaid.js.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  mermaid.js.org
                </a>
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleInsert} disabled={!content.trim()}>
            Insert Code Block
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CodeBlockDialog


