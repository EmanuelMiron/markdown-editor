import React from 'react';

interface StatusBarProps {
  wordCount: number;
  characterCount: number;
  lineCount: number;
  fileName: string;
  isModified: boolean;
  isDarkTheme: boolean;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  wordCount,
  characterCount,
  lineCount,
  fileName,
  isModified,
  isDarkTheme
}) => {
  const statusClasses = `
    flex items-center justify-between px-4 py-1 text-xs border-t
    ${isDarkTheme 
      ? 'bg-gray-900 border-gray-700 text-gray-400' 
      : 'bg-gray-50 border-gray-200 text-gray-600'
    }
  `;

  return (
    <div className={statusClasses}>
      <div className="flex items-center space-x-4">
        <span>Lines: {lineCount}</span>
        <span>Words: {wordCount}</span>
        <span>Characters: {characterCount}</span>
      </div>
      
      <div className="flex items-center space-x-2">
        <span>{fileName}</span>
        {isModified && (
          <span className={`
            text-xs
            ${isDarkTheme ? 'text-yellow-400' : 'text-yellow-600'}
          `}>
            ●
          </span>
        )}
      </div>
    </div>
  );
};