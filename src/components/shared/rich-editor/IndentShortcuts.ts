import { Extension } from '@tiptap/core'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    indentShortcuts: {
      /**
       * Indent the current list item or insert spaces
       */
      indent: () => ReturnType
      /**
       * Outdent the current list item
       */
      outdent: () => ReturnType
    }
  }
}

export const IndentShortcuts = Extension.create({
  name: 'indentShortcuts',

  addKeyboardShortcuts() {
    return {
      'Tab': ({ editor }) => {
        // If in a list item, sink it (indent)
        if (editor.can().sinkListItem('listItem')) {
          editor.chain().focus().sinkListItem('listItem').run()
          return true
        }
        // Otherwise insert 2 non-breaking spaces for visual indent
        editor.chain().focus().insertContent('\u00A0\u00A0').run()
        return true
      },
      'Shift-Tab': ({ editor }) => {
        // If in a list item, lift it (outdent)
        if (editor.can().liftListItem('listItem')) {
          editor.chain().focus().liftListItem('listItem').run()
          return true
        }
        return false
      },
      'Space': ({ editor }) => {
        const { state, view } = editor
        const { selection } = state
        const { $from } = selection

        const prevChar = $from.nodeBefore?.text?.slice(-1)

        if (prevChar === ' ') {
          view.dispatch(view.state.tr.insertText('\u00A0'))
          return true
        }
        return false
      },
    }
  },

  addCommands() {
    return {
      indent: () => ({ editor, chain }) => {
        if (editor.can().sinkListItem('listItem')) {
          return chain().sinkListItem('listItem').run()
        }
        return chain().insertContent('\u00A0\u00A0').run()
      },
      outdent: () => ({ editor, chain }) => {
        if (editor.can().liftListItem('listItem')) {
          return chain().liftListItem('listItem').run()
        }
        return false
      },
    }
  },
})
