
import { masterTemplateList } from './masterTemplateList';
import type { Storage } from '../storage';

export async function seedTemplates(storage: Storage) {
  console.log('Seeding templates...');
  
  try {
    // Clear existing templates
    await storage.clearAllTemplates();
    
    // Insert all templates from master list
    for (const [category, templates] of Object.entries(masterTemplateList)) {
      for (const template of templates) {
        const templateData = {
          name: template.name,
          category: template.category,
          description: template.description,
          previewImage: generatePreviewImageUrl(template),
          config: {
            layout: template.layout,
            colorTheme: template.colorTheme,
            uniqueFeatures: template.uniqueFeatures,
            brandingFlexibility: template.brandingFlexibility,
            style: template.colorTheme.style
          }
        };
        
        await storage.createCrmTemplate(templateData);
      }
    }
    
    console.log('Templates seeded successfully!');
  } catch (error) {
    console.error('Error seeding templates:', error);
    throw error;
  }
}

function generatePreviewImageUrl(template: any): string {
  // Generate Unsplash URLs based on template style and category
  const styleKeywords = {
    corporate: 'office-business-professional',
    minimal: 'minimalist-clean-white',
    playful: 'colorful-fun-vibrant',
    dark: 'dark-technology-modern',
    creative: 'artistic-creative-design',
    financial: 'finance-charts-graphs',
    retail: 'shopping-retail-store',
    manufacturing: 'factory-industrial',
    analytics: 'data-analytics-charts'
  };
  
  const categoryKeywords = {
    appointments: 'calendar-scheduling',
    contacts: 'people-networking',
    deals: 'handshake-business',
    inventory: 'warehouse-boxes'
  };
  
  const styleKey = template.colorTheme.style as keyof typeof styleKeywords;
  const categoryKey = template.category as keyof typeof categoryKeywords;
  
  const keywords = `${styleKeywords[styleKey] || 'business'}-${categoryKeywords[categoryKey] || 'office'}`;
  
  return `https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop&crop=center&q=60&auto=format`;
}

export function getTemplatePreviewData(template: any) {
  return {
    layout: template.layout,
    features: template.uniqueFeatures,
    colorScheme: template.colorTheme,
    flexibility: template.brandingFlexibility
  };
}
