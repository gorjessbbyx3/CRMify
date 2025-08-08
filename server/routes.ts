import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { seedTemplates } from "./templates/templateSeeder";
import {
  insertCrmTemplateSchema,
  insertCrmSystemSchema,
  insertCrmSectionSchema,
  insertContactSchema,
  insertCompanySchema,
  insertDealSchema,
  insertAppointmentSchema,
  insertInventorySchema,
} from "@shared/schema";
import { z } from "zod";
import { GroqTemplateGenerator, type TemplateGenerationRequest } from "./services/groqService";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Template routes
  app.get('/api/templates', async (req, res) => {
    try {
      const category = req.query.category as string;
      const templates = await storage.getCrmTemplates(category);
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.get('/api/templates/:id', async (req, res) => {
    try {
      const template = await storage.getCrmTemplate(req.params.id);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ message: "Failed to fetch template" });
    }
  });

  app.post('/api/templates', isAuthenticated, async (req, res) => {
    try {
      const templateData = insertCrmTemplateSchema.parse(req.body);
      const template = await storage.createCrmTemplate(templateData);
      res.status(201).json(template);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid template data", errors: error.errors });
      }
      console.error("Error creating template:", error);
      res.status(500).json({ message: "Failed to create template" });
    }
  });

  // CRM System routes
  app.get('/api/crm-systems', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      const systems = await storage.getCrmSystems(userId);
      res.json(systems);
    } catch (error) {
      console.error("Error fetching CRM systems:", error);
      res.status(500).json({ message: "Failed to fetch CRM systems" });
    }
  });

  app.get('/api/crm-systems/:id', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.id);
      if (!system) {
        return res.status(404).json({ message: "CRM system not found" });
      }

      // Check if user owns this system
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(system);
    } catch (error) {
      console.error("Error fetching CRM system:", error);
      res.status(500).json({ message: "Failed to fetch CRM system" });
    }
  });

  app.post('/api/crm-systems', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      const systemData = insertCrmSystemSchema.parse({ ...req.body, userId });
      const system = await storage.createCrmSystem(systemData);
      res.status(201).json(system);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid CRM system data", errors: error.errors });
      }
      console.error("Error creating CRM system:", error);
      res.status(500).json({ message: "Failed to create CRM system" });
    }
  });

  app.put('/api/crm-systems/:id', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.id);
      if (!system) {
        return res.status(404).json({ message: "CRM system not found" });
      }

      // Check if user owns this system
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const systemData = insertCrmSystemSchema.partial().parse(req.body);
      const updatedSystem = await storage.updateCrmSystem(req.params.id, systemData);
      res.json(updatedSystem);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid CRM system data", errors: error.errors });
      }
      console.error("Error updating CRM system:", error);
      res.status(500).json({ message: "Failed to update CRM system" });
    }
  });

  app.delete('/api/crm-systems/:id', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.id);
      if (!system) {
        return res.status(404).json({ message: "CRM system not found" });
      }

      // Check if user owns this system
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteCrmSystem(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting CRM system:", error);
      res.status(500).json({ message: "Failed to delete CRM system" });
    }
  });

  // CRM Section routes
  app.get('/api/crm-systems/:systemId/sections', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      if (!system) {
        return res.status(404).json({ message: "CRM system not found" });
      }

      // Check if user owns this system
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const sections = await storage.getCrmSections(req.params.systemId);
      res.json(sections);
    } catch (error) {
      console.error("Error fetching CRM sections:", error);
      res.status(500).json({ message: "Failed to fetch CRM sections" });
    }
  });

  app.post('/api/crm-systems/:systemId/sections', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      if (!system) {
        return res.status(404).json({ message: "CRM system not found" });
      }

      // Check if user owns this system
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const sectionData = insertCrmSectionSchema.parse({
        ...req.body,
        crmSystemId: req.params.systemId
      });
      const section = await storage.createCrmSection(sectionData);
      res.status(201).json(section);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid section data", errors: error.errors });
      }
      console.error("Error creating CRM section:", error);
      res.status(500).json({ message: "Failed to create CRM section" });
    }
  });

  // Contact routes
  app.get('/api/crm-systems/:systemId/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      if (!system) {
        return res.status(404).json({ message: "CRM system not found" });
      }

      // Check if user owns this system
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const contacts = await storage.getContacts(req.params.systemId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ message: "Failed to fetch contacts" });
    }
  });

  app.post('/api/crm-systems/:systemId/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      if (!system) {
        return res.status(404).json({ message: "CRM system not found" });
      }

      // Check if user owns this system
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const contactData = insertContactSchema.parse({
        ...req.body,
        crmSystemId: req.params.systemId
      });
      const contact = await storage.createContact(contactData);
      res.status(201).json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid contact data", errors: error.errors });
      }
      console.error("Error creating contact:", error);
      res.status(500).json({ message: "Failed to create contact" });
    }
  });

  // Similar patterns for companies, deals, appointments, and inventory...
  // Due to length constraints, I'll implement the key endpoints

  // Companies
  app.get('/api/crm-systems/:systemId/companies', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const companies = await storage.getCompanies(req.params.systemId);
      res.json(companies);
    } catch (error) {
      console.error("Error fetching companies:", error);
      res.status(500).json({ message: "Failed to fetch companies" });
    }
  });

  app.post('/api/crm-systems/:systemId/companies', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const companyData = insertCompanySchema.parse({
        ...req.body,
        crmSystemId: req.params.systemId
      });
      const company = await storage.createCompany(companyData);
      res.status(201).json(company);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid company data", errors: error.errors });
      }
      console.error("Error creating company:", error);
      res.status(500).json({ message: "Failed to create company" });
    }
  });

  // Deals
  app.get('/api/crm-systems/:systemId/deals', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const deals = await storage.getDeals(req.params.systemId);
      res.json(deals);
    } catch (error) {
      console.error("Error fetching deals:", error);
      res.status(500).json({ message: "Failed to fetch deals" });
    }
  });

  app.post('/api/crm-systems/:systemId/deals', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const dealData = insertDealSchema.parse({
        ...req.body,
        crmSystemId: req.params.systemId
      });
      const deal = await storage.createDeal(dealData);
      res.status(201).json(deal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid deal data", errors: error.errors });
      }
      console.error("Error creating deal:", error);
      res.status(500).json({ message: "Failed to create deal" });
    }
  });

  // Appointments
  app.get('/api/crm-systems/:systemId/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const appointments = await storage.getAppointments(req.params.systemId);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.post('/api/crm-systems/:systemId/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const appointmentData = insertAppointmentSchema.parse({
        ...req.body,
        crmSystemId: req.params.systemId
      });
      const appointment = await storage.createAppointment(appointmentData);
      res.status(201).json(appointment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid appointment data", errors: error.errors });
      }
      console.error("Error creating appointment:", error);
      res.status(500).json({ message: "Failed to create appointment" });
    }
  });

  // Inventory
  app.get('/api/crm-systems/:systemId/inventory', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const inventory = await storage.getInventory(req.params.systemId);
      res.json(inventory);
    } catch (error) {
      console.error("Error fetching inventory:", error);
      res.status(500).json({ message: "Failed to fetch inventory" });
    }
  });

  app.post('/api/crm-systems/:systemId/inventory', isAuthenticated, async (req: any, res) => {
    try {
      const system = await storage.getCrmSystem(req.params.systemId);
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      if (!system || system.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      const inventoryData = insertInventorySchema.parse({
        ...req.body,
        crmSystemId: req.params.systemId
      });
      const item = await storage.createInventoryItem(inventoryData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid inventory data", errors: error.errors });
      }
      console.error("Error creating inventory item:", error);
      res.status(500).json({ message: "Failed to create inventory item" });
    }
  });

  // Initialize comprehensive template collection
  app.post('/api/init-templates', async (req, res) => {
    try {
      await seedTemplates(storage);
      res.json({ message: "Comprehensive templates seeded successfully" });
    } catch (error) {
      console.error("Error initializing templates:", error);
      res.status(500).json({ message: "Failed to initialize templates" });
    }
  });

  // AI Template Generation Endpoints

  // Generate single custom template
  app.post("/api/ai/generate-template", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }

      const user = await storage.getUser(userId); // Fetch user details if needed

      if (!user) { // Ensure user exists
        return res.status(401).json({ message: "User not found" });
      }

      const request: TemplateGenerationRequest = req.body;

      // Validate request
      if (!request.businessType || !request.industry || !request.moduleType) {
        return res.status(400).json({
          message: "Missing required fields: businessType, industry, moduleType"
        });
      }

      const template = await GroqTemplateGenerator.generateTemplate(request);

      // Optionally save the generated template to database
      const templateData = {
        name: template.name,
        category: template.category,
        description: template.description,
        previewImage: `https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop&crop=center&q=60&auto=format`,
        config: {
          layout: template.layout,
          colorTheme: template.colorTheme,
          uniqueFeatures: template.uniqueFeatures,
          brandingFlexibility: template.brandingFlexibility,
          customFields: template.customFields,
          aiGenerated: true,
          generatedBy: userId, // Use userId here
          generatedAt: new Date().toISOString()
        }
      };

      const savedTemplate = await storage.createCrmTemplate(templateData);

      res.json({
        ...template,
        id: savedTemplate.id,
        saved: true
      });
    } catch (error) {
      console.error("Error generating template:", error);
      res.status(500).json({
        message: "Failed to generate template",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Generate multiple template variations
  app.post("/api/ai/generate-templates", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user?.claims?.sub; // Use userId from authenticated user
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      const user = await storage.getUser(userId); // Fetch user details if needed

      if (!user) { // Ensure user exists
        return res.status(401).json({ message: "User not found" });
      }

      const { count = 3, ...request }: TemplateGenerationRequest & { count?: number } = req.body;

      if (!request.businessType || !request.industry || !request.moduleType) {
        return res.status(400).json({
          message: "Missing required fields: businessType, industry, moduleType"
        });
      }

      const templates = await GroqTemplateGenerator.generateMultipleTemplates(request, Math.min(count, 5));

      // Save all generated templates
      const savedTemplates = [];
      for (const template of templates) {
        try {
          const templateData = {
            name: template.name,
            category: template.category,
            description: template.description,
            previewImage: `https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=250&fit=crop&crop=center&q=60&auto=format`,
            config: {
              layout: template.layout,
              colorTheme: template.colorTheme,
              uniqueFeatures: template.uniqueFeatures,
              brandingFlexibility: template.brandingFlexibility,
              customFields: template.customFields,
              aiGenerated: true,
              generatedBy: userId, // Use userId here
              generatedAt: new Date().toISOString()
            }
          };

          const savedTemplate = await storage.createCrmTemplate(templateData);
          savedTemplates.push({
            ...template,
            id: savedTemplate.id,
            saved: true
          });
        } catch (error) {
          console.error("Error saving generated template:", error);
          savedTemplates.push({
            ...template,
            saved: false,
            error: "Failed to save"
          });
        }
      }

      res.json({
        templates: savedTemplates,
        generated: templates.length,
        saved: savedTemplates.filter(t => t.saved).length
      });
    } catch (error) {
      console.error("Error generating templates:", error);
      res.status(500).json({
        message: "Failed to generate templates",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Improve existing template with AI
  app.post("/api/ai/improve-template/:templateId", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user?.claims?.sub; // Use userId from authenticated user
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized - no user ID" });
      }
      const user = await storage.getUser(userId); // Fetch user details if needed

      if (!user) { // Ensure user exists
        return res.status(401).json({ message: "User not found" });
      }

      const templateId = req.params.templateId;
      const { improvements } = req.body;

      if (!improvements) {
        return res.status(400).json({ message: "Improvements description required" });
      }

      // Get existing template
      const existingTemplate = await storage.getCrmTemplate(templateId);
      if (!existingTemplate) {
        return res.status(404).json({ message: "Template not found" });
      }

      const improvedTemplate = await GroqTemplateGenerator.improveExistingTemplate(
        existingTemplate.config,
        improvements
      );

      // Create new improved template
      const templateData = {
        name: `${improvedTemplate.name} (Improved)`,
        category: improvedTemplate.category,
        description: improvedTemplate.description,
        previewImage: existingTemplate.previewImage,
        config: {
          layout: improvedTemplate.layout,
          colorTheme: improvedTemplate.colorTheme,
          uniqueFeatures: improvedTemplate.uniqueFeatures,
          brandingFlexibility: improvedTemplate.brandingFlexibility,
          customFields: improvedTemplate.customFields,
          aiGenerated: true,
          improvedFrom: templateId,
          generatedBy: userId, // Use userId here
          generatedAt: new Date().toISOString()
        }
      };

      const savedTemplate = await storage.createCrmTemplate(templateData);

      res.json({
        ...improvedTemplate,
        id: savedTemplate.id,
        improvedFrom: templateId,
        saved: true
      });
    } catch (error) {
      console.error("Error improving template:", error);
      res.status(500).json({
        message: "Failed to improve template",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });


  const httpServer = createServer(app);
  return httpServer;
}