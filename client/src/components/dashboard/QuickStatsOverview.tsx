import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { CrmSystem } from "@shared/schema";

interface QuickStatsOverviewProps {
  systems: CrmSystem[];
}

export default function QuickStatsOverview({ systems }: QuickStatsOverviewProps) {
  const { data: templates } = useQuery<any[]>({
    queryKey: ["/api/templates"],
  });

  const totalSystems = systems.length;
  const completedSystems = systems.filter(system => {
    const config = system.config as any;
    return config && config.sections && config.sections.length > 0;
  }).length;

  const recentActivity = systems.filter(system => {
    if (!system.updatedAt) return false;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(system.updatedAt) > weekAgo;
  }).length;

  const completionRate = totalSystems > 0 ? Math.round((completedSystems / totalSystems) * 100) : 0;

  const statsCards = [
    {
      title: "Total CRM Systems",
      value: totalSystems,
      description: "Active CRM instances",
      icon: "fas fa-desktop",
      color: "blue",
      trend: null
    },
    {
      title: "Completed Systems",
      value: completedSystems,
      description: "Fully configured systems",
      icon: "fas fa-check-circle",
      color: "green",
      trend: completionRate > 0 ? `${completionRate}% completion rate` : null
    },
    {
      title: "Available Templates",
      value: templates?.length || 0,
      description: "Ready-to-use templates",
      icon: "fas fa-puzzle-piece",
      color: "purple",
      trend: null
    },
    {
      title: "Recent Activity",
      value: recentActivity,
      description: "Systems updated this week",
      icon: "fas fa-clock",
      color: "orange",
      trend: null
    }
  ];

  return (
    <div className="space-y-6">
      {/* Overview Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Dashboard Overview</h2>
        <p className="text-slate-600">Monitor and manage your CRM systems from a unified dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                  <p className="text-xs text-slate-500 mt-1">{stat.description}</p>
                  {stat.trend && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      {stat.trend}
                    </Badge>
                  )}
                </div>
                <div className={`w-12 h-12 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                  <i className={`${stat.icon} text-${stat.color}-600 text-lg`}></i>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Completion Progress */}
      {totalSystems > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">System Completion Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Overall Completion</span>
                <span className="text-sm text-slate-600">{completionRate}%</span>
              </div>
              <Progress value={completionRate} className="h-3" />
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-600">Completed: </span>
                  <span className="font-medium">{completedSystems} systems</span>
                </div>
                <div>
                  <span className="text-slate-600">In Progress: </span>
                  <span className="font-medium">{totalSystems - completedSystems} systems</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <button
              onClick={() => window.location.href = '/builder'}
              className="p-4 text-center border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              data-testid="quick-action-create-system"
            >
              <i className="fas fa-plus text-blue-600 text-xl mb-2"></i>
              <div className="text-sm font-medium">Create System</div>
            </button>
            <button
              onClick={() => window.location.href = '/templates'}
              className="p-4 text-center border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              data-testid="quick-action-browse-templates"
            >
              <i className="fas fa-th-large text-purple-600 text-xl mb-2"></i>
              <div className="text-sm font-medium">Browse Templates</div>
            </button>
            <button
              onClick={() => {/* Open data import modal */}}
              className="p-4 text-center border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              data-testid="quick-action-import-data"
            >
              <i className="fas fa-upload text-green-600 text-xl mb-2"></i>
              <div className="text-sm font-medium">Import Data</div>
            </button>
            <button
              onClick={() => {/* Open analytics */}}
              className="p-4 text-center border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              data-testid="quick-action-view-analytics"
            >
              <i className="fas fa-chart-line text-orange-600 text-xl mb-2"></i>
              <div className="text-sm font-medium">View Analytics</div>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}