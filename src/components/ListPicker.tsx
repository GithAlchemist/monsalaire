import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from './fields';

/** Highest the open list grows (`.picker-list` max-height in styles.css). */
const LIST_MAX = 320;

export interface PickOption {
  value: string;
  label: string;
  /** Heading of the group the option belongs to (shown once, above the first option of the group). */
  group?: string;
}

/**
 * A list drawn by the page, never the system menu (Kévin's rule), with the look and keys of the country picker:
 * arrows, Home, End, first letter, Enter or Space to choose, Escape to close. `id` goes on the button, so a
 * <label htmlFor> names it. With `action`, the button always shows the placeholder (an "add" menu, not a value).
 */
export function ListPicker({
  id,
  value,
  options,
  onPick,
  placeholder,
  disabled,
  icon,
  action,
  className = '',
}: {
  id?: string;
  value: string;
  options: PickOption[];
  onPick: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  icon?: ReactNode;
  action?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    // Open upwards when the space below the button is too short for the list.
    const r = btn.current?.getBoundingClientRect();
    setUp(!!r && window.innerHeight - r.bottom < LIST_MAX + 12 && r.top > LIST_MAX + 12);
    requestAnimationFrame(() => {
      list.current?.focus();
      list.current?.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
    });
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  useEffect(() => {
    if (open) list.current?.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const openAt = () => {
    if (disabled || options.length === 0) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (!o) return;
    setOpen(false);
    btn.current?.focus();
    if (action || o.value !== value) onPick(o.value);
  };
  const onKey = (e: KeyboardEvent) => {
    const last = options.length - 1;
    if (e.key === 'ArrowDown') setActive((a) => Math.min(last, a + 1));
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1));
    else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(last);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      if (e.key === 'Escape') btn.current?.focus();
      return;
    } else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const i = options.findIndex((o, j) => j > active && o.label.toLowerCase().startsWith(k));
      const first = options.findIndex((o) => o.label.toLowerCase().startsWith(k));
      if (i >= 0 || first >= 0) setActive(i >= 0 ? i : first);
      else return;
    } else return;
    e.preventDefault();
  };

  return (
    <div className={`picker${action ? ' picker-action' : ''} ${className}`} ref={box}>
      <button
        ref={btn}
        id={id}
        type="button"
        className="picker-btn"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? setOpen(false) : openAt())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            openAt();
          }
        }}
      >
        {icon}
        <span className="picker-value">{!action && current ? current.label : placeholder}</span>
        <span className="picker-chev" aria-hidden="true">
          {action ? <Icon.plus /> : <Icon.chevron />}
        </span>
      </button>
      {open && (
        <ul
          ref={list}
          id={listId}
          className={`picker-list${up ? ' up' : ''}`}
          role="listbox"
          tabIndex={-1}
          aria-label={placeholder}
          aria-labelledby={placeholder || !id ? undefined : `${id}-label`}
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onKey}
        >
          {options.map((o, i) => (
            <li key={o.value} role="presentation">
              {o.group && o.group !== options[i - 1]?.group && <div className="picker-group">{o.group}</div>}
              <div
                id={`${listId}-${i}`}
                role="option"
                aria-selected={!action && o.value === value}
                className={`picker-opt${i === active ? ' active' : ''}`}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(i)}
              >
                <span>{o.label}</span>
                {!action && o.value === value && <Icon.check />}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
