"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  Wrench, 
  ShieldCheck, 
  ShieldAlert, 
  RefreshCw,
  Clock,
  ArrowUpRight
} from "lucide-react";
import Link from "next/link";
import { Agent, Tool, AuditLog } from "@/app/types";

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [tools, setTools] = useState<Tool[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

  const fetchData = async () => {
    try {
      setRefreshing(true);
      const [resAgents, resTools, resLogs] = await Promise.all([
        fetch(`${API_URL}/agents`),
        fetch(`${API_URL}/tools`),
        fetch(`${API_URL}/audit`),
      ]);

      if (resAgents.ok) setAgents(await resAgents.json());
      if (resTools.ok) setTools(await resTools.json());
      if (resLogs.ok) setLogs(await resLogs.json());
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalAllowed = logs.filter(log => log.decision.toLowerCase() === "allow").length;
  const totalDenied = logs.filter(log => log.decision.toLowerCase() === "deny").length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 h-[70vh]">
        <RefreshCw className="w-10 h-10 text-gateway-primary animate-spin mb-4" />
        <p className="text-gray-400 text-sm">Loading security metrics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Security Command Dashboard</h2>
          <p className="text-gray-400 mt-1">Real-time status monitoring, access control, and threat gateway state.</p>
        </div>
        <button
          onClick={fetchData}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-panel-card border border-panel-border hover:border-gray-500 rounded-xl text-sm font-medium text-white transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh Stats
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Agents */}
        <div className="bg-panel-card border border-panel-border rounded-2xl p-6 relative overflow-hidden group hover:border-gateway-primary/50 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <Users className="w-16 h-16 text-gateway-primary" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gateway-primary/10 rounded-xl border border-gateway-primary/30">
              <Users className="w-6 h-6 text-gateway-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Total Registered Agents</p>
              <h3 className="text-3xl font-bold text-white mt-1">{agents.length}</h3>
            </div>
          </div>
        </div>

        {/* Total Tools */}
        <div className="bg-panel-card border border-panel-border rounded-2xl p-6 relative overflow-hidden group hover:border-gateway-secondary/50 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <Wrench className="w-16 h-16 text-gateway-secondary" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gateway-secondary/10 rounded-xl border border-gateway-secondary/30">
              <Wrench className="w-6 h-6 text-gateway-secondary" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Capabilities (Tools)</p>
              <h3 className="text-3xl font-bold text-white mt-1">{tools.length}</h3>
            </div>
          </div>
        </div>

        {/* Allowed Requests */}
        <div className="bg-panel-card border border-panel-border rounded-2xl p-6 glow-green relative overflow-hidden group hover:border-gateway-success/60 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <ShieldCheck className="w-16 h-16 text-gateway-success" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gateway-success/10 rounded-xl border border-gateway-success/30">
              <ShieldCheck className="w-6 h-6 text-gateway-success" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Allowed Executions</p>
              <h3 className="text-3xl font-bold text-gateway-success mt-1">{totalAllowed}</h3>
            </div>
          </div>
        </div>

        {/* Denied Requests */}
        <div className="bg-panel-card border border-panel-border rounded-2xl p-6 glow-red relative overflow-hidden group hover:border-gateway-danger/60 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-300">
            <ShieldAlert className="w-16 h-16 text-gateway-danger" />
          </div>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gateway-danger/10 rounded-xl border border-gateway-danger/30">
              <ShieldAlert className="w-6 h-6 text-gateway-danger" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400">Denied Executions</p>
              <h3 className="text-3xl font-bold text-gateway-danger mt-1">{totalDenied}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Audit Log Stream */}
        <div className="lg:col-span-2 bg-panel-card border border-panel-border rounded-2xl p-6 flex flex-col space-y-4">
          <div className="flex justify-between items-center border-b border-panel-border pb-4">
            <div>
              <h3 className="text-lg font-semibold text-white">Recent Security Logs</h3>
              <p className="text-xs text-gray-400 mt-0.5">Live feed of agent capabilities validation.</p>
            </div>
            <Link 
              href="/audit-logs" 
              className="flex items-center gap-1 text-xs text-gateway-primary hover:text-gateway-secondary font-semibold transition-colors"
            >
              View Full Logs
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[400px] pr-2 space-y-3">
            {logs.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-sm">
                No events recorded. Run tool executions to generate audit logs.
              </div>
            ) : (
              logs.slice(0, 7).map((log) => (
                <div 
                  key={log.id} 
                  className={`flex items-center justify-between p-4 bg-black/20 rounded-xl border transition-all ${
                    log.decision.toLowerCase() === "allow"
                      ? "border-gateway-success/10 hover:border-gateway-success/20"
                      : "border-gateway-danger/10 hover:border-gateway-danger/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      log.decision.toLowerCase() === "allow" 
                        ? "bg-gateway-success/10 text-gateway-success" 
                        : "bg-gateway-danger/10 text-gateway-danger"
                    }`}>
                      {log.decision.toLowerCase() === "allow" ? (
                        <ShieldCheck className="w-4 h-4" />
                      ) : (
                        <ShieldAlert className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{log.agent_id}</span>
                        <span className="text-xs text-gray-500">invoked</span>
                        <code className="text-xs font-semibold px-2 py-0.5 bg-white/5 rounded text-gateway-secondary">
                          {log.tool_name}
                        </code>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        Reason: <span className="font-mono text-gray-300">{log.reason}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      log.decision.toLowerCase() === "allow"
                        ? "bg-gateway-success/10 text-gateway-success"
                        : "bg-gateway-danger/10 text-gateway-danger"
                    }`}>
                      {log.decision}
                    </span>
                    <span className="text-[10px] text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sandbox Quick Link Panel */}
        <div className="bg-panel-card border border-panel-border rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="p-3 bg-gateway-primary/10 w-fit rounded-xl border border-gateway-primary/30">
              <ShieldCheck className="w-6 h-6 text-gateway-primary" />
            </div>
            <h3 className="text-lg font-semibold text-white">Access Policy Playground</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Phase 1 of the **Agent Gateway** simulates the gatekeeper architecture. Use our Interactive Sandbox on the Tools page to execute calls live.
            </p>
            <div className="bg-black/30 p-4 rounded-xl border border-panel-border text-xs space-y-2">
              <p className="font-semibold text-white">Demonstrate these boundary cases:</p>
              <ul className="space-y-1 text-gray-400 list-disc list-inside">
                <li><code className="text-gateway-secondary">review-agent</code> calling <code className="text-gray-300">github.list_prs</code> (ALLOW)</li>
                <li><code className="text-gateway-secondary">review-agent</code> calling <code className="text-gray-300">github.delete_repo</code> (DENY)</li>
                <li><code className="text-gateway-secondary">admin-agent</code> calling <code className="text-gray-300">github.delete_repo</code> (ALLOW)</li>
              </ul>
            </div>
          </div>
          <Link 
            href="/tools" 
            className="w-full text-center py-3 bg-gateway-primary hover:bg-gateway-primary/80 text-white text-sm font-semibold rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
          >
            Launch Playground
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
