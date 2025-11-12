import { useEffect } from 'react';

interface KeyboardShortcutsProps {
  onBold: () => void;
  onItalic: () => void;
  onSave: () => void;
  onSearch: () => void;
  onNew: () => void;
  onOpen: () => void;
}

export const useKeyboardShortcuts = ({
  onBold,
  onItalic,
  onSave,
  onSearch,
  onNew,
  onOpen
}: KeyboardShortcutsProps) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            onBold();
            break;
          case 'i':
            e.preventDefault();
            onItalic();
            break;
          case 's':
            e.preventDefault();
            onSave();
            break;
          case 'f':
            e.preventDefault();
            onSearch();
            break;
          case 'n':
            e.preventDefault();
            onNew();
            break;
          case 'o':
            e.preventDefault();
            onOpen();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onBold, onItalic, onSave, onSearch, onNew, onOpen]);
};