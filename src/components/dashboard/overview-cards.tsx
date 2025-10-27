
"use client";

import { usePQLData } from "@/hooks/use-pql-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, BarChart, Percent } from "lucide-react";

export function OverviewCards() {
  const { stats } = usePQLData();

  const kpiData = [
      { title: "Total Trial Users", value: stats.totalUsers.toLocaleString(), icon: <Users className="h-6 w-6 text-muted-foreground" /> },
      { title: "PQLs Identified", value: stats.pqlsCount.toLocaleString(), icon: <Target className="h-6 w-6 text-muted-foreground" /> },
      { title: "Conversion Rate", value: `${stats.conversionRate}%`, icon: <Percent className="h-6 w-6 text-muted-foreground" /> },
      { title: "Average PQL Score", value: stats.averagePqlScore.toLocaleString(), icon: <BarChart className="h-6 w-6 text-muted-foreground" /> },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {kpiData.map((kpi, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
            {kpi.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpi.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
