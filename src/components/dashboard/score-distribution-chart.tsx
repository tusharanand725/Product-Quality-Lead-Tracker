
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';
import { usePQLData } from '@/hooks/use-pql-data';

const chartConfig = {
  count: {
    label: "Users",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;


export function ScoreDistributionChart() {
    const { scoreDistribution } = usePQLData();

    return (
        <Card>
            <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
                <CardDescription>Histogram of PQL scores across all trial users.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <BarChart data={scoreDistribution} accessibilityLayer>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="range"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                            fontSize={12}
                        />
                         <YAxis
                            allowDecimals={false}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            fontSize={12}
                         />
                        <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
                        <Bar dataKey="count" fill="var(--color-count)" radius={4} />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}
