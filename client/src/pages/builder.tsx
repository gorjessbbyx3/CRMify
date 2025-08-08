import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import EnhancedCRMBuilder from "@/components/builder/EnhancedCRMBuilder";
import { TemplateStyleApplicator } from "@/components/templates/TemplateStyleApplicator";
import { useRoute } from "wouter";
import type { CrmSystem, CrmTemplate, InsertCrmSystem } from "@shared/schema";

export default function Builder() {
  const [, params] = useRoute("/builder/:id?");
  const systemId = params?.id;
  const isEditing = !!systemId;

  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const [systemName, setSystemName] = useState("");
  const [systemDescription, setSystemDescription] = useState("");
  const [showBuilder, setShowBuilder] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  // Fetch existing system if editing
  const {
    data: existingSystem,
    isLoading: systemLoading,
    error: systemError
  } = useQuery<any>({
    queryKey: ["/api/crm-systems", systemId],
    enabled: isAuthenticated && isEditing,
    retry: false,
  });

  // Fetch templates
  const {
    data: templates,
    isLoading: templatesLoading,
    error: templatesError
  } = useQuery<any[]>({
    queryKey: ["/api/templates"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Create/Update system mutation
  const saveSystemMutation = useMutation({
    mutationFn: async (systemData: InsertCrmSystem) => {
      if (isEditing) {
        return await apiRequest("PUT", `/api/crm-systems/${systemId}`, systemData);
      } else {
        return await apiRequest("POST", "/api/crm-systems", systemData);
      }
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: `CRM system ${isEditing ? 'updated' : 'created'} successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-systems"] });
      setShowBuilder(true);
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
        description: `Failed to ${isEditing ? 'update' : 'create'} CRM system.`,
        variant: "destructive",
      });
    },
  });

  // Set initial values when editing
  useEffect(() => {
    if (existingSystem) {
      setSystemName(existingSystem.name);
      setSystemDescription(existingSystem.description || "");
      setShowBuilder(true);
    }
  }, [existingSystem]);

  // Handle form submission
  const handleSaveSystem = () => {
    if (!systemName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a system name.",
        variant: "destructive",
      });
      return;
    }

    const systemData: InsertCrmSystem = {
      name: systemName.trim(),
      description: systemDescription.trim() || null,
      config: existingSystem?.config || {},
      userId: "", // Will be set by the backend
    };

    saveSystemMutation.mutate(systemData);
  };

  if (authLoading || systemLoading || templatesLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            <Skeleton className="h-12 w-64" />
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if ((systemError && isUnauthorizedError(systemError as Error)) ||
      (templatesError && isUnauthorizedError(templatesError as Error))) {
    return null; // Will redirect via useEffect
  }

  if (showBuilder) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <EnhancedCRMBuilder
          systemId={systemId || ""}
          systemName={systemName}
          templates={templates || []}
        />
        <TemplateStyleApplicator />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            {isEditing ? 'Edit CRM System' : 'Create New CRM System'}
          </h1>
          <p className="text-slate-600">
            {isEditing
              ? 'Update your CRM system details and structure.'
              : 'Start by giving your CRM system a name and description, then customize it with templates.'
            }
          </p>
        </div>

        {/* System Setup Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              {isEditing ? 'System Details' : 'Basic Information'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-2">
                CRM System Name *
              </label>
              <Input
                id="name"
                type="text"
                placeholder="e.g., Sales CRM, Customer Support System"
                value={systemName}
                onChange={(e) => setSystemName(e.target.value)}
                className="w-full"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <Textarea
                id="description"
                placeholder="Briefly describe what this CRM system will be used for..."
                value={systemDescription}
                onChange={(e) => setSystemDescription(e.target.value)}
                rows={3}
                className="w-full"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                onClick={handleSaveSystem}
                disabled={saveSystemMutation.isPending || !systemName.trim()}
                className="flex-1"
              >
                {saveSystemMutation.isPending && (
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                )}
                {isEditing ? 'Update & Continue' : 'Create & Continue'}
              </Button>
              <Button
                variant="outline"
                onClick={() => window.history.back()}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Preview Templates */}
        {templates && templates.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Available Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-6">
                Preview the templates you'll be able to use in your CRM system:
              </p>
              <div className="grid lg:grid-cols-2 gap-6">
                {templates.slice(0, 4).map((template: CrmTemplate) => (
                  <div
                    key={template.id}
                    className="border border-slate-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`w-8 h-8 bg-${getTemplateColor(template.category)}-100 rounded flex items-center justify-center`}>
                        <i className={`${getTemplateIcon(template.category)} text-${getTemplateColor(template.category)}-600 text-sm`}></i>
                      </div>
                      <div>
                        <h4 className="font-medium text-slate-900">{template.name}</h4>
                        <div className="text-xs text-slate-500 capitalize">{template.category}</div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600">
                      {template.description}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function getTemplateColor(category: string): string {
  const colors: Record<string, string> = {
    appointments: 'blue',
    contacts: 'purple',
    deals: 'red',
    inventory: 'orange',
  };
  return colors[category] || 'gray';
}

function getTemplateIcon(category: string): string {
  const icons: Record<string, string> = {
    appointments: 'fas fa-calendar',
    contacts: 'fas fa-users',
    deals: 'fas fa-handshake',
    inventory: 'fas fa-boxes',
  };
  return icons[category] || 'fas fa-puzzle-piece';
}