
"use client";

import { useEffect, useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { usePQLData } from "@/hooks/use-pql-data";

export function RecentEventsTable() {
    const [isClient, setIsClient] = useState(false);
    const { events } = usePQLData();

    useEffect(() => {
        setIsClient(true);
    }, []);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Recent Events</CardTitle>
                <CardDescription>Last 10 user events tracked in the system.</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[300px]">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User ID</TableHead>
                            <TableHead>Event</TableHead>
                            <TableHead>Time</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {events.map((event) => (
                            <TableRow key={event.id}>
                                <TableCell className="font-mono text-sm">{event.userId}</TableCell>
                                <TableCell>{event.eventName}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    {isClient ? formatDistanceToNow(new Date(event.timestamp), { addSuffix: true }) : null}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
              </ScrollArea>
            </CardContent>
        </Card>
    );
}
