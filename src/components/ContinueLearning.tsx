'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { readConceptProgress } from '@/lib/concept-progress';

export default function ContinueLearning({
  units,
  className,
}: {
  units: { slug: string; name: string }[];
  className: string;
}) {
  const [slug, setSlug] = useState<string>();
  useEffect(() => {
    const refresh = () => setSlug(readConceptProgress()?.lastVisited?.slug);
    refresh();
    window.addEventListener('pageshow', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  const unit = units.find(item => item.slug === slug);
  if (!unit) return null;
  return (
    <Link
      href={`/problems/concepts/${unit.slug}`}
      prefetch={false}
      className={className}
    >
      <Bookmark size={16} aria-hidden />
      <strong>이어서 공부하기</strong>
      <span>{unit.name}</span>
      <ArrowRight size={16} aria-hidden />
    </Link>
  );
}
