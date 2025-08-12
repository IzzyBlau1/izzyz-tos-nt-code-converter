'use client';

import { useCallback } from 'react';

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  placeholder?: string;
  readOnly?: boolean;
  height?: string;
  theme?: string;
  backgroundColor?: string;
}

export function MonacoEditor({
  value,
  onChange,
  language,
  placeholder,
  readOnly = false,
  height = '100%',
  theme = 'vs-dark',
  backgroundColor = '#1e293b'
}: MonacoEditorProps) {
  // Debug logging
  console.log('MonacoEditor rendering with:', { language, theme, value: value?.substring(0, 50) });
  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  }, [onChange]);

  return (
    <div className="monaco-editor-container" style={{ 
      width: '100%', 
      height: '100%', 
      position: 'relative',
      zIndex: 1
    }}>
      <textarea
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        readOnly={readOnly}
        style={{
          width: '100%',
          height: '100%',
          minHeight: '384px',
          fontFamily: 'Consolas, Monaco, Courier New, monospace',
          fontSize: '14px',
          lineHeight: '1.5',
          padding: '16px',
          backgroundColor: backgroundColor,
          color: backgroundColor === '#1a4d2a' ? '#e5e7eb' : '#e5e7eb',
          border: '1px solid #4b5563',
          borderRadius: '0 0 8px 8px',
          outline: 'none',
          resize: 'none',
          transition: 'background-color 0.3s ease',
          background: backgroundColor,
          backgroundImage: 'none',
          backgroundClip: 'padding-box'
        }}
      />
    </div>
  );
}
