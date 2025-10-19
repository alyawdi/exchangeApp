import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Plus,
  Edit,
  Trash2,
  Calendar,
  Percent,
  Clock,
  DollarSign,
} from 'lucide-react';
import { SettlementTerm } from '@/types/trading';

const mockSettlementTerms: SettlementTerm[] = [
  {
    id: '1',
    code: 'D0',
    name: 'Same Day',
    description: 'Settlement on the same trading day',
    daysCount: 0,
    marginAdjustment: 0,
    adjustmentType: 'percentage',
    isActive: true,
  },
  {
    id: '2',
    code: 'D1',
    name: 'Next Day',
    description: 'Settlement on the next business day',
    daysCount: 1,
    marginAdjustment: 0.1,
    adjustmentType: 'percentage',
    isActive: true,
  },
  {
    id: '3',
    code: 'D2',
    name: 'Two Days',
    description: 'Settlement in two business days',
    daysCount: 2,
    marginAdjustment: 0.15,
    adjustmentType: 'percentage',
    isActive: true,
  },
  {
    id: '4',
    code: 'W1',
    name: 'One Week',
    description: 'Settlement in one week',
    daysCount: 7,
    marginAdjustment: 0.25,
    adjustmentType: 'percentage',
    isActive: true,
  },
  {
    id: '5',
    code: 'W2',
    name: 'Two Weeks',
    description: 'Settlement in two weeks',
    daysCount: 14,
    marginAdjustment: 0.35,
    adjustmentType: 'percentage',
    isActive: true,
  },
  {
    id: '6',
    code: 'M1',
    name: 'One Month',
    description: 'Settlement in one month',
    daysCount: 30,
    marginAdjustment: 0.5,
    adjustmentType: 'percentage',
    isActive: true,
  },
];

export function SettlementTermsTable() {
  const [settlementTerms, setSettlementTerms] =
    useState<SettlementTerm[]>(mockSettlementTerms);
  const [selectedTerm, setSelectedTerm] = useState<SettlementTerm | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const formatDays = (days: number) => {
    if (days === 0) return 'Same Day';
    if (days === 1) return '1 Day';
    if (days < 7) return `${days} Days`;
    if (days < 30)
      return `${Math.floor(days / 7)} Week${Math.floor(days / 7) > 1 ? 's' : ''}`;
    return `${Math.floor(days / 30)} Month${Math.floor(days / 30) > 1 ? 's' : ''}`;
  };

  const formatAdjustment = (adjustment: number, type: string) => {
    if (adjustment === 0) return 'No Fee';
    return type === 'percentage'
      ? `+${adjustment.toFixed(2)}%`
      : `+${adjustment.toFixed(2)}`;
  };

  const getTermColorVariant = (code: string) => {
    const dayTerms = ['D0', 'D1', 'D2', 'D3'];
    const weekTerms = ['W1', 'W2'];
    const monthTerms = ['M1', 'M2', 'M3'];

    if (dayTerms.includes(code)) return 'default';
    if (weekTerms.includes(code)) return 'secondary';
    return 'outline';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Settlement Terms</h2>
          <p className="text-muted-foreground">
            Configure payment terms and debt day margins
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Term
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Settlement Term</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Term Code</Label>
                  <Input placeholder="D3" />
                </div>
                <div className="space-y-2">
                  <Label>Term Name</Label>
                  <Input placeholder="Three Days" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Input placeholder="Settlement in three business days" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Days Count</Label>
                  <Input type="number" placeholder="3" />
                </div>
                <div className="space-y-2">
                  <Label>Adjustment Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="fixed">Fixed Amount</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Margin Adjustment</Label>
                <Input type="number" step="0.01" placeholder="0.20" />
              </div>
              <Button className="w-full">Add Settlement Term</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Settlement Terms Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {settlementTerms.slice(0, 6).map((term) => (
          <Card key={term.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Badge variant={getTermColorVariant(term.code)}>
                  <Calendar className="h-3 w-3 mr-1" />
                  {term.code}
                </Badge>
                <div className="flex items-center text-xs text-muted-foreground">
                  <Clock className="h-3 w-3 mr-1" />
                  {formatDays(term.daysCount)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <h4 className="font-medium">{term.name}</h4>
                <p className="text-xs text-muted-foreground">
                  {term.description}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center text-xs">
                  <Percent className="h-3 w-3 mr-1 text-muted-foreground" />
                  <span className="text-muted-foreground">Margin:</span>
                </div>
                <span className="text-sm font-bold text-primary">
                  {formatAdjustment(term.marginAdjustment, term.adjustmentType)}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Configuration Table */}
      <Card>
        <CardHeader>
          <CardTitle>Settlement Terms Configuration</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border">
                <TableHead>Term</TableHead>
                <TableHead>Name & Description</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Margin Adjustment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {settlementTerms.map((term) => (
                <TableRow
                  key={term.id}
                  className="border-b border-border hover:bg-data-row-hover cursor-pointer"
                  onClick={() => setSelectedTerm(term)}
                >
                  <TableCell>
                    <Badge variant={getTermColorVariant(term.code)}>
                      <Calendar className="h-3 w-3 mr-1" />
                      {term.code}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">{term.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {term.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Clock className="h-3 w-3 mr-1 text-muted-foreground" />
                      <span>{formatDays(term.daysCount)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {term.adjustmentType === 'percentage' ? (
                        <Percent className="h-3 w-3 mr-1 text-primary" />
                      ) : (
                        <DollarSign className="h-3 w-3 mr-1 text-primary" />
                      )}
                      <span className="font-medium">
                        {formatAdjustment(
                          term.marginAdjustment,
                          term.adjustmentType,
                        )}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={term.isActive ? 'default' : 'secondary'}>
                      {term.isActive ? 'Active' : 'Inactive'}
                    </Badge>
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

      {/* Settlement Term Details Dialog */}
      {selectedTerm && (
        <Dialog
          open={!!selectedTerm}
          onOpenChange={() => setSelectedTerm(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                Settlement Term: {selectedTerm.name} ({selectedTerm.code})
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Term Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Code:</span>
                      <Badge variant={getTermColorVariant(selectedTerm.code)}>
                        {selectedTerm.code}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name:</span>
                      <span className="font-medium">{selectedTerm.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">
                        {formatDays(selectedTerm.daysCount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Days Count:</span>
                      <span className="font-medium">
                        {selectedTerm.daysCount}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Margin Information</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Adjustment Type:
                      </span>
                      <Badge variant="outline">
                        {selectedTerm.adjustmentType === 'percentage'
                          ? 'Percentage'
                          : 'Fixed Amount'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Margin:</span>
                      <span className="font-bold text-primary">
                        {formatAdjustment(
                          selectedTerm.marginAdjustment,
                          selectedTerm.adjustmentType,
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge
                        variant={
                          selectedTerm.isActive ? 'default' : 'secondary'
                        }
                      >
                        {selectedTerm.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  <strong>Description:</strong> {selectedTerm.description}
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
