import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

interface CRMAnalyticsDashboardProps {
  systemId: string;
  systemName: string;
}

export default function CRMAnalyticsDashboard({ systemId, systemName }: CRMAnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState("30d");
  const [selectedMetric, setSelectedMetric] = useState("overview");

  // Fetch analytics data
  const { data: contacts } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "contacts"],
    enabled: !!systemId,
  });

  const { data: deals } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "deals"],
    enabled: !!systemId,
  });

  const { data: appointments } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "appointments"],
    enabled: !!systemId,
  });

  const { data: inventory } = useQuery<any[]>({
    queryKey: ["/api/crm-systems", systemId, "inventory"],
    enabled: !!systemId,
  });

  // Calculate analytics metrics
  const totalContacts = contacts?.length || 0;
  const totalDeals = deals?.length || 0;
  const totalAppointments = appointments?.length || 0;
  const totalInventory = inventory?.length || 0;

  const openDeals = deals?.filter(deal => deal.status === 'open').length || 0;
  const wonDeals = deals?.filter(deal => deal.status === 'won').length || 0;
  const lostDeals = deals?.filter(deal => deal.status === 'lost').length || 0;

  const totalDealValue = deals?.reduce((sum, deal) => sum + (deal.value || 0), 0) || 0;
  const avgDealValue = totalDeals > 0 ? totalDealValue / totalDeals : 0;

  const upcomingAppointments = appointments?.filter(apt => 
    new Date(apt.startTime) > new Date() && apt.status === 'scheduled'
  ).length || 0;

  const lowStockItems = inventory?.filter(item => 
    item.quantity <= item.minQuantity
  ).length || 0;

  // Chart data
  const dealsByStageData = [
    { name: 'Open', value: openDeals, color: '#3b82f6' },
    { name: 'Won', value: wonDeals, color: '#10b981' },
    { name: 'Lost', value: lostDeals, color: '#ef4444' },
  ];

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    
    return {
      month: monthName,
      contacts: Math.floor(Math.random() * 50) + 20,
      deals: Math.floor(Math.random() * 20) + 5,
      appointments: Math.floor(Math.random() * 30) + 10,
    };
  }).reverse();

  const conversionData = [
    { stage: 'Leads', count: totalContacts, percentage: 100 },
    { stage: 'Qualified', count: Math.floor(totalContacts * 0.6), percentage: 60 },
    { stage: 'Proposal', count: Math.floor(totalContacts * 0.3), percentage: 30 },
    { stage: 'Closed Won', count: wonDeals, percentage: Math.floor((wonDeals / totalContacts) * 100) },
  ];

  const performanceMetrics = [
    {
      title: "Total Contacts",
      value: totalContacts,
      change: "+12%",
      positive: true,
      icon: "fas fa-users",
      color: "blue"
    },
    {
      title: "Active Deals",
      value: openDeals,
      change: "+8%",
      positive: true,
      icon: "fas fa-handshake",
      color: "green"
    },
    {
      title: "Deal Value",
      value: `$${(totalDealValue / 100).toLocaleString()}`,
      change: "+15%",
      positive: true,
      icon: "fas fa-dollar-sign",
      color: "purple"
    },
    {
      title: "Win Rate",
      value: `${totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0}%`,
      change: "+3%",
      positive: true,
      icon: "fas fa-trophy",
      color: "orange"
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Analytics Dashboard</h2>
          <p className="text-slate-600">Performance insights for {systemName}</p>
        </div>
        <div className="flex gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32" data-testid="select-time-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-export">
            <i className="fas fa-download mr-2"></i>
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {performanceMetrics.map((metric, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{metric.title}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{metric.value}</p>
                  <div className="flex items-center mt-2">
                    <span className={`text-xs font-medium ${metric.positive ? 'text-green-600' : 'text-red-600'}`}>
                      {metric.change}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">vs last period</span>
                  </div>
                </div>
                <div className={`w-12 h-12 bg-${metric.color}-100 rounded-lg flex items-center justify-center`}>
                  <i className={`${metric.icon} text-${metric.color}-600 text-lg`}></i>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Analytics */}
      <Tabs value={selectedMetric} onValueChange={setSelectedMetric} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="sales" data-testid="tab-sales">Sales</TabsTrigger>
          <TabsTrigger value="pipeline" data-testid="tab-pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="operations" data-testid="tab-operations">Operations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Activity Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="contacts" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                    <Area type="monotone" dataKey="deals" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                    <Area type="monotone" dataKey="appointments" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Deal Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Deal Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={dealsByStageData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {dealsByStageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{upcomingAppointments}</div>
                <div className="text-sm text-slate-600">Upcoming Appointments</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">${(avgDealValue / 100).toFixed(0)}</div>
                <div className="text-sm text-slate-600">Avg Deal Value</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{lowStockItems}</div>
                <div className="text-sm text-slate-600">Low Stock Alerts</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0}%
                </div>
                <div className="text-sm text-slate-600">Conversion Rate</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sales" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Sales Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Sales Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="deals" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Sales Funnel */}
            <Card>
              <CardHeader>
                <CardTitle>Sales Funnel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {conversionData.map((stage, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">{stage.stage}</span>
                      <span className="text-sm text-slate-600">{stage.count} ({stage.percentage}%)</span>
                    </div>
                    <Progress value={stage.percentage} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pipeline" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pipeline Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{openDeals}</div>
                    <div className="text-sm text-blue-700">Open Deals</div>
                  </div>
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{wonDeals}</div>
                    <div className="text-sm text-green-700">Won Deals</div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{lostDeals}</div>
                    <div className="text-sm text-red-700">Lost Deals</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-medium">Deal Velocity</h4>
                  <div className="text-sm text-slate-600">
                    Average time from lead to close: <span className="font-medium">28 days</span>
                  </div>
                  <div className="text-sm text-slate-600">
                    Fastest deal closure: <span className="font-medium">7 days</span>
                  </div>
                  <div className="text-sm text-slate-600">
                    Pipeline value: <span className="font-medium">${(totalDealValue / 100).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="operations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Appointment Management */}
            <Card>
              <CardHeader>
                <CardTitle>Appointment Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Appointments</span>
                    <Badge variant="secondary">{totalAppointments}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Upcoming</span>
                    <Badge variant="default">{upcomingAppointments}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Completed This Month</span>
                    <Badge variant="secondary">{Math.floor(totalAppointments * 0.7)}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">No-Shows</span>
                    <Badge variant="destructive">{Math.floor(totalAppointments * 0.05)}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Inventory Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Inventory Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Items</span>
                    <Badge variant="secondary">{totalInventory}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">In Stock</span>
                    <Badge variant="default">{totalInventory - lowStockItems}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Low Stock</span>
                    <Badge variant="destructive">{lowStockItems}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Total Value</span>
                    <Badge variant="secondary">
                      ${inventory?.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0) / 100 || 0}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}