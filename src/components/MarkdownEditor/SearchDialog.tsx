import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, ChevronUp, ChevronDown, RotateCcw } from 'lucide-react';
import { EditorView } from '@codemirror/view';
import type { EditorPanelRef } from './EditorPanel';

interface SearchDialogProps {
  onClose: () => void;
  editorRef: React.RefObject<EditorPanelRef>;
  isDarkTheme: boolean;
}

export const SearchDialog: React.FC<SearchDialogProps> = ({
  onClose,
  editorRef,
  isDarkTheme
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [replaceTerm, setReplaceTerm] = useState('');
  const [showReplace, setShowReplace] = useState(false);
  const [currentMatch, setCurrentMatch] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  const performSearch = useCallback(() => {
    if (!editorRef.current || !searchTerm) {
      setTotalMatches(0);
      setCurrentMatch(0);
      return;
    }

    // Add null checks for editorRef.current.view and its properties
    const view = editorRef.current.view;
    if (!view || !view.state || !view.state.doc) {
      setTotalMatches(0);
      setCurrentMatch(0);
      return;
    }

    const content = view.state.doc.toString();
    
    let flags = 'g';
    if (!caseSensitive) flags += 'i';
    
    let pattern = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Escape special regex characters
    if (wholeWord) {
      pattern = `\\b${pattern}\\b`;
    }

    try {
      const regex = new RegExp(pattern, flags);
      const matches = Array.from(content.matchAll(regex));
      setTotalMatches(matches.length);
      
      if (matches.length > 0) {
        setCurrentMatch(1);
        // Highlight first match
        const firstMatch = matches[0];
        const from = firstMatch.index || 0;
        const to = from + firstMatch[0].length;
        
        view.dispatch({
          selection: { anchor: from, head: to },
          effects: [EditorView.scrollIntoView(from)]
        });
      } else {
        setCurrentMatch(0);
      }
    } catch (error) {
      console.error('Invalid regex pattern:', error);
      setTotalMatches(0);
      setCurrentMatch(0);
    }
  }, [searchTerm, caseSensitive, wholeWord, editorRef]);

  useEffect(() => {
    if (searchTerm && editorRef.current) {
      performSearch();
    }
  }, [searchTerm, caseSensitive, wholeWord, performSearch]);

  const findNext = () => {
    if (!editorRef.current || !searchTerm || totalMatches === 0) return;

    const view = editorRef.current.view;
    // Add null checks
    if (!view || !view.state || !view.state.doc || !view.state.selection || !view.state.selection.main) {
      return;
    }

    const content = view.state.doc.toString();
    const currentPos = view.state.selection.main.head;
    
    let flags = 'g';
    if (!caseSensitive) flags += 'i';
    
    let pattern = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Escape special regex characters
    if (wholeWord) {
      pattern = `\\b${pattern}\\b`;
    }

    try {
      const regex = new RegExp(pattern, flags);
      const matches = Array.from(content.matchAll(regex));
      
      if (matches.length > 0) {
        // Find next match after current position
        let nextMatch = matches.find(match => match.index! > currentPos);
        
        // If no match found after current position, wrap to first match
        if (!nextMatch) {
          nextMatch = matches[0];
          setCurrentMatch(1);
        } else {
          const nextIndex = matches.findIndex(m => m === nextMatch) + 1;
          setCurrentMatch(nextIndex);
        }
        
        const from = nextMatch.index || 0;
        const to = from + nextMatch[0].length;
        
        view.dispatch({
          selection: { anchor: from, head: to },
          effects: [EditorView.scrollIntoView(from)]
        });
      }
    } catch (error) {
      console.error('Invalid regex pattern:', error);
    }
  };

  const findPrevious = () => {
    if (!editorRef.current || !searchTerm || totalMatches === 0) return;

    const view = editorRef.current.view;
    // Add null checks
    if (!view || !view.state || !view.state.doc || !view.state.selection || !view.state.selection.main) {
      return;
    }

    const content = view.state.doc.toString();
    const currentPos = view.state.selection.main.from;
    
    let flags = 'g';
    if (!caseSensitive) flags += 'i';
    
    let pattern = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Escape special regex characters
    if (wholeWord) {
      pattern = `\\b${pattern}\\b`;
    }

    try {
      const regex = new RegExp(pattern, flags);
      const matches = Array.from(content.matchAll(regex));
      
      if (matches.length > 0) {
        // Find previous match before current position
        const reversedMatches = [...matches].reverse();
        let prevMatch = reversedMatches.find(match => match.index! < currentPos);
        
        // If no match found before current position, wrap to last match
        if (!prevMatch) {
          prevMatch = matches[matches.length - 1];
          setCurrentMatch(totalMatches);
        } else {
          const prevIndex = matches.findIndex(m => m === prevMatch) + 1;
          setCurrentMatch(prevIndex);
        }
        
        const from = prevMatch.index || 0;
        const to = from + prevMatch[0].length;
        
        view.dispatch({
          selection: { anchor: from, head: to },
          effects: [EditorView.scrollIntoView(from)]
        });
      }
    } catch (error) {
      console.error('Invalid regex pattern:', error);
    }
  };

  const replaceOne = () => {
    if (!editorRef.current || !searchTerm) return;

    const view = editorRef.current.view;
    // Add null checks
    if (!view || !view.state || !view.state.selection || !view.state.selection.main || !view.state.doc) {
      return;
    }

    const { from, to } = view.state.selection.main;
    const selectedText = view.state.doc.sliceString(from, to);
    
    // Check if current selection matches search term
    const matches = caseSensitive 
      ? selectedText === searchTerm
      : selectedText.toLowerCase() === searchTerm.toLowerCase();
    
    if (matches) {
      view.dispatch({
        changes: { from, to, insert: replaceTerm },
        selection: { anchor: from + replaceTerm.length }
      });
      
      // Find next match
      setTimeout(() => {
        performSearch();
        findNext();
      }, 10);
    } else {
      findNext();
    }
  };

  const replaceAll = () => {
    if (!editorRef.current || !searchTerm) return;

    const view = editorRef.current.view;
    // Add null checks
    if (!view || !view.state || !view.state.doc) {
      return;
    }

    const content = view.state.doc.toString();
    
    let flags = 'g';
    if (!caseSensitive) flags += 'i';
    
    let pattern = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // Escape special regex characters
    if (wholeWord) {
      pattern = `\\b${pattern}\\b`;
    }

    try {
      const regex = new RegExp(pattern, flags);
      const newContent = content.replace(regex, replaceTerm);
      
      view.dispatch({
        changes: { from: 0, to: content.length, insert: newContent }
      });
      
      setTimeout(() => {
        performSearch();
      }, 10);
    } catch (error) {
      console.error('Invalid regex pattern:', error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'Enter') {
      if (e.shiftKey) {
        findPrevious();
      } else {
        findNext();
      }
    }
  };

  const dialogClasses = `
    fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg border min-w-80
    ${isDarkTheme 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-white border-gray-200'
    }
  `;

  const inputClasses = `
    w-full px-3 py-2 text-sm border rounded-md
    ${isDarkTheme 
      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
    }
  `;

  const buttonClasses = `
    px-3 py-1 text-sm rounded-md transition-colors
    ${isDarkTheme 
      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white' 
      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900'
    }
  `;

  const iconButtonClasses = `
    p-1 rounded-md transition-colors
    ${isDarkTheme 
      ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    }
  `;

  return (
    <div className={dialogClasses} onKeyDown={handleKeyDown}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Search size={16} className={isDarkTheme ? 'text-gray-400' : 'text-gray-600'} />
          <span className={`text-sm font-medium ${isDarkTheme ? 'text-gray-200' : 'text-gray-800'}`}>
            Search & Replace
          </span>
        </div>
        <button onClick={onClose} className={iconButtonClasses}>
          <X size={16} />
        </button>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={inputClasses}
          />
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
            <span className={`text-xs ${isDarkTheme ? 'text-gray-400' : 'text-gray-500'}`}>
              {totalMatches > 0 ? `${currentMatch}/${totalMatches}` : '0/0'}
            </span>
          </div>
        </div>

        {showReplace && (
          <input
            type="text"
            placeholder="Replace with..."
            value={replaceTerm}
            onChange={(e) => setReplaceTerm(e.target.value)}
            className={inputClasses}
          />
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowReplace(!showReplace)}
              className={buttonClasses}
            >
              <RotateCcw size={14} className="mr-1" />
              Replace
            </button>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={findPrevious}
              disabled={totalMatches === 0}
              className={`${iconButtonClasses} ${totalMatches === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <ChevronUp size={16} />
            </button>
            <button
              onClick={findNext}
              disabled={totalMatches === 0}
              className={`${iconButtonClasses} ${totalMatches === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <ChevronDown size={16} />
            </button>
          </div>
        </div>

        {showReplace && (
          <div className="flex items-center space-x-2">
            <button
              onClick={replaceOne}
              disabled={totalMatches === 0}
              className={`${buttonClasses} ${totalMatches === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Replace
            </button>
            <button
              onClick={replaceAll}
              disabled={totalMatches === 0}
              className={`${buttonClasses} ${totalMatches === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Replace All
            </button>
          </div>
        )}

        <div className="flex items-center space-x-4 text-xs">
          <label className={`flex items-center space-x-1 cursor-pointer ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="rounded"
            />
            <span>Case sensitive</span>
          </label>
          <label className={`flex items-center space-x-1 cursor-pointer ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}`}>
            <input
              type="checkbox"
              checked={wholeWord}
              onChange={(e) => setWholeWord(e.target.checked)}
              className="rounded"
            />
            <span>Whole word</span>
          </label>
        </div>
      </div>
    </div>
  );
};