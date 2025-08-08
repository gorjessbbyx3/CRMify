import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import CRMAnalyticsDashboard from "@/components/analytics/CRMAnalyticsDashboard";
import DataImportExportManager from "@/components/data/DataImportExportManager";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import ContactSection from "@/components/crm-sections/ContactSection";
import DealSection from "@/components/crm-sections/DealSection";
import AppointmentSection from "@/components/crm-sections/AppointmentSection";
import InventorySection from "@/components/crm-sections/InventorySection";
import { useRoute } from "wouter";
import type { CrmSystem, CrmSection } from "@shared/schema";

export default function Dashboard() {
  const [, params] = useRoute("/dashboard/:id");
  const systemId = params?.id;

  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showDataManager, setShowDataManager] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  const {
    data: crmSystem,
    isLoading: systemLoading,
    error: systemError
  } = useQuery<CrmSystem>({
    queryKey: ["/api/crm-systems", systemId],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  const {
    data: sections,
    isLoading: sectionsLoading,
    error: sectionsError
  } = useQuery<CrmSection[]>({
    queryKey: ["/api/crm-systems", systemId, "sections"],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  const {
    data: contacts,
    isLoading: contactsLoading,
  } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "contacts"],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  const {
    data: deals,
    isLoading: dealsLoading,
  } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "deals"],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  const {
    data: appointments,
    isLoading: appointmentsLoading,
  } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "appointments"],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  const {
    data: inventory,
    isLoading: inventoryLoading,
  } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "inventory"],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  if (authLoading || systemLoading || sectionsLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex">
        <div className="w-64 bg-white border-r border-slate-200">
          <Skeleton className="h-full w-full" />
        </div>
        <div className="flex-1">
          <Navbar />
          <div className="p-8">
            <div className="space-y-6">
              <Skeleton className="h-12 w-64" />
              <div className="grid lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-48 w-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if ((systemError && isUnauthorizedError(systemError as Error)) ||
      (sectionsError && isUnauthorizedError(sectionsError as Error))) {
    return null; // Will redirect via useEffect
  }

  if (!crmSystem) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-exclamation-triangle text-slate-400 text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                CRM System Not Found
              </h3>
              <p className="text-slate-600">
                The requested CRM system could not be found or you don't have access to it.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const stats = {
    totalContacts: contacts?.length || 0,
    activeDeals: deals?.filter((deal: any) => deal.status === 'open')?.length || 0,
    upcomingAppointments: appointments?.filter((apt: any) => 
      new Date(apt.startTime) > new Date() && apt.status === 'scheduled'
    )?.length || 0,
    lowStockItems: inventory?.filter((item: any) => 
      item.quantity <= item.minQuantity
    )?.length || 0,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar systemId={systemId!} sections={sections || []} />
      
      <div className="flex-1">
        <Navbar />
        
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  {crmSystem.name}
                </h1>
                <p className="text-slate-600">
                  {crmSystem.description || "Dashboard overview of your CRM system"}
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowDataManager(true)}
                  data-testid="button-data-manager"
                >
                  <i className="fas fa-database mr-2"></i>
                  Data Manager
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowAnalytics(true)}
                  data-testid="button-analytics"
                >
                  <i className="fas fa-chart-line mr-2"></i>
                  Analytics
                </Button>
                <Button
                  onClick={() => window.location.href = `/builder/${systemId}`}
                  data-testid="button-edit-system"
                >
                  <i className="fas fa-edit mr-2"></i>
                  Edit System
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Total Contacts</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {stats.totalContacts}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-users text-blue-600 text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Active Deals</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {stats.activeDeals}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-handshake text-green-600 text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Upcoming Appointments</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {stats.upcomingAppointments}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-calendar text-purple-600 text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600">Low Stock Items</p>
                    <p className="text-2xl font-bold text-slate-900">
                      {stats.lowStockItems}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <i className="fas fa-exclamation-triangle text-orange-600 text-xl"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* CRM Sections */}
          <div className="space-y-8">
            {sections?.map((section: CrmSection) => (
              <div key={section.id}>
                {section.templateId && renderSectionByTemplate(section, systemId!, {
                  contacts,
                  deals,
                  appointments,
                  inventory,
                  loading: {
                    contacts: contactsLoading,
                    deals: dealsLoading,
                    appointments: appointmentsLoading,
                    inventory: inventoryLoading,
                  }
                })}
              </div>
            ))}
          </div>

          {(!sections || sections.length === 0) && (
            <Card className="text-center py-12">
              <CardContent>
                <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-puzzle-piece text-slate-400 text-2xl"></i>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  No Sections Configured
                </h3>
                <p className="text-slate-600">
                  Add sections to your CRM to start managing your business data.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Analytics Dashboard Modal */}
        {showAnalytics && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-7xl max-h-[90vh] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b">
                <h2 className="text-xl font-bold">Analytics Dashboard</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAnalytics(false)}
                  data-testid="button-close-analytics"
                >
                  <i className="fas fa-times"></i>
                </Button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-100px)]">
                <CRMAnalyticsDashboard
                  systemId={systemId!}
                  systemName={crmSystem.name}
                />
              </div>
            </div>
          </div>
        )}

        {/* Data Import/Export Manager */}
        <DataImportExportManager
          systemId={systemId!}
          isOpen={showDataManager}
          onClose={() => setShowDataManager(false)}
        />
      </div>
    </div>
  );
}

function renderSectionByTemplate(
  section: CrmSection, 
  systemId: string, 
  data: any
) {
  // This would be determined by the template type/category
  // For now, we'll render based on section name or template info
  const sectionName = section.name.toLowerCase();
  
  if (sectionName.includes('contact')) {
    return (
      <ContactSection
        systemId={systemId}
        sectionConfig={section.config}
        contacts={data.contacts}
        loading={data.loading.contacts}
      />
    );
  }
  
  if (sectionName.includes('deal') || sectionName.includes('sale')) {
    return (
      <DealSection
        systemId={systemId}
        sectionConfig={section.config}
        deals={data.deals}
        loading={data.loading.deals}
      />
    );
  }
  
  if (sectionName.includes('appointment') || sectionName.includes('calendar')) {
    return (
      <AppointmentSection
        systemId={systemId}
        sectionConfig={section.config}
        appointments={data.appointments}
        loading={data.loading.appointments}
      />
    );
  }
  
  if (sectionName.includes('inventory') || sectionName.includes('product')) {
    return (
      <InventorySection
        systemId={systemId}
        sectionConfig={section.config}
        inventory={data.inventory}
        loading={data.loading.inventory}
      />
    );
  }
  
  return null;
}
