import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { COUNTRIES, countryOf } from '../countries';
import { useRoute } from '../i18n';
import { Icon } from './fields';

/**
 * Country of the simulation: a list drawn by the page (never the system menu). Live countries can be chosen; the
 * others show as "coming soon". Choosing a country opens its simulator page and keeps the figures already typed.
 * Keyboard: arrows, Home, End, first letter, Enter or Space to choose, Escape to close.
 */
export function CountryPicker({ value, onPick, labelId }: { value: string; onPick: (code: string) => void; labelId: string }) {
  const { t, lang } = useRoute();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const current = countryOf(value);
  const name = (code: string) => countryOf(code).name[lang];

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    // Open upwards when the space below the button is too short for the list.
    const r = btn.current?.getBoundingClientRect();
    setUp(!!r && window.innerHeight - r.bottom < 260 && r.top > 260);
    requestAnimationFrame(() => list.current?.focus());
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const openAt = () => {
    setActive(Math.max(0, COUNTRIES.findIndex((c) => c.code === value)));
    setOpen(true);
  };
  const choose = (i: number) => {
    const c = COUNTRIES[i];
    if (!c?.live) return;
    setOpen(false);
    btn.current?.focus();
    if (c.code !== value) onPick(c.code);
  };
  const onKey = (e: KeyboardEvent) => {
    const last = COUNTRIES.length - 1;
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
      const i = COUNTRIES.findIndex((c, j) => j > active && name(c.code).toLowerCase().startsWith(k));
      const first = COUNTRIES.findIndex((c) => name(c.code).toLowerCase().startsWith(k));
      if (i >= 0 || first >= 0) setActive(i >= 0 ? i : first);
      else return;
    } else return;
    e.preventDefault();
  };

  return (
    <div className="picker" ref={box}>
      <button
        ref={btn}
        type="button"
        className="picker-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={labelId}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? setOpen(false) : openAt())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            openAt();
          }
        }}
      >
        <Icon.globe />
        <span className="picker-value">{current.name[lang]}</span>
        <span className="picker-chev" aria-hidden="true">
          <Icon.chevron />
        </span>
      </button>
      {open && (
        <ul
          ref={list}
          id={listId}
          className={`picker-list${up ? ' up' : ''}`}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelId}
          aria-activedescendant={`${listId}-${active}`}
          onKeyDown={onKey}
        >
          {COUNTRIES.map((c, i) => (
            <li
              key={c.code}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={c.code === value}
              aria-disabled={!c.live}
              className={`picker-opt${i === active ? ' active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <span>{c.name[lang]}</span>
              {c.live ? c.code === value && <Icon.check /> : <span className="pill">{t('bientôt', 'coming soon')}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
