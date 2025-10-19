import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Mail,
  Phone,
  TrendingUp,
} from 'lucide-react';
import { Customer, CustomerLevel } from '@/types/trading';

const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'ACME Corporation',
    email: 'treasury@acme.com',
    phone: '+1-555-0123',
    level: 'Gold',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    isActive: true,
  },
  {
    id: '2',
    name: 'Tech Solutions Ltd',
    email: 'finance@techsolutions.com',
    phone: '+44-20-1234-5678',
    level: 'Platinum',
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-02-10'),
    isActive: true,
  },
  {
    id: '3',
    name: 'Global Imports Inc',
    email: 'payments@globalimports.com',
    level: 'Silver',
    createdAt: new Date('2024-03-05'),
    updatedAt: new Date('2024-03-05'),
    isActive: true,
  },
];

const levelColors: Record<CustomerLevel, string> = {
  Bronze: 'bg-amber-100 text-amber-800',
  Silver: 'bg-gray-100 text-gray-800',
  Gold: 'bg-yellow-100 text-yellow-800',
  Platinum: 'bg-purple-100 text-purple-800',
  Diamond: 'bg-blue-100 text-blue-800',
};

export function CustomerTable() {
  const [customers] = useState<Customer[]>(mockCustomers);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Customer Management</h2>
          <p className="text-muted-foreground">
            Manage customer profiles and tier levels
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                Customer creation form would go here
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardHeader>
      </Card>

      {/* Customer Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border">
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => (
                <TableRow
                  key={customer.id}
                  className="border-b border-border hover:bg-data-row-hover cursor-pointer"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <TableCell>
                    <div>
                      <p className="font-medium">{customer.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ID: {customer.id}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Mail className="h-3 w-3 mr-1 text-muted-foreground" />
                        {customer.email}
                      </div>
                      {customer.phone && (
                        <div className="flex items-center text-sm">
                          <Phone className="h-3 w-3 mr-1 text-muted-foreground" />
                          {customer.phone}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={levelColors[customer.level]}
                    >
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {customer.level}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={customer.isActive ? 'default' : 'secondary'}
                    >
                      {customer.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {customer.createdAt.toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-1">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Customer Details Dialog */}
      {selectedCustomer && (
        <Dialog
          open={!!selectedCustomer}
          onOpenChange={() => setSelectedCustomer(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Customer Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Basic Information</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong>Name:</strong> {selectedCustomer.name}
                    </div>
                    <div>
                      <strong>Email:</strong> {selectedCustomer.email}
                    </div>
                    <div>
                      <strong>Phone:</strong> {selectedCustomer.phone || 'N/A'}
                    </div>
                    <div>
                      <strong>Level:</strong>
                      <Badge
                        className={`ml-2 ${levelColors[selectedCustomer.level]}`}
                      >
                        {selectedCustomer.level}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Account Status</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <strong>Status:</strong>
                      <Badge
                        className="ml-2"
                        variant={
                          selectedCustomer.isActive ? 'default' : 'secondary'
                        }
                      >
                        {selectedCustomer.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div>
                      <strong>Created:</strong>{' '}
                      {selectedCustomer.createdAt.toLocaleDateString()}
                    </div>
                    <div>
                      <strong>Updated:</strong>{' '}
                      {selectedCustomer.updatedAt.toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
