"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Lock, Shield } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function PortalLoginPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [clientInfo, setClientInfo] = useState<{
    name: string;
    company: string | null;
    primaryColor: string;
    logoUrl: string | null;
    developerName: string;
    requiresPassword: boolean;
  } | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(true);

  // Fetch client info on mount
  useState(() => {
    fetch(`/api/portal/${slug}/info`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          toast.error(data.error);
        } else {
          setClientInfo(data);
          // If no password required, auto-login
          if (!data.requiresPassword) {
            handleLogin();
          }
        }
      })
      .catch(() => {
        toast.error("Failed to load portal information");
      })
      .finally(() => {
        setIsLoadingInfo(false);
      });
  });

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsLoading(true);

    try {
      const res = await fetch(`/api/portal/${slug}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();

      if (data.success) {
        // Store session
        sessionStorage.setItem(
          `portal_${slug}`,
          JSON.stringify({
            client: data.client,
            token: data.token,
          }),
        );

        toast.success("Welcome to your portal!");
        router.push(`/portal/${slug}/dashboard`);
      } else {
        toast.error(data.error || "Invalid password");
      }
    } catch {
      toast.error("Authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!clientInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="py-10 text-center">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Portal Not Found</h2>
            <p className="text-muted-foreground">
              This client portal does not exist or has been disabled.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: `linear-gradient(135deg, ${clientInfo.primaryColor}10, ${clientInfo.primaryColor}05)`,
      }}
    >
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {clientInfo.logoUrl ? (
            <img
              src={clientInfo.logoUrl}
              alt={clientInfo.name}
              className="h-12 w-auto mx-auto mb-4"
            />
          ) : (
            <div
              className="h-12 w-12 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-xl font-bold"
              style={{ backgroundColor: clientInfo.primaryColor }}
            >
              {clientInfo.name.charAt(0)}
            </div>
          )}
          <CardTitle>Welcome, {clientInfo.name}</CardTitle>
          <CardDescription>
            {clientInfo.company && (
              <span className="block">{clientInfo.company}</span>
            )}
            Access your projects, invoices, and messages
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clientInfo.requiresPassword ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Portal Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                style={{ backgroundColor: clientInfo.primaryColor }}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Access Portal
              </Button>
            </form>
          ) : (
            <Button
              onClick={() => handleLogin()}
              className="w-full"
              disabled={isLoading}
              style={{ backgroundColor: clientInfo.primaryColor }}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enter Portal
            </Button>
          )}

          <p className="text-xs text-center text-muted-foreground mt-6">
            Powered by DevHub • {clientInfo.developerName}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
