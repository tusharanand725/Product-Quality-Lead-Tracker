
"use client";

import { OverviewCards } from "@/components/dashboard/overview-cards";
import { RecentEventsTable } from "@/components/dashboard/recent-events-table";
import { ScoreDistributionChart } from "@/components/dashboard/score-distribution-chart";

export default function OverviewPage() {
    return (
        <div className="space-y-6">
            <OverviewCards />
            <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-7">
                <div className="lg:col-span-4">
                  <ScoreDistributionChart />
                </div>
                <div className="lg:col-span-3">
                  <RecentEventsTable />
                </div>
            </div>
        </div>
    );
}
