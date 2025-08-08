import {
  users,
  crmTemplates,
  crmSystems,
  crmSections,
  contacts,
  companies,
  deals,
  appointments,
  inventory,
  type User,
  type UpsertUser,
  type CrmTemplate,
  type InsertCrmTemplate,
  type CrmSystem,
  type InsertCrmSystem,
  type CrmSection,
  type InsertCrmSection,
  type Contact,
  type InsertContact,
  type Company,
  type InsertCompany,
  type Deal,
  type InsertDeal,
  type Appointment,
  type InsertAppointment,
  type Inventory,
  type InsertInventory,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Template operations
  getCrmTemplates(category?: string): Promise<CrmTemplate[]>;
  getCrmTemplate(id: string): Promise<CrmTemplate | undefined>;
  createCrmTemplate(template: InsertCrmTemplate): Promise<CrmTemplate>;
  updateCrmTemplate(id: string, template: Partial<InsertCrmTemplate>): Promise<CrmTemplate>;
  deleteCrmTemplate(id: string): Promise<void>;

  // CRM System operations
  getCrmSystems(userId: string): Promise<CrmSystem[]>;
  getCrmSystem(id: string): Promise<CrmSystem | undefined>;
  createCrmSystem(system: InsertCrmSystem): Promise<CrmSystem>;
  updateCrmSystem(id: string, system: Partial<InsertCrmSystem>): Promise<CrmSystem>;
  deleteCrmSystem(id: string): Promise<void>;

  // CRM Section operations
  getCrmSections(crmSystemId: string): Promise<CrmSection[]>;
  createCrmSection(section: InsertCrmSection): Promise<CrmSection>;
  updateCrmSection(id: string, section: Partial<InsertCrmSection>): Promise<CrmSection>;
  deleteCrmSection(id: string): Promise<void>;

  // Contact operations
  getContacts(crmSystemId: string): Promise<Contact[]>;
  getContact(id: string): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: string, contact: Partial<InsertContact>): Promise<Contact>;
  deleteContact(id: string): Promise<void>;

  // Company operations
  getCompanies(crmSystemId: string): Promise<Company[]>;
  getCompany(id: string): Promise<Company | undefined>;
  createCompany(company: InsertCompany): Promise<Company>;
  updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company>;
  deleteCompany(id: string): Promise<void>;

  // Deal operations
  getDeals(crmSystemId: string): Promise<Deal[]>;
  getDeal(id: string): Promise<Deal | undefined>;
  createDeal(deal: InsertDeal): Promise<Deal>;
  updateDeal(id: string, deal: Partial<InsertDeal>): Promise<Deal>;
  deleteDeal(id: string): Promise<void>;

  // Appointment operations
  getAppointments(crmSystemId: string): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment>;
  deleteAppointment(id: string): Promise<void>;

  // Inventory operations
  getInventory(crmSystemId: string): Promise<Inventory[]>;
  getInventoryItem(id: string): Promise<Inventory | undefined>;
  createInventoryItem(item: InsertInventory): Promise<Inventory>;
  updateInventoryItem(id: string, item: Partial<InsertInventory>): Promise<Inventory>;
  deleteInventoryItem(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Template operations
  async getCrmTemplates(category?: string): Promise<CrmTemplate[]> {
    if (category) {
      return await db.select().from(crmTemplates)
        .where(and(eq(crmTemplates.isActive, true), eq(crmTemplates.category, category)));
    }
    return await db.select().from(crmTemplates).where(eq(crmTemplates.isActive, true));
  }

  async getCrmTemplate(id: string): Promise<CrmTemplate | undefined> {
    const [template] = await db.select().from(crmTemplates).where(eq(crmTemplates.id, id));
    return template;
  }

  async createCrmTemplate(template: InsertCrmTemplate): Promise<CrmTemplate> {
    const [newTemplate] = await db.insert(crmTemplates).values(template).returning();
    return newTemplate;
  }

  async clearAllTemplates(): Promise<void> {
    await db.delete(crmTemplates);
  }

  async updateCrmTemplate(id: string, template: Partial<InsertCrmTemplate>): Promise<CrmTemplate> {
    const [updatedTemplate] = await db
      .update(crmTemplates)
      .set({ ...template, updatedAt: new Date() })
      .where(eq(crmTemplates.id, id))
      .returning();
    return updatedTemplate;
  }

  async deleteCrmTemplate(id: string): Promise<void> {
    await db.update(crmTemplates)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(crmTemplates.id, id));
  }

  // CRM System operations
  async getCrmSystems(userId: string): Promise<CrmSystem[]> {
    return await db.select().from(crmSystems)
      .where(and(eq(crmSystems.userId, userId), eq(crmSystems.isActive, true)))
      .orderBy(desc(crmSystems.createdAt));
  }

  async getCrmSystem(id: string): Promise<CrmSystem | undefined> {
    const [system] = await db.select().from(crmSystems).where(eq(crmSystems.id, id));
    return system;
  }

  async createCrmSystem(system: InsertCrmSystem): Promise<CrmSystem> {
    const [newSystem] = await db.insert(crmSystems).values(system).returning();
    return newSystem;
  }

  async updateCrmSystem(id: string, system: Partial<InsertCrmSystem>): Promise<CrmSystem> {
    const [updatedSystem] = await db
      .update(crmSystems)
      .set({ ...system, updatedAt: new Date() })
      .where(eq(crmSystems.id, id))
      .returning();
    return updatedSystem;
  }

  async deleteCrmSystem(id: string): Promise<void> {
    await db.update(crmSystems)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(crmSystems.id, id));
  }

  // CRM Section operations
  async getCrmSections(crmSystemId: string): Promise<CrmSection[]> {
    return await db.select().from(crmSections)
      .where(and(eq(crmSections.crmSystemId, crmSystemId), eq(crmSections.isVisible, true)))
      .orderBy(crmSections.position);
  }

  async createCrmSection(section: InsertCrmSection): Promise<CrmSection> {
    const [newSection] = await db.insert(crmSections).values(section).returning();
    return newSection;
  }

  async updateCrmSection(id: string, section: Partial<InsertCrmSection>): Promise<CrmSection> {
    const [updatedSection] = await db
      .update(crmSections)
      .set({ ...section, updatedAt: new Date() })
      .where(eq(crmSections.id, id))
      .returning();
    return updatedSection;
  }

  async deleteCrmSection(id: string): Promise<void> {
    await db.update(crmSections)
      .set({ isVisible: false, updatedAt: new Date() })
      .where(eq(crmSections.id, id));
  }

  // Contact operations
  async getContacts(crmSystemId: string): Promise<Contact[]> {
    return await db.select().from(contacts)
      .where(eq(contacts.crmSystemId, crmSystemId))
      .orderBy(desc(contacts.createdAt));
  }

  async getContact(id: string): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact;
  }

  async createContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await db.insert(contacts).values(contact).returning();
    return newContact;
  }

  async updateContact(id: string, contact: Partial<InsertContact>): Promise<Contact> {
    const [updatedContact] = await db
      .update(contacts)
      .set({ ...contact, updatedAt: new Date() })
      .where(eq(contacts.id, id))
      .returning();
    return updatedContact;
  }

  async deleteContact(id: string): Promise<void> {
    await db.delete(contacts).where(eq(contacts.id, id));
  }

  // Company operations
  async getCompanies(crmSystemId: string): Promise<Company[]> {
    return await db.select().from(companies)
      .where(eq(companies.crmSystemId, crmSystemId))
      .orderBy(desc(companies.createdAt));
  }

  async getCompany(id: string): Promise<Company | undefined> {
    const [company] = await db.select().from(companies).where(eq(companies.id, id));
    return company;
  }

  async createCompany(company: InsertCompany): Promise<Company> {
    const [newCompany] = await db.insert(companies).values(company).returning();
    return newCompany;
  }

  async updateCompany(id: string, company: Partial<InsertCompany>): Promise<Company> {
    const [updatedCompany] = await db
      .update(companies)
      .set({ ...company, updatedAt: new Date() })
      .where(eq(companies.id, id))
      .returning();
    return updatedCompany;
  }

  async deleteCompany(id: string): Promise<void> {
    await db.delete(companies).where(eq(companies.id, id));
  }

  // Deal operations
  async getDeals(crmSystemId: string): Promise<Deal[]> {
    return await db.select().from(deals)
      .where(eq(deals.crmSystemId, crmSystemId))
      .orderBy(desc(deals.createdAt));
  }

  async getDeal(id: string): Promise<Deal | undefined> {
    const [deal] = await db.select().from(deals).where(eq(deals.id, id));
    return deal;
  }

  async createDeal(deal: InsertDeal): Promise<Deal> {
    const [newDeal] = await db.insert(deals).values(deal).returning();
    return newDeal;
  }

  async updateDeal(id: string, deal: Partial<InsertDeal>): Promise<Deal> {
    const [updatedDeal] = await db
      .update(deals)
      .set({ ...deal, updatedAt: new Date() })
      .where(eq(deals.id, id))
      .returning();
    return updatedDeal;
  }

  async deleteDeal(id: string): Promise<void> {
    await db.delete(deals).where(eq(deals.id, id));
  }

  // Appointment operations
  async getAppointments(crmSystemId: string): Promise<Appointment[]> {
    return await db.select().from(appointments)
      .where(eq(appointments.crmSystemId, crmSystemId))
      .orderBy(desc(appointments.startTime));
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment;
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment> {
    const [updatedAppointment] = await db
      .update(appointments)
      .set({ ...appointment, updatedAt: new Date() })
      .where(eq(appointments.id, id))
      .returning();
    return updatedAppointment;
  }

  async deleteAppointment(id: string): Promise<void> {
    await db.delete(appointments).where(eq(appointments.id, id));
  }

  // Inventory operations
  async getInventory(crmSystemId: string): Promise<Inventory[]> {
    return await db.select().from(inventory)
      .where(eq(inventory.crmSystemId, crmSystemId))
      .orderBy(desc(inventory.createdAt));
  }

  async getInventoryItem(id: string): Promise<Inventory | undefined> {
    const [item] = await db.select().from(inventory).where(eq(inventory.id, id));
    return item;
  }

  async createInventoryItem(item: InsertInventory): Promise<Inventory> {
    const [newItem] = await db.insert(inventory).values(item).returning();
    return newItem;
  }

  async updateInventoryItem(id: string, item: Partial<InsertInventory>): Promise<Inventory> {
    const [updatedItem] = await db
      .update(inventory)
      .set({ ...item, updatedAt: new Date() })
      .where(eq(inventory.id, id))
      .returning();
    return updatedItem;
  }

  async deleteInventoryItem(id: string): Promise<void> {
    await db.delete(inventory).where(eq(inventory.id, id));
  }
}

export const storage = new DatabaseStorage();
