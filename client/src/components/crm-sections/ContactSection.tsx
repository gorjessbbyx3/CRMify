import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ContactDialog from "@/components/dialogs/ContactDialog";
import type { Contact } from "@shared/schema";

interface ContactSectionProps {
  systemId: string;
  sectionConfig?: any;
  contacts?: Contact[];
  loading?: boolean;
}

export default function ContactSection({ systemId, sectionConfig, contacts, loading }: ContactSectionProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const filteredContacts = contacts?.filter(contact =>
    contact.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.company?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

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
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-users text-purple-600"></i>
              </div>
              <span>Contacts</span>
              <Badge variant="secondary" className="ml-2">
                {contacts?.length || 0}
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
              <Button onClick={() => setIsDialogOpen(true)} className="bg-purple-600 hover:bg-purple-700">
                <i className="fas fa-plus mr-2"></i>
                Add Contact
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search and Filters */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"></i>
              <Input
                placeholder="Search contacts..."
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
          {!contacts || contacts.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-users text-purple-600 text-2xl"></i>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No Contacts Yet
              </h3>
              <p className="text-slate-600 mb-4">
                Add your first contact to start managing customer relationships.
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="bg-purple-600 hover:bg-purple-700">
                <i className="fas fa-plus mr-2"></i>
                Add Contact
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
                        <TableHead>Contact</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead>Tags</TableHead>
                        <TableHead className="w-24">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredContacts.map((contact) => (
                        <TableRow key={contact.id} className="hover:bg-slate-50">
                          <TableCell>
                            <div className="flex items-center space-x-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-purple-100 text-purple-600 text-sm font-medium">
                                  {contact.firstName[0]}{contact.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium text-slate-900">
                                  {contact.firstName} {contact.lastName}
                                </div>
                                {contact.title && (
                                  <div className="text-sm text-slate-500">{contact.title}</div>
                                )}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {contact.email ? (
                              <a href={`mailto:${contact.email}`} className="text-primary-600 hover:underline">
                                {contact.email}
                              </a>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {contact.phone ? (
                              <a href={`tel:${contact.phone}`} className="text-primary-600 hover:underline">
                                {contact.phone}
                              </a>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {contact.company || <span className="text-slate-400">—</span>}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {contact.tags && Array.isArray(contact.tags) ? (
                                contact.tags.slice(0, 2).map((tag: string, index: number) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                              {contact.tags && Array.isArray(contact.tags) && contact.tags.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{contact.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedContact(contact);
                                  setIsDialogOpen(true);
                                }}
                                className="h-8 w-8 p-0"
                              >
                                <i className="fas fa-edit text-slate-600"></i>
                              </Button>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <i className="fas fa-envelope text-slate-600"></i>
                              </Button>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <i className="fas fa-phone text-slate-600"></i>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {/* Grid View */}
              {viewMode === 'grid' && (
                <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-4">
                  {filteredContacts.map((contact) => (
                    <Card key={contact.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => {
                      setSelectedContact(contact);
                      setIsDialogOpen(true);
                    }}>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-3 mb-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-purple-100 text-purple-600 font-medium">
                              {contact.firstName[0]}{contact.lastName[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-slate-900 truncate">
                              {contact.firstName} {contact.lastName}
                            </div>
                            {contact.title && (
                              <div className="text-sm text-slate-500 truncate">{contact.title}</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          {contact.email && (
                            <div className="flex items-center space-x-2 text-slate-600">
                              <i className="fas fa-envelope text-xs w-3"></i>
                              <span className="truncate">{contact.email}</span>
                            </div>
                          )}
                          {contact.phone && (
                            <div className="flex items-center space-x-2 text-slate-600">
                              <i className="fas fa-phone text-xs w-3"></i>
                              <span>{contact.phone}</span>
                            </div>
                          )}
                          {contact.company && (
                            <div className="flex items-center space-x-2 text-slate-600">
                              <i className="fas fa-building text-xs w-3"></i>
                              <span className="truncate">{contact.company}</span>
                            </div>
                          )}
                        </div>

                        {contact.tags && Array.isArray(contact.tags) && contact.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {contact.tags.slice(0, 3).map((tag: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {contact.tags.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{contact.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <ContactDialog
        isOpen={isDialogOpen}
        onClose={() => {
          setIsDialogOpen(false);
          setSelectedContact(null);
        }}
        contact={selectedContact}
        systemId={systemId}
      />
    </>
  );
}
