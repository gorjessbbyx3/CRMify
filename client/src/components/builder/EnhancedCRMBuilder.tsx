import { useState, useCallback, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Alert, AlertDescription } from "@/components/ui/alert";
import TemplateSelector from "./TemplateSelector";
import type { CrmTemplate, InsertCrmSection, TemplateConfig, CrmSection } from "@shared/schema";

interface BuilderSection {
  id: string;
  templateId: string;
  name: string;
  position: number;
  template: CrmTemplate;
  config: any;
  isVisible: boolean;
}

interface EnhancedCRMBuilderProps {
  systemId: string;
  systemName: string;
  templates: CrmTemplate[];
}

export default function EnhancedCRMBuilder({ 
  systemId, 
  systemName, 
  templates 
}: EnhancedCRMBuilderProps) {
  const { toast } = useToast();
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<CrmTemplate | null>(null);
  const [sectionName, setSectionName] = useState("");
  const [activeTab, setActiveTab] = useState("builder");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [sectionConfig, setSectionConfig] = useState<any>({});
  const [previewMode, setPreviewMode] = useState(false);

  // Fetch existing sections
  const {
    data: existingSections,
    isLoading: sectionsLoading,
  } = useQuery<CrmSection[]>({
    queryKey: ["/api/crm-systems", systemId, "sections"],
    enabled: !!systemId,
    retry: false,
  });

  // Load existing sections into builder
  useEffect(() => {
    if (existingSections && templates) {
      const builderSections: BuilderSection[] = existingSections.map(section => {
        const template = templates.find(t => t.id === section.templateId);
        return {
          id: section.id,
          templateId: section.templateId,
          name: section.name,
          position: section.position,
          template: template!,
          config: section.config || {},
          isVisible: section.isVisible ?? true,
        };
      }).sort((a, b) => a.position - b.position);
      
      setSections(builderSections);
    }
  }, [existingSections, templates]);

  const templatesByCategory = templates.reduce((acc, template) => {
    if (!acc[template.category]) {
      acc[template.category] = [];
    }
    acc[template.category].push(template);
    return acc;
  }, {} as Record<string, CrmTemplate[]>);

  const addSectionMutation = useMutation({
    mutationFn: async (sectionData: InsertCrmSection) => {
      return await apiRequest("POST", `/api/crm-systems/${systemId}/sections`, sectionData);
    },
    onSuccess: (newSection) => {
      toast({
        title: "Success",
        description: "Section added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-systems", systemId, "sections"] });
      setSelectedTemplate(null);
      setSectionName("");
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
        description: "Failed to add section.",
        variant: "destructive",
      });
    },
  });

  const updateSectionMutation = useMutation({
    mutationFn: async ({ sectionId, data }: { sectionId: string; data: Partial<InsertCrmSection> }) => {
      return await apiRequest("PUT", `/api/crm-sections/${sectionId}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Section updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-systems", systemId, "sections"] });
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
        description: "Failed to update section.",
        variant: "destructive",
      });
    },
  });

  const deleteSectionMutation = useMutation({
    mutationFn: async (sectionId: string) => {
      return await apiRequest("DELETE", `/api/crm-sections/${sectionId}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Section removed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-systems", systemId, "sections"] });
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
        description: "Failed to remove section.",
        variant: "destructive",
      });
    },
  });

  const handleAddSection = () => {
    if (!selectedTemplate || !sectionName.trim()) {
      toast({
        title: "Error",
        description: "Please select a template and enter a section name.",
        variant: "destructive",
      });
      return;
    }

    const sectionData: InsertCrmSection = {
      crmSystemId: systemId,
      templateId: selectedTemplate.id,
      name: sectionName.trim(),
      position: sections.length,
      config: selectedTemplate.config || {},
      isVisible: true,
    };

    addSectionMutation.mutate(sectionData);
  };

  const handleRemoveSection = useCallback((sectionId: string) => {
    deleteSectionMutation.mutate(sectionId);
  }, [deleteSectionMutation]);

  const handleMoveSection = useCallback((sectionId: string, direction: 'up' | 'down') => {
    const currentIndex = sections.findIndex(s => s.id === sectionId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= sections.length) return;

    const newSections = [...sections];
    [newSections[currentIndex], newSections[newIndex]] = [newSections[newIndex], newSections[currentIndex]];
    
    // Update positions in database
    newSections.forEach((section, index) => {
      updateSectionMutation.mutate({
        sectionId: section.id,
        data: { position: index }
      });
    });

    setSections(newSections);
  }, [sections, updateSectionMutation]);

  const handleToggleVisibility = useCallback((sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return;

    updateSectionMutation.mutate({
      sectionId,
      data: { isVisible: !section.isVisible }
    });

    setSections(sections.map(s => 
      s.id === sectionId ? { ...s, isVisible: !s.isVisible } : s
    ));
  }, [sections, updateSectionMutation]);

  const handleUpdateSectionConfig = useCallback((sectionId: string, config: any) => {
    updateSectionMutation.mutate({
      sectionId,
      data: { config }
    });
  }, [updateSectionMutation]);

  const selectedSection = selectedSectionId ? sections.find(s => s.id === selectedSectionId) : null;

  return (
    <div className="h-full bg-slate-50">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">CRM Builder</h2>
              <p className="text-slate-600">Design and customize your {systemName} CRM system</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={previewMode}
                  onCheckedChange={setPreviewMode}
                  data-testid="switch-preview-mode"
                />
                <label className="text-sm">Preview Mode</label>
              </div>
              <Button variant="outline" data-testid="button-save-template">
                <i className="fas fa-save mr-2"></i>
                Save as Template
              </Button>
              <Button data-testid="button-publish">
                <i className="fas fa-rocket mr-2"></i>
                Publish Changes
              </Button>
            </div>
          </div>

          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="builder" data-testid="tab-builder">Builder</TabsTrigger>
            <TabsTrigger value="properties" data-testid="tab-properties">Properties</TabsTrigger>
            <TabsTrigger value="styling" data-testid="tab-styling">Styling</TabsTrigger>
            <TabsTrigger value="preview" data-testid="tab-preview">Preview</TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <TabsContent value="builder" className="flex-1 flex m-0">
            <div className="flex-1 flex">
              {/* Template Library */}
              <div className="w-80 bg-white border-r border-slate-200 overflow-y-auto">
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 mb-4">Template Library</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Input
                        placeholder="Section name"
                        value={sectionName}
                        onChange={(e) => setSectionName(e.target.value)}
                        data-testid="input-section-name"
                      />
                    </div>

                    <TemplateSelector
                      templates={templates}
                      selectedTemplateId={selectedTemplate?.id || null}
                      onSelectTemplate={setSelectedTemplate}
                    />

                    <Button 
                      onClick={handleAddSection}
                      disabled={!selectedTemplate || !sectionName.trim() || addSectionMutation.isPending}
                      className="w-full"
                      data-testid="button-add-section"
                    >
                      {addSectionMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
                      Add Section
                    </Button>
                  </div>

                  <Separator className="my-6" />

                  <div>
                    <h4 className="font-medium text-slate-900 mb-3">Quick Actions</h4>
                    <div className="space-y-2">
                      <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-import">
                        <i className="fas fa-upload mr-2"></i>
                        Import Configuration
                      </Button>
                      <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-export">
                        <i className="fas fa-download mr-2"></i>
                        Export Configuration
                      </Button>
                      <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-reset">
                        <i className="fas fa-undo mr-2"></i>
                        Reset to Default
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Canvas Area */}
              <div className="flex-1 p-6 overflow-y-auto">
                {sectionsLoading ? (
                  <div className="text-center py-12">
                    <i className="fas fa-spinner fa-spin text-2xl text-slate-400 mb-4"></i>
                    <p className="text-slate-500">Loading sections...</p>
                  </div>
                ) : sections.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="bg-slate-100 rounded-lg p-8 max-w-md mx-auto">
                      <i className="fas fa-puzzle-piece text-4xl text-slate-400 mb-4"></i>
                      <h3 className="text-lg font-medium text-slate-900 mb-2">Start Building Your CRM</h3>
                      <p className="text-slate-600 mb-4">
                        Select templates from the library to build your custom CRM system. 
                        Each template provides pre-configured functionality for managing different aspects of your business.
                      </p>
                      <div className="text-sm text-slate-500">
                        Choose from templates like Contacts, Deals, Appointments, and Inventory to get started.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-slate-900">
                        CRM Sections ({sections.length})
                      </h3>
                      <div className="text-sm text-slate-500">
                        Drag sections to reorder • Click to configure
                      </div>
                    </div>

                    {sections.map((section, index) => (
                      <Card 
                        key={section.id} 
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          selectedSectionId === section.id ? 'ring-2 ring-blue-500' : ''
                        } ${!section.isVisible ? 'opacity-60' : ''}`}
                        onClick={() => setSelectedSectionId(section.id)}
                        data-testid={`card-section-${index}`}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className={`w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center`}>
                                <i className={`fas fa-${section.template.category === 'contacts' ? 'users' : 
                                  section.template.category === 'deals' ? 'handshake' :
                                  section.template.category === 'appointments' ? 'calendar' : 'boxes'} text-blue-600`}></i>
                              </div>
                              <div>
                                <CardTitle className="text-lg">{section.name}</CardTitle>
                                <Badge variant="secondary" className="text-xs mt-1">
                                  {section.template.category}
                                </Badge>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleVisibility(section.id);
                                }}
                                className="h-8 w-8 p-0"
                                data-testid={`button-toggle-visibility-${index}`}
                              >
                                <i className={`fas fa-${section.isVisible ? 'eye' : 'eye-slash'} text-xs`}></i>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMoveSection(section.id, 'up');
                                }}
                                disabled={index === 0}
                                className="h-8 w-8 p-0"
                                data-testid={`button-move-up-${index}`}
                              >
                                <i className="fas fa-arrow-up text-xs"></i>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMoveSection(section.id, 'down');
                                }}
                                disabled={index === sections.length - 1}
                                className="h-8 w-8 p-0"
                                data-testid={`button-move-down-${index}`}
                              >
                                <i className="fas fa-arrow-down text-xs"></i>
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveSection(section.id);
                                }}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                data-testid={`button-remove-${index}`}
                              >
                                <i className="fas fa-times text-xs"></i>
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="text-sm text-slate-600 mb-3">
                            {section.template.description || "No description available"}
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            <span>Position: {section.position + 1}</span>
                            <span>Template: {section.template.name}</span>
                          </div>
                          {(() => {
                            const config = section.template.config as TemplateConfig | null;
                            return config?.features && config.features.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-3">
                                {config.features.slice(0, 3).map((feature: string, idx: number) => (
                                  <Badge key={idx} variant="outline" className="text-xs">
                                    {feature}
                                  </Badge>
                                ))}
                                {config.features.length > 3 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{config.features.length - 3} more
                                  </Badge>
                                )}
                              </div>
                            );
                          })()}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Properties Panel */}
              <div className="w-80 bg-white border-l border-slate-200 p-4 overflow-y-auto">
                <h3 className="font-semibold text-slate-900 mb-4">Section Properties</h3>
                
                {selectedSection ? (
                  <ScrollArea className="h-full">
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Section Name</label>
                        <Input
                          value={selectedSection.name}
                          onChange={(e) => {
                            updateSectionMutation.mutate({
                              sectionId: selectedSection.id,
                              data: { name: e.target.value }
                            });
                          }}
                          data-testid="input-selected-section-name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Template</label>
                        <div className="p-3 bg-slate-50 rounded-lg">
                          <div className="font-medium">{selectedSection.template.name}</div>
                          <div className="text-sm text-slate-600">{selectedSection.template.category}</div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Visibility</label>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={selectedSection.isVisible}
                            onCheckedChange={() => handleToggleVisibility(selectedSection.id)}
                            data-testid="switch-section-visibility"
                          />
                          <span className="text-sm">{selectedSection.isVisible ? 'Visible' : 'Hidden'}</span>
                        </div>
                      </div>

                      <Separator />

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Configuration</label>
                        <Textarea
                          value={JSON.stringify(selectedSection.config, null, 2)}
                          onChange={(e) => {
                            try {
                              const config = JSON.parse(e.target.value);
                              setSectionConfig(config);
                            } catch (err) {
                              // Invalid JSON, don't update
                            }
                          }}
                          onBlur={() => {
                            if (Object.keys(sectionConfig).length > 0) {
                              handleUpdateSectionConfig(selectedSection.id, sectionConfig);
                            }
                          }}
                          className="h-32 font-mono text-xs"
                          data-testid="textarea-section-config"
                        />
                      </div>
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-8">
                    <i className="fas fa-mouse-pointer text-2xl text-slate-400 mb-3"></i>
                    <p className="text-slate-500 text-sm">
                      Select a section to view and edit its properties
                    </p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="properties" className="flex-1 m-0">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">System Properties</h3>
              <div className="space-y-4 max-w-2xl">
                <Card>
                  <CardHeader>
                    <CardTitle>CRM System Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-sm text-slate-500">System Name</span>
                        <div className="font-medium">{systemName}</div>
                      </div>
                      <div>
                        <span className="text-sm text-slate-500">Total Sections</span>
                        <div className="font-medium">{sections.length}</div>
                      </div>
                      <div>
                        <span className="text-sm text-slate-500">Visible Sections</span>
                        <div className="font-medium">{sections.filter(s => s.isVisible).length}</div>
                      </div>
                      <div>
                        <span className="text-sm text-slate-500">Status</span>
                        <Badge variant="secondary">Draft</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="styling" className="flex-1 m-0">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Styling & Layout</h3>
              <Alert>
                <i className="fas fa-info-circle"></i>
                <AlertDescription>
                  Advanced styling features will be available in the next update.
                </AlertDescription>
              </Alert>
            </div>
          </TabsContent>

          <TabsContent value="preview" className="flex-1 m-0">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Preview Your CRM</h3>
              <div className="border rounded-lg p-6 bg-white">
                {sections.filter(s => s.isVisible).length === 0 ? (
                  <div className="text-center py-8">
                    <i className="fas fa-eye-slash text-2xl text-slate-400 mb-3"></i>
                    <p className="text-slate-500">No visible sections to preview</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sections.filter(s => s.isVisible).map((section, index) => (
                      <div key={section.id} className="border rounded-lg p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                            <i className={`fas fa-${section.template.category === 'contacts' ? 'users' : 
                              section.template.category === 'deals' ? 'handshake' :
                              section.template.category === 'appointments' ? 'calendar' : 'boxes'} text-blue-600 text-sm`}></i>
                          </div>
                          <div>
                            <h4 className="font-medium">{section.name}</h4>
                            <p className="text-sm text-slate-600">{section.template.description}</p>
                          </div>
                        </div>
                        <div className="bg-slate-50 rounded p-4 text-center text-slate-500 text-sm">
                          {section.template.name} component will render here
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}