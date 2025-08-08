import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - mandatory for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - mandatory for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// CRM Templates
export const crmTemplates = pgTable("crm_templates", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(), // appointments, contacts, deals, inventory
  description: text("description"),
  previewImage: varchar("preview_image"),
  config: jsonb("config").notNull(), // Template configuration
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User CRM Systems
export const crmSystems = pgTable("crm_systems", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  config: jsonb("config").notNull(), // CRM structure and settings
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// CRM Sections (instances of templates in a CRM system)
export const crmSections = pgTable("crm_sections", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  crmSystemId: uuid("crm_system_id").notNull().references(() => crmSystems.id),
  templateId: uuid("template_id").notNull().references(() => crmTemplates.id),
  name: varchar("name", { length: 255 }).notNull(),
  position: integer("position").notNull(),
  config: jsonb("config"), // Section-specific configuration
  isVisible: boolean("is_visible").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contacts
export const contacts = pgTable("contacts", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  crmSystemId: uuid("crm_system_id").notNull().references(() => crmSystems.id),
  firstName: varchar("first_name", { length: 255 }).notNull(),
  lastName: varchar("last_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  company: varchar("company", { length: 255 }),
  title: varchar("title", { length: 255 }),
  address: text("address"),
  notes: text("notes"),
  tags: jsonb("tags"), // Array of tags
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Companies
export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  crmSystemId: uuid("crm_system_id").notNull().references(() => crmSystems.id),
  name: varchar("name", { length: 255 }).notNull(),
  industry: varchar("industry", { length: 255 }),
  website: varchar("website", { length: 255 }),
  address: text("address"),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 255 }),
  size: varchar("size", { length: 50 }),
  notes: text("notes"),
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Deals
export const deals = pgTable("deals", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  crmSystemId: uuid("crm_system_id").notNull().references(() => crmSystems.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  companyId: uuid("company_id").references(() => companies.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  value: integer("value"), // Amount in cents
  stage: varchar("stage", { length: 100 }).notNull(),
  probability: integer("probability").default(0), // 0-100
  expectedCloseDate: timestamp("expected_close_date"),
  actualCloseDate: timestamp("actual_close_date"),
  status: varchar("status", { length: 50 }).default('open'), // open, won, lost
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Appointments
export const appointments = pgTable("appointments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  crmSystemId: uuid("crm_system_id").notNull().references(() => crmSystems.id),
  contactId: uuid("contact_id").references(() => contacts.id),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  location: varchar("location", { length: 255 }),
  type: varchar("type", { length: 100 }), // meeting, call, demo, etc.
  status: varchar("status", { length: 50 }).default('scheduled'), // scheduled, completed, cancelled
  reminderSent: boolean("reminder_sent").default(false),
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Inventory
export const inventory = pgTable("inventory", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  crmSystemId: uuid("crm_system_id").notNull().references(() => crmSystems.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  sku: varchar("sku", { length: 100 }),
  category: varchar("category", { length: 100 }),
  price: integer("price"), // Price in cents
  cost: integer("cost"), // Cost in cents
  quantity: integer("quantity").default(0),
  minQuantity: integer("min_quantity").default(0),
  unit: varchar("unit", { length: 50 }),
  status: varchar("status", { length: 50 }).default('active'), // active, inactive, discontinued
  customFields: jsonb("custom_fields"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  crmSystems: many(crmSystems),
}));

export const crmSystemsRelations = relations(crmSystems, ({ one, many }) => ({
  user: one(users, {
    fields: [crmSystems.userId],
    references: [users.id],
  }),
  sections: many(crmSections),
  contacts: many(contacts),
  companies: many(companies),
  deals: many(deals),
  appointments: many(appointments),
  inventory: many(inventory),
}));

export const crmTemplatesRelations = relations(crmTemplates, ({ many }) => ({
  sections: many(crmSections),
}));

export const crmSectionsRelations = relations(crmSections, ({ one }) => ({
  crmSystem: one(crmSystems, {
    fields: [crmSections.crmSystemId],
    references: [crmSystems.id],
  }),
  template: one(crmTemplates, {
    fields: [crmSections.templateId],
    references: [crmTemplates.id],
  }),
}));

export const contactsRelations = relations(contacts, ({ one, many }) => ({
  crmSystem: one(crmSystems, {
    fields: [contacts.crmSystemId],
    references: [crmSystems.id],
  }),
  deals: many(deals),
  appointments: many(appointments),
}));

export const companiesRelations = relations(companies, ({ one, many }) => ({
  crmSystem: one(crmSystems, {
    fields: [companies.crmSystemId],
    references: [crmSystems.id],
  }),
  deals: many(deals),
}));

export const dealsRelations = relations(deals, ({ one }) => ({
  crmSystem: one(crmSystems, {
    fields: [deals.crmSystemId],
    references: [crmSystems.id],
  }),
  contact: one(contacts, {
    fields: [deals.contactId],
    references: [contacts.id],
  }),
  company: one(companies, {
    fields: [deals.companyId],
    references: [companies.id],
  }),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  crmSystem: one(crmSystems, {
    fields: [appointments.crmSystemId],
    references: [crmSystems.id],
  }),
  contact: one(contacts, {
    fields: [appointments.contactId],
    references: [contacts.id],
  }),
}));

export const inventoryRelations = relations(inventory, ({ one }) => ({
  crmSystem: one(crmSystems, {
    fields: [inventory.crmSystemId],
    references: [crmSystems.id],
  }),
}));

// Insert schemas
export const insertCrmTemplateSchema = createInsertSchema(crmTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCrmSystemSchema = createInsertSchema(crmSystems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCrmSectionSchema = createInsertSchema(crmSections).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertContactSchema = createInsertSchema(contacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCompanySchema = createInsertSchema(companies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDealSchema = createInsertSchema(deals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInventorySchema = createInsertSchema(inventory).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type CrmTemplate = typeof crmTemplates.$inferSelect;
export type InsertCrmTemplate = z.infer<typeof insertCrmTemplateSchema>;

export type CrmSystem = typeof crmSystems.$inferSelect;
export type InsertCrmSystem = z.infer<typeof insertCrmSystemSchema>;

export type CrmSection = typeof crmSections.$inferSelect;
export type InsertCrmSection = z.infer<typeof insertCrmSectionSchema>;

export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;

export type Company = typeof companies.$inferSelect;
export type InsertCompany = z.infer<typeof insertCompanySchema>;

export type Deal = typeof deals.$inferSelect;
export type InsertDeal = z.infer<typeof insertDealSchema>;

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;

export type Inventory = typeof inventory.$inferSelect;
export type InsertInventory = typeof inventory.$inferSelect;

export interface TemplateGenerationRequest {
  businessType: string;
  industry: string;
  moduleType: 'appointments' | 'contacts' | 'deals' | 'inventory';
  requirements: string;
  stylePreference: 'minimal' | 'corporate' | 'creative' | 'dark' | 'playful';
  features?: string[];
}

// Template Configuration Types
export interface TemplateConfig {
  features?: string[];
  fields?: TemplateField[];
  ui?: TemplateUIConfig;
  automation?: TemplateAutomationConfig;
}

export interface TemplateField {
  name: string;
  type: 'text' | 'email' | 'phone' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox' | 'file';
  label: string;
  required?: boolean;
  options?: string[];
  validation?: FieldValidation;
}

export interface FieldValidation {
  min?: number;
  max?: number;
  pattern?: string;
  message?: string;
}

export interface TemplateUIConfig {
  layout?: 'grid' | 'list' | 'card' | 'table';
  columns?: number;
  sortable?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  pagination?: boolean;
}

export interface TemplateAutomationConfig {
  notifications?: boolean;
  reminders?: boolean;
  workflows?: TemplateWorkflow[];
}

export interface TemplateWorkflow {
  trigger: string;
  action: string;
  conditions?: any[];
}