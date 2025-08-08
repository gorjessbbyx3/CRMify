
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { isUnauthorizedError } from '@/lib/authUtils';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Wand2, Sparkles, Lightbulb } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface AITemplateGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onTemplatesGenerated: (templates: any[]) => void;
}

interface GenerationRequest {
  businessType: string;
  industry: string;
  moduleType: 'appointments' | 'contacts' | 'deals' | 'inventory';
  requirements: string;
  stylePreference: 'minimal' | 'corporate' | 'creative' | 'dark' | 'playful';
  features: string[];
}

export function AITemplateGenerator({ isOpen, onClose, onTemplatesGenerated }: AITemplateGeneratorProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<GenerationRequest>({
    businessType: '',
    industry: '',
    moduleType: 'contacts',
    requirements: '',
    stylePreference: 'corporate',
    features: []
  });

  const [generationType, setGenerationType] = useState<'single' | 'multiple'>('multiple');
  const [generatedTemplates, setGeneratedTemplates] = useState<any[]>([]);

  const availableFeatures = [
    'drag-drop-functionality',
    'real-time-collaboration',
    'advanced-search',
    'automated-workflows',
    'mobile-optimization',
    'data-visualization',
    'integration-apis',
    'custom-reporting',
    'bulk-operations',
    'notification-system',
    'audit-trail',
    'role-permissions',
    'data-export',
    'template-customization'
  ];

  const industries = [
    'Healthcare', 'Technology', 'Finance', 'Retail', 'Manufacturing',
    'Education', 'Real Estate', 'Legal', 'Marketing', 'Consulting',
    'Hospitality', 'Construction', 'Media', 'Non-Profit', 'Other'
  ];

  const businessTypes = [
    'Startup', 'Small Business', 'Medium Enterprise', 'Large Corporation',
    'Freelancer', 'Agency', 'E-commerce', 'Service Provider', 'SaaS Company'
  ];

  const generateMutation = useMutation({
    mutationFn: async (data: GenerationRequest & { type: 'single' | 'multiple' }) => {
      const endpoint = data.type === 'single' 
        ? '/api/ai/generate-template' 
        : '/api/ai/generate-templates';
      
      const payload = data.type === 'multiple' 
        ? { ...data, count: 3 }
        : data;

      return await apiRequest('POST', endpoint, payload);
    },
    onSuccess: (result) => {
      if (generationType === 'single') {
        setGeneratedTemplates([result]);
        onTemplatesGenerated([result]);
      } else {
        setGeneratedTemplates(result.templates || []);
        onTemplatesGenerated(result.templates || []);
      }
      
      toast({
        title: "Templates Generated!",
        description: `Successfully created ${generationType === 'single' ? '1 template' : result.templates?.length + ' templates'} using AI.`,
      });

      queryClient.invalidateQueries({ queryKey: ['/api/templates'] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in to generate templates.",
          variant: "destructive",
        });
        return;
      }
      
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate templates with AI.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.businessType || !formData.industry || !formData.requirements) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate({
      ...formData,
      type: generationType
    });
  };

  const toggleFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Wand2 className="h-6 w-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-900">AI Template Generator</h2>
              <Sparkles className="h-5 w-5 text-yellow-500" />
            </div>
            <Button variant="ghost" onClick={onClose}>
              <i className="fas fa-times" />
            </Button>
          </div>

          {generatedTemplates.length > 0 ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Generated Templates</h3>
                <Button 
                  variant="outline" 
                  onClick={() => setGeneratedTemplates([])}
                >
                  Generate New Templates
                </Button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {generatedTemplates.map((template, index) => (
                  <Card key={index} className="border-2 border-purple-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription className="text-sm">{template.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <div 
                          className="w-4 h-4 rounded" 
                          style={{ backgroundColor: template.colorTheme?.primary }}
                        />
                        <span className="text-sm text-gray-600">{template.colorTheme?.style}</span>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {template.uniqueFeatures?.slice(0, 3).map((feature: string, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                        {template.uniqueFeatures?.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{template.uniqueFeatures.length - 3}
                          </Badge>
                        )}
                      </div>

                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Flexibility: {template.brandingFlexibility}</span>
                        <span>{template.customFields?.length || 0} custom fields</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Generation Type */}
              <div className="space-y-2">
                <Label className="text-base font-medium">Generation Type</Label>
                <div className="flex space-x-4">
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="single"
                      checked={generationType === 'single'}
                      onChange={(e) => setGenerationType(e.target.value as 'single')}
                      className="text-purple-600"
                    />
                    <span>Single Template</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value="multiple"
                      checked={generationType === 'multiple'}
                      onChange={(e) => setGenerationType(e.target.value as 'multiple')}
                      className="text-purple-600"
                    />
                    <span>Multiple Variations (3)</span>
                  </label>
                </div>
              </div>

              <Separator />

              {/* Business Information */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="businessType">Business Type *</Label>
                  <Select 
                    value={formData.businessType} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, businessType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select business type" />
                    </SelectTrigger>
                    <SelectContent>
                      {businessTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="industry">Industry *</Label>
                  <Select 
                    value={formData.industry} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, industry: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {industries.map(industry => (
                        <SelectItem key={industry} value={industry}>{industry}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Module and Style */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="moduleType">CRM Module *</Label>
                  <Select 
                    value={formData.moduleType} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, moduleType: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="appointments">Appointments</SelectItem>
                      <SelectItem value="contacts">Contacts</SelectItem>
                      <SelectItem value="deals">Deals</SelectItem>
                      <SelectItem value="inventory">Inventory</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stylePreference">Style Preference</Label>
                  <Select 
                    value={formData.stylePreference} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, stylePreference: value as any }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="corporate">Corporate</SelectItem>
                      <SelectItem value="creative">Creative</SelectItem>
                      <SelectItem value="dark">Dark Mode</SelectItem>
                      <SelectItem value="playful">Playful</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Requirements */}
              <div className="space-y-2">
                <Label htmlFor="requirements">Specific Requirements *</Label>
                <Textarea
                  id="requirements"
                  value={formData.requirements}
                  onChange={(e) => setFormData(prev => ({ ...prev, requirements: e.target.value }))}
                  placeholder="Describe what you need this template to do. Be specific about features, layout preferences, and any special requirements..."
                  rows={4}
                  required
                />
              </div>

              {/* Desired Features */}
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Label className="text-base font-medium">Desired Features</Label>
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                </div>
                <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-4">
                  {availableFeatures.map(feature => (
                    <label key={feature} className="flex items-center space-x-2 text-sm">
                      <input
                        type="checkbox"
                        checked={formData.features.includes(feature)}
                        onChange={() => toggleFeature(feature)}
                        className="text-purple-600"
                      />
                      <span className="capitalize">{feature.replace(/-/g, ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={generateMutation.isPending}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Generate {generationType === 'single' ? 'Template' : 'Templates'}
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
