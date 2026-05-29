"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { 
  Terminal, 
  Code2, 
  CheckCircle2, 
  ArrowRight, 
  Lock, 
  Layers, 
  Clock, 
  CreditCard, 
  MessageSquare, 
  FolderGit, 
  Building2, 
  ExternalLink, 
  ShieldCheck, 
  Eye, 
  RefreshCw, 
  FileCode2, 
  DollarSign, 
  TrendingUp, 
  ChevronRight 
} from "lucide-react";

export default function Home() {
  const { isLoaded, userId } = useAuth();
  
  // Terminal Dashboard Simulator states
  const [activeTab, setActiveTab] = useState<"scope" | "feedback" | "escrow">("scope");
  const [simulatedStatus, setSimulatedStatus] = useState<"idle" | "running" | "success">("success");

  const runCommand = (tab: "scope" | "feedback" | "escrow") => {
    setSimulatedStatus("running");
    setActiveTab(tab);
    setTimeout(() => {
      setSimulatedStatus("success");
    }, 450);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-zinc-800 selection:text-zinc-200 relative overflow-hidden font-sans antialiased">
      
      {/* Exquisite platinum glowing gradient centered at top to wowed user at first glance */}
      <div className="absolute -top-[30%] left-[20%] right-[20%] h-125 w-[60%] bg-linear-to-b from-zinc-800/15 to-transparent rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="absolute top-[20%] -right-[10%] h-100 w-100 bg-linear-to-br from-zinc-700/5 to-transparent rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Modern micro-opacity monochrome dot grid */}
      <div className="absolute inset-0 bg-grid-minimal-dark pointer-events-none opacity-100 -z-10" />

      {/* Flat Elegant Header */}
      <header className="sticky top-0 z-50 border-b border-zinc-900 bg-[#09090b]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          
          {/* Pristine Monochrome Logo Block */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <svg width="32" height="32" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="group-hover:scale-105 transition-transform duration-300">
                <rect width="40" height="40" rx="6" fill="#18181b" className="stroke stroke-zinc-800" strokeWidth="1" />
                <path d="M12 12H28V28H12V12Z" stroke="#ffffff" strokeWidth="2" />
                <line x1="20" y1="12" x2="20" y2="28" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="12" y1="20" x2="28" y2="20" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-white font-mono">DEVHUB</span>
              <span className="text-[8px] text-zinc-500 font-mono tracking-widest uppercase mt-0.5">solo_command_center</span>
            </div>
          </Link>

          {/* Crisp Grayscale Navigation Bar */}
          <div className="flex items-center space-x-6">
            <Link
              href="/marketplace"
              className="text-xs text-zinc-400 hover:text-white transition-colors font-medium font-mono"
            >
              /marketplace
            </Link>
            
            {isLoaded ? (
              userId ? (
                <>
                  <Link
                    href="/orders"
                    className="text-xs text-zinc-400 hover:text-white transition-colors font-medium font-mono"
                  >
                    /my-orders
                  </Link>
                  <Link
                    href="/seller/dashboard"
                    className="px-3.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-black rounded font-bold text-xs transition-all duration-300 font-mono"
                  >
                    /dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/sign-in"
                    className="px-3 py-1.5 border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded text-xs font-semibold transition-all duration-300 font-mono"
                  >
                    /login
                  </Link>
                  <Link
                    href="/sign-up"
                    className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-black rounded text-xs font-bold transition-all duration-300 font-mono"
                  >
                    /register
                  </Link>
                </>
              )
            ) : (
              <span className="w-3 h-3 rounded-full border border-zinc-800 border-t-white animate-spin" />
            )}
          </div>
        </div>
      </header>

      {/* Elite Split-Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-20 relative">
        <div className="text-center max-w-3xl mx-auto space-y-6 mb-16">
          <div className="inline-flex items-center space-x-2 border border-zinc-800 bg-zinc-950/80 px-3.5 py-1 rounded-full shadow-inner">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
            <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-widest">COMMAND ENGINE ACTIVE</span>
          </div>

          <h1 className="text-4xl sm:text-7xl font-bold tracking-tighter leading-none text-white">
            The Elite Cockpit <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-linear-to-b from-white via-zinc-200 to-zinc-500 font-extrabold">
              For Solo Developers.
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed font-mono">
            DevHub automates scope adjustments, compiles interactive staging feedback, and secures Stripe billing escrows. Zero manual friction. All code.
          </p>

          <div className="flex gap-4 justify-center pt-2">
            <Link
              href="/seller/dashboard"
              className="px-5 py-3 bg-zinc-100 hover:bg-zinc-200 text-black rounded font-bold text-xs shadow-sm transition-all duration-300 font-mono flex items-center gap-2"
            >
              /init_dashboard <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/marketplace"
              className="px-5 py-3 border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded font-bold text-xs transition-all duration-300 font-mono"
            >
              /browse_marketplace
            </Link>
          </div>
        </div>

        {/* Dynamic CLI Cockpit & Staging Workspace (Completely unique visual layout) */}
        <div className="max-w-5xl mx-auto bg-zinc-950 border border-zinc-900 rounded-xl overflow-hidden shadow-2xl mt-12">
          
          {/* Header Panel */}
          <div className="bg-[#0e0e11] border-b border-zinc-900 px-4 py-3 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-zinc-800" />
              <span className="w-3 h-3 rounded-full bg-zinc-800" />
              <span className="w-3 h-3 rounded-full bg-zinc-800" />
              <span className="text-[10px] text-zinc-500 font-mono pl-2 font-semibold">sandbox_environment // devhub-staging-cockpit</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[9px] text-green-500 font-mono uppercase font-bold">online</span>
            </div>
          </div>

          {/* Grid Layout (Terminal Console Left, Visual Sandbox Right) */}
          <div className="grid md:grid-cols-12 min-h-115">
            
            {/* Left Column: Command CLI Terminal Console */}
            <div className="md:col-span-5 bg-[#0b0b0d] p-6 border-r border-zinc-900 flex flex-col justify-between font-mono">
              <div className="space-y-6">
                <div>
                  <span className="text-[9px] text-zinc-500 uppercase tracking-wider block font-bold">CLI Command Shell</span>
                  <div className="flex gap-2.5 flex-wrap mt-3">
                    <button
                      onClick={() => runCommand("scope")}
                      className={`px-3 py-1.5 border rounded text-[10px] uppercase font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                        activeTab === "scope"
                          ? "bg-zinc-100 text-black border-white"
                          : "bg-zinc-950 text-zinc-400 border-zinc-850 hover:border-zinc-700 hover:text-white"
                      }`}
                    >
                      <Terminal className="h-3 w-3 inline mr-1" /> scope --analyze
                    </button>
                    <button
                      onClick={() => runCommand("feedback")}
                      className={`px-3 py-1.5 border rounded text-[10px] uppercase font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                        activeTab === "feedback"
                          ? "bg-zinc-100 text-black border-white"
                          : "bg-zinc-950 text-zinc-400 border-zinc-850 hover:border-zinc-700 hover:text-white"
                      }`}
                    >
                      <Layers className="h-3 w-3 inline mr-1" /> feedback --pin
                    </button>
                    <button
                      onClick={() => runCommand("escrow")}
                      className={`px-3 py-1.5 border rounded text-[10px] uppercase font-bold tracking-wide transition-all duration-300 cursor-pointer ${
                        activeTab === "escrow"
                          ? "bg-zinc-100 text-black border-white"
                          : "bg-zinc-950 text-zinc-400 border-zinc-850 hover:border-zinc-700 hover:text-white"
                      }`}
                    >
                      <Lock className="h-3 w-3 inline mr-1" /> escrow --settle
                    </button>
                  </div>
                </div>

                <div className="bg-black/50 border border-zinc-900 rounded-lg p-4 text-xs space-y-3 h-60 overflow-y-auto">
                  <div className="flex items-center text-zinc-400">
                    <span className="text-zinc-600 mr-2">$</span>
                    <span>devhub {activeTab === "scope" ? "scope --analyze" : activeTab === "feedback" ? "feedback --pin" : "escrow --settle"}</span>
                  </div>

                  {simulatedStatus === "running" ? (
                    <div className="flex items-center space-x-2 text-zinc-500 py-4 animate-pulse">
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Running terminal compilation analysis...</span>
                    </div>
                  ) : activeTab === "scope" ? (
                    <div className="space-y-2 text-zinc-400 leading-relaxed text-[11px]">
                      <p className="text-zinc-500">&gt; Loading inbound scope proposal...</p>
                      <p className="text-zinc-300 font-bold">&gt; Found shift: Add Auth0 integration credentials.</p>
                      <p className="text-zinc-300">&gt; Files impacted: [1] src/app/api/auth/route.ts</p>
                      <p className="text-zinc-300">&gt; Calculated delta: +4.0 coding hours</p>
                      <p className="text-green-500 font-bold">&gt; Price adjustment: +$320.00 USD securely mapped.</p>
                      <p className="text-zinc-500">&gt; Awaiting developer commit approval.</p>
                    </div>
                  ) : activeTab === "feedback" ? (
                    <div className="space-y-2 text-zinc-400 leading-relaxed text-[11px]">
                      <p className="text-zinc-500">&gt; Listening for coordinates on staging page...</p>
                      <p className="text-zinc-300 font-bold">&gt; Pinned event logged at viewport [375px]</p>
                      <p className="text-zinc-300">&gt; Selector matched: #checkout-header-logo</p>
                      <p className="text-zinc-300">&gt; Priority calculated: HIGH_PRIORITY_BUG</p>
                      <p className="text-green-500 font-bold">&gt; Kanban card successfully created: ticket #DEV-842</p>
                      <p className="text-zinc-500">&gt; Push notification dispatched to developer.</p>
                    </div>
                  ) : (
                    <div className="space-y-2 text-zinc-400 leading-relaxed text-[11px]">
                      <p className="text-zinc-500">&gt; Checking project delivery gates...</p>
                      <p className="text-zinc-300 font-bold">&gt; Verified: Phase 1 source code archive loaded.</p>
                      <p className="text-zinc-300">&gt; Payout status: ESCROW_FUNDS_LOCKED ($1,200.00)</p>
                      <p className="text-zinc-300">&gt; Auto-releasing assets post payment confirmation...</p>
                      <p className="text-green-500 font-bold">&gt; Stripe deposit confirmed! Payout settled successfully.</p>
                      <p className="text-zinc-500">&gt; Secure Git repo archive link released to client portal.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-zinc-900 pt-4 flex items-center justify-between text-[10px] text-zinc-500">
                <span>Task status code: 0</span>
                <span>Active thread: devhub_runtime</span>
              </div>
            </div>

            {/* Right Column: High-Fidelity Visual Staging Environment Workspace */}
            <div className="md:col-span-7 bg-[#070708] p-6 sm:p-8 flex flex-col justify-center">
              
              {activeTab === "scope" ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-mono border-b border-zinc-900 pb-3">
                    <span className="text-zinc-400 font-bold">IDE FILE DIFF // /src/app/api/auth/route.ts</span>
                    <span className="px-2 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-400 rounded">GIT REVISION</span>
                  </div>

                  <div className="bg-black/60 rounded-lg p-4 font-mono text-[10px] leading-relaxed border border-zinc-900 h-55 overflow-y-auto">
                    <div className="text-zinc-600">{"01  import { NextRequest } from \"next/server\";"}</div>
                    <div className="text-zinc-600">{"02  import { auth0 } from \"@/lib/auth0\";"}</div>
                    <div className="text-zinc-600">{"03  "}</div>
                    <div className="bg-red-950/20 text-red-500 px-1 border-l-2 border-red-500">{"-   export const GET = () => { return new Response(\"standard-auth\"); };"}</div>
                    <div className="bg-green-950/30 text-green-400 px-1 border-l-2 border-green-500">{"+   export const GET = auth0.handleAuth({"}</div>
                    <div className="bg-green-950/30 text-green-400 px-1 border-l-2 border-green-500">{"+     callbackUrl: \"/dashboard\","}</div>
                    <div className="bg-green-950/30 text-green-400 px-1 border-l-2 border-green-500">{"+     scope: \"openid profile email\","}</div>
                    <div className="bg-green-950/30 text-green-400 px-1 border-l-2 border-green-500">{"+     pricingShift: 320.00 // mapped to Stripe transaction #TX-489"}</div>
                    <div className="bg-green-950/30 text-green-400 px-1 border-l-2 border-green-500">{"+   });"}</div>
                    <div className="text-zinc-600">{"09  "}</div>
                    <div className="text-zinc-650">{"10  // Automatically verified by devhub scope engine"}</div>
                  </div>

                  <div className="flex items-center justify-between bg-zinc-900/40 border border-zinc-900 p-3 rounded-lg text-xs">
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="h-4 w-4 text-zinc-400" />
                      <span className="text-zinc-300 font-mono font-medium">Automatic Scope approved. Contract updated.</span>
                    </div>
                    <span className="font-bold font-mono text-white">+$320.00</span>
                  </div>
                </div>
              ) : activeTab === "feedback" ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-mono border-b border-zinc-900 pb-3">
                    <span className="text-zinc-400 font-bold">CLIENT PORTAL STAGING VIEW // viewport: 375px</span>
                    <span className="px-2 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-400 rounded">FEEDBACK LOOP</span>
                  </div>

                  {/* Visual Page Preview */}
                  <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-4 h-55 flex flex-col justify-between relative overflow-hidden">
                    
                    {/* Mock staging top bar */}
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                      <span className="text-[8px] font-mono text-zinc-500">Staging URL: beta.client-portal.dev/checkout</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                    </div>

                    {/* Target element preview */}
                    <div className="my-auto text-center relative py-6">
                      <div className="inline-block border border-dashed border-zinc-700 p-3 rounded bg-zinc-950/50 relative">
                        <span className="text-[10px] text-zinc-400 block font-mono">#checkout-header-logo</span>
                        <span className="text-[9px] text-zinc-600 block font-mono mt-0.5">Asset: logo.svg [height: 12px]</span>
                        
                        {/* Pinned Indicator Target */}
                        <div className="absolute -top-2 -right-2 flex items-center justify-center">
                          <span className="absolute inline-flex h-4 w-4 rounded-full bg-white opacity-45 animate-ping" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white border border-black" />
                        </div>
                      </div>
                      <p className="text-[10px] text-zinc-400 font-mono mt-4 font-bold text-center">"Logo cuts off on checkout mobile widths!"</p>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-zinc-800 text-[8px] font-mono text-zinc-500">
                      <span>Coordinates: x: 184, y: 32</span>
                      <span>Target: Client Portal Annotation</span>
                    </div>
                  </div>

                  {/* Output ticket card details */}
                  <div className="bg-zinc-900/40 border border-zinc-900 p-3 rounded-lg flex items-center justify-between text-xs font-mono">
                    <span className="text-zinc-400 font-bold">K ANBAN CARD CREATED</span>
                    <span className="text-white bg-zinc-800 px-2 py-0.5 rounded text-[10px]">#DEV-842 // TO DO</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-[10px] font-mono border-b border-zinc-900 pb-3">
                    <span className="text-zinc-400 font-bold">STRIPE PAYMENT AUDIT LEDGER</span>
                    <span className="px-2 py-0.5 border border-zinc-800 bg-zinc-900 text-zinc-400 rounded">ESCROW ESCAPEMENT</span>
                  </div>

                  <div className="bg-zinc-900 rounded-lg border border-zinc-800 p-5 h-55 flex flex-col justify-between font-mono">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[8px] text-zinc-500 uppercase block font-bold">TRANSACTION CERTIFICATE</span>
                        <span className="text-sm text-white font-bold block mt-1">Acme Corp // Phase 1 Delivery</span>
                      </div>
                      <div className="bg-white/10 text-white border border-zinc-800 px-2.5 py-1 rounded text-[9px] font-bold">
                        ESCROW SETTLED
                      </div>
                    </div>

                    <div className="space-y-2 py-4 border-t border-b border-zinc-800/60 my-2">
                      <div className="flex justify-between text-[10px]">
                        <span className="text-zinc-500">Gross Milestone payout:</span>
                        <span className="text-zinc-300 font-bold">$1,200.00 USD</span>
                      </div>
                      <div className="flex justify-between text-[10px]">
                        <span className="text-zinc-500">DevHub processing fee:</span>
                        <span className="text-zinc-500">$0.00 USD</span>
                      </div>
                      <div className="flex justify-between text-[10px] border-t border-dashed border-zinc-800 pt-1">
                        <span className="text-zinc-400 font-bold">Net Deposit:</span>
                        <span className="text-green-400 font-bold">$1,200.00 USD</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[8px] text-zinc-500">
                      <span>Gateway: Stripe Connect Verified</span>
                      <span>Asset Lock: Released to Client Portal</span>
                    </div>
                  </div>

                  <div className="bg-zinc-900/40 border border-zinc-900 p-3 rounded-lg flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <ShieldCheck className="h-4 w-4 text-zinc-400" />
                      <span className="text-zinc-300 font-mono">Secure repository unlock code dispatched.</span>
                    </div>
                    <span className="font-bold font-mono text-zinc-400 text-[10px]">CODE RELEASED</span>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </section>

      {/* Unique Freelance Workflow Architecture Timeline */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-zinc-900 bg-black/20 relative">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-2">
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">01 // AUTOMATED FREELANCE PROTOCOL</span>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">The Modern Project Lifecyle</h2>
          <p className="text-zinc-400 max-w-sm mx-auto text-xs leading-relaxed font-mono">
            Replace back-and-forth client negotiations with an integrated, code-driven delivery architecture.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto relative">
          
          {/* Phase 01 */}
          <div className="bg-zinc-950/60 border border-zinc-900 hover:border-zinc-800 rounded-xl p-6 transition-all duration-300 space-y-4">
            <div className="w-10 h-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <FileCode2 className="h-5 w-5 text-zinc-300" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-zinc-500 block font-bold">PHASE 01</span>
              <h3 className="font-bold text-sm text-white font-mono uppercase mt-1">Automatic Scope Proposals</h3>
            </div>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              Clients request adjustments directly in their dashboard portal. The DevHub code compiler auto-calculates hours, outlines files modified, and generates a dynamic budget ledger shift.
            </p>
            <div className="border-t border-zinc-900 pt-3 flex justify-between items-center text-[9px] font-mono text-zinc-500 font-semibold">
              <span>Escrow mapping</span>
              <span>Enabled ✓</span>
            </div>
          </div>

          {/* Phase 02 */}
          <div className="bg-zinc-950/60 border border-zinc-900 hover:border-zinc-800 rounded-xl p-6 transition-all duration-300 space-y-4">
            <div className="w-10 h-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <Layers className="h-5 w-5 text-zinc-300" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-zinc-500 block font-bold">PHASE 02</span>
              <h3 className="font-bold text-sm text-white font-mono uppercase mt-1">Collaborative Annotations</h3>
            </div>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              No more vague phone calls. Clients pin feedback directly on the live website staging coordinates, translating pixel-perfect targets into backlog Kanban tasks in your task dashboard.
            </p>
            <div className="border-t border-zinc-900 pt-3 flex justify-between items-center text-[9px] font-mono text-zinc-500 font-semibold">
              <span>Coordinate locator</span>
              <span>Active ✓</span>
            </div>
          </div>

          {/* Phase 03 */}
          <div className="bg-zinc-950/60 border border-zinc-900 hover:border-zinc-800 rounded-xl p-6 transition-all duration-300 space-y-4">
            <div className="w-10 h-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <Lock className="h-5 w-5 text-zinc-300" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-zinc-500 block font-bold">PHASE 03</span>
              <h3 className="font-bold text-sm text-white font-mono uppercase mt-1">Stripe Milestone Gate</h3>
            </div>
            <p className="text-xs text-zinc-400 font-mono leading-relaxed">
              Connect deliverables directly to pay outs. Upload raw codebase ZIP archives or Git credentials to the DevHub safe; assets unlock and release instantly to the client the second Stripe clears milestones.
            </p>
            <div className="border-t border-zinc-900 pt-3 flex justify-between items-center text-[9px] font-mono text-zinc-500 font-semibold">
              <span>Stripe Escrow standard</span>
              <span>Secured ✓</span>
            </div>
          </div>

        </div>
      </section>

      {/* Immersive Dark-Mode Stripe Escrow Ledger & Analytics (Completely replaces sliding calculator) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-6 sm:p-8 shadow-xl">
          <div className="text-center mb-8 space-y-2">
            <div className="inline-flex items-center space-x-1.5 border border-zinc-800 bg-[#0e0e11] px-3 py-0.5 rounded font-mono text-[9px] text-zinc-400">
              <CreditCard className="h-3 w-3 inline" />
              <span>ACTIVE LEDGER AUDIT</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-mono">DevHub Live Escrow Holdings</h3>
            <p className="text-zinc-500 text-xs font-mono">Actual freelance contracts secured and administrative overhead automation statistics.</p>
          </div>

          <div className="grid md:grid-cols-12 gap-8 items-center font-mono">
            
            {/* Left Column: Ledger Holdings */}
            <div className="md:col-span-7 space-y-4">
              <span className="text-[9px] text-zinc-500 uppercase tracking-wider block font-bold">Active Contract Streams</span>
              
              <div className="space-y-3">
                {/* Ledger Item 1 */}
                <div className="bg-black/40 border border-zinc-900 rounded-lg p-3.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-white block">Acme Enterprise // Multi-Tenant SaaS</span>
                    <span className="text-[9px] text-zinc-500 block mt-0.5">Milestone 2: tRPC Routes & Schema</span>
                  </div>
                  <div className="text-right">
                    <span className="text-green-400 font-bold block">$1,200.00</span>
                    <span className="text-[8px] text-zinc-400 font-semibold uppercase bg-zinc-900 border border-zinc-850 px-1.5 py-0.2 rounded block mt-1">LOCKED IN ESCROW</span>
                  </div>
                </div>

                {/* Ledger Item 2 */}
                <div className="bg-black/40 border border-zinc-900 rounded-lg p-3.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-white block">BetaLabs Inc // Next.js Copywriter</span>
                    <span className="text-[9px] text-zinc-500 block mt-0.5">Milestone 1: Custom Auth0 OAuth</span>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-300 font-bold block">$800.00</span>
                    <span className="text-[8px] text-zinc-500 font-semibold uppercase bg-zinc-900 border border-zinc-900 px-1.5 py-0.2 rounded block mt-1">PENDING SIGN-OFF</span>
                  </div>
                </div>

                {/* Ledger Item 3 */}
                <div className="bg-black/40 border border-zinc-900 rounded-lg p-3.5 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold text-white block">Delta Platform // Tailwind Redesign</span>
                    <span className="text-[9px] text-zinc-500 block mt-0.5">Milestone 3: UI Assets & Iconsets</span>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-500 font-bold block">$1,500.00</span>
                    <span className="text-[8px] text-zinc-600 font-semibold uppercase bg-black border border-zinc-900 px-1.5 py-0.2 rounded block mt-1">WAITING DEPOSIT</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Dynamic Value Ledger Statistics */}
            <div className="md:col-span-5 bg-[#0b0b0d] border border-zinc-900 rounded-lg p-5 space-y-4">
              <span className="text-[9px] text-zinc-500 uppercase tracking-wider block font-bold">Ledger Balance Sheet</span>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-zinc-900 pb-2.5">
                  <div>
                    <span className="text-[9px] text-zinc-500 block">TOTAL SECURED ESCROW:</span>
                    <span className="text-sm text-white font-bold block mt-0.5">Contract reserve assets</span>
                  </div>
                  <span className="text-xl font-bold text-green-400">$2,000.00</span>
                </div>

                <div className="flex justify-between items-center border-b border-zinc-900 pb-2.5">
                  <div>
                    <span className="text-[9px] text-zinc-500 block">COMPLETED DISPATCHES:</span>
                    <span className="text-sm text-white font-bold block mt-0.5">Automated payouts</span>
                  </div>
                  <span className="text-xl font-bold text-white">14 times</span>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-zinc-500 block">RECLAIMED BILLABLE TIME:</span>
                    <span className="text-sm text-white font-bold block mt-0.5">Admin hours saved / month</span>
                  </div>
                  <span className="text-xl font-bold text-zinc-300">24 hrs</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Categories Horizontal Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative border-t border-zinc-900 bg-black/10">
        <h2 className="text-2xl font-bold text-white text-center mb-10 tracking-tight font-mono uppercase text-xs tracking-widest text-zinc-500">Popular Marketplace Templates</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto font-mono">
          {[
            { name: "Landing Pages", count: "500+", path: "landing-pages" },
            { name: "E-commerce", count: "300+", path: "e-commerce" },
            { name: "SaaS Command Deck", count: "200+", path: "saas" },
            { name: "Developer Portfolios", count: "400+", path: "portfolios" },
          ].map((category) => (
            <Link
              key={category.name}
              href={`/marketplace?category=${encodeURIComponent(category.name)}`}
              className="bg-zinc-950 rounded-lg p-5 border border-zinc-900 hover:border-zinc-700 shadow-sm transition-all duration-300 text-center block cursor-pointer group"
            >
              <div className="w-8 h-8 rounded border border-zinc-800 bg-[#0e0e11] flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform duration-300">
                <Code2 className="h-4 w-4 text-zinc-400 group-hover:text-white" />
              </div>
              <h3 className="font-bold text-xs text-white group-hover:text-white transition-colors">{category.name}</h3>
              <p className="text-zinc-500 text-[9px] mt-1 font-semibold">
                /{category.count}_listings
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Action CTA */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative text-center">
        <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-8 sm:p-12 space-y-6 shadow-xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-mono">
            /initiate_command_center
          </h2>
          <p className="text-zinc-400 text-xs max-w-md mx-auto leading-relaxed font-mono">
            Join independent software developers running secure Stripe escrows, automated scope updates, and staging feedback corridors on DevHub.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2 font-mono">
            <Link
              href="/marketplace"
              className="px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-black rounded text-xs font-bold transition-all duration-300 shadow-sm w-full sm:w-auto cursor-pointer"
            >
              /browse_marketplace
            </Link>
            <Link
              href="/seller/dashboard"
              className="px-6 py-3 border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded text-xs font-bold transition-all duration-300 w-full sm:w-auto cursor-pointer"
            >
              /become_seller
            </Link>
          </div>
        </div>
      </section>

      {/* Custom Flat Footer */}
      <footer className="border-t border-zinc-900 bg-black/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row justify-between items-center gap-6 font-mono">
          <div className="flex items-center space-x-3">
            <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="40" rx="6" fill="#18181b" />
              <path d="M12 12H28V28H12V12Z" stroke="#ffffff" strokeWidth="2" />
            </svg>
            <span className="text-[9px] text-zinc-500 font-semibold">© {new Date().getFullYear()} devhub_ command_deck // built for solo independent software developers.</span>
          </div>
          <div className="flex space-x-6 text-[10px] text-zinc-500 font-semibold">
            <a href="#" className="hover:text-white transition-colors">/docs</a>
            <a href="#" className="hover:text-white transition-colors">/client-portal</a>
            <a href="#" className="hover:text-white transition-colors">/escrow-standard</a>
          </div>
        </div>
      </footer>

    </div>
  );
}
