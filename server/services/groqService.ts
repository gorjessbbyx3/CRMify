
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export interface TemplateGenerationRequest {
  businessType: string;
  industry: string;
  moduleType: 'appointments' | 'contacts' | 'deals' | 'inventory';
  requirements: string;
  stylePreference: 'minimal' | 'corporate' | 'creative' | 'dark' | 'playful';
  features?: string[];
}

export interface GeneratedTemplate {
  name: string;
  description: string;
  layout: string;
  colorTheme: {
    primary: string;
    secondary: string;
    accent: string;
    style: string;
  };
  uniqueFeatures: string[];
  brandingFlexibility: 'low' | 'medium' | 'high';
  category: string;
  customFields?: Array<{
    name: string;
    type: string;
    label: string;
    required: boolean;
  }>;
}

export class GroqTemplateGenerator {
  private static readonly SYSTEM_PROMPT = `
You are an expert CRM template designer. Your job is to create custom CRM templates based on user requirements.

You must respond with a valid JSON object that matches this exact structure:
{
  "name": "Creative Template Name",
  "description": "Detailed description of the template and its purpose",
  "layout": "kebab-case-layout-name",
  "colorTheme": {
    "primary": "#hexcolor",
    "secondary": "#hexcolor", 
    "accent": "#hexcolor",
    "style": "minimal|corporate|creative|dark|playful"
  },
  "uniqueFeatures": ["feature-1", "feature-2", "feature-3"],
  "brandingFlexibility": "low|medium|high",
  "category": "appointments|contacts|deals|inventory",
  "customFields": [
    {
      "name": "fieldName",
      "type": "text|email|phone|number|date|select|textarea|checkbox",
      "label": "Field Label",
      "required": true|false
    }
  ]
}

Guidelines:
- Create unique, professional template names
- Layouts should be descriptive and kebab-cased
- Choose colors that match the style preference
- Include 3-6 relevant unique features
- Custom fields should be relevant to the business type and module
- Be creative but practical
`;

  static async generateTemplate(request: TemplateGenerationRequest): Promise<GeneratedTemplate> {
    try {
      const userPrompt = `
Create a custom CRM template with these requirements:

Business Type: ${request.businessType}
Industry: ${request.industry}
Module Type: ${request.moduleType}
Style Preference: ${request.stylePreference}
Specific Requirements: ${request.requirements}
${request.features ? `Desired Features: ${request.features.join(', ')}` : ''}

Generate a template that would be perfect for this business, including appropriate custom fields, features, and styling that matches their industry and preferences.
`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: this.SYSTEM_PROMPT
          },
          {
            role: "user",
            content: userPrompt
          }
        ],
        model: "llama-3.1-70b-versatile",
        temperature: 0.7,
        max_tokens: 2048,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from Groq AI');
      }

      // Parse the JSON response
      const generated = JSON.parse(content) as GeneratedTemplate;
      
      // Validate required fields
      if (!generated.name || !generated.category || !generated.layout) {
        throw new Error('Invalid template structure from AI');
      }

      // Ensure category matches request
      generated.category = request.moduleType;

      return generated;
    } catch (error) {
      console.error('Groq AI generation error:', error);
      throw new Error(`Failed to generate template: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  static async generateMultipleTemplates(
    request: TemplateGenerationRequest, 
    count: number = 3
  ): Promise<GeneratedTemplate[]> {
    const templates: GeneratedTemplate[] = [];
    
    for (let i = 0; i < count; i++) {
      const variation = {
        ...request,
        requirements: `${request.requirements} - Variation ${i + 1}: Focus on ${this.getVariationFocus(i)}`
      };
      
      try {
        const template = await this.generateTemplate(variation);
        templates.push(template);
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`Failed to generate template ${i + 1}:`, error);
      }
    }
    
    return templates;
  }

  private static getVariationFocus(index: number): string {
    const focuses = [
      'productivity and efficiency',
      'visual appeal and user experience', 
      'advanced features and automation',
      'simplicity and ease of use',
      'collaboration and team features'
    ];
    return focuses[index % focuses.length];
  }

  static async improveExistingTemplate(
    template: any, 
    improvements: string
  ): Promise<GeneratedTemplate> {
    const userPrompt = `
Take this existing template and improve it based on the following requirements:

Existing Template:
${JSON.stringify(template, null, 2)}

Improvement Requirements:
${improvements}

Return an improved version of the template with the same structure but enhanced according to the requirements.
`;

    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
            content: this.SYSTEM_PROMPT
          },
          {
            role: "user",
            content: userPrompt
          }
        ],
        model: "llama-3.1-70b-versatile",
        temperature: 0.5,
        max_tokens: 2048,
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from Groq AI');
      }

      return JSON.parse(content) as GeneratedTemplate;
    } catch (error) {
      console.error('Template improvement error:', error);
      throw new Error(`Failed to improve template: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
