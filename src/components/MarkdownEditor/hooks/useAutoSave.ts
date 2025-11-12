import { useEffect } from 'react';

export const useAutoSave = (content: string, fileName: string) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem('markdown-editor-autosave', JSON.stringify({
        content,
        fileName,
        timestamp: Date.now()
      }));
    }, 2000); // Auto-save after 2 seconds of inactivity

    return () => clearTimeout(timer);
  }, [content, fileName]);

  // Load auto-saved content on mount
  useEffect(() => {
    const saved = localStorage.getItem('markdown-editor-autosave');
    if (saved) {
      try {
        const { content: savedContent, timestamp } = JSON.parse(saved);
        // Only restore if saved within last 24 hours
        if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
          return savedContent;
        }
      } catch (error) {
        console.error('Failed to parse auto-saved content:', error);
      }
    }
    return null;
  }, []);
};