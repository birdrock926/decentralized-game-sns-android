'use client';

import { useState, KeyboardEvent } from 'react';
import { X } from 'lucide-react';

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  maxTags?: number;
  placeholder?: string;
}

export default function TagInput({
  value,
  onChange,
  maxTags = 10,
  placeholder = 'タグを入力してEnterキーを押す...',
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && inputValue === '' && value.length > 0) {
      // Remove last tag on backspace if input is empty
      onChange(value.slice(0, -1));
    }
  };

  const addTag = () => {
    const tag = inputValue.trim();

    if (!tag) return;

    // Check if tag already exists
    if (value.includes(tag)) {
      setInputValue('');
      return;
    }

    // Check max tags limit
    if (value.length >= maxTags) {
      setInputValue('');
      return;
    }

    onChange([...value, tag]);
    setInputValue('');
  };

  const removeTag = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2 p-3 bg-dark-800/50 border border-dark-700 rounded-lg min-h-[48px] focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent transition-all duration-200">
        {value.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-500/20 text-primary-400 rounded-md text-sm font-medium"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(index)}
              className="hover:text-primary-300 transition-colors"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={addTag}
          placeholder={value.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-white placeholder-gray-500"
          disabled={value.length >= maxTags}
        />
      </div>
      {value.length >= maxTags && (
        <p className="text-xs text-yellow-500">最大{maxTags}個まで追加できます</p>
      )}
    </div>
  );
}
