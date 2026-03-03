import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Copy,
  Key,
  FileText,
  AlertTriangle,
  Webhook,
  Clock,
  Zap,
  CheckCircle,
  Code,
  Terminal,
} from "lucide-react";
import { SiJavascript, SiPython } from "react-icons/si";

function CodeBlock({ 
  code, 
  title,
  language = "javascript"
}: { 
  code: string; 
  title?: string;
  language?: string;
}) {
  const { toast } = useToast();

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Copied to clipboard",
      description: "Code snippet copied successfully",
    });
  };

  return (
    <div className="relative group">
      {title && (
        <div className="text-xs text-muted-foreground mb-1 font-medium">{title}</div>
      )}
      <div className="relative">
        <pre className="bg-muted/50 p-4 rounded-lg overflow-x-auto text-sm font-mono border">
          <code>{code}</code>
        </pre>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={handleCopy}
          data-testid={`button-copy-${title?.toLowerCase().replace(/\s+/g, '-') || 'code'}`}
        >
          <Copy className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function ExampleSection({ 
  title, 
  description, 
  children 
}: { 
  title: string; 
  description: string; 
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

const JS_EXAMPLES = {
  authentication: `const API_KEY = 'hg_live_your_api_key_here';
const BASE_URL = 'https://api.halogate.io';

async function makeRequest(endpoint, options = {}) {
  const response = await fetch(\`\${BASE_URL}\${endpoint}\`, {
    ...options,
    headers: {
      'X-API-Key': API_KEY,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Request failed');
  }
  
  return response.json();
}`,

  createDsar: `async function createDsar(data) {
  const response = await fetch('/api/dsars', {
    method: 'POST',
    headers: {
      'X-API-Key': 'hg_live_your_key',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'access', // 'access' | 'erasure' | 'portability'
      subjectEmail: data.email,
      subjectName: data.name,
      requestDetails: data.details,
    }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to create DSAR');
  }
  
  return response.json();
}

// Usage
const dsar = await createDsar({
  email: 'user@example.com',
  name: 'John Doe',
  details: 'Request for all personal data',
});
console.log('Created DSAR:', dsar.id);`,

  listDsars: `async function listDsars(status = 'pending', page = 1) {
  const params = new URLSearchParams({
    status,
    page: String(page),
    limit: '20',
  });
  
  const response = await fetch(\`/api/dsars?\${params}\`, {
    headers: { 'X-API-Key': 'hg_live_your_key' },
  });
  
  const data = await response.json();
  return data; // { data: [...], total: 42, page: 1 }
}`,

  updateDsar: `async function updateDsar(dsarId, updates) {
  const response = await fetch(\`/api/dsars/\${dsarId}\`, {
    method: 'PATCH',
    headers: {
      'X-API-Key': 'hg_live_your_key',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      status: updates.status, // 'in_progress' | 'completed' | 'rejected'
      assignedTo: updates.assignee,
      notes: updates.notes,
    }),
  });
  
  return response.json();
}`,

  webhookVerify: `import crypto from 'crypto';

function verifyWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload, 'utf8')
    .digest('hex');
  
  const providedSignature = signature.replace('sha256=', '');
  
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, 'hex'),
    Buffer.from(providedSignature, 'hex')
  );
}

// Express.js webhook handler
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.headers['x-halogate-signature'];
  const payload = req.body.toString();
  
  if (!verifyWebhookSignature(payload, signature, WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }
  
  const event = JSON.parse(payload);
  
  switch (event.type) {
    case 'dsar.created':
      handleDsarCreated(event.data);
      break;
    case 'dsar.completed':
      handleDsarCompleted(event.data);
      break;
    case 'incident.created':
      handleIncidentCreated(event.data);
      break;
  }
  
  res.json({ received: true });
});`,

  createIncident: `async function createIncident(incident) {
  const response = await fetch('/api/incidents', {
    method: 'POST',
    headers: {
      'X-API-Key': 'hg_live_your_key',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: incident.title,
      description: incident.description,
      severity: incident.severity, // 'low' | 'medium' | 'high' | 'critical'
      affectedRecords: incident.recordCount,
      dataCategories: incident.categories,
    }),
  });
  
  return response.json();
}

// Usage
const incident = await createIncident({
  title: 'Unauthorized Data Access',
  description: 'Detected unauthorized access to customer records',
  severity: 'high',
  recordCount: 150,
  categories: ['personal', 'financial'],
});`,

  polling: `async function pollDsarStatus(dsarId, intervalMs = 5000, maxAttempts = 60) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(\`/api/dsars/\${dsarId}\`, {
      headers: { 'X-API-Key': 'hg_live_your_key' },
    });
    
    const dsar = await response.json();
    
    if (dsar.status === 'completed' || dsar.status === 'rejected') {
      return dsar;
    }
    
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }
  
  throw new Error('Polling timeout: DSAR not completed');
}

// Usage with async/await
const completedDsar = await pollDsarStatus('dsar_abc123');
console.log('DSAR completed:', completedDsar);`,

  errorHandling: `class HalogateApiError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(\`\${BASE_URL}\${endpoint}\`, {
      ...options,
      headers: {
        'X-API-Key': API_KEY,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new HalogateApiError(
        data.error?.message || 'Request failed',
        response.status,
        data.error?.code
      );
    }
    
    return data;
  } catch (error) {
    if (error instanceof HalogateApiError) {
      throw error;
    }
    throw new HalogateApiError('Network error', 0, 'NETWORK_ERROR');
  }
}

// Usage with error handling
try {
  const dsar = await apiRequest('/api/dsars/dsar_abc123');
} catch (error) {
  if (error.statusCode === 404) {
    console.log('DSAR not found');
  } else if (error.statusCode === 429) {
    console.log('Rate limited, retry later');
  } else {
    console.error('API Error:', error.message);
  }
}`,
};

const PYTHON_EXAMPLES = {
  authentication: `import requests
from typing import Optional, Dict, Any

API_KEY = 'hg_live_your_api_key_here'
BASE_URL = 'https://api.halogate.io'

class HalogateClient:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.session = requests.Session()
        self.session.headers.update({
            'X-API-Key': api_key,
            'Content-Type': 'application/json'
        })
    
    def _request(self, method: str, endpoint: str, **kwargs) -> Dict[str, Any]:
        response = self.session.request(
            method,
            f'{BASE_URL}{endpoint}',
            **kwargs
        )
        response.raise_for_status()
        return response.json()

client = HalogateClient(API_KEY)`,

  createDsar: `def create_dsar(email: str, name: str, request_type: str = 'access', details: str = '') -> dict:
    """Create a new Data Subject Access Request."""
    response = requests.post(
        f'{BASE_URL}/api/dsars',
        headers={'X-API-Key': API_KEY, 'Content-Type': 'application/json'},
        json={
            'type': request_type,  # 'access', 'erasure', or 'portability'
            'subjectEmail': email,
            'subjectName': name,
            'requestDetails': details,
        }
    )
    response.raise_for_status()
    return response.json()

# Usage
dsar = create_dsar(
    email='user@example.com',
    name='John Doe',
    request_type='access',
    details='Request for all personal data'
)
print(f'Created DSAR: {dsar["id"]}')`,

  listDsars: `def list_dsars(status: str = 'pending', page: int = 1, limit: int = 20) -> dict:
    """List DSARs with optional filtering."""
    response = requests.get(
        f'{BASE_URL}/api/dsars',
        headers={'X-API-Key': API_KEY},
        params={'status': status, 'page': page, 'limit': limit}
    )
    response.raise_for_status()
    return response.json()  # {'data': [...], 'total': 42, 'page': 1}

# Get all pending DSARs
pending = list_dsars(status='pending')
for dsar in pending['data']:
    print(f'{dsar["id"]}: {dsar["subjectEmail"]}')`,

  updateDsar: `def update_dsar(dsar_id: str, status: str = None, assigned_to: str = None, notes: str = None) -> dict:
    """Update a DSAR's status or details."""
    payload = {}
    if status:
        payload['status'] = status
    if assigned_to:
        payload['assignedTo'] = assigned_to
    if notes:
        payload['notes'] = notes
    
    response = requests.patch(
        f'{BASE_URL}/api/dsars/{dsar_id}',
        headers={'X-API-Key': API_KEY, 'Content-Type': 'application/json'},
        json=payload
    )
    response.raise_for_status()
    return response.json()

# Mark DSAR as completed
updated = update_dsar('dsar_abc123', status='completed')`,

  webhookVerify: `import hmac
import hashlib
from flask import Flask, request, jsonify

WEBHOOK_SECRET = 'your_webhook_secret'

def verify_signature(payload: bytes, signature: str) -> bool:
    """Verify HMAC-SHA256 webhook signature."""
    expected = hmac.new(
        WEBHOOK_SECRET.encode('utf-8'),
        payload,
        hashlib.sha256
    ).hexdigest()
    
    provided = signature.replace('sha256=', '')
    return hmac.compare_digest(expected, provided)

app = Flask(__name__)

@app.route('/webhook', methods=['POST'])
def handle_webhook():
    signature = request.headers.get('X-Halogate-Signature', '')
    payload = request.get_data()
    
    if not verify_signature(payload, signature):
        return jsonify({'error': 'Invalid signature'}), 401
    
    event = request.get_json()
    
    if event['type'] == 'dsar.created':
        handle_dsar_created(event['data'])
    elif event['type'] == 'dsar.completed':
        handle_dsar_completed(event['data'])
    elif event['type'] == 'incident.created':
        handle_incident_created(event['data'])
    
    return jsonify({'received': True})`,

  createIncident: `def create_incident(
    title: str,
    description: str,
    severity: str,
    affected_records: int,
    data_categories: list
) -> dict:
    """Report a new privacy incident."""
    response = requests.post(
        f'{BASE_URL}/api/incidents',
        headers={'X-API-Key': API_KEY, 'Content-Type': 'application/json'},
        json={
            'title': title,
            'description': description,
            'severity': severity,  # 'low', 'medium', 'high', 'critical'
            'affectedRecords': affected_records,
            'dataCategories': data_categories,
        }
    )
    response.raise_for_status()
    return response.json()

# Usage
incident = create_incident(
    title='Unauthorized Data Access',
    description='Detected unauthorized access to customer records',
    severity='high',
    affected_records=150,
    data_categories=['personal', 'financial']
)
print(f'Incident ID: {incident["id"]}')`,

  polling: `import time
from typing import Optional

def poll_dsar_status(
    dsar_id: str,
    interval_seconds: float = 5.0,
    max_attempts: int = 60
) -> dict:
    """Poll DSAR status until completed or rejected."""
    for attempt in range(max_attempts):
        response = requests.get(
            f'{BASE_URL}/api/dsars/{dsar_id}',
            headers={'X-API-Key': API_KEY}
        )
        response.raise_for_status()
        dsar = response.json()
        
        if dsar['status'] in ('completed', 'rejected'):
            return dsar
        
        time.sleep(interval_seconds)
    
    raise TimeoutError('DSAR processing timeout')

# Usage
try:
    completed_dsar = poll_dsar_status('dsar_abc123')
    print(f'DSAR {completed_dsar["id"]} is {completed_dsar["status"]}')
except TimeoutError:
    print('DSAR processing taking too long')`,

  errorHandling: `import requests
from requests.exceptions import HTTPError, RequestException

class HalogateApiError(Exception):
    def __init__(self, message: str, status_code: int, code: str = None):
        super().__init__(message)
        self.status_code = status_code
        self.code = code

def api_request(method: str, endpoint: str, **kwargs) -> dict:
    """Make an API request with error handling."""
    try:
        response = requests.request(
            method,
            f'{BASE_URL}{endpoint}',
            headers={'X-API-Key': API_KEY, 'Content-Type': 'application/json'},
            **kwargs
        )
        
        data = response.json()
        
        if not response.ok:
            raise HalogateApiError(
                data.get('error', {}).get('message', 'Request failed'),
                response.status_code,
                data.get('error', {}).get('code')
            )
        
        return data
        
    except RequestException as e:
        raise HalogateApiError(str(e), 0, 'NETWORK_ERROR')

# Usage with error handling
try:
    dsar = api_request('GET', '/api/dsars/dsar_abc123')
except HalogateApiError as e:
    if e.status_code == 404:
        print('DSAR not found')
    elif e.status_code == 429:
        print('Rate limited, retry later')
    else:
        print(f'API Error: {e}')`,
};

const CURL_EXAMPLES = {
  authentication: `# Using API Key authentication
curl -X GET "https://api.halogate.io/api/dsars" \\
  -H "X-API-Key: hg_live_your_api_key_here"

# Using Bearer token authentication
curl -X GET "https://api.halogate.io/api/dsars" \\
  -H "Authorization: Bearer your_access_token"`,

  createDsar: `# Create a new DSAR
curl -X POST "https://api.halogate.io/api/dsars" \\
  -H "X-API-Key: hg_live_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "type": "access",
    "subjectEmail": "user@example.com",
    "subjectName": "John Doe",
    "requestDetails": "Request for all personal data"
  }'`,

  listDsars: `# List DSARs with filtering
curl -X GET "https://api.halogate.io/api/dsars?status=pending&page=1&limit=20" \\
  -H "X-API-Key: hg_live_your_key"

# Get a specific DSAR
curl -X GET "https://api.halogate.io/api/dsars/dsar_abc123" \\
  -H "X-API-Key: hg_live_your_key"`,

  updateDsar: `# Update DSAR status
curl -X PATCH "https://api.halogate.io/api/dsars/dsar_abc123" \\
  -H "X-API-Key: hg_live_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "status": "in_progress",
    "assignedTo": "privacy@company.com",
    "notes": "Processing request"
  }'`,

  webhookVerify: `# Webhook signature verification (bash example)
#!/bin/bash

WEBHOOK_SECRET="your_webhook_secret"
PAYLOAD='{"type":"dsar.created","data":{"id":"dsar_abc123"}}'
SIGNATURE=$(echo -n "$PAYLOAD" | openssl dgst -sha256 -hmac "$WEBHOOK_SECRET" | cut -d' ' -f2)

echo "Expected signature: sha256=$SIGNATURE"

# Verify signature matches X-Halogate-Signature header`,

  createIncident: `# Report a privacy incident
curl -X POST "https://api.halogate.io/api/incidents" \\
  -H "X-API-Key: hg_live_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Unauthorized Data Access",
    "description": "Detected unauthorized access to customer records",
    "severity": "high",
    "affectedRecords": 150,
    "dataCategories": ["personal", "financial"]
  }'

# Update incident status
curl -X PATCH "https://api.halogate.io/api/incidents/inc_xyz789" \\
  -H "X-API-Key: hg_live_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{
    "status": "investigating",
    "rootCause": "Configuration error"
  }'`,

  polling: `# Poll DSAR status using a bash loop
#!/bin/bash

DSAR_ID="dsar_abc123"
API_KEY="hg_live_your_key"
MAX_ATTEMPTS=60

for i in $(seq 1 $MAX_ATTEMPTS); do
  STATUS=$(curl -s "https://api.halogate.io/api/dsars/$DSAR_ID" \\
    -H "X-API-Key: $API_KEY" | jq -r '.status')
  
  if [ "$STATUS" = "completed" ] || [ "$STATUS" = "rejected" ]; then
    echo "DSAR $DSAR_ID is $STATUS"
    exit 0
  fi
  
  echo "Attempt $i: Status is $STATUS, waiting..."
  sleep 5
done

echo "Timeout waiting for DSAR completion"
exit 1`,

  errorHandling: `# Check response status codes
response=$(curl -s -w "\\n%{http_code}" "https://api.halogate.io/api/dsars/dsar_abc123" \\
  -H "X-API-Key: hg_live_your_key")

body=$(echo "$response" | head -n -1)
status=$(echo "$response" | tail -n 1)

case $status in
  200)
    echo "Success: $body"
    ;;
  401)
    echo "Unauthorized: Check your API key"
    ;;
  404)
    echo "Not found: DSAR does not exist"
    ;;
  429)
    echo "Rate limited: Wait and retry"
    ;;
  *)
    echo "Error $status: $body"
    ;;
esac`,
};

function LanguageExamples({ language }: { language: 'javascript' | 'python' | 'curl' }) {
  const examples = language === 'javascript' ? JS_EXAMPLES : 
                   language === 'python' ? PYTHON_EXAMPLES : CURL_EXAMPLES;
  
  return (
    <div className="space-y-8">
      <ExampleSection
        title="Authentication"
        description="Set up API key authentication for all requests."
      >
        <CodeBlock code={examples.authentication} language={language} title="Setup" />
      </ExampleSection>

      <ExampleSection
        title="Create DSAR"
        description="Submit a new Data Subject Access Request on behalf of a data subject."
      >
        <CodeBlock code={examples.createDsar} language={language} title="Create DSAR" />
      </ExampleSection>

      <ExampleSection
        title="List DSARs"
        description="Retrieve DSARs with optional filtering by status and pagination."
      >
        <CodeBlock code={examples.listDsars} language={language} title="List DSARs" />
      </ExampleSection>

      <ExampleSection
        title="Update DSAR"
        description="Update the status or details of an existing DSAR."
      >
        <CodeBlock code={examples.updateDsar} language={language} title="Update DSAR" />
      </ExampleSection>

      <ExampleSection
        title="Webhook Verification"
        description="Verify webhook signatures using HMAC-SHA256 to ensure requests are from Halogate."
      >
        <CodeBlock code={examples.webhookVerify} language={language} title="Webhook Handler" />
      </ExampleSection>

      <ExampleSection
        title="Create Incident"
        description="Report and manage privacy incidents."
      >
        <CodeBlock code={examples.createIncident} language={language} title="Report Incident" />
      </ExampleSection>

      <ExampleSection
        title="Polling Status"
        description="Poll for DSAR completion when webhooks are not available."
      >
        <CodeBlock code={examples.polling} language={language} title="Poll Status" />
      </ExampleSection>

      <ExampleSection
        title="Error Handling"
        description="Handle API errors gracefully with proper error classes and retry logic."
      >
        <CodeBlock code={examples.errorHandling} language={language} title="Error Handling" />
      </ExampleSection>
    </div>
  );
}

function QuickStartSection() {
  return (
    <Card data-testid="card-quick-start">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Quick Start
        </CardTitle>
        <CardDescription>
          Get started with the Halogate API in minutes
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex items-start gap-3 p-4 rounded-lg border">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
              1
            </div>
            <div>
              <h4 className="font-medium">Get API Key</h4>
              <p className="text-sm text-muted-foreground">
                Generate an API key from the API Keys page
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
              2
            </div>
            <div>
              <h4 className="font-medium">Add Header</h4>
              <p className="text-sm text-muted-foreground">
                Include X-API-Key header in all requests
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 rounded-lg border">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
              3
            </div>
            <div>
              <h4 className="font-medium">Make Requests</h4>
              <p className="text-sm text-muted-foreground">
                Start creating DSARs and managing compliance
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">Test Your Setup</h4>
          <CodeBlock
            code={`curl -X GET "https://api.halogate.io/api/dsars" \\
  -H "X-API-Key: hg_live_your_api_key_here"`}
            title="Test Request"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="gap-1">
            <Key className="w-3 h-3" />
            API Key Auth
          </Badge>
          <Badge variant="outline" className="gap-1">
            <Clock className="w-3 h-3" />
            100 req/min
          </Badge>
          <Badge variant="outline" className="gap-1">
            <CheckCircle className="w-3 h-3" />
            JSON responses
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function WebhookEventsSection() {
  const events = [
    { name: 'dsar.created', description: 'New DSAR submitted' },
    { name: 'dsar.completed', description: 'DSAR processing completed' },
    { name: 'dsar.rejected', description: 'DSAR request rejected' },
    { name: 'incident.created', description: 'New incident reported' },
    { name: 'incident.resolved', description: 'Incident marked resolved' },
  ];

  return (
    <Card data-testid="card-webhook-events">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Webhook className="w-5 h-5" />
          Webhook Events
        </CardTitle>
        <CardDescription>
          Events you can subscribe to for real-time notifications
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {events.map((event) => (
            <div
              key={event.name}
              className="flex items-center justify-between p-3 rounded-lg border"
              data-testid={`webhook-event-${event.name.replace('.', '-')}`}
            >
              <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                {event.name}
              </code>
              <span className="text-sm text-muted-foreground">{event.description}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default function SdkExamples() {
  const [activeTab, setActiveTab] = useState('javascript');

  return (
    <div className="max-w-6xl mx-auto space-y-6" data-testid="page-sdk-examples">
      <div>
        <h1 className="text-2xl font-bold" data-testid="heading-sdk-examples">SDK Examples</h1>
        <p className="text-muted-foreground">
          Complete code examples for integrating with the Halogate API
        </p>
      </div>

      <QuickStartSection />

      <Card data-testid="card-code-examples">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            Code Examples
          </CardTitle>
          <CardDescription>
            Choose your preferred language to view integration examples
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6" data-testid="tabs-language">
              <TabsTrigger value="javascript" data-testid="tab-javascript" className="gap-2">
                <SiJavascript className="w-4 h-4" />
                JavaScript
              </TabsTrigger>
              <TabsTrigger value="python" data-testid="tab-python" className="gap-2">
                <SiPython className="w-4 h-4" />
                Python
              </TabsTrigger>
              <TabsTrigger value="curl" data-testid="tab-curl" className="gap-2">
                <Terminal className="w-4 h-4" />
                cURL
              </TabsTrigger>
            </TabsList>

            <TabsContent value="javascript" data-testid="content-javascript">
              <ScrollArea className="h-[600px] pr-4">
                <LanguageExamples language="javascript" />
              </ScrollArea>
            </TabsContent>

            <TabsContent value="python" data-testid="content-python">
              <ScrollArea className="h-[600px] pr-4">
                <LanguageExamples language="python" />
              </ScrollArea>
            </TabsContent>

            <TabsContent value="curl" data-testid="content-curl">
              <ScrollArea className="h-[600px] pr-4">
                <LanguageExamples language="curl" />
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <WebhookEventsSection />

      <Card data-testid="card-error-codes">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Common Error Codes
          </CardTitle>
          <CardDescription>
            HTTP status codes and error responses you may encounter
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { code: '400', name: 'Bad Request', description: 'Invalid request body or parameters' },
              { code: '401', name: 'Unauthorized', description: 'Missing or invalid API key' },
              { code: '403', name: 'Forbidden', description: 'Insufficient permissions for this action' },
              { code: '404', name: 'Not Found', description: 'Resource does not exist' },
              { code: '429', name: 'Too Many Requests', description: 'Rate limit exceeded, retry after cooldown' },
              { code: '500', name: 'Internal Error', description: 'Server error, contact support if persists' },
            ].map((error) => (
              <div
                key={error.code}
                className="flex items-center gap-4 p-3 rounded-lg border"
                data-testid={`error-code-${error.code}`}
              >
                <Badge
                  variant={error.code.startsWith('4') ? 'secondary' : 'destructive'}
                  className="font-mono"
                >
                  {error.code}
                </Badge>
                <div className="flex-1">
                  <span className="font-medium">{error.name}</span>
                  <span className="text-muted-foreground ml-2">{error.description}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
