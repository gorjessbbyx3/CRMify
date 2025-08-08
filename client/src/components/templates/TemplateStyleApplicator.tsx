
import { useState, useEffect } from 'react';
import type { CrmTemplate } from '@shared/schema';

interface TemplateStyleApplicatorProps {
  selectedTemplate: CrmTemplate;
  onStylesApplied: (appliedConfig: any) => void;
}

export function TemplateStyleApplicator({ selectedTemplate, onStylesApplied }: TemplateStyleApplicatorProps) {
  const [appliedConfig, setAppliedConfig] = useState<any>(null);

  useEffect(() => {
    if (selectedTemplate) {
      applyTemplateStyles(selectedTemplate);
    }
  }, [selectedTemplate]);

  const applyTemplateStyles = async (template: CrmTemplate) => {
    const config = template.config as any;
    
    const styleConfiguration = {
      // Layout Configuration
      layout: {
        type: config.layout,
        columns: getLayoutColumns(config.layout),
        responsive: true,
        spacing: getLayoutSpacing(config.layout)
      },
      
      // Color Theme Configuration
      colors: {
        primary: config.colorTheme.primary,
        secondary: config.colorTheme.secondary,
        accent: config.colorTheme.accent || '#f8fafc',
        background: getBackgroundColor(config.colorTheme.style),
        text: getTextColor(config.colorTheme.style),
        border: getBorderColor(config.colorTheme.style)
      },
      
      // Typography Configuration
      typography: {
        fontFamily: getFontFamily(config.colorTheme.style),
        headingWeight: getHeadingWeight(config.colorTheme.style),
        bodyWeight: getBodyWeight(config.colorTheme.style)
      },
      
      // Feature Configuration
      features: {
        enabled: config.uniqueFeatures || [],
        layout: config.layout,
        interactions: getInteractionConfig(config.uniqueFeatures || [])
      },
      
      // Component Styling
      components: {
        buttons: getButtonStyles(config.colorTheme),
        cards: getCardStyles(config.colorTheme),
        inputs: getInputStyles(config.colorTheme),
        navigation: getNavigationStyles(config.colorTheme)
      },
      
      // Branding Configuration
      branding: {
        flexibility: config.brandingFlexibility,
        customizable: getBrandingCustomizations(config.brandingFlexibility),
        logoPlacement: getLogoPlacement(config.layout),
        colorOverrides: getAllowedColorOverrides(config.brandingFlexibility)
      }
    };

    setAppliedConfig(styleConfiguration);
    onStylesApplied(styleConfiguration);
  };

  // Helper functions for style generation
  const getLayoutColumns = (layout: string): number => {
    const columnMap: Record<string, number> = {
      'calendar-grid-with-sidebar': 2,
      'vertical-time-slots': 1,
      'contact-card-profiles': 3,
      'clean-table-directory': 1,
      'kanban-analytics-hybrid': 4,
      'grid-heatmap-alerts': 4
    };
    return columnMap[layout] || 2;
  };

  const getLayoutSpacing = (layout: string): string => {
    const spacingMap: Record<string, string> = {
      'minimalist-rows': 'tight',
      'compact-dark-agenda': 'compact',
      'social-feed-style': 'relaxed',
      'executive-metrics-overview': 'spacious'
    };
    return spacingMap[layout] || 'normal';
  };

  const getBackgroundColor = (style: string): string => {
    const backgroundMap: Record<string, string> = {
      dark: '#1f2937',
      minimal: '#ffffff',
      corporate: '#f8fafc',
      creative: '#fef7ff',
      playful: '#fffbeb'
    };
    return backgroundMap[style] || '#ffffff';
  };

  const getTextColor = (style: string): string => {
    const textMap: Record<string, string> = {
      dark: '#f9fafb',
      minimal: '#000000',
      corporate: '#1e293b',
      creative: '#581c87',
      playful: '#92400e'
    };
    return textMap[style] || '#1f2937';
  };

  const getBorderColor = (style: string): string => {
    const borderMap: Record<string, string> = {
      dark: '#374151',
      minimal: '#e5e7eb',
      corporate: '#d1d5db',
      creative: '#e879f9',
      playful: '#fbbf24'
    };
    return borderMap[style] || '#e5e7eb';
  };

  const getFontFamily = (style: string): string => {
    const fontMap: Record<string, string> = {
      minimal: 'Inter, system-ui, sans-serif',
      corporate: 'Roboto, Arial, sans-serif',
      creative: 'Poppins, sans-serif',
      playful: 'Nunito, sans-serif',
      dark: 'Fira Code, monospace'
    };
    return fontMap[style] || 'Inter, system-ui, sans-serif';
  };

  const getHeadingWeight = (style: string): number => {
    const weightMap: Record<string, number> = {
      minimal: 300,
      corporate: 600,
      creative: 700,
      playful: 800,
      dark: 400
    };
    return weightMap[style] || 600;
  };

  const getBodyWeight = (style: string): number => {
    const weightMap: Record<string, number> = {
      minimal: 400,
      corporate: 400,
      creative: 500,
      playful: 600,
      dark: 300
    };
    return weightMap[style] || 400;
  };

  const getInteractionConfig = (features: string[]): any => {
    return {
      dragDrop: features.includes('drag-drop') || features.includes('bulk-drag-drop-scheduling'),
      inlineEdit: features.includes('inline-editing'),
      quickActions: features.includes('quick-actions') || features.includes('bulk-actions'),
      animations: features.includes('progress-animations') || features.includes('win-celebrations'),
      keyboardShortcuts: features.includes('keyboard-shortcuts'),
      touchOptimized: features.includes('touch-friendly-controls') || features.includes('swipe-gestures')
    };
  };

  const getButtonStyles = (colorTheme: any): any => {
    return {
      primary: {
        backgroundColor: colorTheme.primary,
        color: '#ffffff',
        borderRadius: colorTheme.style === 'minimal' ? '4px' : '8px',
        fontSize: colorTheme.style === 'playful' ? '16px' : '14px',
        fontWeight: colorTheme.style === 'corporate' ? 600 : 500
      },
      secondary: {
        backgroundColor: 'transparent',
        color: colorTheme.primary,
        borderColor: colorTheme.primary,
        borderWidth: '1px'
      }
    };
  };

  const getCardStyles = (colorTheme: any): any => {
    return {
      backgroundColor: colorTheme.accent || '#ffffff',
      borderRadius: colorTheme.style === 'minimal' ? '4px' : '12px',
      boxShadow: colorTheme.style === 'dark' ? '0 4px 12px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
      border: colorTheme.style === 'minimal' ? '1px solid #e5e7eb' : 'none'
    };
  };

  const getInputStyles = (colorTheme: any): any => {
    return {
      borderRadius: colorTheme.style === 'minimal' ? '4px' : '8px',
      borderColor: colorTheme.secondary,
      focusBorderColor: colorTheme.primary,
      backgroundColor: colorTheme.style === 'dark' ? '#374151' : '#ffffff'
    };
  };

  const getNavigationStyles = (colorTheme: any): any => {
    return {
      backgroundColor: colorTheme.style === 'dark' ? '#111827' : colorTheme.primary,
      activeColor: colorTheme.accent || '#ffffff',
      hoverColor: colorTheme.secondary
    };
  };

  const getBrandingCustomizations = (flexibility: string): string[] => {
    const customizationMap: Record<string, string[]> = {
      high: ['logo', 'colors', 'fonts', 'spacing', 'layout'],
      medium: ['logo', 'colors', 'fonts'],
      low: ['logo']
    };
    return customizationMap[flexibility] || ['logo'];
  };

  const getLogoPlacement = (layout: string): string => {
    const placementMap: Record<string, string> = {
      'calendar-grid-with-sidebar': 'sidebar-top',
      'vertical-time-slots': 'header-left',
      'contact-card-profiles': 'header-center',
      'kanban-analytics-hybrid': 'header-left'
    };
    return placementMap[layout] || 'header-left';
  };

  const getAllowedColorOverrides = (flexibility: string): string[] => {
    const overrideMap: Record<string, string[]> = {
      high: ['primary', 'secondary', 'accent', 'background'],
      medium: ['primary', 'secondary'],
      low: []
    };
    return overrideMap[flexibility] || [];
  };

  return (
    <div className="template-style-applicator">
      {appliedConfig && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center text-green-700">
            <i className="fas fa-check-circle mr-2" />
            <span className="font-medium">Template styles applied successfully!</span>
          </div>
          <div className="mt-2 text-sm text-green-600">
            {selectedTemplate.name} configuration has been loaded with {appliedConfig.features.enabled.length} features enabled.
          </div>
        </div>
      )}
    </div>
  );
}
