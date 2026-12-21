"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Loader2, GraduationCap, BookOpen, ArrowRightLeft, X, Keyboard } from "lucide-react";
import type { GlobalSearchResult, GlobalSearchResponse } from "@/lib/search/types";

interface GlobalSearchProps {
  className?: string;
  placeholder?: string;
  /** When false, this instance does not listen for global ⌘K or `/` (e.g. duplicate in mobile drawer). */
  registerKeyboardShortcuts?: boolean;
  /** Called when a shortcut fires but this input is not visible (hidden on small viewports). */
  onShortcutUnavailable?: () => void;
}

function isEditableElement(el: Element | null): boolean {
  if (!el || !(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return el.isContentEditable;
}

function getItemId(listboxId: string, index: number): string {
  return `${listboxId}-item-${index}`;
}

/**
 * Highlight matched substrings in text for search results
 */
function HighlightMatch({ text, query }: { text: string | null | undefined; query: string }) {
  if (!query.trim() || !text) return <span>{text ?? ""}</span>;
  
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  
  // Find all occurrences of the query (case-insensitive)
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, "gi");
  let match: RegExpExecArray | null;
  
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(<mark key={match.index} className="bg-primary/20 text-primary font-medium">{match[0]}</mark>);
    lastIndex = match.index + match[0].length;
  }
  
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  
  return <span>{parts.length > 0 ? parts : text}</span>;
}

