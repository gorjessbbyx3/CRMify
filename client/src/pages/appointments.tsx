import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Skeleton } from "@/components/ui/skeleton";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import AppointmentSection from "@/components/crm-sections/AppointmentSection";
import { useRoute } from "wouter";

export default function Appointments() {
  const [, params] = useRoute("/appointments/:systemId");
  const systemId = params?.systemId;

  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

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
    data: sections,
    isLoading: sectionsLoading,
  } = useQuery({
    queryKey: ["/api/crm-systems", systemId, "sections"],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  const {
    data: appointments,
    isLoading: appointmentsLoading,
    error: appointmentsError
  } = useQuery({
    queryKey: ["/api/crm-systems", systemId, "appointments"],
    enabled: isAuthenticated && !!systemId,
    retry: false,
  });

  if (authLoading || sectionsLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex">
        <div className="w-64 bg-white border-r border-slate-200">
          <Skeleton className="h-full w-full" />
        </div>
        <div className="flex-1">
          <Navbar />
          <div className="p-8">
            <Skeleton className="h-12 w-64 mb-8" />
            <Skeleton className="h-96 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (appointmentsError && isUnauthorizedError(appointmentsError as Error)) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar systemId={systemId!} sections={sections || []} />
      
      <div className="flex-1">
        <Navbar />
        
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Appointments
            </h1>
            <p className="text-slate-600">
              Schedule and manage your appointments and meetings
            </p>
          </div>

          <AppointmentSection
            systemId={systemId!}
            sectionConfig={{}}
            appointments={appointments}
            loading={appointmentsLoading}
          />
        </div>
      </div>
    </div>
  );
}
