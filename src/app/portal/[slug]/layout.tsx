"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Logo from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import {
  FileText,
  FolderKanban,
  Home,
  LogOut,
  MessageSquare,
  Receipt,
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

interface PortalClient {
  id: string;
  name: string;
  company: string | null;
  logoUrl: string | null;
  primaryColor: string;
  developerName: string;
}

interface PortalContextType {
  client: PortalClient | null;
  isAuthenticated: boolean;
  logout: () => void;
}

const PortalContext = createContext<PortalContextType>({
  client: null,
  isAuthenticated: false,
  logout: () => {},
});

export const usePortal = () => useContext(PortalContext);

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const slug = params.slug as string;

  const [client, setClient] = useState<PortalClient | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated via session storage
    const portalSession = sessionStorage.getItem(`portal_${slug}`);
    if (portalSession) {
      try {
        const sessionData = JSON.parse(portalSession);
        setClient(sessionData.client);
        setIsAuthenticated(true);
      } catch {
        sessionStorage.removeItem(`portal_${slug}`);
      }
    }
    setIsLoading(false);
  }, [slug]);

  const logout = () => {
    sessionStorage.removeItem(`portal_${slug}`);
    setIsAuthenticated(false);
    setClient(null);
    router.push(`/portal/${slug}`);
  };

  // Redirect to login if not authenticated (using useEffect to avoid setState during render)
  useEffect(() => {
    if (
      !isLoading &&
      !isAuthenticated &&
      !pathname.endsWith(`/portal/${slug}`)
    ) {
      router.push(`/portal/${slug}`);
    }
  }, [isLoading, isAuthenticated, pathname, slug, router]);

  // Show nothing while checking auth or redirecting
  if (
    isLoading ||
    (!isAuthenticated && !pathname.endsWith(`/portal/${slug}`))
  ) {
    return null;
  }

  const navigation = [
    { name: "Dashboard", href: `/portal/${slug}/dashboard`, icon: Home },
    { name: "Projects", href: `/portal/${slug}/projects`, icon: FolderKanban },
    { name: "Invoices", href: `/portal/${slug}/invoices`, icon: Receipt },
    { name: "Documents", href: `/portal/${slug}/documents`, icon: FileText },
    { name: "Messages", href: `/portal/${slug}/messages`, icon: MessageSquare },
  ];

  // Login page renders without sidebar
  if (pathname === `/portal/${slug}`) {
    return (
      <PortalContext.Provider value={{ client, isAuthenticated, logout }}>
        {children}
      </PortalContext.Provider>
    );
  }

  return (
    <PortalContext.Provider value={{ client, isAuthenticated, logout }}>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header
          className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur px-20"
          style={{ borderColor: client?.primaryColor || "#0066FF" }}
        >
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-4">
              {client?.logoUrl ? (
                <img
                  src={client.logoUrl}
                  alt={client.name}
                  className="h-8 w-auto"
                />
              ) : (
                <div style={{ width: 128, height: 32 }}>
                  <Logo size={128} />
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                Welcome, {client?.name}
              </span>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="container mx-auto max-w-7xl py-6 px-4 md:px-6 lg:px-8">
          {/* Navigation Tabs */}
          <nav className="flex gap-2 border-b pb-4 mb-6 overflow-x-auto">
            {navigation.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link key={item.name} href={item.href} title={item.name}>
                  <Button
                    aria-label={item.name}
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "gap-2",
                      isActive && "bg-primary text-primary-foreground",
                    )}
                    style={
                      isActive
                        ? { backgroundColor: client?.primaryColor || "#0066FF" }
                        : {}
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </nav>

          {/* Page Content */}
          {children}
        </div>

        {/* Footer */}
        <footer className="border-t py-6 mt-auto">
          <div className="text-center text-sm text-muted-foreground">
            <p>Powered by DevHub • {client?.developerName}</p>
          </div>
        </footer>
      </div>
    </PortalContext.Provider>
  );
}
