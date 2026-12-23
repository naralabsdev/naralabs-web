"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { EventsListViewModel } from "@/modules/events/domain/events-list-view-model";
import { fetchEventsList } from "@/modules/events/services/fetch-events-list";
import {
  explorerListErrorClass,
  explorerListFilterLabelClass,
  explorerListFiltersClass,
  explorerListPaginationClass,
  explorerListPanelRootClass,
  explorerListTableWrapClass,
} from "@/modules/explore/components/explorer-list-section";
import { cn } from "@/shared/lib/cn";
import { RecentEventsTable } from "@/shared/ui/explorer-table";
import { InputSearch } from "@/shared/ui/icons/nucleo";
import { Input } from "@/shared/ui/input";
import { SimpleSelect } from "@/shared/ui/simple-select";
import { useSearchParams } from "next/navigation";

const buttonClassName = cn(
  "flex h-7 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-neutral-200 bg-white px-2 text-sm text-neutral-600",
  "outline-none hover:bg-neutral-50 focus-visible:border-neutral-500",
  "disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-400 disabled:bg-neutral-100",
);

type Decode = "" | "decoded" | "raw";

// cursors[i] loads page i + 1. The first page has no cursor. Pages are reached
// by following next_cursor, so there is no total count and no offset.
type Navigation = { filterKey: string; cursors: string[]; pageIndex: number };

export function EventsListPanel({
  network,
  initialData,
}: {
  network: string;
  initialData: EventsListViewModel;
}) {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";
  const skipInitialFetchRef = useRef(!initialSearch.trim());
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch.trim());
  const [decodeStatus, setDecodeStatus] = useState<Decode>("");
  const [navState, setNavState] = useState<Navigation | null>(null);
  const [rows, setRows] = useState(initialData.items);
  const [nextCursor, setNextCursor] = useState<string | null>(initialData.nextCursor);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // A changed filter starts again from the first page. It is derived during
  // render, so the old page is never requested with the new filter.
  const filterKey = JSON.stringify([debouncedSearch, decodeStatus]);
  const nav: Navigation =
    navState && navState.filterKey === filterKey
      ? navState
      : { filterKey, cursors: [""], pageIndex: 0 };
  const cursor = nav.cursors[nav.pageIndex] ?? "";

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchEventsList({
        network,
        cursor,
        pageSize: initialData.pageSize,
        search: debouncedSearch,
        decodeStatus,
      });
      setRows(result.items);
      setNextCursor(result.nextCursor);
    } catch {
      setError("Failed to load events. Please try again.");
      setRows([]);
      setNextCursor(null);
    } finally {
      setLoading(false);
    }
  }, [network, cursor, debouncedSearch, decodeStatus, initialData.pageSize]);

  useEffect(() => {
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      return;
    }
    void loadEvents();
  }, [loadEvents]);

  const goNext = () => {
    if (!nextCursor) return;
    setNavState({
      filterKey,
      cursors: [...nav.cursors.slice(0, nav.pageIndex + 1), nextCursor],
      pageIndex: nav.pageIndex + 1,
    });
  };

  const goPrevious = () => {
    if (nav.pageIndex === 0) return;
    setNavState({ ...nav, filterKey, pageIndex: nav.pageIndex - 1 });
  };

  return (
    <div className={explorerListPanelRootClass}>
      <div className={explorerListFiltersClass}>
        <label className="block min-w-[14rem] flex-1">
          <span className={explorerListFilterLabelClass}>Search</span>
          <div className="relative">
            <InputSearch
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              aria-hidden
            />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Event ID, contract ID, txn hash, payload…"
              className="pl-9"
            />
          </div>
        </label>

        <label className="block min-w-[10rem]">
          <span className={explorerListFilterLabelClass}>Decode status</span>
          <SimpleSelect
            aria-label="Decode status"
            value={decodeStatus}
            onValueChange={(nextValue) => setDecodeStatus(nextValue as Decode)}
            className="min-w-[10rem]"
            placeholder="All statuses"
            options={[
              { value: "", label: "All statuses" },
              { value: "decoded", label: "Decoded" },
              { value: "raw", label: "Raw only" },
            ]}
          />
        </label>
      </div>

      {error ? <p className={explorerListErrorClass}>{error}</p> : null}

      <div className={cn(explorerListTableWrapClass, loading && "opacity-60")}>
        <RecentEventsTable
          rows={rows}
          showStatus
          emptyMessage="No events match the current filters."
        />
      </div>

      <div className={explorerListPaginationClass}>
        <div className="flex items-center justify-between gap-2 text-sm leading-6 text-neutral-600">
          <span>
            Page <span className="font-medium">{nav.pageIndex + 1}</span>
            {" · "}
            {rows.length} {rows.length === 1 ? "event" : "events"}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className={buttonClassName}
              onClick={goPrevious}
              disabled={loading || nav.pageIndex === 0}
            >
              Previous
            </button>
            <button
              type="button"
              className={buttonClassName}
              onClick={goNext}
              disabled={loading || !nextCursor}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
