
"use client";

import { useAuth } from "@/hooks/use-auth";
import { usePQLData } from "@/hooks/use-pql-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Download } from "lucide-react";

export function RecentPQLsTable() {
  const { user } = useAuth();
  const { pqls } = usePQLData();

  const handleExport = () => {
    const headers = ["ID", "Name", "Email", "PQL Score", "Status", "Signup Date", "Last Seen"];
    const data = pqls.map(pql => [pql.id, pql.name, pql.email, pql.pqlScore, pql.status, pql.signupDate, pql.lastSeen].join(","));
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...data].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "pql_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card>
      <CardContent className="p-0">
        <div className="p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Recent PQLs</h2>
            <p className="text-muted-foreground">
              Users who recently crossed the PQL threshold.
            </p>
          </div>
          <Button onClick={handleExport} disabled={user?.role !== "Admin"} size="sm" variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
        <div className="border-t">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>PQL Score</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Seen</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pqls.map((pql) => (
                <TableRow key={pql.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 border">
                        <AvatarImage src={`https://avatar.vercel.sh/${pql.email}.png`} alt={pql.name} data-ai-hint="person portrait" />
                        <AvatarFallback>{pql.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{pql.name}</div>
                        <div className="text-sm text-muted-foreground">{pql.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{pql.pqlScore}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={pql.status === 'Converted' ? 'default' : 'secondary'}>{pql.status}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{pql.lastSeen}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
