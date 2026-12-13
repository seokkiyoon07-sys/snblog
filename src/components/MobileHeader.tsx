'use client';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useTheme } from 'next-themes';
import {
  ArrowUp,
  ArrowUpRight,
  ChevronRight,
  List,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { NAVIGATION_MENU } from '@/lib/config';

type Panel = '메뉴' | '검색' | '단원 목차' | '글 목차';
export default function MobileHeader({
  sites,
}: {
  sites: { title: string; link: string }[];
}) {
  const path = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, mount] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [panel, show] = useState<Panel | null>(null);
  const [contents, setContents] = useState<{ url: string; name: string }[]>([]);
  const sheet = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const isUnit = path.startsWith('/problems/concepts/');
  useEffect(() => {
    mount(true);
    const wide = window.matchMedia('(min-width:1024px)');
    const onResize = () => {
      if (wide.matches) sheet.current?.close();
    };
    const update = () => setScrolled(window.scrollY > 650);
    update();
    window.addEventListener('scroll', update, { passive: true });
    wide.addEventListener('change', onResize);
    return () => {
      window.removeEventListener('scroll', update);
      wide.removeEventListener('change', onResize);
    };
  }, []);
  useEffect(() => {
    sheet.current?.close();
  }, [path]);
  function open(next: Panel) {
    if (next === '단원 목차' || next === '글 목차') {
      // Reuse the chapter's actual links, including optional sections and checked items.
      const links = document.querySelectorAll<HTMLAnchorElement>(
        next === '단원 목차'
          ? 'nav[data-unit-index] a[href^="#"]'
          : '.sn-main nav#table-of-contents a[href^="#"]'
      );
      const entries = Array.from(links, a => {
        const label = a.cloneNode(true) as HTMLElement;
        label.querySelectorAll('.katex-mathml').forEach(el => el.remove());
        const name = (label.textContent ?? '').trim().replace(/\s+/g, ' ');
        return { url: a.hash, name: a.dataset.complete ? '✓ ' + name : name };
      });
      const intro = entries.findIndex(item => item.url === '#creative-spark');
      if (intro >= 0)
        entries.splice(
          intro + 1,
          0,
          ...Array.from(
            document.querySelectorAll<HTMLElement>(
              '#creative-spark [data-unit-activity][id]'
            ),
            el => ({ url: '#' + el.id, name: '↳ ' + el.dataset.unitActivity })
          )
        );
      setContents(entries);
    }
    flushSync(() => show(next));
    sheet.current?.showModal();
    if (next === '검색') search.current?.focus();
  }
  const close = () => sheet.current?.close();
  const dark = mounted && theme === 'dark';
  return (
    <div className="sn-phone lg:hidden">
      <div className="flex items-center h-14 pl-4 pr-2 gap-0">
        <Link
          className="mr-auto flex items-center gap-2 h-11"
          href="/"
          aria-label="SN 블로그 홈"
        >
          <Image
            src="/images/sn-logo.png"
            alt="SN"
            width={241}
            height={134}
            className="h-6 w-auto dark:brightness-0 dark:invert"
          />
          <span className="text-[15px] font-semibold tracking-tight text-gray-800 dark:text-gray-100">
            블로그
          </span>
        </Link>
        <button
          className={isUnit ? 'sn-action' : 'sn-action sn-article-index'}
          type="button"
          aria-haspopup="dialog"
          onClick={() => open(isUnit ? '단원 목차' : '글 목차')}
        >
          <List size={18} />
          목차
        </button>
        {!isUnit && scrolled && (
          <button
            type="button"
            className="sn-action sn-back-top"
            aria-label="맨 위로"
            onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
          >
            <ArrowUp size={20} />
          </button>
        )}
        <button
          type="button"
          className="sn-action"
          onClick={() => open('검색')}
          aria-haspopup="dialog"
          aria-label="검색 열기"
        >
          <Search size={21} />
        </button>
        <button
          type="button"
          className="sn-action"
          onClick={() => setTheme(dark ? 'light' : 'dark')}
          aria-label={dark ? '라이트 모드' : '다크 모드'}
        >
          {dark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button
          type="button"
          className="sn-action"
          onClick={() => open('메뉴')}
          aria-haspopup="dialog"
          aria-label="전체 메뉴 열기"
        >
          <Menu size={23} />
        </button>
      </div>
      <dialog
        ref={sheet}
        aria-label={panel ?? '블로그 메뉴'}
        onClose={() => show(null)}
        className="sn-sheet dark:bg-gray-900 dark:text-gray-50"
        onPointerDown={e => {
          if (e.target === e.currentTarget) {
            e.preventDefault();
            close();
          }
        }}
      >
        <div>
          <div className="sn-sheet-title">
            <b>{panel}</b>
            <button
              className="sn-action"
              type="button"
              aria-label="닫기"
              onClick={close}
            >
              <X size={21} />
            </button>
          </div>
          <div hidden={panel !== '검색'}>
            <form
              action="/search"
              role="search"
              className="flex gap-2 mt-4 mb-3"
              onSubmit={e => {
                const input = search.current!;
                input.value = input.value.trim();
                if (!input.value) {
                  e.preventDefault();
                  input.focus();
                } else close();
              }}
            >
              <input
                ref={search}
                type="search"
                required
                name="q"
                aria-label="블로그 검색어"
                placeholder="제목, 내용, 태그 검색"
                enterKeyHint="search"
                className="w-0 flex-1 border rounded-lg px-3 h-12 text-base border-gray-300 dark:border-gray-600"
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-900 text-white px-4 font-semibold"
              >
                검색
              </button>
            </form>
            <Link
              href="/problems/concepts#unit-search"
              onClick={close}
              className="sn-row"
            >
              수학 개념과 공식 찾기
              <ChevronRight size={16} />
            </Link>
          </div>
          {panel === '메뉴' && (
            <nav aria-label="모바일 메뉴">
              {NAVIGATION_MENU.map(item => (
                <div key={item.href}>
                  {item.children && <p className="sn-group">{item.name}</p>}
                  {(item.children ?? [item]).map(link => (
                    <Link
                      key={link.href}
                      className="sn-row"
                      href={link.href}
                      aria-current={path === link.href ? 'page' : undefined}
                      onClick={close}
                    >
                      {link.name}
                      <ChevronRight size={16} />
                    </Link>
                  ))}
                </div>
              ))}
              <p className="sn-group">관련 사이트</p>
              {sites.map(site => (
                <a
                  key={site.link}
                  className="sn-row"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={site.link}
                  onClick={close}
                >
                  {site.title}
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </nav>
          )}
          {(panel === '단원 목차' || panel === '글 목차') && (
            <nav aria-label={panel}>
              {isUnit && (
                <Link
                  href="/problems/concepts"
                  className="sn-row font-semibold"
                  onClick={close}
                >
                  수학 개념서 목록
                  <ChevronRight size={16} />
                </Link>
              )}
              {contents.map(item => (
                <a
                  className="sn-row"
                  key={item.url}
                  href={item.url}
                  onClick={close}
                  aria-current={
                    window.location.hash === item.url ? 'location' : undefined
                  }
                >
                  {item.name}
                  <ChevronRight size={16} />
                </a>
              ))}
              <button
                type="button"
                className="sn-row w-full"
                onClick={() => {
                  close();
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
              >
                맨 위로
                <ArrowUp size={17} />
              </button>
            </nav>
          )}
        </div>
      </dialog>
    </div>
  );
}
