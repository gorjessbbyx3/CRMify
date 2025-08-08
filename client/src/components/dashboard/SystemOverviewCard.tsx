import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Link } from "wouter";
import type { CrmSystem } from "@shared/schema";

interface SystemOverviewCardProps {
  system: CrmSystem;
}

export default function SystemOverviewCard({ system }: SystemOverviewCardProps) {
  const { toast } = useToast();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const deleteSystemMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("DELETE", `/api/crm-systems/${system.id}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "CRM system deleted successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-systems"] });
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
        description: "Failed to delete CRM system.",
        variant: "destructive",
      });
    },
  });

  const getSystemProgress = () => {
    // Mock progress calculation based on configuration
    const config = system.config as any;
    if (!config || typeof config !== 'object') return 25;
    
    let progress = 25; // Base for having a system
    if (config.sections && config.sections.length > 0) progress += 25;
    if (config.workflows && config.workflows.length > 0) progress += 25;
    if (config.dataIntegration) progress += 25;
    
    return Math.min(progress, 100);
  };

  const getSystemStats = () => {
    const config = system.config as any;
    return {
      sections: config?.sections?.length || 0,
      workflows: config?.workflows?.length || 0,
      integrations: config?.integrations?.length || 0,
      lastUpdated: system.updatedAt ? new Date(system.updatedAt).toLocaleDateString() : 'Unknown'
    };
  };

  const stats = getSystemStats();
  const progress = getSystemProgress();

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg text-slate-900">{system.name}</CardTitle>
              <Badge variant={progress > 75 ? "default" : "secondary"} className="text-xs">
                {progress > 75 ? "Complete" : progress > 50 ? "In Progress" : "Setup Required"}
              </Badge>
            </div>
            <p className="text-sm text-slate-600 line-clamp-2">
              {system.description || "No description provided"}
            </p>
          </div>
          <div className="flex gap-1 ml-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/builder/${system.id}`} data-testid={`button-edit-${system.id}`}>
                <i className="fas fa-edit"></i>
              </Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  data-testid={`button-delete-${system.id}`}
                >
                  <i className="fas fa-trash"></i>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete CRM System</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{system.name}"? This action cannot be undone and will remove all associated data.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteSystemMutation.mutate()}
                    disabled={deleteSystemMutation.isPending}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {deleteSystemMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
                    Delete System
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-slate-700">Setup Progress</span>
            <span className="text-sm text-slate-600">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* System Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-lg font-bold text-slate-900">{stats.sections}</div>
            <div className="text-xs text-slate-600">Sections</div>
          </div>
          <div className="text-center p-3 bg-slate-50 rounded-lg">
            <div className="text-lg font-bold text-slate-900">{stats.workflows}</div>
            <div className="text-xs text-slate-600">Workflows</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button asChild className="flex-1" data-testid={`button-open-${system.id}`}>
            <Link href={`/dashboard/${system.id}`}>
              <i className="fas fa-external-link-alt mr-2"></i>
              Open System
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild data-testid={`button-configure-${system.id}`}>
            <Link href={`/builder/${system.id}`}>
              <i className="fas fa-cog"></i>
            </Link>
          </Button>
        </div>

        {/* Last Updated */}
        <div className="text-xs text-slate-500 text-center pt-2 border-t">
          Last updated: {stats.lastUpdated}
        </div>
      </CardContent>
    </Card>
  );
}