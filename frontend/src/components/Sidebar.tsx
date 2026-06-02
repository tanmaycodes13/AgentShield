"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Wrench, 
  FileSpreadsheet, 
  ShieldAlert 
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Agents", href: "/agents", icon: Users },
    { name: "Tools", href: "/tools", icon: Wrench },
    { name: "Audit Logs", href: "/audit-logs", icon: FileSpreadsheet },
  ];

  return (
    <aside className="w-64 bg-panel-card border-r border-panel-border flex flex-col h-screen sticky top-0">
      {/* Title / Brand Header */}
      <div className="p-6 border-b border-panel-border flex items-center gap-3">
        <div className="bg-gateway-primary/10 p-2 rounded-lg border border-gateway-primary/30">
          <ShieldAlert className="w-6 h-6 text-gateway-primary" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-wider text-white">AGENT</h1>
          <p className="text-xs text-gateway-secondary font-semibold uppercase tracking-widest">Gateway Control</p>
        </div>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group font-medium text-sm ${
                isActive
                  ? "bg-gateway-primary/10 text-white border-l-4 border-gateway-primary pl-3 shadow-md"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-colors duration-200 ${
                  isActive ? "text-gateway-primary" : "text-gray-400 group-hover:text-white"
                }`}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Control plane status */}
      <div className="p-4 border-t border-panel-border bg-black/20">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500 font-medium">Control Plane</span>
          <span className="flex items-center gap-1.5 text-gateway-success font-semibold">
            <span className="h-2 w-2 rounded-full bg-gateway-success animate-pulse" />
            Online
          </span>
        </div>
      </div>
    </aside>
  );
}
