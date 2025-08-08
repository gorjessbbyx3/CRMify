
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { CrmTemplate } from "@shared/schema";

interface EnhancedTemplateCardProps {
  template: CrmTemplate;
  onSelect: (template: CrmTemplate) => void;
  onPreview: (template: CrmTemplate) => void;
}

export function EnhancedTemplateCard({ template, onSelect, onPreview }: EnhancedTemplateCardProps) {
  const config = template.config as any;
  const colorTheme = config?.colorTheme || { primary: "#3b82f6", secondary: "#64748b" };
  const features = config?.uniqueFeatures || [];
  const brandingFlexibility = config?.brandingFlexibility || "medium";

  const getFlexibilityColor = (flexibility: string) => {
    switch (flexibility) {
      case "high": return "text-green-600 bg-green-50";
      case "medium": return "text-yellow-600 bg-yellow-50";
      case "low": return "text-red-600 bg-red-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const getStyleIcon = (style: string) => {
    const styleIcons: Record<string, string> = {
      corporate: "fas fa-building",
      minimal: "fas fa-minus",
      playful: "fas fa-smile",
      dark: "fas fa-moon",
      creative: "fas fa-palette",
      financial: "fas fa-chart-line",
      retail: "fas fa-shopping-cart",
      manufacturing: "fas fa-industry",
      analytics: "fas fa-chart-bar"
    };
    return styleIcons[style] || "fas fa-desktop";
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20 relative overflow-hidden">
      {/* Color Theme Preview Bar */}
      <div 
        className="h-2 w-full"
        style={{
          background: `linear-gradient(90deg, ${colorTheme.primary} 0%, ${colorTheme.secondary} 100%)`
        }}
      />
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <i className={`${getStyleIcon(config?.style)} text-sm`} style={{ color: colorTheme.primary }} />
              {template.name}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {template.description}
            </p>
          </div>
          
          <Tooltip>
            <TooltipTrigger>
              <Badge 
                variant="secondary" 
                className={`ml-2 ${getFlexibilityColor(brandingFlexibility)}`}
              >
                {brandingFlexibility.charAt(0).toUpperCase() + brandingFlexibility.slice(1)} Flex
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>Branding flexibility: {brandingFlexibility}</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Layout Type Badge */}
        <Badge variant="outline" className="w-fit text-xs">
          {config?.layout?.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Standard Layout'}
        </Badge>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Features Preview */}
        <div className="mb-4">
          <h4 className="text-xs font-medium text-muted-foreground mb-2">Key Features</h4>
          <div className="flex flex-wrap gap-1">
            {features.slice(0, 3).map((feature: string, index: number) => (
              <Badge key={index} variant="outline" className="text-xs py-0 px-2">
                {feature.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
              </Badge>
            ))}
            {features.length > 3 && (
              <Badge variant="outline" className="text-xs py-0 px-2 text-muted-foreground">
                +{features.length - 3} more
              </Badge>
            )}
          </div>
        </div>

        {/* Color Theme Preview */}
        <div className="mb-4">
          <h4 className="text-xs font-medium text-muted-foreground mb-2">Color Theme</h4>
          <div className="flex gap-1">
            <div 
              className="w-6 h-6 rounded border-2 border-white shadow-sm"
              style={{ backgroundColor: colorTheme.primary }}
              title={`Primary: ${colorTheme.primary}`}
            />
            <div 
              className="w-6 h-6 rounded border-2 border-white shadow-sm"
              style={{ backgroundColor: colorTheme.secondary }}
              title={`Secondary: ${colorTheme.secondary}`}
            />
            <div 
              className="w-6 h-6 rounded border-2 border-white shadow-sm"
              style={{ backgroundColor: colorTheme.accent || '#f8fafc' }}
              title={`Accent: ${colorTheme.accent || '#f8fafc'}`}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onPreview(template)}
            className="flex-1"
          >
            <i className="fas fa-eye mr-2" />
            Preview
          </Button>
          <Button 
            onClick={() => onSelect(template)}
            size="sm"
            className="flex-1"
            style={{ backgroundColor: colorTheme.primary }}
          >
            <i className="fas fa-plus mr-2" />
            Use Template
          </Button>
        </div>
      </CardContent>

      {/* Hover Effect Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </Card>
  );
}
