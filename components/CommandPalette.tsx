'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { toggleTheme } from './ThemeToggle';

export type Command = { label: string; hint: string; keywords?: string; href?: string; action?: 'theme' };

export default function CommandPalette({ commands }: { commands: Command[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [mod, setMod] = useState('⌘K');
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<Element | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const byKey = useRef(false);
  const router = useRouter();

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return commands.filter((c) => `${c.label} ${c.keywords ?? ''}`.toLowerCase().includes(s));
  }, [q, commands]);

  const close = useCallback(() => {
    setOpen(false);
    (lastFocus.current as HTMLElement | null)?.focus?.();
  }, []);

  const show = useCallback(() => {
    lastFocus.current = document.activeElement;
    setQ('');
    setActive(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    const touch = matchMedia('(hover: none)').matches;
    setMod(touch ? 'Menu' : /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘K' : 'Ctrl K');
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => {
          if (!o) {
            lastFocus.current = document.activeElement;
            setQ('');
            setActive(0);
          }
          return !o;
        });
      }
    };
    const onOpen = () => show();
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-palette', onOpen);
    };
  }, [show]);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && box.current) {
      gsap.fromTo(box.current, { y: -16, scale: 0.97, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(2)' });
    }
  }, [open]);

  // keep the highlighted item visible when moving with the arrow keys
  useEffect(() => {
    if (!open || !byKey.current) return;
    list.current?.querySelector<HTMLElement>(`#cmd-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const run = (c?: Command) => {
    if (!c) return;
    close();
    if (c.action === 'theme') toggleTheme();
    else if (c.href?.startsWith('http')) window.open(c.href, '_blank', 'noopener');
    else if (c.href) router.push(c.href);
  };

  return (
    <>
      <button className="icon-btn palette-trigger" type="button" aria-haspopup="dialog" aria-label="Open command menu" onClick={show}>
        <kbd suppressHydrationWarning>{mod}</kbd>
      </button>
      {open ? (
        <div
          className="palette"
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              close();
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              byKey.current = true;
              if (items.length) setActive((a) => (a + 1) % items.length);
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              byKey.current = true;
              if (items.length) setActive((a) => (a - 1 + items.length) % items.length);
            } else if (e.key === 'Enter') {
              e.preventDefault();
              run(items[active]);
            } else if (e.key === 'Tab') {
              e.preventDefault();
            }
          }}
        >
          <div className="palette-backdrop" onClick={close} />
          <div className="palette-box" ref={box}>
            <div className="palette-input">
              <span aria-hidden="true">&gt;</span>
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  byKey.current = true;
                  setActive(0);
                }}
                placeholder="Jump to a page, project or post"
                autoComplete="off"
                spellCheck={false}
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={items.length ? `cmd-${active}` : undefined}
              />
              <kbd>esc</kbd>
            </div>
            <ul id="palette-list" role="listbox" aria-label="Commands" ref={list}>
              {items.length ? (
                items.map((c, i) => (
                  <li
                    key={c.label}
                    id={`cmd-${i}`}
                    role="option"
                    aria-selected={i === active}
                    onPointerMove={() => {
                      if (i === active) return;
                      byKey.current = false;
                      setActive(i);
                    }}
                    onClick={() => run(c)}
                  >
                    <span>{c.label}</span>
                    <span className="hint">{c.hint}</span>
                  </li>
                ))
              ) : (
                <li className="empty" role="option" aria-selected="false" aria-disabled="true">
                  Nothing matches. Try &quot;blog&quot; or &quot;voizy&quot;.
                </li>
              )}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
