import { MarkdownEditor } from "./components/MarkdownEditor";

function App() {
  return (
    <div className="h-screen">
      <MarkdownEditor 
        initialContent={`# Welcome to Markdown Editor

This is a comprehensive markdown editor with live preview, built with React, Vite, and Tailwind CSS.

## Features

- **Split-pane interface** with resizable panels
- **Syntax-highlighted editor** using CodeMirror 6
- **Live preview** with GitHub-flavored markdown support
- **Export functionality** to HTML, PDF, and plain text
- **Search and replace** with regex support
- **Document outline** for easy navigation
- **Theme switcher** (light/dark modes)
- **Keyboard shortcuts** for common actions
- **Auto-save** functionality

## Getting Started

1. Start typing in the editor panel on the left
2. See the live preview on the right
3. Use the toolbar for formatting options
4. Try the keyboard shortcuts:
   - **Ctrl+B** for bold
   - **Ctrl+I** for italic
   - **Ctrl+S** to save
   - **Ctrl+F** to search
   - **Ctrl+N** for new document
   - **Ctrl+O** to open file

## Formatting Examples

### Text Formatting
- **Bold text**
- *Italic text*
- ~~Strikethrough text~~
- \`Inline code\`

### Lists
1. Numbered list item 1
2. Numbered list item 2
   - Nested bullet point
   - Another nested item

### Code Block
\`\`\`javascript
function hello() {
  console.log("Hello, World!");
}
\`\`\`

### Table
| Feature | Status |
|---------|--------|
| Editor | ✅ Complete |
| Preview | ✅ Complete |
| Export | ✅ Complete |

### Blockquote
> This is a blockquote. It can contain multiple lines
> and will be styled appropriately in the preview.

---

Enjoy using the Markdown Editor! 🚀`}
      />
    </div>
  );
}

export default App;