export function GlobalSearch({
  className = "",
  placeholder = "Search programs, courses, or transfer options...",
  registerKeyboardShortcuts = true,
  onShortcutUnavailable,
}: GlobalSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [data, setData] = useState<GlobalSearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const trimmedQuery = query.trim();
  const showShortcutHint = !isFocused && !trimmedQuery;

  // Derived state to avoid setState in effect body
  const activeData = trimmedQuery.length < 2 ? null : data;
  const activeError = trimmedQuery.length < 2 ? null : error;
  const activeLoading = trimmedQuery.length < 2 ? false : isLoading;

  // Flattened array of all visible results for keyboard arrow navigation
  const flatResults = useMemo<GlobalSearchResult[]>(() => {
    if (!activeData?.results || trimmedQuery.length < 2) return [];
    return [
      ...activeData.results.programs,
      ...activeData.results.courses,
      ...activeData.results.transfers,
    ];
  }, [activeData, trimmedQuery]);

  const showDropdown =
    isOpen &&
    isFocused &&
    trimmedQuery.length >= 2 &&
    (activeLoading || !!activeError || flatResults.length > 0 || (activeData !== null && flatResults.length === 0));

  const activeDescendantId =
    highlightedIndex >= 0 && highlightedIndex < flatResults.length
      ? getItemId(listboxId, highlightedIndex)
      : undefined;

  // Handle autocomplete fetch with debounce and abort control
  useEffect(() => {
    if (trimmedQuery.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/global-search?q=${encodeURIComponent(trimmedQuery)}&limit=5`,
          { signal: controller.signal }
        );

        if (!res.ok) {
          setError("Search suggestions unavailable");
          setData(null);
          return;
        }

        const json: GlobalSearchResponse = await res.json();
        setData(json);
        setIsOpen(true);
        setHighlightedIndex(-1);
      } catch (err: unknown) {
        if ((err as Error).name !== "AbortError") {
          setError("Search suggestions unavailable");
          setData(null);
        }
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmedQuery]);

  // Outside click listener
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const focusSearchFromShortcut = useCallback(() => {
    const input = inputRef.current;
    if (input && input.offsetParent !== null) {
      input.focus();
      return;
    }
    onShortcutUnavailable?.();
  }, [onShortcutUnavailable]);

  useEffect(() => {
    if (!registerKeyboardShortcuts) return;

    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        focusSearchFromShortcut();
        return;
      }

      if (e.key === "/") {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const target = e.target as Element | null;
        const active = document.activeElement;
        if (isEditableElement(target) || isEditableElement(active)) return;
        e.preventDefault();
        focusSearchFromShortcut();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [focusSearchFromShortcut, registerKeyboardShortcuts]);

  // Clear search
  const handleClear = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuery("");
    setData(null);
    setError(null);
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  }, []);

  const navigateToResult = useCallback(
    (result: GlobalSearchResult) => {
      setIsOpen(false);
      router.push(result.href);
    },
    [router]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (highlightedIndex >= 0 && highlightedIndex < flatResults.length) {
      navigateToResult(flatResults[highlightedIndex]);
      return;
    }

    if (trimmedQuery.length > 0) {
      setIsOpen(false);
      router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) {
      if (e.key === "ArrowDown" && flatResults.length > 0) {
        setIsOpen(true);
        setHighlightedIndex(0);
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case "Enter":
        if (highlightedIndex >= 0 && highlightedIndex < flatResults.length) {
          e.preventDefault();
          navigateToResult(flatResults[highlightedIndex]);
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < flatResults.length - 1 ? prev + 1 : 0
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : flatResults.length - 1
        );
        break;
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        setHighlightedIndex(-1);
        break;
      case "Tab":
        setIsOpen(false);
        break;
    }
  };

  // Compute running flat index offset for each section
  const programs = data?.results.programs ?? [];
  const courses = data?.results.courses ?? [];
  const transfers = data?.results.transfers ?? [];

  const programOffset = 0;
  const courseOffset = programs.length;
  const transferOffset = programs.length + courses.length;

  return (
    <div ref={containerRef} className={`relative w-full min-w-0 ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative w-full min-w-0">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-outline"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            setIsFocused(true);
            if (trimmedQuery.length >= 2) setIsOpen(true);
          }}
          onBlur={() => {
            setIsFocused(false);
          }}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={activeDescendantId}
          aria-label="Search SNHU programs, courses, and transfer options"
          className="w-full rounded-full border border-outline-variant bg-surface-container-low py-2 pl-10 pr-10 text-sm text-on-surface outline-none transition-all placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface min-h-[44px]"
          placeholder={placeholder}
          autoComplete="off"
        />

        {/* Clear button */}
        {trimmedQuery && (
          <button
            type="button"
            onClick={handleClear}
            onMouseDown={(e) => e.preventDefault()}
            className="pointer-events-auto absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        {isLoading && (
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-outline" aria-hidden="true" />
          </div>
        )}
      </form>

      {/* Keyboard shortcut hint */}
      {showShortcutHint && (
        <div className="absolute bottom-full left-0 right-0 mb-1.5 px-3 py-1.5 text-xs text-on-surface-variant bg-surface-container-lowest rounded-lg border border-outline-variant shadow-lg flex items-center justify-center gap-2 animate-fade-in">
          <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Press <kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant font-mono text-xs">⌘K</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-surface-container border border-outline-variant font-mono text-xs">/</kbd> to focus search</span>
        </div>
      )}

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-[70vh] overflow-y-auto rounded-xl border border-surface-variant bg-surface-container-lowest p-2 shadow-lg backdrop-blur-md"
        >
          {error ? (
            <div className="p-3 text-center text-xs text-on-surface-variant">
              {error}
            </div>
          ) : flatResults.length === 0 && !isLoading ? (
            <div className="p-3 text-center text-xs text-on-surface-variant">
              No suggestions found. Press Enter to search all results.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Programs Group */}
              {programs.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Degree Programs</span>
                  </div>
                  <div className="mt-0.5 space-y-0.5">
                    {programs.map((item, idx) => {
                      const flatIndex = programOffset + idx;
                      const isHighlighted = highlightedIndex === flatIndex;
                      return (
                        <div
                          key={item.id}
                          id={getItemId(listboxId, flatIndex)}
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            navigateToResult(item);
                          }}
                          onMouseEnter={() => setHighlightedIndex(flatIndex)}
                          className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors min-h-[44px] ${
                            isHighlighted
                              ? "bg-primary/10 text-primary font-medium"
                              : "text-on-surface hover:bg-surface-container"
                          }`}>
                          <span className="truncate"><HighlightMatch text={item.title} query={trimmedQuery} /></span>
                          {item.subtitle && (
                            <span className="ml-2 shrink-0 text-xs text-on-surface-variant">
                              {item.subtitle}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Courses Group */}
              {courses.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold uppercase tracking-wider text-secondary">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Courses</span>
                  </div>
                  <div className="mt-0.5 space-y-0.5">
                    {courses.map((item, idx) => {
                      const flatIndex = courseOffset + idx;
                      const isHighlighted = highlightedIndex === flatIndex;
                      return (
                        <div
                          key={item.id}
                          id={getItemId(listboxId, flatIndex)}
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            navigateToResult(item);
                          }}
                          onMouseEnter={() => setHighlightedIndex(flatIndex)}
                          className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors min-h-[44px] ${
                            isHighlighted
                              ? "bg-secondary/10 text-secondary font-medium"
                              : "text-on-surface hover:bg-surface-container"
                          }`}>
                          <span className="font-mono text-xs font-bold"><HighlightMatch text={item.title} query={trimmedQuery} /></span>
                          {item.subtitle && (
                            <span className="ml-2 truncate text-xs text-on-surface-variant">
                              <HighlightMatch text={item.subtitle} query={trimmedQuery} />
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Transfers Group */}
              {transfers.length > 0 && (
                <div>
                  <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold uppercase tracking-wider text-tertiary">
                    <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Transfer Options</span>
                  </div>
                  <div className="mt-0.5 space-y-0.5">
                    {transfers.map((item, idx) => {
                      const flatIndex = transferOffset + idx;
                      const isHighlighted = highlightedIndex === flatIndex;
                      return (
                        <div
                          key={item.id}
                          id={getItemId(listboxId, flatIndex)}
                          role="option"
                          aria-selected={isHighlighted}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            navigateToResult(item);
                          }}
                          onMouseEnter={() => setHighlightedIndex(flatIndex)}
                          className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors min-h-[44px] ${
                            isHighlighted
                              ? "bg-tertiary/10 text-tertiary font-medium"
                              : "text-on-surface hover:bg-surface-container"
                          }`}>
                          <span className="font-mono text-xs font-bold"><HighlightMatch text={item.title} query={trimmedQuery} /></span>
                          <span className="ml-2 shrink-0 text-xs text-on-surface-variant">
                            <HighlightMatch text={item.subtitle} query={trimmedQuery} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="border-t border-surface-variant/60 pt-2 text-center">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (trimmedQuery.length > 0) {
                      setIsOpen(false);
                      router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`);
                    }
                  }}
                  className="w-full text-center text-xs font-medium text-primary hover:underline min-h-[44px] flex items-center justify-center"
                >
                  See all results for &ldquo;{trimmedQuery}&rdquo; &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}