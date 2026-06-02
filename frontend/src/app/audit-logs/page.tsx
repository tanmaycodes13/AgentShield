"use client";

import { useEffect, useState } from "react";
import { 
  FileSpreadsheet, 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  Filter, 
  RefreshCw, 
  Clock,
  Download
} from "lucide-react";
import { AuditLog } from "@/app/types";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [decisionFilter, setDecisionFilter] = useState<"all" | "allow" | "deny">("all");

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

  const fetchLogs = async () => {
    try {
      setRefreshing(true);
      const res = await fetch(`${API_URL}/audit`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (error) {
      console.error("Error fetching audit logs:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleExport = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(logs, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `agent_gateway_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filter Logic
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = 
      log.agent_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.tool_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.reason.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDecision = 
      decisionFilter === "all" || 
      log.decision.toLowerCase() === decisionFilter;

    return matchesSearch && matchesDecision;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">Security Audit Log Console</h2>
          <p className="text-gray-400 mt-1">Audit log records of agent interactions, requests, and policy decisions.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-panel-card border border-panel-border hover:border-gray-500 rounded-xl text-sm font-medium text-white transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            Export logs
          </button>
          <button
            onClick={fetchLogs}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-gateway-primary text-white hover:bg-gateway-primary/80 rounded-xl text-sm font-medium transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Logs
          </button>
        </div>
      </div>

      {/* Filters Area */}
      <div className="bg-panel-card border border-panel-border rounded-2xl p-5 flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search bar */}
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by Agent, Tool, or Reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/30 border border-panel-border focus:border-gateway-primary/80 focus:ring-1 focus:ring-gateway-primary outline-none pl-10 pr-4 py-2.5 rounded-xl text-white text-sm transition-all placeholder:text-gray-600"
          />
        </div>

        {/* Action / Decision Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <span className="text-xs font-semibold text-gray-400 flex items-center gap-1.5 shrink-0">
            <Filter className="w-3.5 h-3.5" />
            Filter Decision:
          </span>
          <div className="flex bg-black/40 border border-panel-border p-1 rounded-xl">
            <button
              onClick={() => setDecisionFilter("all")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                decisionFilter === "all"
                  ? "bg-gateway-primary text-white shadow-sm"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setDecisionFilter("allow")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                decisionFilter === "allow"
                  ? "bg-gateway-success/15 text-gateway-success shadow-sm border border-gateway-success/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Allowed
            </button>
            <button
              onClick={() => setDecisionFilter("deny")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                decisionFilter === "deny"
                  ? "bg-gateway-danger/15 text-gateway-danger shadow-sm border border-gateway-danger/20"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Denied
            </button>
          </div>
        </div>
      </div>

      {/* Logs Table Area */}
      <div className="bg-panel-card border border-panel-border rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw className="w-10 h-10 text-gateway-primary animate-spin mb-4" />
            <p className="text-gray-400 text-sm">Querying audit logs history...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-24 text-gray-500 text-sm">
            No audit logs found matching the filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-panel-border bg-black/20 text-xs font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-4 px-6">Timestamp</th>
                  <th className="py-4 px-6">Agent Workload</th>
                  <th className="py-4 px-6">Target Capability (Tool)</th>
                  <th className="py-4 px-6">Decision</th>
                  <th className="py-4 px-6">Gateway Reason</th>
                  <th className="py-4 px-6">UUID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-panel-border text-sm">
                {filteredLogs.map((log) => {
                  const isAllowed = log.decision.toLowerCase() === "allow";
                  return (
                    <tr key={log.id} className="hover:bg-white/[0.01] transition-all">
                      {/* Timestamp */}
                      <td className="py-4 px-6 text-gray-400 whitespace-nowrap">
                        <span className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-500" />
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </td>

                      {/* Agent */}
                      <td className="py-4 px-6 font-bold text-white whitespace-nowrap">
                        {log.agent_id}
                      </td>

                      {/* Tool */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <code className="text-xs font-semibold px-2 py-1 bg-white/5 rounded border border-white/5 text-gateway-secondary">
                          {log.tool_name}
                        </code>
                      </td>

                      {/* Decision Badge */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold uppercase tracking-wider ${
                          isAllowed
                            ? "bg-gateway-success/10 text-gateway-success border-gateway-success/20"
                            : "bg-gateway-danger/10 text-gateway-danger border-gateway-danger/20"
                        }`}>
                          {isAllowed ? (
                            <ShieldCheck className="w-3.5 h-3.5" />
                          ) : (
                            <ShieldAlert className="w-3.5 h-3.5" />
                          )}
                          {log.decision}
                        </span>
                      </td>

                      {/* Reason */}
                      <td className="py-4 px-6 whitespace-normal max-w-xs font-mono text-xs text-gray-300">
                        {log.reason}
                      </td>

                      {/* ID */}
                      <td className="py-4 px-6 font-mono text-[10px] text-gray-600 whitespace-nowrap">
                        {log.id}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
