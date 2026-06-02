"use client";

import { useEffect, useState } from "react";
import { 
  Wrench, 
  Play, 
  ShieldCheck, 
  ShieldAlert, 
  Loader2, 
  Settings, 
  Copy, 
  Check, 
  AlertCircle 
} from "lucide-react";
import { Agent, Tool } from "@/app/types";

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  // Playground/Sandbox State
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [selectedToolName, setSelectedToolName] = useState("");
  const [argumentsJson, setArgumentsJson] = useState("{}");
  const [executing, setExecuting] = useState(false);
  const [execResult, setExecResult] = useState<any>(null);
  const [execDecision, setExecDecision] = useState<"allow" | "deny" | null>(null);
  const [execReason, setExecReason] = useState("");
  const [sandboxError, setSandboxError] = useState("");

  // UI Utilities
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

  const fetchData = async () => {
    try {
      const [resTools, resAgents] = await Promise.all([
        fetch(`${API_URL}/tools`),
        fetch(`${API_URL}/agents`),
      ]);

      if (resTools.ok) {
        const toolsData = await resTools.json();
        setTools(toolsData);
        if (toolsData.length > 0) setSelectedToolName(toolsData[0].name);
      }
      if (resAgents.ok) {
        const agentsData = await resAgents.json();
        setAgents(agentsData);
        if (agentsData.length > 0) setSelectedAgentId(agentsData[0].id);
      }
    } catch (error) {
      console.error("Error fetching tools page data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleRunSimulation = async () => {
    setExecuting(true);
    setExecResult(null);
    setExecDecision(null);
    setExecReason("");
    setSandboxError("");

    let parsedArgs = {};
    try {
      parsedArgs = JSON.parse(argumentsJson);
    } catch (e) {
      setSandboxError("Invalid JSON in tool arguments.");
      setExecuting(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/gateway/execute`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agent_id: selectedAgentId,
          tool_name: selectedToolName,
          arguments: parsedArgs,
        }),
      });

      const responseBody = await res.json();

      if (res.ok) {
        setExecDecision("allow");
        setExecReason("authorized");
        setExecResult(responseBody);
      } else {
        setExecDecision("deny");
        setExecReason(responseBody.detail?.reason || "unauthorized");
        setExecResult(responseBody.detail || responseBody);
      }
    } catch (error) {
      setSandboxError("Network error contacting gateway execution engine.");
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white">Capabilities & Gateway Sandbox</h2>
        <p className="text-gray-400 mt-1">Review registered tools capabilities, schemas, and simulate real-time executions.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24">
          <Loader2 className="w-10 h-10 text-gateway-primary animate-spin mb-4" />
          <p className="text-gray-400 text-sm">Loading tools registry and agent matrix...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Tools List (7 columns) */}
          <div className="lg:col-span-7 bg-panel-card border border-panel-border rounded-2xl p-6 space-y-6">
            <div className="flex items-center gap-3 border-b border-panel-border pb-4">
              <div className="p-2 bg-gateway-secondary/10 rounded-lg text-gateway-secondary">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Mocked Capabilities Registry</h3>
                <p className="text-xs text-gray-400 mt-0.5">Seeded mock tools available on the control plane.</p>
              </div>
            </div>

            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
              {tools.map((tool) => (
                <div 
                  key={tool.name}
                  className="bg-black/20 border border-panel-border rounded-xl p-5 hover:border-gray-800 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <code className="text-sm font-bold text-gateway-secondary bg-gateway-secondary/5 px-2.5 py-1 rounded-lg border border-gateway-secondary/20">
                        {tool.name}
                      </code>
                      <p className="text-sm text-gray-300 mt-3.5 leading-relaxed">{tool.description}</p>
                    </div>
                  </div>

                  <div className="bg-black/40 border border-panel-border/60 rounded-lg p-3 relative group">
                    <div className="flex justify-between items-center mb-1 text-[10px] uppercase font-bold tracking-wider text-gray-500">
                      <span>Mock Response Payload</span>
                      <button
                        onClick={() => handleCopy(JSON.stringify(tool.mock_response, null, 2), tool.name)}
                        className="hover:text-white transition-colors"
                      >
                        {copiedText === tool.name ? (
                          <Check className="w-3.5 h-3.5 text-gateway-success" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <pre className="text-xs font-mono text-gray-400 overflow-x-auto max-h-40">
                      {JSON.stringify(tool.mock_response, null, 2)}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Security Playground Sandbox (5 columns) */}
          <div className="lg:col-span-5 bg-panel-card border border-panel-border rounded-2xl p-6 h-fit space-y-6">
            <div className="flex items-center gap-3 border-b border-panel-border pb-4">
              <div className="p-2 bg-gateway-primary/10 rounded-lg text-gateway-primary">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Interactive Sandbox</h3>
                <p className="text-xs text-gray-400 mt-0.5">Test policy authorizations live in a safe simulation environment.</p>
              </div>
            </div>

            {agents.length === 0 ? (
              <div className="text-center py-12 text-sm text-gray-500">
                Register agents first on the Agents page to test permissions.
              </div>
            ) : (
              <div className="space-y-4">
                {/* Agent Selection */}
                <div className="space-y-1.5">
                  <label htmlFor="select-agent" className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Select Test Agent
                  </label>
                  <select
                    id="select-agent"
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="w-full bg-black/30 border border-panel-border focus:border-gateway-primary/85 focus:ring-1 focus:ring-gateway-primary outline-none px-4 py-3 rounded-xl text-white text-sm cursor-pointer"
                  >
                    {agents.map((a) => (
                      <option key={a.id} value={a.id} className="bg-[#0b0f19]">
                        {a.name} ({a.role})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Tool Selection */}
                <div className="space-y-1.5">
                  <label htmlFor="select-tool" className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Select Target Capability
                  </label>
                  <select
                    id="select-tool"
                    value={selectedToolName}
                    onChange={(e) => setSelectedToolName(e.target.value)}
                    className="w-full bg-black/30 border border-panel-border focus:border-gateway-primary/85 focus:ring-1 focus:ring-gateway-primary outline-none px-4 py-3 rounded-xl text-white text-sm cursor-pointer"
                  >
                    {tools.map((t) => (
                      <option key={t.name} value={t.name} className="bg-[#0b0f19]">
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Arguments JSON */}
                <div className="space-y-1.5">
                  <label htmlFor="arguments-input" className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Arguments (JSON Map)
                  </label>
                  <textarea
                    id="arguments-input"
                    value={argumentsJson}
                    onChange={(e) => setArgumentsJson(e.target.value)}
                    rows={3}
                    className="w-full bg-black/30 border border-panel-border focus:border-gateway-primary/85 focus:ring-1 focus:ring-gateway-primary outline-none px-4 py-3 rounded-xl text-white text-sm font-mono transition-all"
                  />
                </div>

                {sandboxError && (
                  <div className="bg-gateway-danger/10 border border-gateway-danger/30 rounded-xl p-3 flex items-start gap-2.5 text-xs text-gateway-danger">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{sandboxError}</span>
                  </div>
                )}

                {/* Action button */}
                <button
                  onClick={handleRunSimulation}
                  disabled={executing}
                  className="w-full py-3 bg-gateway-primary hover:bg-gateway-primary/85 text-white font-semibold text-sm rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100"
                >
                  {executing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Evaluating Gateway...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Trigger Tool Call
                    </>
                  )}
                </button>

                {/* Simulation Result */}
                {execDecision && (
                  <div className={`mt-6 border rounded-xl overflow-hidden ${
                    execDecision === "allow" 
                      ? "border-gateway-success/30 bg-gateway-success/5" 
                      : "border-gateway-danger/30 bg-gateway-danger/5"
                  }`}>
                    {/* Header bar */}
                    <div className={`px-4 py-3 flex items-center justify-between border-b ${
                      execDecision === "allow" 
                        ? "border-gateway-success/20 bg-gateway-success/10 text-gateway-success" 
                        : "border-gateway-danger/20 bg-gateway-danger/10 text-gateway-danger"
                    }`}>
                      <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider">
                        {execDecision === "allow" ? (
                          <>
                            <ShieldCheck className="w-5 h-5" />
                            <span>ALLOW</span>
                          </>
                        ) : (
                          <>
                            <ShieldAlert className="w-5 h-5" />
                            <span>DENY</span>
                          </>
                        )}
                      </div>
                      <span className="text-xs font-semibold px-2 py-0.5 bg-black/35 rounded border border-white/5 font-mono">
                        {execReason}
                      </span>
                    </div>

                    {/* Result Payload */}
                    <div className="p-4 relative">
                      <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider text-gray-500 mb-2">
                        <span>Gateway Output Payload</span>
                        <button
                          onClick={() => handleCopy(JSON.stringify(execResult, null, 2), "sandbox-result")}
                          className="hover:text-white transition-colors"
                        >
                          {copiedText === "sandbox-result" ? (
                            <Check className="w-3.5 h-3.5 text-gateway-success" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <pre className="text-xs font-mono text-gray-300 overflow-x-auto max-h-60 bg-black/40 border border-panel-border/60 p-3 rounded-lg">
                        {JSON.stringify(execResult, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
