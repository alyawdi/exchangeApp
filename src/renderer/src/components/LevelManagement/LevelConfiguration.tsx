import { useState, useEffect } from 'react';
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
  TrendingUp,
  DollarSign,
  Percent,
  Loader2,
} from 'lucide-react';
import { MarginRange, CustomerLevel } from '@/types/trading';
import { marginRangeApi } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const levelColors: Record<CustomerLevel, string> = {
  Bronze: 'bg-amber-100 text-amber-800',
  Silver: 'bg-gray-100 text-gray-800',
  Gold: 'bg-yellow-100 text-yellow-800',
  Platinum: 'bg-purple-100 text-purple-800',
  Diamond: 'bg-blue-100 text-blue-800',
};

export function LevelConfiguration() {
  const [marginRanges, setMarginRanges] = useState<MarginRange[]>([]);
  const [selectedRange, setSelectedRange] = useState<MarginRange | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadMarginRanges = async () => {
    try {
      setLoading(true);
      const data = await marginRangeApi.getAll();
      setMarginRanges(data);
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to load margin ranges',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarginRanges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (percentage: number) => {
    return `${percentage.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Level Configuration</h2>
          <p className="text-muted-foreground">
            Configure margin ranges for customer tier levels
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Margin Range
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Margin Range</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Customer Level</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bronze">Bronze</SelectItem>
                    <SelectItem value="Silver">Silver</SelectItem>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Platinum">Platinum</SelectItem>
                    <SelectItem value="Diamond">Diamond</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Minimum Amount</Label>
                  <Input type="number" placeholder="0" />
                </div>
                <div className="space-y-2">
                  <Label>Maximum Amount</Label>
                  <Input type="number" placeholder="10000" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Margin Percentage</Label>
                <Input type="number" step="0.01" placeholder="0.50" />
              </div>
              <Button className="w-full">Add Margin Range</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Level Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {marginRanges.map((range) => (
          <Card key={range.id} className="relative overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <Badge className={levelColors[range.level]}>
                  <TrendingUp className="h-3 w-3 mr-1" />
                  {range.level}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center text-sm">
                <DollarSign className="h-3 w-3 mr-1 text-muted-foreground" />
                <span className="text-muted-foreground">Range:</span>
              </div>
              <p className="text-sm font-medium">
                {formatCurrency(range.minAmount)} -{' '}
                {formatCurrency(range.maxAmount)}
              </p>
              <div className="flex items-center text-sm">
                <Percent className="h-3 w-3 mr-1 text-muted-foreground" />
                <span className="text-muted-foreground">Margin:</span>
              </div>
              <p className="text-lg font-bold text-primary">
                {formatPercentage(range.marginPercentage)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Configuration Table */}
      <Card>
        <CardHeader>
          <CardTitle>Margin Range Configuration</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border">
                <TableHead>Level</TableHead>
                <TableHead>Amount Range</TableHead>
                <TableHead>Margin %</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {marginRanges.map((range) => (
                <TableRow
                  key={range.id}
                  className="border-b border-border hover:bg-data-row-hover cursor-pointer"
                  onClick={() => setSelectedRange(range)}
                >
                  <TableCell>
                    <Badge className={levelColors[range.level]}>
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {range.level}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium">
                        {formatCurrency(range.minAmount)} -{' '}
                        {formatCurrency(range.maxAmount)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Range:{' '}
                        {((range.maxAmount - range.minAmount) / 1000).toFixed(
                          0,
                        )}
                        K spread
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Percent className="h-3 w-3 mr-1 text-primary" />
                      <span className="font-medium">
                        {formatPercentage(range.marginPercentage)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={range.isActive ? 'default' : 'secondary'}>
                      {range.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {range.createdAt.toLocaleDateString()}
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

      {/* Range Details Dialog */}
      {selectedRange && (
        <Dialog
          open={!!selectedRange}
          onOpenChange={() => setSelectedRange(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {selectedRange.level} Level Configuration
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Range Details</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Level:</span>
                      <Badge className={levelColors[selectedRange.level]}>
                        {selectedRange.level}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Min Amount:</span>
                      <span className="font-medium">
                        {formatCurrency(selectedRange.minAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Max Amount:</span>
                      <span className="font-medium">
                        {formatCurrency(selectedRange.maxAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Margin:</span>
                      <span className="font-bold text-primary">
                        {formatPercentage(selectedRange.marginPercentage)}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Status Information</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge
                        variant={
                          selectedRange.isActive ? 'default' : 'secondary'
                        }
                      >
                        {selectedRange.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Created:</span>
                      <span className="text-sm">
                        {selectedRange.createdAt.toLocaleDateString()}
                      </span>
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
