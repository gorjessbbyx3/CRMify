import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import AppointmentDialog from "@/components/dialogs/AppointmentDialog";
import type { Appointment } from "@shared/schema";

interface AppointmentSectionProps {
  systemId: string;
  sectionConfig?: any;
  appointments?: Appointment[];
  loading?: boolean;
}

export default function AppointmentSection({ systemId, sectionConfig, appointments, loading }: AppointmentSectionProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const today = new Date();
  const todayAppointments = appointments?.filter(apt => {
    const aptDate = new Date(apt.startTime);
    return aptDate.toDateString() === today.toDateString();
  }) || [];

  const selectedDateAppointments = appointments?.filter(apt => {
    const aptDate = new Date(apt.startTime);
    return aptDate.toDateString() === selectedDate.toDateString();
  }) || [];

  const upcomingAppointments = appointments?.filter(apt => {
    const aptDate = new Date(apt.startTime);
    return aptDate > today && apt.status === 'scheduled';
  }).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()).slice(0, 5) || [];

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      scheduled: 'bg-blue-100 text-blue-700 border-blue-200',
      completed: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
      'no-show': 'bg-gray-100 text-gray-700 border-gray-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getTypeIcon = (type: string): string => {
    const icons: Record<string, string> = {
      meeting: 'fas fa-users',
      call: 'fas fa-phone',
      demo: 'fas fa-desktop',
      consultation: 'fas fa-comments',
      interview: 'fas fa-user-tie',
      presentation: 'fas fa-presentation',
    };
    return icons[type] || 'fas fa-calendar';
  };

  const formatTime = (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDateTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' at ' + formatTime(dateString);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-2 gap-6">
            <Skeleton className="h-80 w-full" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-calendar-alt text-blue-600"></i>
              </div>
              <span>Appointments</span>
              <Badge variant="secondary" className="ml-2">
                {appointments?.length || 0}
              </Badge>
            </CardTitle>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
              <i className="fas fa-plus mr-2"></i>
              Schedule Appointment
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-1">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-slate-900 mb-3">Calendar</h4>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    className="rounded-md border"
                    modifiers={{
                      hasAppointments: appointments?.map(apt => new Date(apt.startTime)) || [],
                    }}
                    modifiersClassNames={{
                      hasAppointments: "bg-blue-100 text-blue-900 font-medium",
                    }}
                  />
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-3">
                      <div className="text-center">
                        <div className="text-lg font-bold text-blue-900">{todayAppointments.length}</div>
                        <div className="text-xs text-blue-700">Today</div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-3">
                      <div className="text-center">
                        <div className="text-lg font-bold text-green-900">{upcomingAppointments.length}</div>
                        <div className="text-xs text-green-700">Upcoming</div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>

            {/* Selected Date Appointments */}
            <div className="lg:col-span-1">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-slate-900">
                  {selectedDate.toDateString() === today.toDateString() 
                    ? "Today's Schedule" 
                    : selectedDate.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        month: 'long', 
                        day: 'numeric' 
                      })
                  }
                </h4>
                <Badge variant="outline">
                  {selectedDateAppointments.length}
                </Badge>
              </div>

              {selectedDateAppointments.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="fas fa-calendar text-slate-400"></i>
                  </div>
                  <p className="text-slate-600 text-sm">No appointments scheduled</p>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setIsDialogOpen(true)}
                    className="mt-2"
                  >
                    Schedule one
                  </Button>
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {selectedDateAppointments
                    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                    .map((appointment) => (
                      <Card
                        key={appointment.id}
                        className="p-3 cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-blue-500"
                        onClick={() => {
                          setSelectedAppointment(appointment);
                          setIsDialogOpen(true);
                        }}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-2 flex-1">
                              <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                                <i className={`${getTypeIcon(appointment.type || '')} text-blue-600 text-xs`}></i>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm truncate">{appointment.title}</div>
                                <div className="text-xs text-slate-500">
                                  {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                                </div>
                              </div>
                            </div>
                            <Badge className={getStatusColor(appointment.status || 'scheduled')} variant="secondary">
                              {appointment.status || 'scheduled'}
                            </Badge>
                          </div>
                          
                          {(appointment.location || appointment.type) && (
                            <div className="text-xs text-slate-500 space-y-1">
                              {appointment.location && (
                                <div className="flex items-center space-x-1">
                                  <i className="fas fa-map-marker-alt w-3"></i>
                                  <span className="truncate">{appointment.location}</span>
                                </div>
                              )}
                              {appointment.type && (
                                <div className="flex items-center space-x-1">
                                  <i className="fas fa-tag w-3"></i>
                                  <span className="capitalize">{appointment.type}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </Card>
                    ))}
                </div>
              )}
            </div>

            {/* Upcoming Appointments */}
            <div className="lg:col-span-1">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-medium text-slate-900">Upcoming</h4>
                <Badge variant="outline">{upcomingAppointments.length}</Badge>
              </div>

              {upcomingAppointments.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-lg">
                  <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-3">
                    <i className="fas fa-calendar-plus text-slate-400"></i>
                  </div>
                  <p className="text-slate-600 text-sm">No upcoming appointments</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {upcomingAppointments.map((appointment) => (
                    <Card
                      key={appointment.id}
                      className="p-3 cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => {
                        setSelectedAppointment(appointment);
                        setIsDialogOpen(true);
                      }}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                          <i className={`${getTypeIcon(appointment.type || '')} text-green-600 text-xs`}></i>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{appointment.title}</div>
                          <div className="text-xs text-slate-500">
                            {formatDateTime(appointment.startTime)}
                          </div>
                          {appointment.location && (
                            <div className="text-xs text-slate-500 flex items-center space-x-1 mt-1">
                              <i className="fas fa-map-marker-alt w-3"></i>
                              <span className="truncate">{appointment.location}</span>
                            </div>
                          )}
                        </div>
                        <Badge className={getStatusColor(appointment.status || 'scheduled')} variant="secondary">
                          {appointment.status}
                        </Badge>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Empty State */}
          {!appointments || appointments.length === 0 && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-calendar-alt text-blue-600 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No Appointments Yet
              </h3>
              <p className="text-slate-600 mb-4">
                Schedule your first appointment to start managing your calendar.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                <i className="fas fa-plus mr-2"></i>
                Schedule Appointment
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AppointmentDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setSelectedAppointment(null);
        }}
        appointment={selectedAppointment}
        systemId={systemId}
      />
    </>
  );
}
