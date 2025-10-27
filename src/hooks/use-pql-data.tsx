
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { PQL, Event, mockUsers } from '@/lib/data';
import { useToast } from './use-toast';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

export type PQLSettings = {
  pqlThreshold: number;
  eventLogin: number;
  eventCalculationPerformed: number;
  notifyEmail: boolean;
  notifySlack: boolean;
};

type UserScore = {
    score: number;
    name: string;
    email: string;
};

type ScoreDistribution = {
    range: string;
    count: number;
}[];

type PQLDataContextType = {
  events: Event[];
  pqls: PQL[];
  settings: PQLSettings;
  updateSettings: (newSettings: PQLSettings) => void;
  getUserScore: (userId: string) => number;
  stats: {
    totalUsers: number;
    pqlsCount: number;
    conversionRate: number;
    averagePqlScore: number;
  };
  scoreDistribution: ScoreDistribution;
};

const PQLDataContext = createContext<PQLDataContextType | undefined>(undefined);

const defaultSettings: PQLSettings = {
    pqlThreshold: 10,
    eventLogin: 5,
    eventCalculationPerformed: 2,
    notifyEmail: true,
    notifySlack: false,
};

export function PQLDataProvider({ children }: { children: ReactNode }) {
    const { toast } = useToast();
    const [events, setEvents] = useState<Event[]>([]);
    const [pqls, setPqls] = useState<PQL[]>([]);
    const [settings, setSettings] = useState<PQLSettings>(defaultSettings);
    const [userScores, setUserScores] = useState<Record<string, UserScore>>({});

    const calculateAllScores = React.useCallback((allEvents: Event[], currentSettings: PQLSettings) => {
        const newScores: Record<string, UserScore> = {};
        mockUsers.forEach(u => {
            newScores[u.email] = { score: 0, name: u.name, email: u.email };
        });

        const newPqls: PQL[] = [];
        const pqlIds = new Set<string>();

        const sortedEvents = [...allEvents].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

        for (const event of sortedEvents) {
            const userId = event.userId;
            
            // Dynamically add new users if they don't exist in our mock data
            if (!newScores[userId]) {
                newScores[userId] = { score: 0, name: userId.split('@')[0] || 'New User', email: userId };
            }

            let scoreToAdd = 0;
            switch (event.eventName) {
                case 'Login': scoreToAdd = currentSettings.eventLogin; break;
                case 'Calculation Performed': scoreToAdd = currentSettings.eventCalculationPerformed; break;
                case 'Settings Updated': scoreToAdd = 1; break;
                case 'User Registered': scoreToAdd = 1; break;
            }

            const oldScore = newScores[userId].score;
            const updatedScore = oldScore + scoreToAdd;
            newScores[userId].score = updatedScore;

            if (updatedScore >= currentSettings.pqlThreshold && oldScore < currentSettings.pqlThreshold) {
                if (!pqlIds.has(userId)) {
                     const newPql: PQL = {
                        id: userId,
                        name: newScores[userId].name,
                        email: newScores[userId].email,
                        pqlScore: updatedScore,
                        status: 'Trial',
                        signupDate: new Date().toISOString().split('T')[0],
                        lastSeen: 'Just now',
                        avatar: '',
                    };
                    newPqls.push(newPql);
                    pqlIds.add(userId);
                    if (settings.notifyEmail || settings.notifySlack) {
                        toast({
                            title: '🎉 New PQL Identified!',
                            description: `${newPql.name} has reached a score of ${newPql.pqlScore}.`,
                        });
                    }
                }
            }
        }
        
        setUserScores(newScores);
        setPqls(newPqls.sort((a, b) => b.pqlScore - a.pqlScore));
    }, [toast, settings.notifyEmail, settings.notifySlack]);

    useEffect(() => {
        if (!isSupabaseConfigured) {
            console.warn("Supabase is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env.local file. The dashboard will not show real-time data.");
            return;
        }

        const fetchAndSubscribe = async () => {
            if (!supabase) return;

            const { data: initialEventsData, error } = await supabase
                .from('events')
                .select('*')
                .order('timestamp', { ascending: false });

            if (error) {
                console.error("Error fetching initial events:", error);
                return;
            }

            const formattedEvents: Event[] = initialEventsData.map((e: any) => ({
              id: e.id,
              userId: e.user_id,
              eventName: e.event_name,
              timestamp: e.timestamp,
            }));

            setEvents(formattedEvents);
            calculateAllScores(formattedEvents, settings);

            const channel = supabase
                .channel('db-changes')
                .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'events' }, (payload) => {
                    const newDbEvent = payload.new;
                    const newEvent: Event = {
                        id: newDbEvent.id,
                        userId: newDbEvent.user_id,
                        eventName: newDbEvent.event_name,
                        timestamp: newDbEvent.timestamp,
                    };
                    
                    setEvents(currentEvents => {
                        const updatedEvents = [newEvent, ...currentEvents];
                        calculateAllScores(updatedEvents, settings);
                        return updatedEvents;
                    });
                })
                .subscribe();

            return () => {
                if (supabase) {
                    supabase.removeChannel(channel);
                }
            };
        };
        
        fetchAndSubscribe();
    }, [settings, calculateAllScores]);

    const updateSettings = (newSettings: PQLSettings) => {
        setSettings(newSettings);
        calculateAllScores(events, newSettings);
    };

    const getUserScore = (userId: string) => {
        return userScores[userId]?.score || 0;
    };

    const stats = React.useMemo(() => {
        const totalUsers = Object.keys(userScores).length; // Correctly count all users with scores
        const pqlsCount = pqls.length;
        const conversionRate = totalUsers > 0 ? (pqlsCount / totalUsers) * 100 : 0;
        const allScores = Object.values(userScores).map(u => u.score);
        const averagePqlScore = allScores.length > 0 ? allScores.reduce((a, b) => a + b, 0) / allScores.length : 0;
        
        return {
            totalUsers,
            pqlsCount,
            conversionRate: parseFloat(conversionRate.toFixed(1)),
            averagePqlScore: Math.round(averagePqlScore)
        };
    }, [pqls, userScores]);

    const scoreDistribution = React.useMemo(() => {
        const bins = [
            { range: '0-10', count: 0 }, { range: '10-20', count: 0 },
            { range: '20-30', count: 0 }, { range: '30-40', count: 0 },
            { range: '40-50', count: 0 }, { range: '50-60', count: 0 },
            { range: '60-70', count: 0 }, { range: '70-80', count: 0 },
            { range: '80-90', count: 0 }, { range: '90-100', count: 0 },
        ];
        
        Object.values(userScores).forEach(user => {
            const score = user.score;
            if (score >= 0 && score <= 10) bins[0].count++;
            else if (score > 10 && score <= 20) bins[1].count++;
            else if (score > 20 && score <= 30) bins[2].count++;
            else if (score > 30 && score <= 40) bins[3].count++;
            else if (score > 40 && score <= 50) bins[4].count++;
            else if (score > 50 && score <= 60) bins[5].count++;
            else if (score > 60 && score <= 70) bins[6].count++;
            else if (score > 70 && score <= 80) bins[7].count++;
            else if (score > 80 && score <= 90) bins[8].count++;
            else if (score > 90) bins[9].count++;
        });

        return bins;
    }, [userScores]);

    const value = { events, pqls, settings, updateSettings, getUserScore, stats, scoreDistribution };

    return <PQLDataContext.Provider value={value}>{children}</PQLDataContext.Provider>;
}

export const usePQLData = () => {
    const context = useContext(PQLDataContext);
    if (context === undefined) {
        throw new Error('usePQLData must be used within a PQLDataProvider');
    }
    return context;
};
