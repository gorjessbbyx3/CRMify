import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/Navbar";
import SystemOverviewCard from "@/components/dashboard/SystemOverviewCard";
import QuickStatsOverview from "@/components/dashboard/QuickStatsOverview";
import WorkflowManagementPage from "@/components/workflow/WorkflowManagementPage";
import { Link } from "wouter";
import type { CrmSystem } from "@shared/schema";

export default function Home() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("systems");
  const [selectedSystemId, setSelectedSystemId] = useState<string | null>(null);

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

        {/* Enhanced Dashboard */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="systems" data-testid="tab-systems">My CRM Systems</TabsTrigger>
            <TabsTrigger value="overview" data-testid="tab-overview">Overview & Analytics</TabsTrigger>
            <TabsTrigger value="workflows" data-testid="tab-workflows">Workflow Automation</TabsTrigger>
          </TabsList>

          <TabsContent value="systems" className="mt-6">
            {/* CRM Systems Grid */}
            {!crmSystems || crmSystems.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-desktop text-slate-400 text-2xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    No CRM Systems Yet
                  </h3>
                  <p className="text-slate-600 mb-6">
                    Create your first CRM system to start managing your business data efficiently.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link href="/builder">
                      <Button data-testid="button-create-first-crm">
                        <i className="fas fa-plus mr-2"></i>
                        Create Your First CRM
                      </Button>
                    </Link>
                    <Link href="/templates">
                      <Button variant="outline" data-testid="button-browse-templates">
                        <i className="fas fa-th-large mr-2"></i>
                        Browse Templates
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-slate-900">
                    Your CRM Systems ({crmSystems.length})
                  </h2>
                  <div className="flex gap-2">
                    <Badge variant="secondary">{crmSystems.filter(s => s.isActive).length} Active</Badge>
                    <Badge variant="outline">{crmSystems.filter(s => !s.isActive).length} Inactive</Badge>
                  </div>
                </div>
                
                <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
                  {crmSystems.map((system: CrmSystem) => (
                    <SystemOverviewCard key={system.id} system={system} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="overview" className="mt-6">
            <QuickStatsOverview systems={crmSystems || []} />
          </TabsContent>

          <TabsContent value="workflows" className="mt-6">
            {selectedSystemId ? (
              <WorkflowManagementPage systemId={selectedSystemId} />
            ) : (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-robot text-slate-400 text-2xl"></i>
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">
                    Select a CRM System
                  </h3>
                  <p className="text-slate-600 mb-6">
                    Choose a CRM system to manage its workflows and automation.
                  </p>
                  {crmSystems && crmSystems.length > 0 ? (
                    <div className="grid gap-3 max-w-md mx-auto">
                      {crmSystems.map((system: CrmSystem) => (
                        <button
                          key={system.id}
                          onClick={() => setSelectedSystemId(system.id)}
                          className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left"
                          data-testid={`select-system-${system.id}`}
                        >
                          <div className="font-medium">{system.name}</div>
                          <div className="text-sm text-slate-600 truncate">
                            {system.description || "No description"}
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <Link href="/builder">
                      <Button data-testid="button-create-system-for-workflows">
                        <i className="fas fa-plus mr-2"></i>
                        Create CRM System First
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
