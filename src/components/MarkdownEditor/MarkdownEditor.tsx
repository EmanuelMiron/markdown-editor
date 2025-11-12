import React, { useState, useRef, useCallback } from 'react';
import { Allotment } from 'allotment';
import 'allotment/dist/style.css';
import { EditorPanel } from './EditorPanel';
import { PreviewPanel } from './PreviewPanel';
import { Toolbar } from './Toolbar';
import { StatusBar } from './StatusBar';
import { SearchDialog } from './SearchDialog';
import { OutlinePanel } from './OutlinePanel';

import { useMarkdownEditor } from './hooks/useMarkdownEditor';
import { useAutoSave } from './hooks/useAutoSave';
import { exportAsHTML, exportAsPDF, exportAsText } from './utils/exportUtils';
import type { EditorPanelRef } from './EditorPanel';
import { EditorView } from '@codemirror/view';

export interface MarkdownEditorProps {
  initialContent?: string;
  className?: string;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  initialContent = '# Welcome to Markdown Editor\n\nStart typing your markdown here...',
  className = ''
}) => {
  const {
    content,
    setContent,
    isDarkTheme,
    setIsDarkTheme,
    isEditorFullscreen,
    setIsEditorFullscreen,
    isPreviewFullscreen,
    setIsPreviewFullscreen,
    showOutline,
    setShowOutline,
    fileName,
    setFileName,
    isModified,
    setIsModified
  } = useMarkdownEditor(initialContent);

  const [showSearch, setShowSearch] = useState(false);
  const [syncScroll] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const editorRef = useRef<EditorPanelRef>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Auto-save functionality
  useAutoSave(content, fileName);

  const insertFormatting = useCallback((before: string, after: string) => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (!view) return;
      
      const { from, to } = view.state.selection.main;
      const selectedText = view.state.doc.sliceString(from, to);
      
      const newText = `${before}${selectedText}${after}`;
      view.dispatch({
        changes: { from, to, insert: newText },
        selection: { anchor: from + before.length, head: from + before.length + selectedText.length }
      });
      
      setContent(view.state.doc.toString());
      setIsModified(true);
    }
  }, [setContent, setIsModified]);

  const insertText = useCallback((text: string) => {
    if (editorRef.current) {
      const view = editorRef.current.view;
      if (!view) return;
      
      const { from } = view.state.selection.main;
      
      view.dispatch({
        changes: { from, insert: text },
        selection: { anchor: from + text.length }
      });
      
      setContent(view.state.doc.toString());
      setIsModified(true);
    }
  }, [setContent, setIsModified]);

  const handleNew = useCallback(() => {
    if (isModified) {
      const confirmed = window.confirm('You have unsaved changes. Are you sure you want to create a new document?');
      if (!confirmed) return;
    }
    
    setContent('# New Document\n\nStart typing...');
    setFileName('untitled.md');
    setIsModified(false);
  }, [isModified, setContent, setFileName, setIsModified]);

  const handleOpen = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.md,.markdown,.txt';
    
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          setContent(content);
          setFileName(file.name);
          setIsModified(false);
        };
        reader.readAsText(file);
      }
    };
    
    input.click();
  }, [setContent, setFileName, setIsModified]);

  const handleSave = useCallback(() => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    setIsModified(false);
  }, [content, fileName, setIsModified]);

  const handleExportHTML = useCallback(async () => {
    try {
      setIsExporting(true);
      exportAsHTML(content, fileName);
    } catch (error) {
      console.error('Export HTML failed:', error);
      alert('Failed to export HTML. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [content, fileName, setIsExporting]);

  const handleExportPDF = useCallback(async () => {
    try {
      setIsExporting(true);
      await exportAsPDF(content, fileName, isDarkTheme);
    } catch (error) {
      console.error('Export PDF failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [content, fileName, isDarkTheme, setIsExporting]);

  const handleExportText = useCallback(async () => {
    try {
      setIsExporting(true);
      exportAsText(content, fileName);
    } catch (error) {
      console.error('Export Text failed:', error);
      alert('Failed to export text. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [content, fileName, setIsExporting]);

  const getWordCount = useCallback(() => {
    return content.trim().split(/\s+/).filter(word => word.length > 0).length;
  }, [content]);

  const getCharacterCount = useCallback(() => {
    return content.length;
  }, [content]);

  const getLineCount = useCallback(() => {
    return content.split('\n').length;
  }, [content]);

  // Synchronized scrolling
  const handleEditorScroll = useCallback((scrollTop: number) => {
    if (syncScroll && previewRef.current && editorRef.current?.view?.scrollDOM) {
      const view = editorRef.current.view;
      if (!view) return;
      
      const editorScrollDOM = view.scrollDOM;
      const scrollHeight = editorScrollDOM.scrollHeight || 1;
      const clientHeight = editorScrollDOM.clientHeight || 1;
      const scrollRatio = scrollTop / (scrollHeight - clientHeight || 1);
      const previewScrollTop = scrollRatio * ((previewRef.current.scrollHeight || 0) - (previewRef.current.clientHeight || 0));
      previewRef.current.scrollTop = previewScrollTop;
    }
  }, [syncScroll]);

  const handlePreviewScroll = useCallback((scrollTop: number) => {
    if (syncScroll && editorRef.current?.view?.scrollDOM && previewRef.current) {
      const view = editorRef.current.view;
      if (!view) return;
      
      const scrollRatio = scrollTop / ((previewRef.current.scrollHeight || 0) - (previewRef.current.clientHeight || 0) || 1);
      const editorScrollDOM = view.scrollDOM;
      const scrollHeight = editorScrollDOM.scrollHeight || 1;
      const clientHeight = editorScrollDOM.clientHeight || 1;
      const editorScrollTop = scrollRatio * (scrollHeight - clientHeight || 1);
      editorScrollDOM.scrollTo(0, editorScrollTop);
    }
  }, [syncScroll]);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            insertFormatting('**', '**');
            break;
          case 'i':
            e.preventDefault();
            insertFormatting('*', '*');
            break;
          case 's':
            e.preventDefault();
            handleSave();
            break;
          case 'f':
            e.preventDefault();
            setShowSearch(true);
            break;
          case 'n':
            e.preventDefault();
            handleNew();
            break;
          case 'o':
            e.preventDefault();
            handleOpen();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [insertFormatting, handleSave, handleNew, handleOpen]);

  const containerClasses = `
    ${className}
    ${isDarkTheme ? 'dark bg-gray-900' : 'bg-white'}
    h-screen flex flex-col
  `;

  if (isEditorFullscreen) {
    return (
      <div className={containerClasses}>
        <Toolbar
          onBold={() => insertFormatting('**', '**')}
          onItalic={() => insertFormatting('*', '*')}
          onStrikethrough={() => insertFormatting('~~', '~~')}
          onHeader={(level) => insertText(`${'#'.repeat(level)} `)}
          onList={() => insertText('- ')}
          onOrderedList={() => insertText('1. ')}
          onLink={() => insertFormatting('[', '](url)')}
          onImage={() => insertFormatting('![alt](', ')')}
          onCode={() => insertFormatting('`', '`')}
          onCodeBlock={() => insertText('\n```\n\n```\n')}
          onTable={() => insertText('\n| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n')}
          onHorizontalRule={() => insertText('\n---\n')}
          onNew={handleNew}
          onOpen={handleOpen}
          onSave={handleSave}
          onExportHTML={handleExportHTML}
          onExportPDF={handleExportPDF}
          onExportText={handleExportText}
          onSearch={() => setShowSearch(true)}
          onToggleTheme={() => setIsDarkTheme(!isDarkTheme)}
          onToggleOutline={() => setShowOutline(!showOutline)}
          onToggleEditorFullscreen={() => setIsEditorFullscreen(false)}
          onTogglePreviewFullscreen={() => setIsPreviewFullscreen(true)}
          isDarkTheme={isDarkTheme}
          showOutline={showOutline}
          isEditorFullscreen={isEditorFullscreen}
          isPreviewFullscreen={isPreviewFullscreen}
          fileName={fileName}
          isModified={isModified}
          isExporting={isExporting}
        />
        <div className="flex-1">
          <EditorPanel
            ref={editorRef}
            content={content}
            onChange={setContent}
            onScroll={handleEditorScroll}
            isDarkTheme={isDarkTheme}
            className="h-full"
          />
        </div>
        <StatusBar
          wordCount={getWordCount()}
          characterCount={getCharacterCount()}
          lineCount={getLineCount()}
          fileName={fileName}
          isModified={isModified}
          isDarkTheme={isDarkTheme}
        />
        {showSearch && (
          <SearchDialog
            onClose={() => setShowSearch(false)}
            editorRef={editorRef}
            isDarkTheme={isDarkTheme}
          />
        )}
      </div>
    );
  }

  if (isPreviewFullscreen) {
    return (
      <div className={containerClasses}>
        <Toolbar
          onBold={() => insertFormatting('**', '**')}
          onItalic={() => insertFormatting('*', '*')}
          onStrikethrough={() => insertFormatting('~~', '~~')}
          onHeader={(level) => insertText(`${'#'.repeat(level)} `)}
          onList={() => insertText('- ')}
          onOrderedList={() => insertText('1. ')}
          onLink={() => insertFormatting('[', '](url)')}
          onImage={() => insertFormatting('![alt](', ')')}
          onCode={() => insertFormatting('`', '`')}
          onCodeBlock={() => insertText('\n```\n\n```\n')}
          onTable={() => insertText('\n| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n')}
          onHorizontalRule={() => insertText('\n---\n')}
          onNew={handleNew}
          onOpen={handleOpen}
          onSave={handleSave}
          onExportHTML={handleExportHTML}
          onExportPDF={handleExportPDF}
          onExportText={handleExportText}
          onSearch={() => setShowSearch(true)}
          onToggleTheme={() => setIsDarkTheme(!isDarkTheme)}
          onToggleOutline={() => setShowOutline(!showOutline)}
          onToggleEditorFullscreen={() => setIsEditorFullscreen(true)}
          onTogglePreviewFullscreen={() => setIsPreviewFullscreen(false)}
          isDarkTheme={isDarkTheme}
          showOutline={showOutline}
          isEditorFullscreen={isEditorFullscreen}
          isPreviewFullscreen={isPreviewFullscreen}
          fileName={fileName}
          isModified={isModified}
          isExporting={isExporting}
        />
        <div className="flex-1">
          <PreviewPanel
            ref={previewRef}
            content={content}
            onScroll={handlePreviewScroll}
            isDarkTheme={isDarkTheme}
            className="h-full"
          />
        </div>
        <StatusBar
          wordCount={getWordCount()}
          characterCount={getCharacterCount()}
          lineCount={getLineCount()}
          fileName={fileName}
          isModified={isModified}
          isDarkTheme={isDarkTheme}
        />
      </div>
    );
  }

  return (
    <div className={containerClasses}>
        <Toolbar
          onBold={() => insertFormatting('**', '**')}
          onItalic={() => insertFormatting('*', '*')}
          onStrikethrough={() => insertFormatting('~~', '~~')}
          onHeader={(level) => insertText(`${'#'.repeat(level)} `)}
          onList={() => insertText('- ')}
          onOrderedList={() => insertText('1. ')}
          onLink={() => insertFormatting('[', '](url)')}
          onImage={() => insertFormatting('![alt](', ')')}
          onCode={() => insertFormatting('`', '`')}
          onCodeBlock={() => insertText('\n```\n\n```\n')}
          onTable={() => insertText('\n| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n')}
          onHorizontalRule={() => insertText('\n---\n')}
          onNew={handleNew}
          onOpen={handleOpen}
          onSave={handleSave}
          onExportHTML={handleExportHTML}
          onExportPDF={handleExportPDF}
          onExportText={handleExportText}
          onSearch={() => setShowSearch(true)}
          onToggleTheme={() => setIsDarkTheme(!isDarkTheme)}
          onToggleOutline={() => setShowOutline(!showOutline)}
          onToggleEditorFullscreen={() => setIsEditorFullscreen(true)}
          onTogglePreviewFullscreen={() => setIsPreviewFullscreen(true)}
          isDarkTheme={isDarkTheme}
          showOutline={showOutline}
          isEditorFullscreen={isEditorFullscreen}
          isPreviewFullscreen={isPreviewFullscreen}
          fileName={fileName}
          isModified={isModified}
          isExporting={isExporting}
        />
      
      <div className="flex-1 flex">
        {showOutline && (
          <OutlinePanel
            content={content}
            isDarkTheme={isDarkTheme}
             onHeadingClick={(line) => {
               // Scroll to heading in editor
               if (editorRef.current) {
                 const view = editorRef.current.view;
                 if (!view) return;
                 const pos = view.state.doc.line(line).from;
                 view.dispatch({
                   selection: { anchor: pos },
                   effects: [EditorView.scrollIntoView(pos)]
                 });
               }
             }}
          />
        )}
        
        <Allotment 
          defaultSizes={[50, 50]} 
          className="flex-1"
        >
          <Allotment.Pane minSize={200} className="hidden md:block">
            <EditorPanel
              ref={editorRef}
              content={content}
              onChange={(value) => {
                setContent(value);
                setIsModified(true);
              }}
              onScroll={handleEditorScroll}
              isDarkTheme={isDarkTheme}
              className="h-full"
            />
          </Allotment.Pane>
          
          <Allotment.Pane minSize={200}>
            <PreviewPanel
              ref={previewRef}
              content={content}
              onScroll={handlePreviewScroll}
              isDarkTheme={isDarkTheme}
              className="h-full"
            />
          </Allotment.Pane>
        </Allotment>
        
        {/* Mobile editor toggle */}
        <div className="md:hidden">
          <EditorPanel
            ref={editorRef}
            content={content}
            onChange={(value) => {
              setContent(value);
              setIsModified(true);
            }}
            onScroll={handleEditorScroll}
            isDarkTheme={isDarkTheme}
            className="h-full"
          />
        </div>
      </div>
      
      <StatusBar
        wordCount={getWordCount()}
        characterCount={getCharacterCount()}
        lineCount={getLineCount()}
        fileName={fileName}
        isModified={isModified}
        isDarkTheme={isDarkTheme}
      />
      
      {showSearch && (
        <SearchDialog
          onClose={() => setShowSearch(false)}
          editorRef={editorRef}
          isDarkTheme={isDarkTheme}
        />
      )}
    </div>
  );
};