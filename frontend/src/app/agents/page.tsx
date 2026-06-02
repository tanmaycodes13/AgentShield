"use client";

import { useEffect, useState } from "react";
import { Users, UserPlus, Shield, User, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Agent } from "@/app/types";

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [agentId, setAgentId] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("readonly");

  // Notifications
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

  const fetchAgents = async () => {
    try {
      const res = await fetch(`${API_URL}/agents`);
      if (res.ok) {
        const data = await res.json();
        setAgents(data);
      }
    } catch (error) {
      console.error("Error fetching agents:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!agentId.trim() || !name.trim()) {
      setErrorMsg("All fields are required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/agents`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: agentId.trim().toLowerCase(),
          name: name.trim(),
          role: role
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMsg(`Agent '${data.name}' registered successfully.`);
        setAgentId("");
        setName("");
        setRole("readonly");
        fetchAgents(); // Refresh list
      } else {
        setErrorMsg(data.detail || "Failed to register agent.");
      }
    } catch (error) {
      setErrorMsg("Network error: Could not reach the Gateway backend.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">Agent Registry</h2>
        <p className="text-gray-400 mt-1">Register and oversee authorized AI workloads and their system roles.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Create Agent Form */}
        <div className="bg-panel-card border border-panel-border rounded-2xl p-6 h-fit space-y-6">
          <div className="flex items-center gap-3 border-b border-panel-border pb-4">
            <div className="p-2 bg-gateway-primary/10 rounded-lg text-gateway-primary">
              <UserPlus className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">Register New Agent</h3>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMsg && (
              <div className="bg-gateway-danger/10 border border-gateway-danger/30 rounded-xl p-4 flex items-start gap-3 text-sm text-gateway-danger">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="bg-gateway-success/10 border border-gateway-success/30 rounded-xl p-4 flex items-start gap-3 text-sm text-gateway-success">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="agent-id" className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Agent ID (Unique Slug)
              </label>
              <input
                id="agent-id"
                type="text"
                placeholder="e.g. review-agent"
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                className="w-full bg-black/30 border border-panel-border focus:border-gateway-primary/80 focus:ring-1 focus:ring-gateway-primary outline-none px-4 py-3 rounded-xl text-white text-sm transition-all placeholder:text-gray-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="agent-name" className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Agent Name
              </label>
              <input
                id="agent-name"
                type="text"
                placeholder="e.g. GitHub Review Agent"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/30 border border-panel-border focus:border-gateway-primary/80 focus:ring-1 focus:ring-gateway-primary outline-none px-4 py-3 rounded-xl text-white text-sm transition-all placeholder:text-gray-600"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="agent-role" className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Access Role
              </label>
              <select
                id="agent-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-black/30 border border-panel-border focus:border-gateway-primary/80 focus:ring-1 focus:ring-gateway-primary outline-none px-4 py-3 rounded-xl text-white text-sm transition-all cursor-pointer"
              >
                <option value="readonly" className="bg-[#0b0f19]">readonly (Read github prs)</option>
                <option value="admin" className="bg-[#0b0f19]">admin (Full tools execution)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-gateway-primary hover:bg-gateway-primary/80 text-white font-semibold text-sm rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registering...
                </>
              ) : (
                "Register Workload"
              )}
            </button>
          </form>
        </div>

        {/* Right Side: List of Agents */}
        <div className="lg:col-span-2 bg-panel-card border border-panel-border rounded-2xl p-6 flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-panel-border pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gateway-secondary/10 rounded-lg text-gateway-secondary">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Registered Agents</h3>
                <p className="text-xs text-gray-400 mt-0.5">List of active identities authorized on the gateway.</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2 py-1 bg-white/5 border border-panel-border rounded-lg text-gateway-secondary">
              {agents.length} Workloads
            </span>
          </div>

          <div className="flex-grow overflow-y-auto max-h-[500px] pr-2 space-y-3">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-gateway-secondary animate-spin mb-3" />
                <span className="text-sm text-gray-400">Loading registry...</span>
              </div>
            ) : agents.length === 0 ? (
              <div className="text-center py-20 text-gray-500 text-sm">
                No agents registered yet. Use the registration form to create one.
              </div>
            ) : (
              agents.map((agent) => (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-4 bg-black/20 hover:bg-black/30 border border-panel-border hover:border-gray-800 rounded-xl transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-xl border border-panel-border text-gray-400">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">{agent.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-mono text-gray-500">{agent.id}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${
                      agent.role === "admin"
                        ? "bg-gateway-danger/10 text-gateway-danger border-gateway-danger/20"
                        : "bg-gateway-primary/10 text-gateway-primary border-gateway-primary/20"
                    }`}>
                      <Shield className="w-3.5 h-3.5" />
                      <span className="capitalize">{agent.role}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
