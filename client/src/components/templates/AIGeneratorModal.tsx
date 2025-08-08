import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { CrmTemplate } from "@shared/schema";
import type { TemplateGenerationRequest } from "@shared/schema";

interface AIGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (template: CrmTemplate) => void;
}

const aiGeneratorSchema = z.object({
  businessType: z.string().min(1, "Business type is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  requirements: z.string().optional(),
});

type AIGeneratorFormData = z.infer<typeof aiGeneratorSchema>;

export default function AIGeneratorModal({ isOpen, onClose, onSuccess }: AIGeneratorModalProps) {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTemplate, setGeneratedTemplate] = useState<CrmTemplate | null>(null);

  const form = useForm<AIGeneratorFormData>({
    resolver: zodResolver(aiGeneratorSchema),
    defaultValues: {
      businessType: "",
      description: "",
      requirements: "",
    },
  });

  const generateTemplateMutation = useMutation({
    mutationFn: async (data: AIGeneratorFormData) => {
      setIsGenerating(true);
      const response = await apiRequest("POST", "/api/templates/generate", data);
      return await response.json();
    },
    onSuccess: (template: CrmTemplate) => {
      setGeneratedTemplate(template);
      setIsGenerating(false);
      toast({
        title: "Success",
        description: "Template generated successfully using AI!",
      });
    },
    onError: (error: Error) => {
      setIsGenerating(false);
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
        description: "Failed to generate template. Please try again.",
        variant: "destructive",
      });
    },
  });

  const saveTemplateMutation = useMutation({
    mutationFn: async (template: CrmTemplate) => {
      const response = await apiRequest("POST", "/api/templates", {
        ...template,
        id: undefined, // Let backend generate new ID
      });
      return await response.json();
    },
    onSuccess: (savedTemplate: CrmTemplate) => {
      queryClient.invalidateQueries({ queryKey: ["/api/templates"] });
      onSuccess(savedTemplate);
      handleClose();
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
        description: "Failed to save template. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = (data: AIGeneratorFormData) => {
    generateTemplateMutation.mutate(data);
  };

  const handleSaveTemplate = () => {
    if (generatedTemplate) {
      saveTemplateMutation.mutate(generatedTemplate);
    }
  };

  const handleClose = () => {
    form.reset();
    setGeneratedTemplate(null);
    setIsGenerating(false);
    onClose();
  };

  const businessTypes = [
    "Real Estate",
    "Healthcare",
    "Retail",
    "Consulting",
    "Education",
    "Restaurant",
    "E-commerce",
    "Manufacturing",
    "Professional Services",
    "Non-profit",
    "Other"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <i className="fas fa-magic mr-2 text-purple-600"></i>
            AI Template Generator
          </DialogTitle>
        </DialogHeader>

        {!generatedTemplate ? (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-6">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="businessType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Type</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                          <option value="">Select your business type</option>
                          {businessTypes.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Description</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Describe your business, what you do, and who your customers are..."
                          className="min-h-[100px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="requirements"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specific Requirements (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Any specific features, workflows, or data fields you need..."
                          className="min-h-[80px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={isGenerating}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {isGenerating && <i className="fas fa-spinner fa-spin mr-2"></i>}
                  {isGenerating ? "Generating..." : "Generate Template"}
                </Button>
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        ) : (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-lg mb-2">{generatedTemplate.name}</h3>
              <p className="text-gray-600 mb-3">{generatedTemplate.description}</p>
              <div className="flex gap-2 mb-3">
                <Badge variant="secondary">{generatedTemplate.category}</Badge>
                <Badge variant="outline">{generatedTemplate.complexity}</Badge>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="font-medium mb-3">Template Features</h4>
              <div className="space-y-2">
                {generatedTemplate.fields?.map((field, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="font-medium">{field.label}</span>
                    <Badge variant="outline" className="text-xs">
                      {field.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {generatedTemplate.workflows && generatedTemplate.workflows.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Suggested Workflows</h4>
                <div className="space-y-2">
                  {generatedTemplate.workflows.map((workflow, index) => (
                    <div key={index} className="p-2 bg-blue-50 rounded">
                      <span className="font-medium">{workflow.name}</span>
                      <p className="text-sm text-gray-600">{workflow.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={handleSaveTemplate}
                disabled={saveTemplateMutation.isPending}
                className="bg-green-600 hover:bg-green-700"
              >
                {saveTemplateMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
                Save Template
              </Button>
              <Button
                variant="outline"
                onClick={() => setGeneratedTemplate(null)}
                disabled={saveTemplateMutation.isPending}
              >
                Generate Another
              </Button>
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={saveTemplateMutation.isPending}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}