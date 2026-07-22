'use client';

import {
  ArrowUpRight,
  Search,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { TopbarSearchItem } from '@/type/topbarNote';

interface GlobalSearchProps {
  items: TopbarSearchItem[];
}

export default function GlobalSearch({
  items,
}: GlobalSearchProps) {
  const router = useRouter();

  const containerRef =
    useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] =
    useState(false);

  const results = useMemo(() => {
    const normalizedQuery =
      query.trim().toLowerCase();

    if (!normalizedQuery) {
      return [];
    }

    return items
      .filter((item) => {
        const searchableValues = [
          item.label,
          item.description,
          ...item.keywords,
        ];

        return searchableValues.some((value) =>
          value
            .toLowerCase()
            .includes(normalizedQuery)
        );
      })
      .slice(0, 5);
  }, [items, query]);

  useEffect(() => {
    function handleMouseDown(
      event: MouseEvent
    ) {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node
        )
      ) {
        setIsOpen(false);
      }
    }

    window.addEventListener(
      'mousedown',
      handleMouseDown
    );

    return () => {
      window.removeEventListener(
        'mousedown',
        handleMouseDown
      );
    };
  }, []);

  function handleSelect(
    item: TopbarSearchItem
  ) {
    setQuery('');
    setIsOpen(false);
    router.push(item.href);
  }

  return (
    <div
      ref={containerRef}
      className="relative hidden md:block md:w-56 lg:w-72"
    >
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

      <input
        type="search"
        value={query}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
        }}
        placeholder="Search systems..."
        className="h-10 w-full rounded-lg border border-slate-700 bg-[#111a2e] pl-9 pr-3 text-sm text-slate-200 outline-none placeholder:text-slate-600 focus:border-cyan-500"
      />

      {isOpen && query.trim() && (
        <section className="absolute right-0 top-12 z-50 w-full min-w-72 overflow-hidden rounded-xl border border-slate-700 bg-[#0d1729] shadow-2xl">
          {results.length > 0 ? (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  handleSelect(item)
                }
                className="flex w-full items-center justify-between gap-4 border-b border-slate-800/70 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-slate-800/40"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-200">
                    {item.label}
                  </p>

                  <p className="mt-1 wrap-anywhere text-[11px] text-slate-500">
                    {item.description}
                  </p>
                </div>

                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-600" />
              </button>
            ))
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-xs font-medium text-slate-400">
                No results found
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}