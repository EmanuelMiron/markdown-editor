import { forwardRef, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import './highlight.css';

interface PreviewPanelProps {
  content: string;
  onScroll?: (scrollTop: number) => void;
  isDarkTheme: boolean;
  className?: string;
}

export const PreviewPanel = forwardRef<HTMLDivElement, PreviewPanelProps>(
  ({ content, onScroll, isDarkTheme, className = '' }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (ref && typeof ref === 'object') {
        ref.current = containerRef.current;
      }
    }, [ref]);

    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
      if (onScroll) {
        onScroll(e.currentTarget.scrollTop);
      }
    };

    const previewClasses = `
      ${className}
      h-full overflow-auto p-4
      ${isDarkTheme 
        ? 'bg-gray-800 text-gray-100' 
        : 'bg-white text-gray-900'
      }
      prose prose-lg max-w-none
      ${isDarkTheme 
        ? 'prose-invert prose-headings:text-gray-100 prose-p:text-gray-200 prose-strong:text-gray-100 prose-code:text-gray-100 prose-pre:bg-gray-900' 
        : 'prose-headings:text-gray-900 prose-p:text-gray-700 prose-strong:text-gray-900 prose-code:text-gray-900 prose-pre:bg-gray-100'
      }
    `;

    return (
      <div
        ref={containerRef}
        className={previewClasses}
        onScroll={handleScroll}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            // Custom components for better styling
            h1: ({ children }) => (
              <h1 className={`text-3xl font-bold mb-4 pb-2 border-b ${isDarkTheme ? 'border-gray-600' : 'border-gray-300'}`}>
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2 className={`text-2xl font-semibold mb-3 pb-1 border-b ${isDarkTheme ? 'border-gray-700' : 'border-gray-200'}`}>
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-xl font-semibold mb-2">
                {children}
              </h3>
            ),
            h4: ({ children }) => (
              <h4 className="text-lg font-semibold mb-2">
                {children}
              </h4>
            ),
            h5: ({ children }) => (
              <h5 className="text-base font-semibold mb-2">
                {children}
              </h5>
            ),
            h6: ({ children }) => (
              <h6 className="text-sm font-semibold mb-2">
                {children}
              </h6>
            ),
            p: ({ children }) => (
              <p className="mb-4 leading-relaxed">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="list-disc list-inside mb-4 space-y-1">
                {children}
              </ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal list-inside mb-4 space-y-1">
                {children}
              </ol>
            ),
            li: ({ children }) => (
              <li className="ml-4">
                {children}
              </li>
            ),
            blockquote: ({ children }) => (
              <blockquote className={`border-l-4 pl-4 py-2 mb-4 italic ${
                isDarkTheme 
                  ? 'border-gray-600 bg-gray-700/30' 
                  : 'border-gray-300 bg-gray-50'
              }`}>
                {children}
              </blockquote>
            ),
            code: (props: { children?: React.ReactNode; className?: string }) => {
              const { children, className } = props;
              const isInline = !className;
              
              if (isInline) {
                return (
                  <code 
                    className={`px-1 py-0.5 rounded text-sm font-mono ${
                      isDarkTheme 
                        ? 'bg-gray-700 text-gray-200' 
                        : 'bg-gray-100 text-gray-800'
                    }`}
                    {...props}
                  >
                    {children}
                  </code>
                );
              }

              return (
                <code 
                  className={`block p-4 rounded-lg overflow-x-auto text-sm font-mono ${
                    isDarkTheme 
                      ? 'bg-gray-900 text-gray-100' 
                      : 'bg-gray-100 text-gray-800'
                  }`}
                  {...props}
                >
                  {children}
                </code>
              );
            },
            pre: ({ children }) => (
              <pre className="mb-4 overflow-x-auto">
                {children}
              </pre>
            ),
            table: ({ children }) => (
              <div className="overflow-x-auto mb-4">
                <table className={`min-w-full border-collapse border ${
                  isDarkTheme ? 'border-gray-600' : 'border-gray-300'
                }`}>
                  {children}
                </table>
              </div>
            ),
            thead: ({ children }) => (
              <thead className={isDarkTheme ? 'bg-gray-700' : 'bg-gray-50'}>
                {children}
              </thead>
            ),
            th: ({ children }) => (
              <th className={`border px-4 py-2 text-left font-semibold ${
                isDarkTheme ? 'border-gray-600' : 'border-gray-300'
              }`}>
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td className={`border px-4 py-2 ${
                isDarkTheme ? 'border-gray-600' : 'border-gray-300'
              }`}>
                {children}
              </td>
            ),
            a: ({ children, href }) => (
              <a 
                href={href}
                className={`underline hover:no-underline ${
                  isDarkTheme 
                    ? 'text-blue-400 hover:text-blue-300' 
                    : 'text-blue-600 hover:text-blue-800'
                }`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {children}
              </a>
            ),
            hr: () => (
              <hr className={`my-6 border-t-2 ${
                isDarkTheme ? 'border-gray-600' : 'border-gray-300'
              }`} />
            ),
            img: ({ src, alt }) => (
              <img 
                src={src} 
                alt={alt} 
                className="max-w-full h-auto rounded-lg shadow-md mb-4"
              />
            )
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  }
);