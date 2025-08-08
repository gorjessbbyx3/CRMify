import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { CrmTemplate, TemplateConfig } from "@shared/schema";

interface TemplateCardProps {
  template: CrmTemplate;
  onPreview?: (template: CrmTemplate) => void;
  onUse?: (template: CrmTemplate) => void;
}

export default function TemplateCard({ template, onPreview, onUse }: TemplateCardProps) {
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

  const getBadgeVariant = (category: string): "default" | "secondary" | "destructive" | "outline" => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      appointments: 'default',
      contacts: 'secondary',
      deals: 'destructive',
      inventory: 'outline',
    };
    return variants[category] || 'outline';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 bg-${getTemplateColor(template.category)}-100 rounded-lg flex items-center justify-center`}>
              <i className={`${getTemplateIcon(template.category)} text-${getTemplateColor(template.category)}-600`}></i>
            </div>
            <div>
              <CardTitle className="text-lg">{template.name}</CardTitle>
              <Badge variant={getBadgeVariant(template.category)} className="text-xs mt-1">
                {template.category}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-slate-600 text-sm mb-4">
          {template.description || "No description available"}
        </p>
        
        {template.previewImage && (
          <div className="mb-4">
            <img 
              src={template.previewImage} 
              alt={`${template.name} preview`}
              className="w-full h-32 object-cover rounded border"
            />
          </div>
        )}
        
        {(() => {
          const config = template.config as TemplateConfig | null;
          return config?.features && config.features.length > 0 && (
            <div className="mb-4">
              <h5 className="text-sm font-medium text-slate-700 mb-2">Features</h5>
              <div className="flex flex-wrap gap-1">
                {config.features.map((feature: string, index: number) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          );
        })()}
        
        <div className="flex gap-2">
          {onPreview && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPreview(template)}
              className="flex-1"
            >
              <i className="fas fa-eye mr-1"></i>
              Preview
            </Button>
          )}
          {onUse && (
            <Button
              size="sm"
              onClick={() => onUse(template)}
              className="flex-1"
            >
              <i className="fas fa-plus mr-1"></i>
              Use Template
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
