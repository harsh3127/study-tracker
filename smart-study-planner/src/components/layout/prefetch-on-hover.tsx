'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';

export function PrefetchLink({
  href,
  children,
  className,
  prefetch = false,
  onMouseEnter,
  onFocus,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  prefetch?: boolean;
  onMouseEnter?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLAnchorElement>) => void;
}) {
  const router = useRouter();
  const prefetched = useRef(false);

  function handleHover(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!prefetched.current) {
      prefetched.current = true;
      router.prefetch(href);
    }
    onMouseEnter?.(e);
  }

  function handleFocus(e: React.FocusEvent<HTMLAnchorElement>) {
    if (!prefetched.current) {
      prefetched.current = true;
      router.prefetch(href);
    }
    onFocus?.(e);
  }

  return (
    <Link
      href={href}
      prefetch={prefetch}
      className={className}
      onMouseEnter={handleHover}
      onFocus={handleFocus}
    >
      {children}
    </Link>
  );
}