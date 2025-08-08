import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import { EnhancedTemplateCard } from "@/components/templates/EnhancedTemplateCard";
import TemplatePreviewModal from "@/components/templates/TemplatePreviewModal";
import AdvancedTemplateCreator from "@/components/templates/AdvancedTemplateCreator";
import AIGeneratorModal from "@/components/templates/AIGeneratorModal"; // Import the new AI generator modal
import type { CrmTemplate } from "@shared/schema";

export default function Templates() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewTemplate, setPreviewTemplate] = useState<CrmTemplate | null>(null);
  const [showTemplateCreator, setShowTemplateCreator] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false); // State for AI generator modal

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

  const {
    data: templates,
    isLoading: templatesLoading,
    error: templatesError
  } = useQuery<CrmTemplate[]>({
    queryKey: ["/api/templates"],
    enabled: isAuthenticated,
    retry: false,
  });

  if (authLoading || templatesLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            <Skeleton className="h-12 w-64" />
            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-64 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (templatesError && isUnauthorizedError(templatesError as Error)) {
    return null; // Will redirect via useEffect
  }

  const categories = [
    { id: "all", name: "All Templates", icon: "fas fa-th-large", count: templates?.length || 0 },
    { id: "appointments", name: "Appointments", icon: "fas fa-calendar-alt", count: templates?.filter((t: CrmTemplate) => t.category === 'appointments').length || 0 },
    { id: "contacts", name: "Contacts", icon: "fas fa-users", count: templates?.filter((t: CrmTemplate) => t.category === 'contacts').length || 0 },
    { id: "deals", name: "Deals", icon: "fas fa-handshake", count: templates?.filter((t: CrmTemplate) => t.category === 'deals').length || 0 },
    { id: "inventory", name: "Inventory", icon: "fas fa-boxes", count: templates?.filter((t: CrmTemplate) => t.category === 'inventory').length || 0 },
  ];

  const filteredTemplates = templates?.filter((template: CrmTemplate) => {
    const matchesCategory = selectedCategory === "all" || template.category === selectedCategory;
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }) || [];

  // Handlers for EnhancedTemplateCard
  const handleSelectTemplate = (template: CrmTemplate) => {
    toast({
      title: "Template Selected",
      description: `${template.name} will be added to your CRM.`,
    });
  };

  const handlePreviewTemplate = (template: CrmTemplate) => {
    setPreviewTemplate(template);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            CRM Templates
          </h1>
          <p className="text-slate-600">
            Choose from our collection of pre-built templates to quickly add functionality to your CRM system.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="flex-1">
            <div className="relative">
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
              <Input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className="whitespace-nowrap"
                data-testid={`category-${category.id}`}
              >
                <i className={`${category.icon} mr-2`}></i>
                {category.name}
                {category.count > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {category.count}
                  </Badge>
                )}
              </Button>
            ))}
            {/* AI Generator Button */}
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => setShowAIGenerator(true)}
                className="bg-purple-600 hover:bg-purple-700"
              >
                <i className="fas fa-magic mr-2" />
                AI Generate
              </Button>
              {/* Create Template Button */}
              <Button 
                onClick={() => setShowTemplateCreator(true)}
                className="bg-primary-600 hover:bg-primary-700"
              >
                <i className="fas fa-plus mr-2" />
                Create Template
              </Button>
            </div>
          </div>
        </div>

        {/* Templates Grid */}
        {!templates || templates.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-puzzle-piece text-slate-400 text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                No Templates Available
              </h3>
              <p className="text-slate-600 mb-6">
                Templates haven't been initialized yet. Click the button below to create default templates.
              </p>
              <Button onClick={() => window.location.href = '/'}>
                <i className="fas fa-home mr-2"></i>
                Go to Home
              </Button>
            </CardContent>
          </Card>
        ) : filteredTemplates.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-search text-slate-400 text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                No Templates Found
              </h3>
              <p className="text-slate-600 mb-6">
                Try adjusting your search or category filter to find templates.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900">
                {selectedCategory === "all" 
                  ? `All Templates (${filteredTemplates.length})`
                  : `${categories.find(c => c.id === selectedCategory)?.name || selectedCategory} Templates (${filteredTemplates.length})`
                }
              </h2>
              <Button variant="outline" size="sm">
                <i className="fas fa-sort mr-2"></i>
                Sort by Popular
              </Button>
            </div>

            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
              {filteredTemplates.map((template: CrmTemplate) => (
                <EnhancedTemplateCard
                    key={template.id}
                    template={template}
                    onSelect={handleSelectTemplate}
                    onPreview={handlePreviewTemplate}
                  />
              ))}
            </div>
          </>
        )}

        {/* Template Categories Overview */}
        {templates && templates.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-slate-900 mb-8">Template Categories</h2>
            <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6">
              {categories.slice(1).map((category) => (
                <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                        <i className={`${category.icon} text-primary-600`}></i>
                      </div>
                      <div>
                        <CardTitle className="text-lg">{category.name}</CardTitle>
                        <p className="text-sm text-slate-500">{category.count} templates</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-600 text-sm mb-4">
                      {getCategoryDescription(category.id)}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCategory(category.id)}
                      className="w-full"
                    >
                      Browse Templates
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Template Preview Modal */}
        <TemplatePreviewModal
          template={previewTemplate}
          isOpen={!!previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onUse={(template) => {
            toast({
              title: "Template Selected",
              description: `${template.name} will be added to your CRM.`,
            });
            setPreviewTemplate(null);
          }}
        />

        {/* Advanced Template Creator */}
        <AdvancedTemplateCreator
          isOpen={showTemplateCreator}
          onClose={() => setShowTemplateCreator(false)}
          onSuccess={() => {
            toast({
              title: "Success",
              description: "Template created successfully.",
            });
            // Potentially refetch templates here if needed
          }}
        />

        {/* AI Generator Modal */}
        <AIGeneratorModal
          isOpen={showAIGenerator}
          onClose={() => setShowAIGenerator(false)}
          onSuccess={(newTemplate) => {
            toast({
              title: "Success",
              description: "Template generated successfully.",
            });
            // Potentially refetch templates or add newTemplate to the list
          }}
        />
      </div>
    </div>
  );
}

function getCategoryDescription(categoryId: string): string {
  const descriptions: Record<string, string> = {
    appointments: "Schedule meetings, book appointments, and manage calendars with automated reminders.",
    contacts: "Organize customer information, track interactions, and manage contact relationships.",
    deals: "Manage sales pipelines, track opportunities, and forecast revenue with visual tools.",
    inventory: "Monitor stock levels, manage products, and automate reordering processes.",
  };
  return descriptions[categoryId] || "Customize your CRM with specialized templates.";
}