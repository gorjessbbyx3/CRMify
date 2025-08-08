import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import { Link } from "wouter";
import type { CrmSystem } from "@shared/schema";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const {
    data: crmSystems,
    isLoading: systemsLoading,
    error: systemsError
  } = useQuery<CrmSystem[]>({
    queryKey: ["/api/crm-systems"],
    enabled: isAuthenticated,
    retry: false,
  });

  const initTemplatesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/init-templates", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`${response.status}: ${await response.text()}`);
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Default templates have been initialized.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to initialize templates.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || systemsLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            <Skeleton className="h-12 w-64" />
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (systemsError && isUnauthorizedError(systemsError as Error)) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Welcome back, {user?.firstName || 'User'}!
            </h1>
            <p className="text-slate-600">
              Manage your CRM systems and build new ones to grow your business.
            </p>
          </div>
          <div className="flex gap-3 mt-4 sm:mt-0">
            <Button
              variant="outline"
              onClick={() => initTemplatesMutation.mutate()}
              disabled={initTemplatesMutation.isPending}
            >
              {initTemplatesMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
              Initialize Templates
            </Button>
            <Link href="/builder">
              <Button>
                <i className="fas fa-plus mr-2"></i>
                Create New CRM
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Total CRMs</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {crmSystems?.length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-chart-line text-primary-600 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Active CRMs</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {crmSystems?.filter((system: CrmSystem) => system.isActive)?.length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-check-circle text-green-600 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Templates Used</p>
                  <p className="text-2xl font-bold text-slate-900">12</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-puzzle-piece text-purple-600 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600">Last Updated</p>
                  <p className="text-2xl font-bold text-slate-900">Today</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-clock text-orange-600 text-xl"></i>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CRM Systems Grid */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Your CRM Systems</h2>
            <Link href="/templates">
              <Button variant="outline">
                <i className="fas fa-th-large mr-2"></i>
                Browse Templates
              </Button>
            </Link>
          </div>

          {!crmSystems || crmSystems.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-plus text-slate-400 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  No CRM Systems Yet
                </h3>
                <p className="text-slate-600 mb-6">
                  Get started by creating your first custom CRM system using our templates.
                </p>
                <Link href="/builder">
                  <Button>
                    <i className="fas fa-plus mr-2"></i>
                    Create Your First CRM
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
              {crmSystems.map((system: CrmSystem) => (
                <Card key={system.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{system.name}</CardTitle>
                      <div className={`w-3 h-3 rounded-full ${system.isActive ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 mb-4">
                      {system.description || "No description provided"}
                    </p>
                    <div className="text-sm text-slate-500 mb-4">
                      Created {new Date(system.createdAt!).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/dashboard/${system.id}`}>
                        <Button variant="outline" size="sm">
                          <i className="fas fa-eye mr-1"></i>
                          View
                        </Button>
                      </Link>
                      <Link href={`/builder/${system.id}`}>
                        <Button size="sm">
                          <i className="fas fa-edit mr-1"></i>
                          Edit
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-4">
              <Link href="/builder">
                <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                  <i className="fas fa-plus text-lg"></i>
                  <span>New CRM</span>
                </Button>
              </Link>
              <Link href="/templates">
                <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                  <i className="fas fa-th-large text-lg"></i>
                  <span>Templates</span>
                </Button>
              </Link>
              <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                <i className="fas fa-upload text-lg"></i>
                <span>Import Data</span>
              </Button>
              <Button variant="outline" className="w-full h-16 flex flex-col gap-1">
                <i className="fas fa-cog text-lg"></i>
                <span>Settings</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
