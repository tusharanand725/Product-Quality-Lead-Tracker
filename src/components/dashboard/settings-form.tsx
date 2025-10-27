
"use client"

import React from "react";
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { usePQLData } from "@/hooks/use-pql-data";
import { useAuth } from "@/hooks/use-auth";

const settingsFormSchema = z.object({
  pqlThreshold: z.coerce.number().min(0),
  eventLogin: z.coerce.number().min(0),
  eventCalculationPerformed: z.coerce.number().min(0),
  notifyEmail: z.boolean(),
  notifySlack: z.boolean(),
})

type SettingsFormValues = z.infer<typeof settingsFormSchema>

export function SettingsForm() {
  const { toast } = useToast();
  const { user } = useAuth();
  const { settings, updateSettings } = usePQLData();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: settings,
  })

  React.useEffect(() => {
    form.reset(settings);
  }, [settings, form]);

  async function onSubmit(data: SettingsFormValues) {
    updateSettings(data);
    if(user?.email) {
      try {
        await fetch('/api/track-event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                eventName: 'Settings Updated',
                userId: user.email,
            }),
        });
      } catch (error) {
        console.error("Failed to track 'Settings Updated' event:", error);
      }
    }
    toast({
      title: "Settings Saved",
      description: "Your new settings have been applied.",
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Scoring Rules</CardTitle>
            <CardDescription>Define how user actions contribute to their PQL score.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="pqlThreshold"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PQL Threshold</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="10" {...field} />
                  </FormControl>
                  <FormDescription>The score at which a user becomes a PQL.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Separator />
            <h3 className="text-lg font-medium">Event Weights</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField control={form.control} name="eventLogin" render={({ field }) => (
                <FormItem>
                  <FormLabel>Login</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                </FormItem>
              )} />
              <FormField control={form.control} name="eventCalculationPerformed" render={({ field }) => (
                <FormItem>
                  <FormLabel>Calculation Performed</FormLabel>
                  <FormControl><Input type="number" {...field} /></FormControl>
                </FormItem>
              )} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Configure where to send PQL notifications.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
          <FormField
              control={form.control}
              name="notifyEmail"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Email Notifications</FormLabel>
                    <FormDescription>Receive an email when a user becomes a PQL.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="notifySlack"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Slack Notifications</FormLabel>
                    <FormDescription>Post to a Slack channel when a user becomes a PQL.</FormDescription>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Button type="submit">Save Changes</Button>
      </form>
    </Form>
  )
}
