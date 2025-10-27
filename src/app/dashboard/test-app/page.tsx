
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const CodeBlock = ({ children }: { children: React.ReactNode }) => (
    <pre className="bg-muted p-4 rounded-md text-sm overflow-x-auto">
        <code>{children}</code>
    </pre>
);

export default function IntegrationPage() {
    const [pqlAppUrl, setPqlAppUrl] = useState("YOUR_PQL_APP_URL");

    useEffect(() => {
        // This ensures the code runs only on the client,
        // where window.location.origin is available.
        if (typeof window !== "undefined") {
            setPqlAppUrl(window.location.origin);
        }
    }, []);

    const envFileCode = `
NEXT_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_PROJECT_URL"
NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"
    `;

    const sqlCode = `
-- Create the table for events
CREATE TABLE events (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  properties JSONB,
  timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Create a policy that allows public read access
CREATE POLICY "Allow public read access" ON events
  FOR SELECT USING (true);

-- Create a policy that allows anonymous insert access
CREATE POLICY "Allow anonymous insert access" ON events
  FOR INSERT WITH CHECK (true);

-- Enable Realtime on the 'events' table
ALTER PUBLICATION supabase_realtime ADD TABLE events;
    `;

    const frontendCode = `
// This is the complete content for your script.js file.
// Copy and paste this to replace the existing code.

// --- PQL Tracker Integration Setup ---

// IMPORTANT: This will be the deployed URL of your PQL tracker dashboard.
// It is automatically set for you below based on your current environment.
const PQL_TRACKER_URL = '${pqlAppUrl}';

// In a real app, this would be the logged-in user's email or a unique ID.
// For this test, we'll use a consistent ID to track one user's journey.
const USER_ID = 'calculator-user@example.com';

/**
 * Sends a tracking event to the PQL Dashboard.
 * @param {string} eventName - The name of the event (e.g., 'User Registered').
 * @param {object} properties - Extra data associated with the event.
 */
async function trackEvent(eventName, properties = {}) {
  // Do not track events if the URL isn't set or is the placeholder.
  if (!PQL_TRACKER_URL || PQL_TRACKER_URL.includes('YOUR_PQL_APP_URL')) {
    console.warn("PQL_TRACKER_URL is not set. Skipping event tracking. It will be set automatically when you view this page in a browser.");
    return;
  }
  
  const endpoint = \`\${PQL_TRACKER_URL}/api/track-event\`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventName, userId: USER_ID, properties }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(\`Failed to track event: \${errorText}\`);
    }

    const result = await response.json();
    console.log(\`PQL Event Tracked: \${eventName}\`, result);
  } catch (error) {
    console.error('PQL Tracking Error:', error);
  }
}


// --- Original Calculator Logic (with tracking calls) ---

let operationCount = 0;
let isRegistered = false;

function appendValue(val) {
  document.getElementById('display').value += val;
}

function clearDisplay() {
  document.getElementById('display').value = '';
}

function updateModeDisplay() {
  const mode = isRegistered
    ? "Registered (Unlimited)"
    : \`Trial (\${operationCount}/10)\`;
  document.getElementById('modeDisplay').innerText = mode;
}

async function calculate() { // Made async to await tracking
  if (!isRegistered && operationCount >= 10) {
    alert("Trial limit reached! Please register to continue.");
    return;
  }

  try {
    const display = document.getElementById('display');
    const operation = display.value;
    const result = eval(operation);
    display.value = result;

    if (!isRegistered) {
      operationCount++;
      updateModeDisplay();
    }
    
    // --- TRACK EVENT ---
    await trackEvent('Calculation Performed', { operation, result });

  } catch (e) {
    alert("Invalid expression");
  }
}

async function register() { // Made async to await tracking
  isRegistered = true;
  updateModeDisplay();
  alert("You have successfully registered! Unlimited usage unlocked.");
  
  // --- TRACK EVENT ---
  await trackEvent('User Registered');
}

// --- Initial Setup ---
window.addEventListener('DOMContentLoaded', () => {
    updateModeDisplay();
});
    `;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Integrating Your Application</h1>
                <p className="text-muted-foreground">
                    Follow these steps to connect your external calculator app to this PQL tracker.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Step 1: Get Your Supabase Credentials</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="mb-4">This PQL tracker uses Supabase to store and listen for events in real-time. You'll need two values from your Supabase project dashboard:</p>
                    <ol className="list-decimal list-inside space-y-2">
                        <li>Go to your Supabase Project Dashboard.</li>
                        <li>Navigate to <span className="font-mono bg-muted px-1 py-0.5 rounded">Project Settings</span> {'>'} <span className="font-mono bg-muted px-1 py-0.5 rounded">API</span>.</li>
                        <li>Find your <span className="font-bold">Project URL</span> and your <span className="font-bold">Project API key</span> (the <code className="bg-muted px-1 py-0.5 rounded">anon</code> <code className="bg-muted px-1 py-0.5 rounded">public</code> key).</li>
                    </ol>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Step 2: Set Environment Variables</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="mb-2">In the root of this PQL tracker project, create a file named <code className="bg-muted px-1 py-0.5 rounded">.env.local</code> and add the credentials you just copied.</p>
                    <CodeBlock>{envFileCode.trim()}</CodeBlock>
                    <p className="mt-2 text-sm text-muted-foreground">The PQL dashboard will automatically use these variables to connect to your Supabase project. You will need to restart your development server after creating this file.</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Step 3: Set Up Your Database Table</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="mb-2">In your Supabase project, go to the <span className="font-mono bg-muted px-1 py-0.5 rounded">SQL Editor</span> and run the following script to create the <code className="bg-muted px-1 py-0.5 rounded">events</code> table and enable real-time updates.</p>
                    <CodeBlock>{sqlCode.trim()}</CodeBlock>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Step 4: Update Your Calculator's JavaScript</CardTitle>
                </CardHeader>
                <CardContent>
                     <p className="mb-2">Replace the entire content of your <code className="bg-muted px-1 py-0.5 rounded">script.js</code> file with the code below. The <code className="bg-muted px-1 py-0.5 rounded">PQL_TRACKER_URL</code> is now set automatically for you.</p>
                     <CodeBlock>{frontendCode.trim()}</CodeBlock>
                </CardContent>
            </Card>

             <Card className="bg-primary/10 border-primary/50">
                <CardHeader>
                    <CardTitle>You're All Set!</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>That's it! As soon as you update your <code className="bg-muted px-1 py-0.5 rounded">script.js</code> and run your calculator app, the actions will appear here in real time.</p>
                </CardContent>
            </Card>
        </div>
    );
}
