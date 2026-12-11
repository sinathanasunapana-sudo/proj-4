import { useEffect, useRef } from 'react';
import {
  FiBold,
  FiCode,
  FiItalic,
  FiLink,
  FiList,
  FiUnderline,
} from 'react-icons/fi';

export default function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Tell your story with clear headings, lists, and thoughtful paragraphs...',
}) {
  const editorRef = useRef(null);
  const lastExternalValue = useRef(value);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastExternalValue.current && el.innerHTML !== value) {
      el.innerHTML = value || '';
      lastExternalValue.current = value;
    }
  }, [value]);

  const emitChange = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    lastExternalValue.current = html;
    onChange?.(html);
  };

  const runCommand = (command, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emitChange();
  };

  const handleLink = () => {
    const url = window.prompt('Enter URL (including https://):');
    if (url && /^https?:\/\//i.test(url.trim())) {
      runCommand('createLink', url.trim());
    }
  };

  return (
    <div className="rte-wrapper">
      <div className="rte-toolbar" role="toolbar" aria-label="Text formatting toolbar">
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('formatBlock', '<h2>')}
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('formatBlock', '<h3>')}
          title="Heading 3"
        >
          H3
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('formatBlock', '<p>')}
          title="Paragraph"
        >
          P
        </button>

        <span className="rte-divider" aria-hidden="true" />

        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('bold')}
          title="Bold"
          aria-label="Bold"
        >
          <FiBold size={15} />
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('italic')}
          title="Italic"
          aria-label="Italic"
        >
          <FiItalic size={15} />
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('underline')}
          title="Underline"
          aria-label="Underline"
        >
          <FiUnderline size={15} />
        </button>

        <span className="rte-divider" aria-hidden="true" />

        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('insertUnorderedList')}
          title="Bullet List"
          aria-label="Bullet List"
        >
          <FiList size={15} />
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('insertOrderedList')}
          title="Numbered List"
        >
          1.
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('formatBlock', '<blockquote>')}
          title="Blockquote"
        >
          “ ”
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => runCommand('formatBlock', '<pre>')}
          title="Code Block"
          aria-label="Code Block"
        >
          <FiCode size={15} />
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={handleLink}
          title="Insert Link"
          aria-label="Insert Link"
        >
          <FiLink size={15} />
        </button>
      </div>

      <div
        ref={editorRef}
        className="rte-surface"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={emitChange}
        onBlur={emitChange}
        aria-label="Blog content editor"
      />
    </div>
  );
}
