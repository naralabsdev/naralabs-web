export type EventsListRow = {
  id: string;
  eventType: string;
  summary: string;
  contractName: string;
  contractId: string;
  ledger: number;
  txnHash: string;
  decodeStatus: string;
  decodeLabel: string;
  ago: string;
};

export type EventsListViewModel = {
  items: EventsListRow[];
  /** Opaque cursor for the next page, or null when this is the last page. */
  nextCursor: string | null;
  pageSize: number;
};
