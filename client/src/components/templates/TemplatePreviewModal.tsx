import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { CrmTemplate, TemplateConfig } from "@shared/schema";

interface TemplatePreviewModalProps {
  template: CrmTemplate | null;
  isOpen: boolean;
  onClose: () => void;
  onUse?: (template: CrmTemplate) => void;
}

export default function TemplatePreviewModal({ 
  template, 
  isOpen, 
  onClose, 
  onUse 
}: TemplatePreviewModalProps) {
  const [activeTab, setActiveTab] = useState("overview");

  if (!template) return null;

  const config = template.config as TemplateConfig | null;

  const getTemplateIcon = (category: string): string => {
    const icons: Record<string, string> = {
      appointments: 'fas fa-calendar',
      contacts: 'fas fa-users',
      deals: 'fas fa-handshake',
      inventory: 'fas fa-boxes',
    };
    return icons[category] || 'fas fa-puzzle-piece';
  };

  const getTemplateColor = (category: string): string => {
    const colors: Record<string, string> = {
      appointments: 'blue',
      contacts: 'purple',
      deals: 'red',
      inventory: 'orange',
    };
    return colors[category] || 'gray';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-${getTemplateColor(template.category)}-100 rounded-lg flex items-center justify-center`}>
              <i className={`${getTemplateIcon(template.category)} text-${getTemplateColor(template.category)}-600`}></i>
            </div>
            <div>
              <div className="text-lg font-semibold">{template.name}</div>
              <Badge variant="secondary" className="text-xs mt-1">
                {template.category}
              </Badge>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4 max-h-[calc(90vh-200px)]">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
              <TabsTrigger value="features" data-testid="tab-features">Features</TabsTrigger>
              <TabsTrigger value="fields" data-testid="tab-fields">Fields</TabsTrigger>
              <TabsTrigger value="preview" data-testid="tab-preview">Preview</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[60vh] w-full">
              <TabsContent value="overview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Description</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600">
                      {template.description || "No description available for this template."}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Template Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm font-medium text-slate-500">Category</span>
                        <div className="text-sm text-slate-900">{template.category}</div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-slate-500">Status</span>
                        <div className="text-sm text-slate-900">
                          {template.isActive ? "Active" : "Inactive"}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-slate-500">Created</span>
                        <div className="text-sm text-slate-900">
                          {template.createdAt ? new Date(template.createdAt).toLocaleDateString() : "Unknown"}
                        </div>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-slate-500">Last Updated</span>
                        <div className="text-sm text-slate-900">
                          {template.updatedAt ? new Date(template.updatedAt).toLocaleDateString() : "Unknown"}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="features" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Included Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {config?.features && config.features.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {config.features.map((feature: string, index: number) => (
                          <div key={index} className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg">
                            <i className="fas fa-check text-green-600"></i>
                            <span className="text-sm text-slate-700">{feature}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-sm">No specific features listed for this template.</p>
                    )}
                  </CardContent>
                </Card>

                {config?.ui && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">UI Configuration</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        {config.ui.layout && (
                          <div>
                            <span className="text-sm font-medium text-slate-500">Layout</span>
                            <div className="text-sm text-slate-900 capitalize">{config.ui.layout}</div>
                          </div>
                        )}
                        {config.ui.columns && (
                          <div>
                            <span className="text-sm font-medium text-slate-500">Columns</span>
                            <div className="text-sm text-slate-900">{config.ui.columns}</div>
                          </div>
                        )}
                        <div>
                          <span className="text-sm font-medium text-slate-500">Searchable</span>
                          <div className="text-sm text-slate-900">{config.ui.searchable ? "Yes" : "No"}</div>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-slate-500">Sortable</span>
                          <div className="text-sm text-slate-900">{config.ui.sortable ? "Yes" : "No"}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="fields" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Template Fields</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {config?.fields && config.fields.length > 0 ? (
                      <div className="space-y-3">
                        {config.fields.map((field, index) => (
                          <div key={index} className="p-3 border rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-slate-900">{field.label}</span>
                              <div className="flex gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {field.type}
                                </Badge>
                                {field.required && (
                                  <Badge variant="destructive" className="text-xs">
                                    Required
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="text-sm text-slate-500">
                              Field name: <code className="bg-slate-100 px-1 rounded">{field.name}</code>
                            </div>
                            {field.options && field.options.length > 0 && (
                              <div className="mt-2">
                                <span className="text-xs text-slate-500">Options:</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {field.options.map((option, idx) => (
                                    <Badge key={idx} variant="secondary" className="text-xs">
                                      {option}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-sm">No custom fields configured for this template.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="preview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Template Preview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {template.previewImage ? (
                      <div className="space-y-4">
                        <img 
                          src={template.previewImage} 
                          alt={`${template.name} preview`}
                          className="w-full rounded-lg border shadow-sm"
                        />
                        <p className="text-sm text-slate-500 text-center">
                          Preview of the {template.name} template interface
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-slate-50 rounded-lg">
                        <i className="fas fa-image text-4xl text-slate-300 mb-4"></i>
                        <p className="text-slate-500">No preview image available</p>
                        <p className="text-sm text-slate-400 mt-1">
                          The template will be rendered when added to your CRM system
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose} data-testid="button-close">
              Close
            </Button>
            {onUse && (
              <Button onClick={() => onUse(template)} data-testid="button-use">
                <i className="fas fa-plus mr-2"></i>
                Use This Template
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}