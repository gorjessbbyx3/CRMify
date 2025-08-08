import { useState, useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface WorkflowRule {
  id: string;
  name: string;
  description: string;
  trigger: WorkflowTrigger;
  conditions: WorkflowCondition[];
  actions: WorkflowAction[];
  isActive: boolean;
  createdAt: string;
}

interface WorkflowTrigger {
  type: 'create' | 'update' | 'delete' | 'time' | 'email' | 'custom';
  entity: 'contact' | 'deal' | 'appointment' | 'inventory';
  event?: string;
  schedule?: string;
}

interface WorkflowCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than' | 'is_empty' | 'is_not_empty';
  value: any;
  logic?: 'and' | 'or';
}

interface WorkflowAction {
  type: 'email' | 'notification' | 'update_field' | 'create_task' | 'webhook' | 'assignment';
  config: any;
}

interface WorkflowBuilderProps {
  systemId: string;
  isOpen: boolean;
  onClose: () => void;
  existingWorkflow?: WorkflowRule;
}

export default function WorkflowBuilder({ 
  systemId, 
  isOpen, 
  onClose, 
  existingWorkflow 
}: WorkflowBuilderProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("trigger");
  const [workflowName, setWorkflowName] = useState(existingWorkflow?.name || "");
  const [workflowDescription, setWorkflowDescription] = useState(existingWorkflow?.description || "");
  const [trigger, setTrigger] = useState<WorkflowTrigger>(existingWorkflow?.trigger || {
    type: 'create',
    entity: 'contact',
  });
  const [conditions, setConditions] = useState<WorkflowCondition[]>(existingWorkflow?.conditions || []);
  const [actions, setActions] = useState<WorkflowAction[]>(existingWorkflow?.actions || []);
  const [isActive, setIsActive] = useState(existingWorkflow?.isActive ?? true);

  const triggerTypes = [
    { value: 'create', label: 'Record Created', icon: 'fas fa-plus' },
    { value: 'update', label: 'Record Updated', icon: 'fas fa-edit' },
    { value: 'delete', label: 'Record Deleted', icon: 'fas fa-trash' },
    { value: 'time', label: 'Time Based', icon: 'fas fa-clock' },
    { value: 'email', label: 'Email Received', icon: 'fas fa-envelope' },
    { value: 'custom', label: 'Custom Event', icon: 'fas fa-cog' },
  ];

  const entityTypes = [
    { value: 'contact', label: 'Contacts', icon: 'fas fa-users' },
    { value: 'deal', label: 'Deals', icon: 'fas fa-handshake' },
    { value: 'appointment', label: 'Appointments', icon: 'fas fa-calendar' },
    { value: 'inventory', label: 'Inventory', icon: 'fas fa-boxes' },
  ];

  const operatorTypes = [
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Not Equals' },
    { value: 'contains', label: 'Contains' },
    { value: 'greater_than', label: 'Greater Than' },
    { value: 'less_than', label: 'Less Than' },
    { value: 'is_empty', label: 'Is Empty' },
    { value: 'is_not_empty', label: 'Is Not Empty' },
  ];

  const actionTypes = [
    { value: 'email', label: 'Send Email', icon: 'fas fa-envelope' },
    { value: 'notification', label: 'Send Notification', icon: 'fas fa-bell' },
    { value: 'update_field', label: 'Update Field', icon: 'fas fa-edit' },
    { value: 'create_task', label: 'Create Task', icon: 'fas fa-tasks' },
    { value: 'webhook', label: 'Call Webhook', icon: 'fas fa-link' },
    { value: 'assignment', label: 'Assign Record', icon: 'fas fa-user-plus' },
  ];

  const fieldsByEntity = {
    contact: ['firstName', 'lastName', 'email', 'phone', 'company', 'title', 'status'],
    deal: ['title', 'value', 'stage', 'probability', 'status', 'expectedCloseDate'],
    appointment: ['title', 'startTime', 'endTime', 'location', 'type', 'status'],
    inventory: ['name', 'sku', 'category', 'price', 'quantity', 'status'],
  };

  const saveWorkflowMutation = useMutation({
    mutationFn: async (workflowData: Partial<WorkflowRule>) => {
      const endpoint = existingWorkflow 
        ? `/api/workflows/${existingWorkflow.id}` 
        : "/api/workflows";
      const method = existingWorkflow ? "PUT" : "POST";
      
      return await apiRequest(method, endpoint, {
        ...workflowData,
        systemId,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: `Workflow ${existingWorkflow ? 'updated' : 'created'} successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/workflows"] });
      onClose();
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
        description: `Failed to ${existingWorkflow ? 'update' : 'create'} workflow.`,
        variant: "destructive",
      });
    },
  });

  const addCondition = () => {
    setConditions([
      ...conditions,
      {
        field: fieldsByEntity[trigger.entity][0],
        operator: 'equals',
        value: '',
        logic: conditions.length > 0 ? 'and' : undefined,
      },
    ]);
  };

  const updateCondition = (index: number, updates: Partial<WorkflowCondition>) => {
    setConditions(conditions.map((condition, i) => 
      i === index ? { ...condition, ...updates } : condition
    ));
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const addAction = (type: WorkflowAction['type']) => {
    const defaultConfigs = {
      email: { to: '', subject: '', body: '' },
      notification: { message: '', type: 'info' },
      update_field: { field: '', value: '' },
      create_task: { title: '', description: '', assignee: '' },
      webhook: { url: '', method: 'POST', headers: {}, body: '' },
      assignment: { assignee: '', notify: true },
    };

    setActions([
      ...actions,
      {
        type,
        config: defaultConfigs[type],
      },
    ]);
  };

  const updateAction = (index: number, updates: Partial<WorkflowAction>) => {
    setActions(actions.map((action, i) => 
      i === index ? { ...action, ...updates } : action
    ));
  };

  const removeAction = (index: number) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!workflowName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a workflow name.",
        variant: "destructive",
      });
      return;
    }

    if (actions.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one action.",
        variant: "destructive",
      });
      return;
    }

    const workflowData = {
      name: workflowName.trim(),
      description: workflowDescription.trim(),
      trigger,
      conditions,
      actions,
      isActive,
    };

    saveWorkflowMutation.mutate(workflowData);
  };

  const isValidWorkflow = workflowName.trim() && actions.length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {existingWorkflow ? 'Edit Workflow' : 'Create Workflow'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col h-[calc(90vh-200px)]">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="trigger" data-testid="tab-trigger">Trigger</TabsTrigger>
              <TabsTrigger value="conditions" data-testid="tab-conditions">Conditions</TabsTrigger>
              <TabsTrigger value="actions" data-testid="tab-actions">Actions</TabsTrigger>
              <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1 mt-4">
              <TabsContent value="trigger" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Workflow Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Workflow Name</label>
                      <Input
                        value={workflowName}
                        onChange={(e) => setWorkflowName(e.target.value)}
                        placeholder="e.g., Welcome New Contacts"
                        data-testid="input-workflow-name"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description</label>
                      <Textarea
                        value={workflowDescription}
                        onChange={(e) => setWorkflowDescription(e.target.value)}
                        placeholder="Describe what this workflow does..."
                        data-testid="textarea-workflow-description"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Trigger Configuration</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Trigger Type</label>
                        <Select
                          value={trigger.type}
                          onValueChange={(value: any) => setTrigger({ ...trigger, type: value })}
                        >
                          <SelectTrigger data-testid="select-trigger-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {triggerTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                <div className="flex items-center gap-2">
                                  <i className={type.icon}></i>
                                  {type.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <label className="text-sm font-medium">Entity Type</label>
                        <Select
                          value={trigger.entity}
                          onValueChange={(value: any) => setTrigger({ ...trigger, entity: value })}
                        >
                          <SelectTrigger data-testid="select-entity-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {entityTypes.map((entity) => (
                              <SelectItem key={entity.value} value={entity.value}>
                                <div className="flex items-center gap-2">
                                  <i className={entity.icon}></i>
                                  {entity.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {trigger.type === 'time' && (
                      <div>
                        <label className="text-sm font-medium">Schedule</label>
                        <Input
                          value={trigger.schedule || ''}
                          onChange={(e) => setTrigger({ ...trigger, schedule: e.target.value })}
                          placeholder="0 0 * * * (cron format)"
                          data-testid="input-schedule"
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          Use cron format. Example: "0 9 * * 1" for every Monday at 9 AM
                        </p>
                      </div>
                    )}

                    {trigger.type === 'custom' && (
                      <div>
                        <label className="text-sm font-medium">Custom Event</label>
                        <Input
                          value={trigger.event || ''}
                          onChange={(e) => setTrigger({ ...trigger, event: e.target.value })}
                          placeholder="custom.event.name"
                          data-testid="input-custom-event"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Alert>
                  <i className="fas fa-info-circle"></i>
                  <AlertDescription>
                    The trigger defines when this workflow will run. Choose the event type and entity that should start the workflow.
                  </AlertDescription>
                </Alert>
              </TabsContent>

              <TabsContent value="conditions" className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">Conditions</h3>
                    <p className="text-sm text-slate-600">Define when the workflow should run</p>
                  </div>
                  <Button onClick={addCondition} data-testid="button-add-condition">
                    <i className="fas fa-plus mr-2"></i>
                    Add Condition
                  </Button>
                </div>

                {conditions.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <i className="fas fa-filter text-2xl text-slate-400 mb-3"></i>
                      <h4 className="font-medium text-slate-900 mb-2">No Conditions Set</h4>
                      <p className="text-slate-600 text-sm mb-4">
                        This workflow will run for all {trigger.type} events on {trigger.entity} records.
                      </p>
                      <Button onClick={addCondition} variant="outline" data-testid="button-add-first-condition">
                        Add Your First Condition
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {conditions.map((condition, index) => (
                      <Card key={index}>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            {index > 0 && (
                              <Select
                                value={condition.logic || 'and'}
                                onValueChange={(value: any) => updateCondition(index, { logic: value })}
                              >
                                <SelectTrigger className="w-20">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="and">AND</SelectItem>
                                  <SelectItem value="or">OR</SelectItem>
                                </SelectContent>
                              </Select>
                            )}

                            <Select
                              value={condition.field}
                              onValueChange={(value) => updateCondition(index, { field: value })}
                            >
                              <SelectTrigger className="w-40">
                                <SelectValue placeholder="Field" />
                              </SelectTrigger>
                              <SelectContent>
                                {fieldsByEntity[trigger.entity].map((field) => (
                                  <SelectItem key={field} value={field}>
                                    {field}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            <Select
                              value={condition.operator}
                              onValueChange={(value: any) => updateCondition(index, { operator: value })}
                            >
                              <SelectTrigger className="w-40">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {operatorTypes.map((op) => (
                                  <SelectItem key={op.value} value={op.value}>
                                    {op.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>

                            {!['is_empty', 'is_not_empty'].includes(condition.operator) && (
                              <Input
                                value={condition.value}
                                onChange={(e) => updateCondition(index, { value: e.target.value })}
                                placeholder="Value"
                                className="flex-1"
                              />
                            )}

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeCondition(index)}
                              className="text-red-600 hover:text-red-700"
                              data-testid={`button-remove-condition-${index}`}
                            >
                              <i className="fas fa-trash"></i>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="actions" className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">Actions</h3>
                    <p className="text-sm text-slate-600">Define what happens when the workflow runs</p>
                  </div>
                  <div className="flex gap-2">
                    {actionTypes.slice(0, 3).map((actionType) => (
                      <Button
                        key={actionType.value}
                        variant="outline"
                        size="sm"
                        onClick={() => addAction(actionType.value as WorkflowAction['type'])}
                        data-testid={`button-add-${actionType.value}`}
                      >
                        <i className={`${actionType.icon} mr-1`}></i>
                        {actionType.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {actions.length === 0 ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <i className="fas fa-bolt text-2xl text-slate-400 mb-3"></i>
                      <h4 className="font-medium text-slate-900 mb-2">No Actions Defined</h4>
                      <p className="text-slate-600 text-sm mb-4">
                        Add actions to define what happens when this workflow is triggered.
                      </p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {actionTypes.map((actionType) => (
                          <Button
                            key={actionType.value}
                            variant="outline"
                            size="sm"
                            onClick={() => addAction(actionType.value as WorkflowAction['type'])}
                            data-testid={`button-add-first-${actionType.value}`}
                          >
                            <i className={`${actionType.icon} mr-1`}></i>
                            {actionType.label}
                          </Button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {actions.map((action, index) => (
                      <Card key={index}>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <i className={actionTypes.find(t => t.value === action.type)?.icon}></i>
                              <span className="font-medium">
                                {actionTypes.find(t => t.value === action.type)?.label}
                              </span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeAction(index)}
                              className="text-red-600 hover:text-red-700"
                              data-testid={`button-remove-action-${index}`}
                            >
                              <i className="fas fa-trash"></i>
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {action.type === 'email' && (
                            <>
                              <Input
                                placeholder="Recipient email"
                                value={action.config.to || ''}
                                onChange={(e) => updateAction(index, { 
                                  config: { ...action.config, to: e.target.value }
                                })}
                              />
                              <Input
                                placeholder="Subject"
                                value={action.config.subject || ''}
                                onChange={(e) => updateAction(index, { 
                                  config: { ...action.config, subject: e.target.value }
                                })}
                              />
                              <Textarea
                                placeholder="Email body"
                                value={action.config.body || ''}
                                onChange={(e) => updateAction(index, { 
                                  config: { ...action.config, body: e.target.value }
                                })}
                              />
                            </>
                          )}

                          {action.type === 'notification' && (
                            <>
                              <Input
                                placeholder="Notification message"
                                value={action.config.message || ''}
                                onChange={(e) => updateAction(index, { 
                                  config: { ...action.config, message: e.target.value }
                                })}
                              />
                              <Select
                                value={action.config.type || 'info'}
                                onValueChange={(value) => updateAction(index, { 
                                  config: { ...action.config, type: value }
                                })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="info">Info</SelectItem>
                                  <SelectItem value="success">Success</SelectItem>
                                  <SelectItem value="warning">Warning</SelectItem>
                                  <SelectItem value="error">Error</SelectItem>
                                </SelectContent>
                              </Select>
                            </>
                          )}

                          {action.type === 'update_field' && (
                            <>
                              <Select
                                value={action.config.field || ''}
                                onValueChange={(value) => updateAction(index, { 
                                  config: { ...action.config, field: value }
                                })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select field" />
                                </SelectTrigger>
                                <SelectContent>
                                  {fieldsByEntity[trigger.entity].map((field) => (
                                    <SelectItem key={field} value={field}>
                                      {field}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <Input
                                placeholder="New value"
                                value={action.config.value || ''}
                                onChange={(e) => updateAction(index, { 
                                  config: { ...action.config, value: e.target.value }
                                })}
                              />
                            </>
                          )}

                          {action.type === 'webhook' && (
                            <>
                              <Input
                                placeholder="Webhook URL"
                                value={action.config.url || ''}
                                onChange={(e) => updateAction(index, { 
                                  config: { ...action.config, url: e.target.value }
                                })}
                              />
                              <Select
                                value={action.config.method || 'POST'}
                                onValueChange={(value) => updateAction(index, { 
                                  config: { ...action.config, method: value }
                                })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="GET">GET</SelectItem>
                                  <SelectItem value="POST">POST</SelectItem>
                                  <SelectItem value="PUT">PUT</SelectItem>
                                  <SelectItem value="PATCH">PATCH</SelectItem>
                                </SelectContent>
                              </Select>
                              <Textarea
                                placeholder="Request body (JSON)"
                                value={action.config.body || ''}
                                onChange={(e) => updateAction(index, { 
                                  config: { ...action.config, body: e.target.value }
                                })}
                              />
                            </>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="settings" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Workflow Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-sm font-medium">Active</label>
                        <p className="text-xs text-slate-500">Enable or disable this workflow</p>
                      </div>
                      <Switch
                        checked={isActive}
                        onCheckedChange={setIsActive}
                        data-testid="switch-workflow-active"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Workflow Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-slate-500">Name</span>
                        <div className="font-medium">{workflowName || "Untitled Workflow"}</div>
                      </div>
                      <div>
                        <span className="text-sm text-slate-500">Trigger</span>
                        <div className="font-medium">
                          {triggerTypes.find(t => t.value === trigger.type)?.label} on {entityTypes.find(e => e.value === trigger.entity)?.label}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm text-slate-500">Conditions</span>
                        <div className="font-medium">{conditions.length} condition{conditions.length !== 1 ? 's' : ''}</div>
                      </div>
                      <div>
                        <span className="text-sm text-slate-500">Actions</span>
                        <div className="font-medium">{actions.length} action{actions.length !== 1 ? 's' : ''}</div>
                      </div>
                    </div>
                    
                    {actions.length > 0 && (
                      <div>
                        <span className="text-sm text-slate-500">Action Types</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {actions.map((action, index) => (
                            <Badge key={index} variant="secondary">
                              {actionTypes.find(t => t.value === action.type)?.label}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>

          <div className="flex justify-end gap-3 pt-4 border-t mt-4">
            <Button variant="outline" onClick={onClose} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!isValidWorkflow || saveWorkflowMutation.isPending}
              data-testid="button-save-workflow"
            >
              {saveWorkflowMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
              {existingWorkflow ? 'Update' : 'Create'} Workflow
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}