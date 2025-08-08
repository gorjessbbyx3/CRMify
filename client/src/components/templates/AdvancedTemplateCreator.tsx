import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { InsertCrmTemplate, TemplateConfig, TemplateField } from "@shared/schema";

const templateSchema = z.object({
  name: z.string().min(1, "Template name is required"),
  category: z.enum(["appointments", "contacts", "deals", "inventory"]),
  description: z.string().optional(),
  previewImage: z.string().url().optional().or(z.literal("")),
});

type TemplateFormData = z.infer<typeof templateSchema>;

interface AdvancedTemplateCreatorProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  existingTemplate?: any;
}

export default function AdvancedTemplateCreator({ 
  isOpen, 
  onClose, 
  onSuccess,
  existingTemplate 
}: AdvancedTemplateCreatorProps) {
  const { toast } = useToast();
  const [features, setFeatures] = useState<string[]>(existingTemplate?.config?.features || []);
  const [newFeature, setNewFeature] = useState("");
  const [fields, setFields] = useState<TemplateField[]>(existingTemplate?.config?.fields || []);
  const [currentField, setCurrentField] = useState<Partial<TemplateField>>({});
  const [uiConfig, setUiConfig] = useState({
    layout: existingTemplate?.config?.ui?.layout || "list",
    searchable: existingTemplate?.config?.ui?.searchable || true,
    sortable: existingTemplate?.config?.ui?.sortable || true,
    filterable: existingTemplate?.config?.ui?.filterable || true,
    pagination: existingTemplate?.config?.ui?.pagination || true,
    columns: existingTemplate?.config?.ui?.columns || 3,
  });

  const form = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: existingTemplate?.name || "",
      category: existingTemplate?.category || "contacts",
      description: existingTemplate?.description || "",
      previewImage: existingTemplate?.previewImage || "",
    },
  });

  const createTemplateMutation = useMutation({
    mutationFn: async (templateData: InsertCrmTemplate) => {
      return await apiRequest("POST", "/api/templates", templateData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Template created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      onSuccess?.();
      onClose();
      form.reset();
      setFeatures([]);
      setFields([]);
      setCurrentField({});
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
        description: "Failed to create template.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: TemplateFormData) => {
    const config: TemplateConfig = {
      features: features.length > 0 ? features : undefined,
      fields: fields.length > 0 ? fields : undefined,
      ui: uiConfig,
    };

    const templateData: InsertCrmTemplate = {
      ...data,
      config,
      isActive: true,
    };

    createTemplateMutation.mutate(templateData);
  };

  const addFeature = () => {
    if (newFeature.trim() && !features.includes(newFeature.trim())) {
      setFeatures([...features, newFeature.trim()]);
      setNewFeature("");
    }
  };

  const removeFeature = (feature: string) => {
    setFeatures(features.filter(f => f !== feature));
  };

  const addField = () => {
    if (currentField.name && currentField.label && currentField.type) {
      const newField: TemplateField = {
        name: currentField.name,
        label: currentField.label,
        type: currentField.type,
        required: currentField.required || false,
        options: currentField.options || [],
      };
      setFields([...fields, newField]);
      setCurrentField({});
    }
  };

  const removeField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const fieldTypes = [
    { value: "text", label: "Text" },
    { value: "email", label: "Email" },
    { value: "phone", label: "Phone" },
    { value: "number", label: "Number" },
    { value: "date", label: "Date" },
    { value: "select", label: "Dropdown" },
    { value: "textarea", label: "Text Area" },
    { value: "checkbox", label: "Checkbox" },
    { value: "file", label: "File Upload" },
  ];

  const layoutOptions = [
    { value: "list", label: "List View" },
    { value: "grid", label: "Grid View" },
    { value: "card", label: "Card View" },
    { value: "table", label: "Table View" },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>
            {existingTemplate ? "Edit Template" : "Create Custom Template"}
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[calc(90vh-200px)] overflow-y-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
              {/* Basic Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Template Name</FormLabel>
                          <FormControl>
                            <Input placeholder="My Custom Template" {...field} data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-category">
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="appointments">Appointments</SelectItem>
                              <SelectItem value="contacts">Contacts</SelectItem>
                              <SelectItem value="deals">Deals</SelectItem>
                              <SelectItem value="inventory">Inventory</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe what this template does..." 
                            {...field} 
                            data-testid="textarea-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="previewImage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preview Image URL (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/preview.jpg" 
                            {...field} 
                            data-testid="input-preview-image"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Features */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Features</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      value={newFeature}
                      onChange={(e) => setNewFeature(e.target.value)}
                      placeholder="Add a feature..."
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                      data-testid="input-new-feature"
                    />
                    <Button type="button" onClick={addFeature} data-testid="button-add-feature">
                      Add
                    </Button>
                  </div>
                  
                  {features.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {features.map((feature, index) => (
                        <Badge key={index} variant="secondary" className="gap-1">
                          {feature}
                          <button
                            type="button"
                            onClick={() => removeFeature(feature)}
                            className="ml-1 text-xs hover:text-red-600"
                            data-testid={`button-remove-feature-${index}`}
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Custom Fields */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Custom Fields</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg">
                    <Input
                      placeholder="Field name (e.g., priority)"
                      value={currentField.name || ""}
                      onChange={(e) => setCurrentField({ ...currentField, name: e.target.value })}
                      data-testid="input-field-name"
                    />
                    <Input
                      placeholder="Field label (e.g., Priority Level)"
                      value={currentField.label || ""}
                      onChange={(e) => setCurrentField({ ...currentField, label: e.target.value })}
                      data-testid="input-field-label"
                    />
                    <Select 
                      value={currentField.type || ""} 
                      onValueChange={(value) => setCurrentField({ ...currentField, type: value as any })}
                    >
                      <SelectTrigger data-testid="select-field-type">
                        <SelectValue placeholder="Field type" />
                      </SelectTrigger>
                      <SelectContent>
                        {fieldTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={currentField.required || false}
                        onCheckedChange={(checked) => setCurrentField({ ...currentField, required: checked })}
                        data-testid="switch-field-required"
                      />
                      <label className="text-sm">Required</label>
                    </div>
                    {currentField.type === "select" && (
                      <div className="col-span-2">
                        <Input
                          placeholder="Options (comma-separated)"
                          value={currentField.options?.join(", ") || ""}
                          onChange={(e) => setCurrentField({ 
                            ...currentField, 
                            options: e.target.value.split(",").map(s => s.trim()).filter(Boolean)
                          })}
                          data-testid="input-field-options"
                        />
                      </div>
                    )}
                    <div className="col-span-2">
                      <Button type="button" onClick={addField} className="w-full" data-testid="button-add-field">
                        Add Field
                      </Button>
                    </div>
                  </div>

                  {fields.length > 0 && (
                    <div className="space-y-2">
                      {fields.map((field, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <span className="font-medium">{field.label}</span>
                            <span className="text-sm text-slate-500 ml-2">({field.type})</span>
                            {field.required && <Badge variant="destructive" className="ml-2 text-xs">Required</Badge>}
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeField(index)}
                            className="text-red-600 hover:text-red-700"
                            data-testid={`button-remove-field-${index}`}
                          >
                            <i className="fas fa-trash"></i>
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* UI Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">UI Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Layout</label>
                      <Select 
                        value={uiConfig.layout} 
                        onValueChange={(value) => setUiConfig({ ...uiConfig, layout: value as any })}
                      >
                        <SelectTrigger data-testid="select-layout">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {layoutOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Columns</label>
                      <Input
                        type="number"
                        min="1"
                        max="6"
                        value={uiConfig.columns}
                        onChange={(e) => setUiConfig({ ...uiConfig, columns: parseInt(e.target.value) || 3 })}
                        data-testid="input-columns"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {["searchable", "sortable", "filterable", "pagination"].map((key) => (
                      <div key={key} className="flex items-center space-x-2">
                        <Switch
                          checked={uiConfig[key as keyof typeof uiConfig] as boolean}
                          onCheckedChange={(checked) => setUiConfig({ ...uiConfig, [key]: checked })}
                          data-testid={`switch-${key}`}
                        />
                        <label className="text-sm capitalize">{key}</label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={onClose} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createTemplateMutation.isPending}
                  data-testid="button-create"
                >
                  {createTemplateMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
                  {existingTemplate ? "Update Template" : "Create Template"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}