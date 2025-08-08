import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import DealDialog from "@/components/dialogs/DealDialog";
import type { Deal } from "@shared/schema";

interface DealSectionProps {
  systemId: string;
  sectionConfig?: any;
  deals?: Deal[];
  loading?: boolean;
}

export default function DealSection({ systemId, sectionConfig, deals, loading }: DealSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);

  const stages = [
    { value: 'lead', label: 'Lead', color: 'bg-slate-100 text-slate-700' },
    { value: 'qualified', label: 'Qualified', color: 'bg-blue-100 text-blue-700' },
    { value: 'proposal', label: 'Proposal', color: 'bg-yellow-100 text-yellow-700' },
    { value: 'negotiation', label: 'Negotiation', color: 'bg-orange-100 text-orange-700' },
    { value: 'closed-won', label: 'Won', color: 'bg-green-100 text-green-700' },
    { value: 'closed-lost', label: 'Lost', color: 'bg-red-100 text-red-700' },
  ];
  
  const dealsByStage = stages.reduce((acc, stage) => {
    acc[stage.value] = deals?.filter(deal => deal.stage === stage.value) || [];
    return acc;
  }, {} as Record<string, Deal[]>);

  const getStageColor = (stage: string): string => {
    const stageConfig = stages.find(s => s.value === stage);
    return stageConfig?.color || 'bg-gray-100 text-gray-700';
  };

  const formatCurrency = (amount: number | null | undefined): string => {
    if (!amount) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount / 100); // Convert from cents
  };

  const totalValue = deals?.reduce((sum, deal) => sum + (deal.value || 0), 0) || 0;
  const wonDeals = dealsByStage['closed-won'] || [];
  const wonValue = wonDeals.reduce((sum, deal) => sum + (deal.value || 0), 0);
  const winRate = deals?.length ? Math.round((wonDeals.length / deals.length) * 100) : 0;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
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
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-handshake text-red-600"></i>
              </div>
              <span>Deals Pipeline</span>
              <Badge variant="secondary" className="ml-2">
                {deals?.length || 0}
              </Badge>
            </CardTitle>
            <Button onClick={() => setIsDialogOpen(true)} className="bg-red-600 hover:bg-red-700">
              <i className="fas fa-plus mr-2"></i>
              Add Deal
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Pipeline Overview */}
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-4 mb-6">
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-900">
                      {deals?.length || 0}
                    </div>
                    <div className="text-sm text-blue-700">Total Deals</div>
                  </div>
                  <div className="w-10 h-10 bg-blue-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-chart-bar text-blue-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-900">
                      {wonDeals.length}
                    </div>
                    <div className="text-sm text-green-700">Deals Won</div>
                  </div>
                  <div className="w-10 h-10 bg-green-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-trophy text-green-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-purple-900">
                      {formatCurrency(totalValue)}
                    </div>
                    <div className="text-sm text-purple-700">Total Value</div>
                  </div>
                  <div className="w-10 h-10 bg-purple-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-dollar-sign text-purple-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-orange-900">
                      {winRate}%
                    </div>
                    <div className="text-sm text-orange-700">Win Rate</div>
                  </div>
                  <div className="w-10 h-10 bg-orange-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-target text-orange-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Search */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
              <Input
                placeholder="Search deals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="sm">
              <i className="fas fa-filter mr-2"></i>
              Filter
            </Button>
          </div>

          {/* Pipeline Kanban */}
          {!deals || deals.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-handshake text-red-600 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No Deals Yet
              </h3>
              <p className="text-slate-600 mb-4">
                Add your first deal to start tracking your sales pipeline.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-red-600 hover:bg-red-700">
                <i className="fas fa-plus mr-2"></i>
                Add Deal
              </Button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-6 md:grid-cols-3 gap-4">
              {stages.map((stage) => (
                <div key={stage.value} className="bg-slate-50 rounded-lg p-4 min-h-[300px]">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-slate-900">{stage.label}</h4>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {dealsByStage[stage.value].length}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {formatCurrency(dealsByStage[stage.value].reduce((sum, deal) => sum + (deal.value || 0), 0))}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {dealsByStage[stage.value].map((deal) => (
                      <Card
                        key={deal.id}
                        className="p-3 cursor-pointer hover:shadow-md transition-shadow border-l-4 border-l-red-500"
                        onClick={() => {
                          setSelectedDeal(deal);
                          setIsDialogOpen(true);
                        }}
                      >
                        <div className="space-y-2">
                          <div className="font-medium text-sm line-clamp-2">{deal.title}</div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-green-600">
                              {formatCurrency(deal.value)}
                            </span>
                            <Badge className={getStageColor(deal.stage)} variant="secondary">
                              {deal.probability}%
                            </Badge>
                          </div>
                          
                          {deal.probability && (
                            <Progress value={deal.probability} className="h-1" />
                          )}
                          
                          <div className="flex items-center justify-between text-xs text-slate-500">
                            {deal.expectedCloseDate && (
                              <span>
                                <i className="fas fa-calendar mr-1"></i>
                                {new Date(deal.expectedCloseDate).toLocaleDateString()}
                              </span>
                            )}
                            <Badge variant="outline" className="text-xs">
                              {deal.status}
                            </Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                    
                    {dealsByStage[stage.value].length === 0 && (
                      <div className="text-center py-8 text-slate-400">
                        <i className="fas fa-plus-circle text-2xl mb-2"></i>
                        <p className="text-xs">No deals in this stage</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <DealDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setSelectedDeal(null);
        }}
        deal={selectedDeal}
        systemId={systemId}
      />
    </>
  );
}
