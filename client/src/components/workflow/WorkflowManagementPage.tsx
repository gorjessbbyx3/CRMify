import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import WorkflowBuilder from "@/components/automation/WorkflowBuilder";

interface WorkflowRule {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  trigger: {
    type: string;
    entity: string;
  };
  actionsCount: number;
  conditionsCount: number;
  createdAt: string;
  lastRun?: string;
  runCount?: number;
}

interface WorkflowManagementPageProps {
  systemId: string;
}

export default function WorkflowManagementPage({ systemId }: WorkflowManagementPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<WorkflowRule | null>(null);

  const {
    data: workflows,
    isLoading,
  } = useQuery<WorkflowRule[]>({
    queryKey: ["/api/workflows", systemId],
    enabled: !!systemId,
  });

  const filteredWorkflows = workflows?.filter(workflow =>
    workflow.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    workflow.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const getTriggerBadgeColor = (triggerType: string) => {
    const colors: Record<string, string> = {
      create: "blue",
      update: "green",
      delete: "red",
      time: "purple",
      email: "orange",
      custom: "gray",
    };
    return colors[triggerType] || "gray";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Workflow Automation</h2>
          <p className="text-slate-600">Automate your business processes with custom workflows</p>
        </div>
        <Button onClick={() => setShowBuilder(true)} data-testid="button-create-workflow">
          <i className="fas fa-plus mr-2"></i>
          Create Workflow
        </Button>
      </div>

      {/* Search and Stats */}
      <div className="flex justify-between items-center">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
            <Input
              placeholder="Search workflows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-workflows"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-900">{workflows?.length || 0}</div>
            <div className="text-sm text-slate-600">Total Workflows</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {workflows?.filter(w => w.isActive).length || 0}
            </div>
            <div className="text-sm text-slate-600">Active</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-slate-600">
              {workflows?.reduce((sum, w) => sum + (w.runCount || 0), 0) || 0}
            </div>
            <div className="text-sm text-slate-600">Total Runs</div>
          </div>
        </div>
      </div>

      {/* Workflows Table */}
      {isLoading ? (
        <Card>
          <CardContent className="p-8 text-center">
            <i className="fas fa-spinner fa-spin text-2xl text-slate-400 mb-4"></i>
            <p className="text-slate-500">Loading workflows...</p>
          </CardContent>
        </Card>
      ) : filteredWorkflows.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <i className="fas fa-robot text-4xl text-slate-400 mb-4"></i>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              {workflows?.length === 0 ? "No Workflows Created" : "No Workflows Found"}
            </h3>
            <p className="text-slate-600 mb-6">
              {workflows?.length === 0 
                ? "Create your first workflow to automate business processes and save time."
                : "Try adjusting your search to find workflows."
              }
            </p>
            {workflows?.length === 0 && (
              <Button onClick={() => setShowBuilder(true)} data-testid="button-create-first-workflow">
                <i className="fas fa-plus mr-2"></i>
                Create Your First Workflow
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Workflows ({filteredWorkflows.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Actions</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Run</TableHead>
                  <TableHead>Runs</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWorkflows.map((workflow) => (
                  <TableRow key={workflow.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{workflow.name}</div>
                        <div className="text-sm text-slate-600 truncate max-w-xs">
                          {workflow.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant="outline" 
                          className={`text-${getTriggerBadgeColor(workflow.trigger.type)}-600 border-${getTriggerBadgeColor(workflow.trigger.type)}-600`}
                        >
                          {workflow.trigger.type}
                        </Badge>
                        <span className="text-sm text-slate-600">{workflow.trigger.entity}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{workflow.actionsCount} actions</span>
                        {workflow.conditionsCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {workflow.conditionsCount} conditions
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch 
                          checked={workflow.isActive} 
                          size="sm"
                          data-testid={`switch-workflow-${workflow.id}`}
                        />
                        <span className="text-sm">
                          {workflow.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {workflow.lastRun ? formatDate(workflow.lastRun) : 'Never'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium">
                        {workflow.runCount || 0}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setEditingWorkflow(workflow);
                            setShowBuilder(true);
                          }}
                          data-testid={`button-edit-workflow-${workflow.id}`}
                        >
                          <i className="fas fa-edit"></i>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          data-testid={`button-delete-workflow-${workflow.id}`}
                        >
                          <i className="fas fa-trash"></i>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Workflow Builder Modal */}
      <WorkflowBuilder
        systemId={systemId}
        isOpen={showBuilder}
        onClose={() => {
          setShowBuilder(false);
          setEditingWorkflow(null);
        }}
        existingWorkflow={editingWorkflow || undefined}
      />
    </div>
  );
}