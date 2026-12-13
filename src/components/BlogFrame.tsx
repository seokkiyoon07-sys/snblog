'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export default function BlogFrame({
  children,
  sidebar,
}: {
  children: ReactNode;
  sidebar: ReactNode;
}) {
  const home = usePathname() === '/';
  return (
    <div
      className={`max-w-6xl mx-auto px-4 ${home ? 'pb-12' : 'py-4 sm:py-6 lg:py-8'}`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
        <main
          className={`sn-main min-w-0 order-1 ${home ? 'lg:col-span-4' : 'lg:col-span-3'}`}
        >
          {children}
        </main>
        {!home && (
          <aside className="sn-aside min-w-0 order-2 print:hidden">
            {sidebar}
          </aside>
        )}
      </div>
    </div>
  );
}
