import { useState, useEffect } from 'react';

export const useMarkdownEditor = (initialContent: string) => {
  const [content, setContent] = useState(initialContent);
  const [isDarkTheme, setIsDarkTheme] = useState(() => {
    const saved = localStorage.getItem('markdown-editor-theme');
    return saved ? JSON.parse(saved) : false;
  });
  const [isEditorFullscreen, setIsEditorFullscreen] = useState(false);
  const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);
  const [showOutline, setShowOutline] = useState(false);
  const [fileName, setFileName] = useState('untitled.md');
  const [isModified, setIsModified] = useState(false);

  // Save theme preference
  useEffect(() => {
    localStorage.setItem('markdown-editor-theme', JSON.stringify(isDarkTheme));
  }, [isDarkTheme]);

  return {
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
  };
};