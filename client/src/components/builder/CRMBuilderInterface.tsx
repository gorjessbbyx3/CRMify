import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import TemplateSelector from "./TemplateSelector";
import type { CrmTemplate, InsertCrmSection, TemplateConfig } from "@shared/schema";

interface BuilderSection {
  id: string;
  templateId: string;
  name: string;
  position: number;
  template: CrmTemplate;
  config: any;
}

interface CRMBuilderInterfaceProps {
  systemId: string;
  systemName: string;
  templates: CrmTemplate[];
}

export default function CRMBuilderInterface({ 
  systemId, 
  systemName, 
  templates 
}: CRMBuilderInterfaceProps) {
  const { toast } = useToast();
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<CrmTemplate | null>(null);
  const [sectionName, setSectionName] = useState("");

  const addSectionMutation = useMutation({
    mutationFn: async (sectionData: InsertCrmSection) => {
      return await apiRequest("POST", `/api/crm-systems/${systemId}/sections`, sectionData);
    },
    onSuccess: () => {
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

  const handleAddSection = () => {
    if (!selectedTemplate || !sectionName.trim()) {
      toast({
        title: "Error",
        description: "Please select a template and enter a section name.",
        variant: "destructive",
      });
      return;
    }

    const newSection: BuilderSection = {
      id: `temp-${Date.now()}`,
      templateId: selectedTemplate.id,
      name: sectionName.trim(),
      position: sections.length,
      template: selectedTemplate,
      config: selectedTemplate.config || {},
    };

    setSections([...sections, newSection]);

    // Save to backend
    const sectionData: InsertCrmSection = {
      crmSystemId: systemId,
      templateId: selectedTemplate.id,
      name: sectionName.trim(),
      position: sections.length,
      config: selectedTemplate.config || {},
    };

    addSectionMutation.mutate(sectionData);
  };

  const handleRemoveSection = useCallback((sectionId: string) => {
    setSections(sections.filter(s => s.id !== sectionId));
  }, [sections]);

  const handleMoveSection = useCallback((sectionId: string, direction: 'up' | 'down') => {
    const currentIndex = sections.findIndex(s => s.id === sectionId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= sections.length) return;

    const newSections = [...sections];
    [newSections[currentIndex], newSections[newIndex]] = [newSections[newIndex], newSections[currentIndex]];
    
    // Update positions
    newSections.forEach((section, index) => {
      section.position = index;
    });

    setSections(newSections);
  }, [sections]);

  const getTemplateColor = (category: string): string => {
    const colors: Record<string, string> = {
      appointments: 'blue',
      contacts: 'purple',
      deals: 'red',
      inventory: 'orange',
    };
    return colors[category] || 'gray';
  };

  const getTemplateIcon = (category: string): string => {
    const icons: Record<string, string> = {
      appointments: 'fas fa-calendar',
      contacts: 'fas fa-users',
      deals: 'fas fa-handshake',
      inventory: 'fas fa-boxes',
    };
    return icons[category] || 'fas fa-puzzle-piece';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      {/* Builder Header */}
      <div className="bg-slate-900 text-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold">{systemName}</h3>
            <Badge variant="secondary" className="bg-slate-700 text-slate-200">
              Draft
            </Badge>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="ghost" 
              className="text-slate-300 hover:text-white hover:bg-slate-800"
              onClick={() => window.location.href = `/dashboard/${systemId}`}
            >
              <i className="fas fa-eye mr-1"></i> Preview
            </Button>
            <Button 
              className="bg-primary-600 hover:bg-primary-700"
              onClick={() => toast({ title: "Success", description: "CRM saved successfully!" })}
            >
              Save & Deploy
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-4 min-h-[600px]">
        {/* Sidebar - Template Library */}
        <div className="bg-slate-50 border-r border-slate-200">
          <TemplateSelector
            templates={templates}
            onSelectTemplate={(template) => {
              setSelectedTemplate(template);
              setSectionName(template.name);
            }}
            selectedTemplateId={selectedTemplate?.id}
          />
        </div>

        {/* Main Builder Area */}
        <div className="lg:col-span-2 p-6 bg-slate-50">
          {/* Add Section Form */}
          <div className="mb-6 bg-white rounded-lg border border-slate-200 p-4">
            <h4 className="font-medium text-slate-900 mb-3">Add New Section</h4>
            <div className="space-y-3">
              <Input
                placeholder="Section name"
                value={sectionName}
                onChange={(e) => setSectionName(e.target.value)}
              />
              <div className="flex items-center space-x-2">
                <div className="flex-1">
                  {selectedTemplate ? (
                    <div className="flex items-center space-x-3 p-3 bg-primary-50 border border-primary-200 rounded-lg">
                      <div className={`w-8 h-8 bg-${getTemplateColor(selectedTemplate.category)}-100 rounded flex items-center justify-center`}>
                        <i className={`${getTemplateIcon(selectedTemplate.category)} text-${getTemplateColor(selectedTemplate.category)}-600 text-sm`}></i>
                      </div>
                      <div>
                        <div className="font-medium text-sm">{selectedTemplate.name}</div>
                        <div className="text-xs text-slate-500 capitalize">{selectedTemplate.category}</div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 border border-dashed border-slate-300 rounded-lg text-center text-sm text-slate-500">
                      Select a template from the sidebar
                    </div>
                  )}
                </div>
                <Button
                  onClick={handleAddSection}
                  disabled={!selectedTemplate || !sectionName.trim() || addSectionMutation.isPending}
                >
                  {addSectionMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
                  Add
                </Button>
              </div>
            </div>
          </div>

          {/* Built Sections */}
          {sections.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-dashed border-slate-300">
              <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-mouse-pointer text-slate-400 text-2xl"></i>
              </div>
              <h3 className="text-lg font-medium text-slate-900 mb-2">Start Building Your CRM</h3>
              <p className="text-slate-600 mb-4">
                Select templates from the sidebar and add them as sections to build your custom CRM.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sections.map((section, index) => (
                <Card key={section.id} className="border-2 border-dashed border-primary-300 bg-primary-50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 bg-${getTemplateColor(section.template.category)}-100 rounded-lg flex items-center justify-center`}>
                          <i className={`${getTemplateIcon(section.template.category)} text-${getTemplateColor(section.template.category)}-600`}></i>
                        </div>
                        <div>
                          <CardTitle className="text-lg">{section.name}</CardTitle>
                          <Badge variant="outline" className="text-xs">
                            {section.template.name}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveSection(section.id, 'up')}
                          disabled={index === 0}
                          className="h-8 w-8 p-0"
                        >
                          <i className="fas fa-arrow-up text-xs"></i>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveSection(section.id, 'down')}
                          disabled={index === sections.length - 1}
                          className="h-8 w-8 p-0"
                        >
                          <i className="fas fa-arrow-down text-xs"></i>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveSection(section.id)}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <i className="fas fa-times text-xs"></i>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-white rounded border p-4">
                      <div className="text-sm text-slate-600 mb-2">
                        {section.template.description}
                      </div>
                      <div className="text-xs text-slate-500">
                        Category: {section.template.category} • Position: {section.position + 1}
                      </div>
                      {(() => {
                        const config = section.template.config as TemplateConfig | null;
                        return config?.features && config.features.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {config.features.map((feature: string, idx: number) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Properties Panel */}
        <div className="bg-white border-l border-slate-200 p-4">
          <h4 className="font-semibold text-slate-900 mb-4">Properties</h4>
          
          <div className="space-y-6 text-sm">
            <div>
              <label className="block text-slate-600 mb-2 font-medium">System Overview</label>
              <div className="space-y-3">
                <div>
                  <span className="text-xs text-slate-500">CRM Name</span>
                  <div className="text-sm font-medium text-slate-900">{systemName}</div>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Total Sections</span>
                  <div className="text-sm font-medium text-slate-900">{sections.length}</div>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Status</span>
                  <Badge variant="secondary" className="text-xs">Draft</Badge>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <label className="block text-slate-600 mb-2 font-medium">Section Breakdown</label>
              <div className="space-y-2">
                {Object.entries(
                  sections.reduce((acc, section) => {
                    acc[section.template.category] = (acc[section.template.category] || 0) + 1;
                    return acc;
                  }, {} as Record<string, number>)
                ).map(([category, count]) => (
                  <div key={category} className="flex justify-between items-center text-xs">
                    <span className="capitalize flex items-center space-x-2">
                      <i className={`${getTemplateIcon(category)} text-${getTemplateColor(category)}-600`}></i>
                      <span>{category}</span>
                    </span>
                    <Badge variant="outline" className="text-xs">{count}</Badge>
                  </div>
                ))}
                {sections.length === 0 && (
                  <div className="text-xs text-slate-500 italic">No sections added yet</div>
                )}
              </div>
            </div>

            <Separator />

            <div>
              <label className="block text-slate-600 mb-2 font-medium">Quick Actions</label>
              <div className="space-y-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start text-xs"
                  onClick={() => window.location.href = `/dashboard/${systemId}`}
                >
                  <i className="fas fa-eye mr-2"></i>
                  Preview CRM
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full justify-start text-xs"
                  onClick={() => setSections([])}
                >
                  <i className="fas fa-trash mr-2"></i>
                  Clear All
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
