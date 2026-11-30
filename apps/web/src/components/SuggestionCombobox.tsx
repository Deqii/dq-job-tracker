import { useEffect, useMemo, useState } from 'react';
import type { KeyboardEvent, MutableRefObject } from 'react';

const MAX_VISIBLE = 6;

export interface SuggestionComboboxProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: string[];
  name?: string;
  placeholder?: string;
  errorMessage?: string;
  disabled?: boolean;
  inputRef?: MutableRefObject<HTMLInputElement | null>;
}

/**
 * Lightweight editable combobox: a free-text input that suggests values the
 * user has used before. Typing filters the list case-insensitively; choosing a
 * suggestion fills the input, and any other text is accepted as-is.
 */
export function SuggestionCombobox({
  id,
  label,
  value,
  onChange,
  suggestions,
  name,
  placeholder,
  errorMessage,
  disabled = false,
  inputRef,
}: SuggestionComboboxProps) {
  const listboxId = `${id}-listbox`;
  const errorId = `${id}-error`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const query = value.trim().toLowerCase();

  const options = useMemo(() => {
    if (query === '') return suggestions.slice(0, MAX_VISIBLE);
    return suggestions
      .filter((suggestion) => suggestion.toLowerCase().includes(query))
      .slice(0, MAX_VISIBLE);
  }, [suggestions, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [value, open]);

  const select = (suggestion: string) => {
    onChange(suggestion);
    setOpen(false);
  };

  const handleChange = (next: string) => {
    onChange(next);
    setOpen(true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (options.length === 0) return;
      event.preventDefault();
      setOpen(true);
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex((prev) => {
        const next = prev + delta;
        if (next < 0) return 0;
        if (next >= options.length) return options.length - 1;
        return next;
      });
      return;
    }

    if (event.key === 'Enter') {
      if (!open) return;
      const option = options[activeIndex];
      if (!option) return;
      event.preventDefault();
      select(option);
      return;
    }

    if (event.key === 'Escape') {
      if (!open) return;
      event.preventDefault();
      setOpen(false);
    }
  };

  const activeOptionId =
    open && options.length > 0 ? `${id}-option-${activeIndex}` : undefined;

  return (
    <div style={{ position: 'relative' }}>
      <span
        className="field"
        style={{
          display: 'flex',
          alignItems: 'center',
          height: '50px',
          padding: '0 16px',
          background: 'var(--card)',
          border: '2px solid var(--ink)',
          borderRadius: '16px',
        }}
      >
        <input
          ref={inputRef}
          id={id}
          name={name ?? id}
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          aria-invalid={errorMessage ? true : undefined}
          aria-describedby={errorMessage ? errorId : undefined}
          autoComplete="off"
          disabled={disabled}
          value={value}
          placeholder={placeholder}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          style={{
            width: '100%',
            height: '100%',
            background: 'transparent',
            border: 0,
            fontSize: '15px',
            color: 'var(--ink)',
          }}
        />
      </span>

      {open && options.length > 0 ? (
        <div
          id={listboxId}
          className="menu-in"
          role="listbox"
          aria-label={`${label} suggestions`}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 'calc(100% + 10px)',
            zIndex: 20,
            background: 'var(--card)',
            border: '2px solid var(--ink)',
            borderRadius: '18px',
            boxShadow: '6px 6px 0 var(--ink)',
            padding: '8px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            maxHeight: '320px',
            overflow: 'auto',
          }}
        >
          {options.map((option, index) => (
            <button
              key={option}
              id={`${id}-option-${index}`}
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              className="opt"
              onMouseDown={(event) => {
                event.preventDefault();
                select(option);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              style={{
                height: '44px',
                padding: '0 12px',
                borderRadius: '12px',
                textAlign: 'left',
                fontWeight: 600,
              }}
            >
              {option}
            </button>
          ))}
        </div>
      ) : null}

      {errorMessage ? (
        <p role="alert" id={errorId} style={{ margin: '6px 0 0', fontSize: '12.5px', color: 'var(--crit)' }}>
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
