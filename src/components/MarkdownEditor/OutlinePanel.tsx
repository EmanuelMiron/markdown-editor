import React, { useMemo } from 'react';
import { Hash } from 'lucide-react';

interface OutlinePanelProps {
  content: string;
  isDarkTheme: boolean;
  onHeadingClick: (line: number) => void;
}

interface HeadingItem {
  level: number;
  text: string;
  line: number;
}

export const OutlinePanel: React.FC<OutlinePanelProps> = ({
  content,
  isDarkTheme,
  onHeadingClick
}) => {
  const headings = useMemo(() => {
    const lines = content.split('\n');
    const headingItems: HeadingItem[] = [];

    lines.forEach((line, index) => {
      const match = line.match(/^(#{1,6})\s+(.+)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim();
        headingItems.push({
          level,
          text,
          line: index + 1
        });
      }
    });

    return headingItems;
  }, [content]);

  const panelClasses = `
    w-64 border-r overflow-y-auto
    ${isDarkTheme 
      ? 'bg-gray-800 border-gray-700' 
      : 'bg-gray-50 border-gray-200'
    }
  `;

  const headerClasses = `
    px-4 py-3 border-b font-medium text-sm
    ${isDarkTheme 
      ? 'border-gray-700 text-gray-200' 
      : 'border-gray-200 text-gray-800'
    }
  `;

  const headingClasses = (level: number) => `
    flex items-center px-4 py-2 text-sm cursor-pointer transition-colors
    ${isDarkTheme 
      ? 'text-gray-300 hover:text-white hover:bg-gray-700' 
      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
    }
    ${level > 1 ? `ml-${(level - 1) * 4}` : ''}
  `;

  const getHeadingIcon = (level: number) => {
    const size = Math.max(12, 18 - level);
    return <Hash size={size} className="mr-2 flex-shrink-0" />;
  };

  if (headings.length === 0) {
    return (
      <div className={panelClasses}>
        <div className={headerClasses}>
          <div className="flex items-center">
            <Hash size={16} className="mr-2" />
            Document Outline
          </div>
        </div>
        <div className={`px-4 py-8 text-center text-sm ${
          isDarkTheme ? 'text-gray-500' : 'text-gray-400'
        }`}>
          No headings found
        </div>
      </div>
    );
  }

  return (
    <div className={panelClasses}>
      <div className={headerClasses}>
        <div className="flex items-center">
          <Hash size={16} className="mr-2" />
          Document Outline
        </div>
      </div>
      
      <div className="py-2">
        {headings.map((heading, index) => (
          <div
            key={index}
            onClick={() => onHeadingClick(heading.line)}
            className={headingClasses(heading.level)}
            style={{ paddingLeft: `${16 + (heading.level - 1) * 16}px` }}
          >
            {getHeadingIcon(heading.level)}
            <span className="truncate" title={heading.text}>
              {heading.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};