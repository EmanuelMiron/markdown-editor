import React, { useState } from 'react';
import {
  Bold,
  Italic,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link,
  Image,
  Code,
  FileCode,
  Table,
  Minus,
  FileText,
  FolderOpen,
  Save,
  Download,
  Search,
  Sun,
  Moon,
  Sidebar,
  Eye,
  Edit,
  ChevronDown
} from 'lucide-react';

interface ToolbarProps {
  onBold: () => void;
  onItalic: () => void;
  onStrikethrough: () => void;
  onHeader: (level: number) => void;
  onList: () => void;
  onOrderedList: () => void;
  onLink: () => void;
  onImage: () => void;
  onCode: () => void;
  onCodeBlock: () => void;
  onTable: () => void;
  onHorizontalRule: () => void;
  onNew: () => void;
  onOpen: () => void;
  onSave: () => void;
  onExportHTML: () => void;
  onExportPDF: () => void;
  onExportText: () => void;
  onSearch: () => void;
  onToggleTheme: () => void;
  onToggleOutline: () => void;
  onToggleEditorFullscreen: () => void;
  onTogglePreviewFullscreen: () => void;
  isDarkTheme: boolean;
  showOutline: boolean;
  isEditorFullscreen: boolean;
  isPreviewFullscreen: boolean;
  fileName: string;
  isModified: boolean;
  isExporting?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onBold,
  onItalic,
  onStrikethrough,
  onHeader,
  onList,
  onOrderedList,
  onLink,
  onImage,
  onCode,
  onCodeBlock,
  onTable,
  onHorizontalRule,
  onNew,
  onOpen,
  onSave,
  onExportHTML,
  onExportPDF,
  onExportText,
  onSearch,
  onToggleTheme,
  onToggleOutline,
  onToggleEditorFullscreen,
  onTogglePreviewFullscreen,
  isDarkTheme,
  showOutline,
  isEditorFullscreen,
  isPreviewFullscreen,
  fileName,
  isModified,
  isExporting = false
}) => {
  const [showHeaderDropdown, setShowHeaderDropdown] = useState(false);
  const [showExportDropdown, setShowExportDropdown] = useState(false);

  const buttonClasses = `
    p-2 rounded-md transition-colors duration-200 flex items-center justify-center
    ${isDarkTheme 
      ? 'text-gray-300 hover:text-white hover:bg-gray-700' 
      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
    }
  `;

  const activeButtonClasses = `
    p-2 rounded-md transition-colors duration-200 flex items-center justify-center
    ${isDarkTheme 
      ? 'text-white bg-gray-700' 
      : 'text-gray-900 bg-gray-200'
    }
  `;

  const separatorClasses = `
    w-px h-6 mx-2
    ${isDarkTheme ? 'bg-gray-600' : 'bg-gray-300'}
  `;

  const dropdownClasses = `
    absolute top-full left-0 mt-1 py-1 rounded-md shadow-lg z-50 min-w-max
    ${isDarkTheme 
      ? 'bg-gray-800 border border-gray-700' 
      : 'bg-white border border-gray-200'
    }
  `;

  const dropdownItemClasses = `
    px-3 py-2 text-sm cursor-pointer flex items-center space-x-2
    ${isDarkTheme 
      ? 'text-gray-300 hover:text-white hover:bg-gray-700' 
      : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100'
    }
  `;

  return (
    <div className={`
      flex items-center justify-between px-4 py-2 border-b
      ${isDarkTheme 
        ? 'bg-gray-900 border-gray-700' 
        : 'bg-white border-gray-200'
      }
    `}>
      {/* Left section - File operations */}
      <div className="flex items-center space-x-1">
        <button
          onClick={onNew}
          className={buttonClasses}
          title="New (Ctrl+N)"
        >
          <FileText size={18} />
        </button>
        
        <button
          onClick={onOpen}
          className={buttonClasses}
          title="Open (Ctrl+O)"
        >
          <FolderOpen size={18} />
        </button>
        
        <button
          onClick={onSave}
          className={buttonClasses}
          title="Save (Ctrl+S)"
        >
          <Save size={18} />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowExportDropdown(!showExportDropdown)}
            className={buttonClasses}
            title="Export"
            disabled={isExporting}
          >
            <Download size={18} />
            <ChevronDown size={14} className="ml-1" />
            {isExporting && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></div>
              </div>
            )}
          </button>
          
          {showExportDropdown && (
            <div className={dropdownClasses}>
              <div
                onClick={() => {
                  onExportHTML();
                  setShowExportDropdown(false);
                }}
                className={dropdownItemClasses}
              >
                <FileCode size={16} />
                <span>Export as HTML</span>
              </div>
              <div
                onClick={() => {
                  onExportPDF();
                  setShowExportDropdown(false);
                }}
                className={dropdownItemClasses}
              >
                <FileText size={16} />
                <span>Export as PDF</span>
              </div>
              <div
                onClick={() => {
                  onExportText();
                  setShowExportDropdown(false);
                }}
                className={dropdownItemClasses}
              >
                <FileText size={16} />
                <span>Export as Text</span>
              </div>
            </div>
          )}
        </div>

        <div className={separatorClasses} />

        {/* Formatting tools */}
        <button
          onClick={onBold}
          className={buttonClasses}
          title="Bold (Ctrl+B)"
        >
          <Bold size={18} />
        </button>
        
        <button
          onClick={onItalic}
          className={buttonClasses}
          title="Italic (Ctrl+I)"
        >
          <Italic size={18} />
        </button>
        
        <button
          onClick={onStrikethrough}
          className={buttonClasses}
          title="Strikethrough"
        >
          <Strikethrough size={18} />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowHeaderDropdown(!showHeaderDropdown)}
            className={buttonClasses}
            title="Headers"
          >
            <Heading1 size={18} />
            <ChevronDown size={14} className="ml-1" />
          </button>
          
          {showHeaderDropdown && (
            <div className={dropdownClasses}>
              {[1, 2, 3, 4, 5, 6].map((level) => (
                <div
                  key={level}
                  onClick={() => {
                    onHeader(level);
                    setShowHeaderDropdown(false);
                  }}
                  className={dropdownItemClasses}
                >
                  {level === 1 && <Heading1 size={16} />}
                  {level === 2 && <Heading2 size={16} />}
                  {level === 3 && <Heading3 size={16} />}
                  {level > 3 && <span className="w-4 h-4 flex items-center justify-center text-xs font-bold">H{level}</span>}
                  <span>Heading {level}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onList}
          className={buttonClasses}
          title="Bullet List"
        >
          <List size={18} />
        </button>
        
        <button
          onClick={onOrderedList}
          className={buttonClasses}
          title="Numbered List"
        >
          <ListOrdered size={18} />
        </button>

        <div className={separatorClasses} />

        <button
          onClick={onLink}
          className={buttonClasses}
          title="Link"
        >
          <Link size={18} />
        </button>
        
        <button
          onClick={onImage}
          className={buttonClasses}
          title="Image"
        >
          <Image size={18} />
        </button>
        
        <button
          onClick={onCode}
          className={buttonClasses}
          title="Inline Code"
        >
          <Code size={18} />
        </button>
        
        <button
          onClick={onCodeBlock}
          className={buttonClasses}
          title="Code Block"
        >
          <FileCode size={18} />
        </button>
        
        <button
          onClick={onTable}
          className={buttonClasses}
          title="Table"
        >
          <Table size={18} />
        </button>
        
        <button
          onClick={onHorizontalRule}
          className={buttonClasses}
          title="Horizontal Rule"
        >
          <Minus size={18} />
        </button>
      </div>

      {/* Center section - File name */}
      <div className={`
        flex items-center space-x-2 text-sm
        ${isDarkTheme ? 'text-gray-300' : 'text-gray-600'}
      `}>
        <span>{fileName}</span>
        {isModified && (
          <span className={`
            w-2 h-2 rounded-full
            ${isDarkTheme ? 'bg-yellow-400' : 'bg-yellow-500'}
          `} />
        )}
      </div>

      {/* Right section - View controls */}
      <div className="flex items-center space-x-1">
        <button
          onClick={onSearch}
          className={buttonClasses}
          title="Search (Ctrl+F)"
        >
          <Search size={18} />
        </button>

        <div className={separatorClasses} />

        <button
          onClick={onToggleOutline}
          className={showOutline ? activeButtonClasses : buttonClasses}
          title="Toggle Outline"
        >
          <Sidebar size={18} />
        </button>

        <button
          onClick={onToggleEditorFullscreen}
          className={isEditorFullscreen ? activeButtonClasses : buttonClasses}
          title="Editor Fullscreen"
        >
          <Edit size={18} />
        </button>

        <button
          onClick={onTogglePreviewFullscreen}
          className={isPreviewFullscreen ? activeButtonClasses : buttonClasses}
          title="Preview Fullscreen"
        >
          <Eye size={18} />
        </button>

        <div className={separatorClasses} />

        <button
          onClick={onToggleTheme}
          className={buttonClasses}
          title="Toggle Theme"
        >
          {isDarkTheme ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </div>
  );
};