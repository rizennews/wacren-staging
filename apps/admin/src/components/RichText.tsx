'use client';

import { useEffect, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Button, Tabs, Textarea, cn } from 'steadymeet-ui';
import { MediaPickerModal } from './MediaField';
import { Alert, Icon } from './ui';

type Mode = 'visual' | 'html';

export function RichText({ value, onChange, defaultMode = 'visual', warnLayout }: { value: string; onChange: (html: string) => void; defaultMode?: Mode; warnLayout?: boolean }) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [picker, setPicker] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: { openOnClick: false, autolink: false } }), Image],
    content: value,
    editorProps: { attributes: { 'aria-label': 'Content editor' } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
  });

  // entering visual mode: load whatever is in the HTML source
  useEffect(() => {
    if (mode === 'visual' && editor && editor.getHTML() !== value && !(editor.isEmpty && !value)) editor.commands.setContent(value, { emitUpdate: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, editor]);

  const Btn = ({ label, icon, active, onClick }: { label: string; icon: string; active?: boolean; onClick: () => void }) => (
    <Button type="button" variant="ghost" size="icon" aria-label={label} title={label} aria-pressed={active} onMouseDown={(e) => e.preventDefault()} onClick={onClick} className={cn(active && 'bg-hover-strong')}>
      <Icon name={icon} />
    </Button>
  );

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-panel">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-line bg-inset px-2 py-1">
        <Tabs items={[{ key: 'visual', label: 'Visual' }, { key: 'html', label: 'HTML' }]} active={mode} onChange={(k) => setMode(k as Mode)} />
        {mode === 'visual' && editor && (
          <div className="flex items-center gap-0.5 overflow-x-auto">
            <Btn label="Bold" icon="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()} />
            <Btn label="Italic" icon="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()} />
            <Btn label="Heading 2" icon="Heading2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} />
            <Btn label="Heading 3" icon="Heading3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} />
            <Btn label="Bulleted list" icon="List" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()} />
            <Btn label="Numbered list" icon="ListOrdered" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()} />
            <Btn label="Quote" icon="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
            <Btn label="Link" icon="Link" active={editor.isActive('link')} onClick={() => {
              const prev = editor.getAttributes('link').href as string | undefined;
              const url = window.prompt('Link URL (leave empty to remove)', prev ?? 'https://');
              if (url === null) return;
              if (!url.trim()) editor.chain().focus().unsetLink().run();
              else editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
            }} />
            <Btn label="Insert image" icon="Image" onClick={() => setPicker(true)} />
            <Btn label="Undo" icon="Undo2" onClick={() => editor.chain().focus().undo().run()} />
            <Btn label="Redo" icon="Redo2" onClick={() => editor.chain().focus().redo().run()} />
          </div>
        )}
      </div>
      {mode === 'visual' ? (
        <>
          {warnLayout && <div className="p-3 pb-0"><Alert tone="warning">Visual mode simplifies custom layout markup (columns, classes, inline styles) once you edit. Use HTML mode for layout-heavy pages.</Alert></div>}
          <div className="prose-editor"><EditorContent editor={editor} /></div>
        </>
      ) : (
        <Textarea value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} rows={18} aria-label="HTML source" className="rounded-none border-0 font-mono text-xs" />
      )}
      <MediaPickerModal open={picker} onClose={() => setPicker(false)} imagesOnly onPick={(m) => editor?.chain().focus().setImage({ src: m.url, alt: m.alt ?? '' }).run()} />
    </div>
  );
}
