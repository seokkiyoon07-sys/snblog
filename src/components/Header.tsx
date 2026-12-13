'use client';

import { useTheme } from 'next-themes';
import MobileHeader from './MobileHeader';
import { Sun, Moon, Search, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { NAVIGATION_MENU, EXTERNAL_URLS } from '@/lib/config';

const homeMenu = [
  '/problems',
  '/originals',
  '/history',
  '/columns',
  '/startup',
  '/datalab',
  '/notice',
].flatMap(href => NAVIGATION_MENU.filter(item => item.href === href));

export default function Header() {
  const home = usePathname() === '/';
  const searchDialog = useRef<HTMLDialogElement>(null);
  const { theme, setTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInfo, setSelectedInfo] = useState('독학기숙');
  const [mounted, setMounted] = useState(false);

  // Hydration 에러 방지: 클라이언트에서만 테마 아이콘 렌더링
  useEffect(() => {
    setMounted(true);
    const wide = window.matchMedia('(min-width: 1024px)');
    const onResize = () => {
      if (!wide.matches) searchDialog.current?.close();
    };
    wide.addEventListener('change', onResize);
    return () => wide.removeEventListener('change', onResize);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // 검색어가 있으면 검색 페이지로 이동
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const infoOptions = [
    {
      key: '독학기숙',
      title: '독학기숙(남학생점)',
      link: EXTERNAL_URLS.ACADEMY,
      linkText: 'www.snacademy.co.kr',
      color: 'text-sn-primary dark:text-sn-primary-light',
    },
    {
      key: '대치점',
      title: '대치점',
      link: 'https://daechi.snacademy.co.kr',
      linkText: 'daechi.snacademy.co.kr',
      color: 'text-orange-600 dark:text-orange-400',
    },
    {
      key: 'SNarGPT',
      title: 'SNarGPT',
      link: EXTERNAL_URLS.SNAR_GPT,
      linkText: 'snarGPT.ai',
      color: 'text-green-600 dark:text-green-400',
    },
  ];

  return (
    <header
      className={`sn-header print:hidden ${home ? '' : 'border-b border-gray-200 dark:border-gray-700'}`}
    >
      <div className={`max-w-6xl mx-auto lg:px-4 ${home ? '' : 'lg:py-6'}`}>
        {/* 데스크톱 헤더 */}
        <div
          className={
            home
              ? 'hidden lg:flex items-center justify-between h-20'
              : 'hidden lg:block'
          }
        >
          <div
            className={home ? 'contents' : 'flex items-center justify-between'}
          >
            {/* 로고 */}
            <div className="flex items-center">
              <Link
                href="/"
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                <Image
                  src="/images/sn-logo.png"
                  alt="SN"
                  width={241}
                  height={134}
                  className="h-8 w-auto dark:brightness-0 dark:invert"
                />
                {home && (
                  <span className="font-bold text-lg tracking-tight">
                    블로그
                  </span>
                )}
              </Link>
            </div>

            {/* 검색바 */}
            {home ? (
              <dialog
                ref={searchDialog}
                aria-label="블로그 검색"
                onPointerDown={event => {
                  if (event.target !== event.currentTarget) return;
                  const rect = event.currentTarget.getBoundingClientRect();
                  if (
                    event.clientX < rect.left ||
                    event.clientX > rect.right ||
                    event.clientY < rect.top ||
                    event.clientY > rect.bottom
                  ) {
                    event.preventDefault();
                    event.currentTarget.close();
                  }
                }}
                className="m-auto w-full max-w-lg rounded-2xl p-5 bg-white text-gray-900 dark:bg-gray-900 dark:text-white backdrop:bg-black/50"
              >
                <form
                  role="search"
                  onSubmit={handleSearch}
                  className="flex items-center gap-2"
                >
                  <input
                    type="search"
                    aria-label="검색어"
                    placeholder="제목, 내용, 태그 검색"
                    className="flex-1 p-3 border border-gray-400 rounded-lg"
                    required
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-emerald-900 px-5 py-3 text-white"
                  >
                    검색
                  </button>
                  <button
                    type="button"
                    className="p-2"
                    aria-label="검색 닫기"
                    onClick={() => searchDialog.current?.close()}
                  >
                    <X size={20} />
                  </button>
                </form>
              </dialog>
            ) : (
              <div className="flex-1 max-w-md mx-8">
                <form onSubmit={handleSearch} className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="검색..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sn-primary focus:border-transparent"
                    />
                  </div>
                </form>
              </div>
            )}

            {/* 학원 정보 토글 및 다크모드 */}
            <div
              className={
                home
                  ? 'order-last flex items-center gap-1'
                  : 'flex items-center space-x-4'
              }
            >
              {/* 정보 선택 토글 */}
              <div className="flex items-center space-x-2">
                <select
                  aria-label="관련 사이트 열기"
                  value={home ? '' : selectedInfo}
                  onChange={e => {
                    const newSelection = e.target.value;
                    setSelectedInfo(newSelection);

                    const selectedOption = infoOptions.find(
                      option => option.key === newSelection
                    );
                    if (selectedOption?.link) {
                      window.open(
                        selectedOption.link,
                        '_blank',
                        'noopener,noreferrer'
                      );
                    }
                  }}
                  className={
                    home
                      ? 'text-sm cursor-pointer w-24 bg-transparent dark:[color-scheme:dark]'
                      : 'text-sm font-medium bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-sn-primary cursor-pointer'
                  }
                >
                  {home && (
                    <option value="" disabled>
                      관련 사이트
                    </option>
                  )}
                  {infoOptions.map(option => (
                    <option key={option.key} value={option.key}>
                      {option.title}
                    </option>
                  ))}
                </select>
              </div>
              {home && (
                <button
                  type="button"
                  className="p-2"
                  aria-label="검색 열기"
                  aria-haspopup="dialog"
                  onClick={() => searchDialog.current?.showModal()}
                >
                  <Search size={21} />
                </button>
              )}

              {/* 다크모드 토글 */}
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="테마 토글"
              >
                {!mounted ? (
                  <div className="h-5 w-5" />
                ) : theme === 'dark' ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* 데스크톱 네비게이션 */}
          <nav
            aria-label="주 메뉴"
            className={
              home
                ? 'flex items-center gap-4 xl:gap-7 whitespace-nowrap'
                : 'mt-6 flex space-x-8'
            }
          >
            {(home ? homeMenu : NAVIGATION_MENU).map(item =>
              item.children ? (
                // 하위 메뉴: 마우스를 올리거나 키보드로 포커스하면 펼친다
                <div key={item.name} className="group relative">
                  <Link
                    href={item.href}
                    aria-haspopup="true"
                    onClick={event => {
                      // On touch screens the first child links to the same landing page.
                      if (
                        window.matchMedia('(hover: none)').matches &&
                        event.detail > 0
                      ) {
                        event.preventDefault();
                        event.currentTarget.focus();
                      }
                    }}
                    className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 dark:hover:from-blue-400 dark:hover:to-purple-400 transition-all duration-300 relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-gradient-to-r after:from-blue-600 after:to-purple-600 dark:after:from-blue-400 dark:after:to-purple-400 after:transition-all after:duration-300 hover:after:w-full hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                  >
                    {home && item.href === '/problems'
                      ? '학습 자료'
                      : item.name}
                    <span aria-hidden="true" className="ml-1 text-[10px]">
                      ▾
                    </span>
                  </Link>
                  <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <ul className="w-64 whitespace-normal break-keep rounded-lg border border-gray-200 bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900">
                      {item.children.map(child => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            className="block rounded-md px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800"
                          >
                            <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                              {child.name}
                            </span>
                            {child.description && (
                              <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                                {child.description}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-transparent hover:bg-clip-text hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 dark:hover:from-blue-400 dark:hover:to-purple-400 transition-all duration-300 relative after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-gradient-to-r after:from-blue-600 after:to-purple-600 dark:after:from-blue-400 dark:after:to-purple-400 after:transition-all after:duration-300 hover:after:w-full hover:drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]"
                >
                  {item.name}
                </Link>
              )
            )}
          </nav>
        </div>

        <MobileHeader sites={infoOptions} />
      </div>
    </header>
  );
}
