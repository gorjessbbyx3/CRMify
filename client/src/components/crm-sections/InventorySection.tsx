import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import InventoryDialog from "@/components/dialogs/InventoryDialog";
import type { Inventory } from "@shared/schema";

interface InventorySectionProps {
  systemId: string;
  sectionConfig?: any;
  inventory?: Inventory[];
  loading?: boolean;
}

export default function InventorySection({ systemId, sectionConfig, inventory, loading }: InventorySectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Inventory | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const filteredInventory = inventory?.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.sku?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const lowStockItems = inventory?.filter(item => 
    item.quantity <= (item.minQuantity || 0)
  ) || [];

  const outOfStockItems = inventory?.filter(item => item.quantity === 0) || [];

  const totalValue = inventory?.reduce((sum, item) => 
    sum + ((item.price || 0) * item.quantity), 0
  ) || 0;

  const totalCost = inventory?.reduce((sum, item) => 
    sum + ((item.cost || 0) * item.quantity), 0
  ) || 0;

  const formatCurrency = (amount: number | null | undefined): string => {
    if (!amount) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount / 100); // Convert from cents
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      active: 'bg-green-100 text-green-700 border-green-200',
      inactive: 'bg-gray-100 text-gray-700 border-gray-200',
      discontinued: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getStockLevel = (quantity: number, minQuantity: number): 'high' | 'medium' | 'low' | 'out' => {
    if (quantity === 0) return 'out';
    if (quantity <= minQuantity) return 'low';
    if (quantity <= minQuantity * 2) return 'medium';
    return 'high';
  };

  const getStockColor = (level: string): string => {
    const colors: Record<string, string> = {
      high: 'text-green-600',
      medium: 'text-yellow-600',
      low: 'text-orange-600',
      out: 'text-red-600',
    };
    return colors[level] || 'text-gray-600';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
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
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-boxes text-orange-600"></i>
              </div>
              <span>Inventory</span>
              <Badge variant="secondary" className="ml-2">
                {inventory?.length || 0}
              </Badge>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <div className="flex items-center border rounded-lg">
                <Button
                  variant={viewMode === 'table' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className="rounded-r-none"
                >
                  <i className="fas fa-list"></i>
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-l-none"
                >
                  <i className="fas fa-th"></i>
                </Button>
              </div>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-orange-600 hover:bg-orange-700">
                <i className="fas fa-plus mr-2"></i>
                Add Item
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Inventory Overview */}
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-4 mb-6">
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-blue-900">
                      {inventory?.length || 0}
                    </div>
                    <div className="text-sm text-blue-700">Total Items</div>
                  </div>
                  <div className="w-10 h-10 bg-blue-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-cubes text-blue-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-orange-900">
                      {lowStockItems.length}
                    </div>
                    <div className="text-sm text-orange-700">Low Stock</div>
                  </div>
                  <div className="w-10 h-10 bg-orange-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-exclamation-triangle text-orange-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-green-900">
                      {formatCurrency(totalValue)}
                    </div>
                    <div className="text-sm text-green-700">Total Value</div>
                  </div>
                  <div className="w-10 h-10 bg-green-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-dollar-sign text-green-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-purple-900">
                      {inventory?.filter(item => item.status === 'active').length || 0}
                    </div>
                    <div className="text-sm text-purple-700">Active Items</div>
                  </div>
                  <div className="w-10 h-10 bg-purple-200 rounded-lg flex items-center justify-center">
                    <i className="fas fa-check-circle text-purple-600"></i>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Alerts */}
          {(lowStockItems.length > 0 || outOfStockItems.length > 0) && (
            <div className="space-y-3 mb-6">
              {outOfStockItems.length > 0 && (
                <Alert className="border-red-200 bg-red-50">
                  <i className="fas fa-exclamation-circle text-red-600"></i>
                  <AlertDescription>
                    <strong>{outOfStockItems.length} item(s)</strong> are out of stock and need immediate restocking.
                  </AlertDescription>
                </Alert>
              )}
              {lowStockItems.length > 0 && (
                <Alert className="border-orange-200 bg-orange-50">
                  <i className="fas fa-exclamation-triangle text-orange-600"></i>
                  <AlertDescription>
                    <strong>{lowStockItems.length} item(s)</strong> are running low on stock and may need reordering.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Search and Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
              <Input
                placeholder="Search inventory..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="sm">
              <i className="fas fa-filter mr-2"></i>
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <i className="fas fa-download mr-2"></i>
              Export
            </Button>
          </div>

          {/* Empty State */}
          {!inventory || inventory.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-orange-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-boxes text-orange-600 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No Inventory Items Yet
              </h3>
              <p className="text-slate-600 mb-4">
                Add your first inventory item to start tracking your stock.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-orange-600 hover:bg-orange-700">
                <i className="fas fa-plus mr-2"></i>
                Add Item
              </Button>
            </div>
          ) : (
            <>
              {/* Table View */}
              {viewMode === 'table' && (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Stock</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-24">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInventory.map((item) => {
                        const stockLevel = getStockLevel(item.quantity, item.minQuantity || 0);
                        return (
                          <TableRow key={item.id} className="hover:bg-slate-50">
                            <TableCell>
                              <div>
                                <div className="font-medium text-slate-900">{item.name}</div>
                                {item.description && (
                                  <div className="text-sm text-slate-500 truncate max-w-xs">
                                    {item.description}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              {item.sku ? (
                                <code className="text-sm bg-slate-100 px-2 py-1 rounded">
                                  {item.sku}
                                </code>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </TableCell>
                            <TableCell>
                              {item.category ? (
                                <Badge variant="outline">{item.category}</Badge>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <span className={`font-medium ${getStockColor(stockLevel)}`}>
                                    {item.quantity}
                                  </span>
                                  {item.unit && <span className="text-slate-500 text-sm">{item.unit}</span>}
                                  {stockLevel === 'low' && (
                                    <i className="fas fa-exclamation-triangle text-orange-500 text-xs"></i>
                                  )}
                                  {stockLevel === 'out' && (
                                    <i className="fas fa-times-circle text-red-500 text-xs"></i>
                                  )}
                                </div>
                                {item.minQuantity && item.minQuantity > 0 && (
                                  <div className="w-20">
                                    <Progress 
                                      value={Math.min((item.quantity / (item.minQuantity * 2)) * 100, 100)} 
                                      className="h-1"
                                    />
                                    <div className="text-xs text-slate-500 mt-1">
                                      Min: {item.minQuantity}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium">{formatCurrency(item.price)}</div>
                                {item.cost && (
                                  <div className="text-xs text-slate-500">
                                    Cost: {formatCurrency(item.cost)}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge className={getStatusColor(item.status || 'active')} variant="secondary">
                                {item.status || 'active'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedItem(item);
                                    setIsDialogOpen(true);
                                  }}
                                  className="h-8 w-8 p-0"
                                >
                                  <i className="fas fa-edit text-slate-600"></i>
                                </Button>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <i className="fas fa-chart-bar text-slate-600"></i>
                                </Button>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <i className="fas fa-qrcode text-slate-600"></i>
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Grid View */}
              {viewMode === 'grid' && (
                <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-4">
                  {filteredInventory.map((item) => {
                    const stockLevel = getStockLevel(item.quantity, item.minQuantity || 0);
                    return (
                      <Card key={item.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => {
                        setSelectedItem(item);
                        setIsDialogOpen(true);
                      }}>
                        <CardContent className="p-4">
                          <div className="space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-slate-900 truncate">{item.name}</div>
                                {item.sku && (
                                  <code className="text-xs bg-slate-100 px-2 py-1 rounded mt-1 inline-block">
                                    {item.sku}
                                  </code>
                                )}
                              </div>
                              <Badge className={getStatusColor(item.status || 'active')} variant="secondary">
                                {item.status || 'active'}
                              </Badge>
                            </div>
                            
                            {item.description && (
                              <p className="text-sm text-slate-600 line-clamp-2">{item.description}</p>
                            )}
                            
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-semibold text-green-600">
                                  {formatCurrency(item.price)}
                                </div>
                                {item.cost && (
                                  <div className="text-xs text-slate-500">
                                    Cost: {formatCurrency(item.cost)}
                                  </div>
                                )}
                              </div>
                              <div className="text-right">
                                <div className={`font-medium ${getStockColor(stockLevel)}`}>
                                  {item.quantity} {item.unit}
                                </div>
                                {item.minQuantity && (
                                  <div className="text-xs text-slate-500">
                                    Min: {item.minQuantity}
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {item.category && (
                              <Badge variant="outline" className="text-xs">
                                {item.category}
                              </Badge>
                            )}
                            
                            {stockLevel !== 'high' && (
                              <div className="flex items-center space-x-2 text-xs">
                                <i className={`fas ${stockLevel === 'out' ? 'fa-times-circle text-red-500' : 'fa-exclamation-triangle text-orange-500'}`}></i>
                                <span className={stockLevel === 'out' ? 'text-red-600' : 'text-orange-600'}>
                                  {stockLevel === 'out' ? 'Out of stock' : 'Low stock'}
                                </span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <InventoryDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setSelectedItem(null);
        }}
        item={selectedItem}
        systemId={systemId}
      />
    </>
  );
}
