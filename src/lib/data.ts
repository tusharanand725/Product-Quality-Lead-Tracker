
export type PQL = {
  id: string;
  name: string;
  email: string;
  pqlScore: number;
  status: 'Trial' | 'Converted' | 'Churned';
  signupDate: string;
  lastSeen: string;
  avatar: string;
};

export const initialPqls: PQL[] = [];

export type Event = {
  id: string;
  userId: string;
  eventName: string;
  timestamp: string;
};

export const initialEvents: Event[] = [];

export const scoreDistributionData = [
    { range: '0-10', count: 0 },
    { range: '10-20', count: 0 },
    { range: '20-30', count: 0 },
    { range: '30-40', count: 0 },
    { range: '40-50', count: 0 },
    { range: '50-60', count: 0 },
    { range: '60-70', count: 0 },
    { range: '70-80', count: 0 },
    { range: '80-90', count: 0 },
    { range: '90-100', count: 0 },
];

export const mockUsers = [
    { id: 'usr_123', name: 'Alex Johnson', email: 'alex.j@example.com' },
    { id: 'usr_456', name: 'Maria Garcia', email: 'maria.g@example.com' },
    { id: 'usr_789', name: 'Sam Chen', email: 'sam.c@example.com' },
    { id: 'usr_101', name: 'Jessica Brown', email: 'jess.b@example.com' },
    { id: 'usr_112', name: 'Tom Wilson', email: 'tom.w@example.com' },
    { id: 'admin@example.com', name: 'Admin', email: 'admin@example.com'},
];
