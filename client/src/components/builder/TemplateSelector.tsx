import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import TemplateCard from "@/components/TemplateCard";
import type { CrmTemplate } from "@shared/schema";

interface TemplateSelectorProps {
  templates: CrmTemplate[];
  onSelectTemplate: (template: CrmTemplate) => void;
  selectedTemplateId?: string;
}

export default function TemplateSelector({ 
  templates, 
  onSelectTemplate, 
  selectedTemplateId 
}: TemplateSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const templatesByCategory = templates.reduce((acc, template) => {
    if (!acc[template.category]) {
      acc[template.category] = [];
    }
    acc[template.category].push(template);
    return acc;
  }, {} as Record<string, CrmTemplate[]>);

  const categories = [
    { id: "all", name: "All Templates", icon: "fas fa-th-large", count: templates.length },
    { id: "appointments", name: "Appointments", icon: "fas fa-calendar-alt", count: templatesByCategory.appointments?.length || 0 },
    { id: "contacts", name: "Contacts", icon: "fas fa-users", count: templatesByCategory.contacts?.length || 0 },
    { id: "deals", name: "Deals", icon: "fas fa-handshake", count: templatesByCategory.deals?.length || 0 },
    { id: "inventory", name: "Inventory", icon: "fas fa-boxes", count: templatesByCategory.inventory?.length || 0 },
  ];

  const filteredTemplates = templates.filter((template) => {
    const matchesCategory = selectedCategory === "all" || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
    <div className="bg-slate-50 border-r border-slate-200 p-4 h-full overflow-y-auto">
      <div className="space-y-4">
        {/* Header */}
        <div>
          <h4 className="font-semibold text-slate-900 mb-2">Template Library</h4>
          <p className="text-sm text-slate-600">
            Choose templates to add to your CRM
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 text-sm"></i>
          <Input
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>

        {/* Category Filter */}
        <div className="space-y-2">
          <h5 className="text-sm font-medium text-slate-700">Categories</h5>
          <div className="space-y-1">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className="w-full justify-between text-sm"
              >
                <div className="flex items-center space-x-2">
                  <i className={`${category.icon} text-xs`}></i>
                  <span>{category.name}</span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {category.count}
                </Badge>
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* Templates Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-sm font-medium text-slate-700">
              Templates ({filteredTemplates.length})
            </h5>
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSearchQuery("")}
                className="text-xs"
              >
                Clear
              </Button>
            )}
          </div>

          {filteredTemplates.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-slate-200 rounded-lg flex items-center justify-center mx-auto mb-3">
                <i className="fas fa-search text-slate-400"></i>
              </div>
              <p className="text-sm text-slate-600">No templates found</p>
              <p className="text-xs text-slate-500 mt-1">
                Try adjusting your search or filters
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTemplates.map((template) => (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedTemplateId === template.id 
                      ? 'ring-2 ring-primary-500 bg-primary-50' 
                      : 'hover:border-primary-300'
                  }`}
                  onClick={() => onSelectTemplate(template)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 bg-${getTemplateColor(template.category)}-100 rounded flex items-center justify-center`}>
                        <i className={`${getTemplateIcon(template.category)} text-${getTemplateColor(template.category)}-600 text-sm`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm truncate">{template.name}</CardTitle>
                        <Badge variant="outline" className="text-xs mt-1">
                          {template.category}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {template.description}
                    </p>
                    {template.config?.features && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {template.config.features.slice(0, 2).map((feature: string, index: number) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                        {template.config.features.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{template.config.features.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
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
