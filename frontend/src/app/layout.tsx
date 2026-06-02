import type { Metadata } from "next";
import Sidebar from "@/components/Sidebar";
import "@/app/styles/globals.css";

export const metadata: Metadata = {
  title: "Agent Gateway Security Console",
  description: "Istio for AI Agents - Access Control, Policies, and Audit Logging",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="flex min-h-screen text-gray-100 bg-[#080b11]">
        <Sidebar />
        <main className="flex-1 flex flex-col h-screen overflow-y-auto">
          {/* Top subtle glow panel */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gateway-primary/5 rounded-full blur-[120px] pointer-events-none -z-10" />
          <div className="absolute top-0 left-1/3 w-[300px] h-[300px] bg-gateway-secondary/5 rounded-full blur-[100px] pointer-events-none -z-10" />
          
          <div className="flex-1 p-8 md:p-10 max-w-7xl w-full mx-auto">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
