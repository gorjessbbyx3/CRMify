import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { CrmSection } from "@shared/schema";

interface SidebarProps {
  systemId: string;
  sections: CrmSection[];
}

export default function Sidebar({ systemId, sections }: SidebarProps) {
  const [location] = useLocation();

  const navigationItems = [
    {
      name: "Dashboard",
      href: `/dashboard/${systemId}`,
      icon: "fas fa-tachometer-alt",
      isActive: location === `/dashboard/${systemId}`,
      color: "text-blue-600",
    },
    {
      name: "Contacts",
      href: `/contacts/${systemId}`,
      icon: "fas fa-users",
      isActive: location === `/contacts/${systemId}`,
      color: "text-purple-600",
    },
    {
      name: "Deals",
      href: `/deals/${systemId}`,
      icon: "fas fa-handshake",
      isActive: location === `/deals/${systemId}`,
      color: "text-red-600",
    },
    {
      name: "Appointments",
      href: `/appointments/${systemId}`,
      icon: "fas fa-calendar-alt",
      isActive: location === `/appointments/${systemId}`,
      color: "text-green-600",
    },
    {
      name: "Inventory",
      href: `/inventory/${systemId}`,
      icon: "fas fa-boxes",
      isActive: location === `/inventory/${systemId}`,
      color: "text-orange-600",
    },
  ];

  const quickActions = [
    {
      name: "Edit CRM",
      href: `/builder/${systemId}`,
      icon: "fas fa-edit",
      color: "text-primary-600",
    },
    {
      name: "Import Data",
      icon: "fas fa-upload",
      color: "text-green-600",
      onClick: () => console.log("Import data"),
    },
    {
      name: "Export Data",
      icon: "fas fa-download",
      color: "text-blue-600",
      onClick: () => console.log("Export data"),
    },
  ];

  const systemActions = [
    {
      name: "Analytics",
      icon: "fas fa-chart-bar",
      color: "text-indigo-600",
      onClick: () => console.log("Analytics"),
    },
    {
      name: "Settings",
      icon: "fas fa-cog",
      color: "text-slate-600",
      onClick: () => console.log("Settings"),
    },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Quick Actions */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Quick Actions</h3>
          <div className="space-y-1">
            {quickActions.map((action) => (
              action.href ? (
                <Link key={action.name} href={action.href}>
                  <Button variant="outline" size="sm" className="w-full justify-start hover:bg-slate-50">
                    <i className={`${action.icon} mr-2 h-4 w-4 ${action.color}`}></i>
                    {action.name}
                  </Button>
                </Link>
              ) : (
                <Button
                  key={action.name}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start hover:bg-slate-50"
                  onClick={action.onClick}
                >
                  <i className={`${action.icon} mr-2 h-4 w-4 ${action.color}`}></i>
                  {action.name}
                </Button>
              )
            ))}
          </div>
        </div>

        <Separator />

        {/* Main Navigation */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Navigation</h3>
          <div className="space-y-1">
            {navigationItems.map((item) => (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={item.isActive ? "default" : "ghost"}
                  size="sm"
                  className={cn(
                    "w-full justify-start",
                    item.isActive 
                      ? "bg-primary-600 text-white hover:bg-primary-700" 
                      : "hover:bg-slate-100"
                  )}
                >
                  <i className={`${item.icon} mr-2 h-4 w-4 ${item.isActive ? 'text-white' : item.color}`}></i>
                  {item.name}
                </Button>
              </Link>
            ))}
          </div>
        </div>

        <Separator />

        {/* Custom Sections */}
        {sections && sections.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Custom Sections</h3>
              <Badge variant="secondary" className="text-xs">
                {sections.length}
              </Badge>
            </div>
            <div className="space-y-1">
              {sections.map((section) => (
                <Button
                  key={section.id}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start hover:bg-slate-100"
                >
                  <i className="fas fa-puzzle-piece mr-2 h-4 w-4 text-slate-500"></i>
                  <span className="truncate">{section.name}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* System Management */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">System</h3>
          <div className="space-y-1">
            {systemActions.map((action) => (
              <Button
                key={action.name}
                variant="ghost"
                size="sm"
                className="w-full justify-start hover:bg-slate-100"
                onClick={action.onClick}
              >
                <i className={`${action.icon} mr-2 h-4 w-4 ${action.color}`}></i>
                {action.name}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
