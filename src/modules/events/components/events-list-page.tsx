"use client";

import { Suspense } from "react";

import { EventsListPanel } from "@/modules/events/components/events-list-panel";
import type { EventsListViewModel } from "@/modules/events/domain/events-list-view-model";
import { ExplorerListPageLayout } from "@/modules/explore/components/explorer-list-page-layout";
import { ExplorerPageShell } from "@/modules/explore/components/explorer-page-shell";
import { ExplorerStatGrid } from "@/modules/explore/components/explorer-stat-grid";
import type { NetworkStatsSummary } from "@/modules/explore/domain/map-network-stats";

export function EventsListPage({
  events,
  network,
  stats,
}: {
  events: EventsListViewModel;
  network: string;
  stats: NetworkStatsSummary | null;
}) {
  return (
    <ExplorerPageShell auroraTheme="events">
      <ExplorerListPageLayout
        title="All Events"
        description="Browse Soroban contract events indexed and decoded by NaraLabs."
      >
        {stats ? <ExplorerStatGrid stats={stats} /> : null}
        <Suspense fallback={null}>
          <EventsListPanel network={network} initialData={events} />
        </Suspense>
      </ExplorerListPageLayout>
    </ExplorerPageShell>
  );
}
