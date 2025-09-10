import React, { useState, useRef } from 'react';
import './TextEditor.scss';

const TextEditor = () => {
  const [fontSize, setFontSize] = useState(16);
  const editorRef = useRef(null);

  const applyStyle = styleType => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const selection = window.getSelection();

    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);

    if (selection.isCollapsed) {
      // Cursor is positioned but no text selected
      // Create a span with the style
      const span = document.createElement('span');
      span.className = styleType;
      span.innerHTML = '\u200B'; // Zero-width space

      range.insertNode(span);
      range.setStart(span, 1);
      range.setEnd(span, 1);

      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      // Text is selected, wrap it in a span
      const span = document.createElement('span');
      span.className = styleType;
      range.surroundContents(span);
    }
  };

  const applyFontSize = size => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const selection = window.getSelection();

    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);

    if (selection.isCollapsed) {
      // Cursor is positioned but no text selected
      // Create a span with the font size
      const span = document.createElement('span');
      span.className = `font-size-${size}`;
      span.innerHTML = '\u200B'; // Zero-width space

      range.insertNode(span);
      range.setStart(span, 1);
      range.setEnd(span, 1);

      selection.removeAllRanges();
      selection.addRange(range);
    } else {
      // Text is selected, wrap it in a span
      const span = document.createElement('span');
      span.className = `font-size-${size}`;
      range.surroundContents(span);
    }

    setFontSize(size);
  };

  const toggleStyle = styleType => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();
    const selection = window.getSelection();

    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const parent = selection.anchorNode.parentElement;

    console.log('Parent element:', parent);
    console.log('Parent classes:', parent?.classList);
    console.log('Cursor position:', selection.anchorOffset);

    if (selection.isCollapsed) {
      // Check if we're already in a span with this style
      if (
        parent &&
        parent.tagName === 'SPAN' &&
        parent.classList.contains(styleType)
      ) {
        // We're inside a styled span, need to split it
        const cursorOffset = selection.anchorOffset;
        const spanText = parent.textContent;

        if (cursorOffset === 0) {
          // Cursor at start of span - just remove the style
          parent.classList.remove(styleType);

          if (parent.classList.length === 0) {
            // Unwrap the span
            const textNode = document.createTextNode(spanText);
            parent.parentNode.insertBefore(textNode, parent);
            parent.parentNode.removeChild(parent);
            range.setStart(textNode, 0);
            range.setEnd(textNode, 0);
          } else {
            range.setStart(parent, 0);
            range.setEnd(parent, 0);
          }
        } else if (cursorOffset === spanText.length) {
          // Cursor at end of span - split the span
          const beforeText = spanText.substring(0, cursorOffset);
          const afterText = spanText.substring(cursorOffset);

          // Create a new text node for the part after cursor (no style)
          const afterTextNode = document.createTextNode(afterText);

          // Update the original span to only contain text before cursor
          parent.textContent = beforeText;

          // Insert the unstyled text after the span
          parent.parentNode.insertBefore(afterTextNode, parent.nextSibling);

          // Position cursor after the span
          range.setStartAfter(parent);
          range.setEndAfter(parent);
        } else {
          // Cursor in middle of span - split into three parts
          const beforeText = spanText.substring(0, cursorOffset);
          const afterText = spanText.substring(cursorOffset);

          // Create new text node for the part after cursor (no style)
          const afterTextNode = document.createTextNode(afterText);

          // Update original span to only contain text before cursor
          parent.textContent = beforeText;

          // Insert the unstyled text after the span
          parent.parentNode.insertBefore(afterTextNode, parent.nextSibling);

          // Position cursor after the span
          range.setStartAfter(parent);
          range.setEndAfter(parent);
        }

        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        // Apply the style
        applyStyle(styleType);
      }
    } else {
      // Text is selected - check if we should apply or remove the style
      const hasStyle = checkIfSelectionHasStyle(styleType);

      if (hasStyle) {
        // Remove style from selection
        removeStyleFromSelection(styleType);
      } else {
        // Apply style to selection
        applyStyle(styleType);
      }
    }
  };

  const checkIfSelectionHasStyle = styleType => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return false;

    const range = selection.getRangeAt(0);
    const fragment = range.cloneContents();

    // Check if any element in the selection has this style
    const styledElements = fragment.querySelectorAll(`.${styleType}`);
    return styledElements.length > 0;
  };

  const removeStyleFromSelection = styleType => {
    const selection = window.getSelection();
    if (!selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    const fragment = range.extractContents();

    // Remove the style class from all elements
    const styledElements = fragment.querySelectorAll(`.${styleType}`);
    styledElements.forEach(element => {
      element.classList.remove(styleType);
      // If element has no more classes, unwrap it
      if (element.classList.length === 0) {
        const textNode = document.createTextNode(element.textContent);
        element.parentNode.insertBefore(textNode, element);
        element.parentNode.removeChild(element);
      }
    });

    range.insertNode(fragment);
  };

  return (
    <div className="text-editor">
      <div className="toolbar">
        <button
          className="toolbar-btn bold"
          onClick={() => toggleStyle('bold')}
          title="Bold"
        >
          B
        </button>

        <button
          className="toolbar-btn italic"
          onClick={() => toggleStyle('italic')}
          title="Italic"
        >
          I
        </button>

        <button
          className="toolbar-btn underline"
          onClick={() => toggleStyle('underline')}
          title="Underline"
        >
          U
        </button>

        <select
          className="font-size-select"
          value={fontSize}
          onChange={e => applyFontSize(parseInt(e.target.value))}
        >
          <option value={10}>10px</option>
          <option value={12}>12px</option>
          <option value={14}>14px</option>
          <option value={16}>16px</option>
          <option value={18}>18px</option>
          <option value={20}>20px</option>
          <option value={24}>24px</option>
          <option value={28}>28px</option>
          <option value={32}>32px</option>
        </select>
      </div>

      <div
        ref={editorRef}
        className="editor-content"
        contentEditable={true}
        placeholder="Start typing here..."
      />
    </div>
  );
};

export default TextEditor;
