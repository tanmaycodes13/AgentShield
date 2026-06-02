export interface Agent {
  id: string;
  name: string;
  role: string;
}

export interface Tool {
  name: string;
  description?: string;
  mock_response: any;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  agent_id: string;
  tool_name: string;
  decision: 'allow' | 'deny';
  reason: string;
}

export interface DashboardStats {
  totalAgents: number;
  totalTools: number;
  allowedRequests: number;
  deniedRequests: number;
}
