import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";

interface DataImportExportManagerProps {
  systemId: string;
  isOpen: boolean;
  onClose: () => void;
}

interface ImportPreview {
  fileName: string;
  rowCount: number;
  columns: string[];
  preview: any[];
  mappings: Record<string, string>;
  errors: string[];
}

export default function DataImportExportManager({ 
  systemId, 
  isOpen, 
  onClose 
}: DataImportExportManagerProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState("import");
  const [selectedDataType, setSelectedDataType] = useState("contacts");
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [exportFormat, setExportFormat] = useState("csv");
  const [selectedFields, setSelectedFields] = useState<string[]>([]);

  const dataTypes = [
    { value: "contacts", label: "Contacts", icon: "fas fa-users" },
    { value: "deals", label: "Deals", icon: "fas fa-handshake" },
    { value: "appointments", label: "Appointments", icon: "fas fa-calendar" },
    { value: "inventory", label: "Inventory", icon: "fas fa-boxes" },
  ];

  const fieldMappings = {
    contacts: [
      { field: "firstName", label: "First Name", required: true },
      { field: "lastName", label: "Last Name", required: true },
      { field: "email", label: "Email", required: false },
      { field: "phone", label: "Phone", required: false },
      { field: "company", label: "Company", required: false },
      { field: "title", label: "Job Title", required: false },
      { field: "address", label: "Address", required: false },
      { field: "notes", label: "Notes", required: false },
    ],
    deals: [
      { field: "title", label: "Deal Title", required: true },
      { field: "value", label: "Deal Value", required: false },
      { field: "stage", label: "Stage", required: true },
      { field: "probability", label: "Probability", required: false },
      { field: "expectedCloseDate", label: "Expected Close Date", required: false },
      { field: "description", label: "Description", required: false },
    ],
    appointments: [
      { field: "title", label: "Title", required: true },
      { field: "startTime", label: "Start Time", required: true },
      { field: "endTime", label: "End Time", required: true },
      { field: "location", label: "Location", required: false },
      { field: "type", label: "Type", required: false },
      { field: "description", label: "Description", required: false },
    ],
    inventory: [
      { field: "name", label: "Product Name", required: true },
      { field: "sku", label: "SKU", required: false },
      { field: "category", label: "Category", required: false },
      { field: "price", label: "Price", required: false },
      { field: "cost", label: "Cost", required: false },
      { field: "quantity", label: "Quantity", required: false },
      { field: "minQuantity", label: "Min Quantity", required: false },
    ],
  };

  const exportMutation = useMutation({
    mutationFn: async (params: { dataType: string; format: string; fields: string[] }) => {
      const queryParams = new URLSearchParams({
        format: params.format,
        fields: params.fields.join(','),
      });
      
      const response = await fetch(`/api/crm-systems/${systemId}/${params.dataType}/export?${queryParams}`, {
        credentials: "include",
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${await response.text()}`);
      }
      
      return response.blob();
    },
    onSuccess: (blob, variables) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${variables.dataType}_export.${variables.format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Success",
        description: "Data exported successfully.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to export data.",
        variant: "destructive",
      });
    },
  });

  const importMutation = useMutation({
    mutationFn: async (params: { dataType: string; data: any[]; mappings: Record<string, string> }) => {
      return await apiRequest("POST", `/api/crm-systems/${systemId}/${params.dataType}/import`, {
        data: params.data,
        mappings: params.mappings,
      });
    },
    onSuccess: (result: any) => {
      toast({
        title: "Success",
        description: `Successfully imported ${result.imported || 0} records. ${result.errors || 0} errors.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/crm-systems", systemId] });
      setImportPreview(null);
      setIsImporting(false);
      setImportProgress(0);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to import data.",
        variant: "destructive",
      });
      setIsImporting(false);
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      
      try {
        let data: any[];
        let columns: string[];
        
        if (file.name.endsWith('.csv')) {
          // Parse CSV
          const lines = text.split('\n').filter(line => line.trim());
          columns = lines[0].split(',').map(col => col.trim().replace(/"/g, ''));
          data = lines.slice(1).map(line => {
            const values = line.split(',').map(val => val.trim().replace(/"/g, ''));
            const row: any = {};
            columns.forEach((col, index) => {
              row[col] = values[index] || '';
            });
            return row;
          });
        } else if (file.name.endsWith('.json')) {
          // Parse JSON
          const jsonData = JSON.parse(text);
          data = Array.isArray(jsonData) ? jsonData : [jsonData];
          columns = data.length > 0 ? Object.keys(data[0]) : [];
        } else {
          throw new Error('Unsupported file format. Please use CSV or JSON.');
        }

        // Create default mappings
        const availableFields = fieldMappings[selectedDataType as keyof typeof fieldMappings] || [];
        const mappings: Record<string, string> = {};
        
        columns.forEach(col => {
          const normalizedCol = col.toLowerCase().replace(/[^a-z]/g, '');
          const matchedField = availableFields.find(field => 
            field.field.toLowerCase() === normalizedCol ||
            field.label.toLowerCase().replace(/[^a-z]/g, '') === normalizedCol
          );
          if (matchedField) {
            mappings[col] = matchedField.field;
          }
        });

        // Validate data
        const errors: string[] = [];
        const requiredFields = availableFields.filter(f => f.required).map(f => f.field);
        const mappedFields = Object.values(mappings);
        
        requiredFields.forEach(field => {
          if (!mappedFields.includes(field)) {
            errors.push(`Required field "${field}" is not mapped.`);
          }
        });

        setImportPreview({
          fileName: file.name,
          rowCount: data.length,
          columns,
          preview: data.slice(0, 5), // Show first 5 rows
          mappings,
          errors,
        });
        
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to parse file. Please check the format.",
          variant: "destructive",
        });
      }
    };
    
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (!importPreview) return;
    
    setIsImporting(true);
    setImportProgress(0);
    
    // Simulate progress
    const progressInterval = setInterval(() => {
      setImportProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return prev;
        }
        return prev + 10;
      });
    }, 200);

    // Parse data according to mappings
    const parsedData = importPreview.preview.map(row => {
      const parsedRow: any = { crmSystemId: systemId };
      
      Object.entries(importPreview.mappings).forEach(([csvCol, field]) => {
        let value = row[csvCol];
        
        // Type conversion
        if (field.includes('Date') && value) {
          value = new Date(value).toISOString();
        } else if (field === 'value' || field === 'price' || field === 'cost') {
          value = parseFloat(value) * 100; // Convert to cents
        } else if (field === 'quantity' || field === 'minQuantity' || field === 'probability') {
          value = parseInt(value, 10);
        }
        
        parsedRow[field] = value;
      });
      
      return parsedRow;
    });

    importMutation.mutate({
      dataType: selectedDataType,
      data: parsedData,
      mappings: importPreview.mappings,
    });
    
    setTimeout(() => {
      setImportProgress(100);
      clearInterval(progressInterval);
    }, 2000);
  };

  const handleExport = () => {
    if (selectedFields.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one field to export.",
        variant: "destructive",
      });
      return;
    }

    exportMutation.mutate({
      dataType: selectedDataType,
      format: exportFormat,
      fields: selectedFields,
    });
  };

  const updateMapping = (csvColumn: string, field: string) => {
    if (!importPreview) return;
    
    setImportPreview({
      ...importPreview,
      mappings: {
        ...importPreview.mappings,
        [csvColumn]: field,
      },
    });
  };

  const availableFields = fieldMappings[selectedDataType as keyof typeof fieldMappings] || [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle>Data Import/Export Manager</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full h-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="import" data-testid="tab-import">Import Data</TabsTrigger>
            <TabsTrigger value="export" data-testid="tab-export">Export Data</TabsTrigger>
          </TabsList>

          <div className="max-h-[calc(90vh-250px)] overflow-y-auto">
            <TabsContent value="import" className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Data Type</label>
                  <Select value={selectedDataType} onValueChange={setSelectedDataType}>
                    <SelectTrigger data-testid="select-import-data-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dataTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center gap-2">
                            <i className={type.icon}></i>
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isImporting}
                    data-testid="button-select-file"
                  >
                    <i className="fas fa-upload mr-2"></i>
                    Select File (CSV, JSON)
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>

                {importPreview && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span>Import Preview</span>
                        <Badge variant="secondary">
                          {importPreview.rowCount} rows
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <p className="text-sm text-slate-600 mb-2">
                          File: <span className="font-medium">{importPreview.fileName}</span>
                        </p>
                        
                        {importPreview.errors.length > 0 && (
                          <Alert variant="destructive" className="mb-4">
                            <i className="fas fa-exclamation-triangle"></i>
                            <AlertDescription>
                              <div className="space-y-1">
                                {importPreview.errors.map((error, index) => (
                                  <div key={index}>{error}</div>
                                ))}
                              </div>
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>

                      <div>
                        <h4 className="font-medium mb-3">Field Mapping</h4>
                        <div className="space-y-2">
                          {importPreview.columns.map((column) => (
                            <div key={column} className="flex items-center gap-3">
                              <div className="w-32 text-sm truncate" title={column}>
                                {column}
                              </div>
                              <i className="fas fa-arrow-right text-slate-400"></i>
                              <Select
                                value={importPreview.mappings[column] || ""}
                                onValueChange={(value) => updateMapping(column, value)}
                              >
                                <SelectTrigger className="w-48">
                                  <SelectValue placeholder="Select field" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="">Don't import</SelectItem>
                                  {availableFields.map((field) => (
                                    <SelectItem key={field.field} value={field.field}>
                                      {field.label} {field.required && <span className="text-red-500">*</span>}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-3">Data Preview</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              {importPreview.columns.slice(0, 4).map((column) => (
                                <TableHead key={column}>{column}</TableHead>
                              ))}
                              {importPreview.columns.length > 4 && <TableHead>...</TableHead>}
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {importPreview.preview.map((row, index) => (
                              <TableRow key={index}>
                                {importPreview.columns.slice(0, 4).map((column) => (
                                  <TableCell key={column} className="max-w-32 truncate">
                                    {row[column] || '-'}
                                  </TableCell>
                                ))}
                                {importPreview.columns.length > 4 && <TableCell>...</TableCell>}
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {isImporting && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Importing data...</span>
                            <span className="text-sm">{importProgress}%</span>
                          </div>
                          <Progress value={importProgress} />
                        </div>
                      )}

                      <div className="flex gap-3">
                        <Button
                          onClick={handleImport}
                          disabled={importPreview.errors.length > 0 || isImporting || importMutation.isPending}
                          data-testid="button-start-import"
                        >
                          {(isImporting || importMutation.isPending) && <i className="fas fa-spinner fa-spin mr-2"></i>}
                          Start Import
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setImportPreview(null)}
                          disabled={isImporting || importMutation.isPending}
                          data-testid="button-cancel-import"
                        >
                          Cancel
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="export" className="space-y-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Data Type</label>
                    <Select value={selectedDataType} onValueChange={setSelectedDataType}>
                      <SelectTrigger data-testid="select-export-data-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {dataTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex items-center gap-2">
                              <i className={type.icon}></i>
                              {type.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium">Export Format</label>
                    <Select value={exportFormat} onValueChange={setExportFormat}>
                      <SelectTrigger data-testid="select-export-format">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="json">JSON</SelectItem>
                        <SelectItem value="xlsx">Excel (XLSX)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-3 block">Select Fields to Export</label>
                  <div className="grid grid-cols-2 gap-3">
                    {availableFields.map((field) => (
                      <div key={field.field} className="flex items-center space-x-2">
                        <Checkbox
                          id={field.field}
                          checked={selectedFields.includes(field.field)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedFields([...selectedFields, field.field]);
                            } else {
                              setSelectedFields(selectedFields.filter(f => f !== field.field));
                            }
                          }}
                          data-testid={`checkbox-field-${field.field}`}
                        />
                        <label htmlFor={field.field} className="text-sm">
                          {field.label}
                        </label>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedFields(availableFields.map(f => f.field))}
                      data-testid="button-select-all-fields"
                    >
                      Select All
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedFields([])}
                      data-testid="button-clear-fields"
                    >
                      Clear All
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between items-center">
                  <div className="text-sm text-slate-600">
                    {selectedFields.length} field{selectedFields.length !== 1 ? 's' : ''} selected
                  </div>
                  <Button
                    onClick={handleExport}
                    disabled={selectedFields.length === 0 || exportMutation.isPending}
                    data-testid="button-export"
                  >
                    {exportMutation.isPending && <i className="fas fa-spinner fa-spin mr-2"></i>}
                    <i className="fas fa-download mr-2"></i>
                    Export Data
                  </Button>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}