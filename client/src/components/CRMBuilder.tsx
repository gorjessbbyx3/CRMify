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
import type { CrmTemplate, InsertCrmSection } from "@shared/schema";

interface CRMBuilderProps {
  systemId: string;
  systemName: string;
  templates: CrmTemplate[];
}

interface BuilderSection {
  id: string;
  templateId: string;
  name: string;
  position: number;
  template: CrmTemplate;
  config: any;
}

export default function CRMBuilder({ systemId, systemName, templates }: CRMBuilderProps) {
  const { toast } = useToast();
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [sectionName, setSectionName] = useState("");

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
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Section added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-systems", systemId, "sections"] });
      setSelectedTemplate("");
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

    const template = templates.find(t => t.id === selectedTemplate);
    if (!template) return;

    const newSection: BuilderSection = {
      id: `temp-${Date.now()}`,
      templateId: selectedTemplate,
      name: sectionName.trim(),
      position: sections.length,
      template,
      config: template.config || {},
    };

    setSections([...sections, newSection]);

    // Save to backend
    const sectionData: InsertCrmSection = {
      crmSystemId: systemId,
      templateId: selectedTemplate,
      name: sectionName.trim(),
      position: sections.length,
      config: template.config || {},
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
              className="text-slate-300 hover:text-white"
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
        <div className="bg-slate-50 border-r border-slate-200 p-4">
          <h4 className="font-semibold text-slate-900 mb-4">Add Sections</h4>
          
          {/* Add Section Form */}
          <div className="space-y-3 mb-6">
            <Input
              placeholder="Section name"
              value={sectionName}
              onChange={(e) => setSectionName(e.target.value)}
            />
            <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
              <SelectTrigger>
                <SelectValue placeholder="Select template" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(templatesByCategory).map(([category, categoryTemplates]) => (
                  <div key={category}>
                    <div className="px-2 py-1 text-xs font-semibold text-slate-500 uppercase">
                      {category}
                    </div>
                    {categoryTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleAddSection}
              disabled={!selectedTemplate || !sectionName.trim() || addSectionMutation.isPending}
              className="w-full"
            >
              {addSectionMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
              Add Section
            </Button>
          </div>

          {/* Available Templates */}
          <div className="space-y-3">
            <h5 className="text-sm font-semibold text-slate-700">Available Templates</h5>
            {Object.entries(templatesByCategory).map(([category, categoryTemplates]) => (
              <div key={category}>
                <div className="text-xs font-medium text-slate-500 uppercase mb-2">{category}</div>
                {categoryTemplates.map((template) => (
                  <div
                    key={template.id}
                    className="bg-white border border-slate-200 rounded-lg p-3 cursor-pointer hover:border-primary-300 transition-colors mb-2"
                    onClick={() => {
                      setSelectedTemplate(template.id);
                      setSectionName(template.name);
                    }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 bg-${getTemplateColor(template.category)}-100 rounded flex items-center justify-center`}>
                        <i className={`${getTemplateIcon(template.category)} text-${getTemplateColor(template.category)}-600 text-sm`}></i>
                      </div>
                      <div>
                        <div className="font-medium text-slate-900 text-sm">{template.name}</div>
                        <div className="text-xs text-slate-500">{template.category}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Main Builder Area */}
        <div className="lg:col-span-2 p-6">
          {sections.length === 0 ? (
            <div className="text-center text-slate-500 mb-6">
              <i className="fas fa-mouse-pointer text-2xl mb-2"></i>
              <p>Add sections from the sidebar to build your CRM</p>
            </div>
          ) : (
            <div className="space-y-4">
              {sections.map((section, index) => (
                <Card key={section.id} className="border-2 border-dashed border-primary-300 bg-primary-50">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{section.name}</CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {section.template.name}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveSection(section.id, 'up')}
                          disabled={index === 0}
                        >
                          <i className="fas fa-arrow-up"></i>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMoveSection(section.id, 'down')}
                          disabled={index === sections.length - 1}
                        >
                          <i className="fas fa-arrow-down"></i>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveSection(section.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <i className="fas fa-times"></i>
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-white rounded border p-4">
                      <div className="text-sm text-slate-600 mb-2">Preview: {section.template.description}</div>
                      <div className="text-xs text-slate-500">
                        Template: {section.template.name} • Category: {section.template.category}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Properties Panel */}
        <div className="bg-slate-50 border-l border-slate-200 p-4">
          <h4 className="font-semibold text-slate-900 mb-4">Properties</h4>
          {sections.length === 0 ? (
            <div className="text-sm text-slate-500">
              Select a section to configure its properties
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <div>
                <label className="block text-slate-600 mb-1">CRM Name</label>
                <Input value={systemName} disabled className="text-sm" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Total Sections</label>
                <Input value={sections.length.toString()} disabled className="text-sm" />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">Status</label>
                <Input value="Draft" disabled className="text-sm" />
              </div>
              <div>
                <h5 className="font-medium text-slate-700 mb-2">Section Types</h5>
                <div className="space-y-1">
                  {Object.entries(
                    sections.reduce((acc, section) => {
                      acc[section.template.category] = (acc[section.template.category] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  ).map(([category, count]) => (
                    <div key={category} className="flex justify-between text-xs">
                      <span className="capitalize">{category}</span>
                      <span>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
