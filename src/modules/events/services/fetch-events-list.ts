import type { EventsCursorPayload } from "@/modules/explore/domain/atlas-types";
import { mapEventsCursorPage } from "@/modules/events/domain/map-events-list";
import { getDefaultNetwork } from "@/shared/config/env";
import { fetchApi } from "@/shared/infra/fetch-api";

export type FetchEventsListOptions = {
  /** Cursor from the previous page's nextCursor. Omit for the first page. */
  cursor?: string;
  pageSize?: number;
  search?: string;
  decodeStatus?: "" | "decoded" | "raw";
  network?: string;
};

export async function fetchEventsList(options: FetchEventsListOptions = {}) {
  const network = options.network ?? getDefaultNetwork();
  const pageSize = options.pageSize ?? 20;
  const params = new URLSearchParams({ network });
  params.set("page_size", String(pageSize));

  if (options.cursor) {
    params.set("cursor", options.cursor);
  }
  if (options.search?.trim()) {
    params.set("search", options.search.trim());
  }
  if (options.decodeStatus) {
    params.set("decode_status", options.decodeStatus);
  }

  const payload = await fetchApi<EventsCursorPayload>(`/v1/events/cursor?${params.toString()}`);
  return mapEventsCursorPage(payload, { pageSize });
}
