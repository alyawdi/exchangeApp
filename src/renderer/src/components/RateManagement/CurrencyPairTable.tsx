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
import { Label } from '@/components/ui/label';
import {
  Search,
  Plus,
  Edit,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Clock,
} from 'lucide-react';
import { CurrencyPair } from '@/types/trading';

const mockCurrencyPairs: CurrencyPair[] = [
  {
    id: '1',
    baseCurrency: 'EUR',
    quoteCurrency: 'USD',
    buyRate: 1.0865,
    sellRate: 1.0835,
    spread: 0.003,
    lastUpdated: new Date(),
    provider: 'Reuters',
    isActive: true,
  },
  {
    id: '2',
    baseCurrency: 'GBP',
    quoteCurrency: 'USD',
    buyRate: 1.2654,
    sellRate: 1.2619,
    spread: 0.0035,
    lastUpdated: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    provider: 'Bloomberg',
    isActive: true,
  },
  {
    id: '3',
    baseCurrency: 'USD',
    quoteCurrency: 'JPY',
    buyRate: 149.85,
    sellRate: 149.45,
    spread: 0.4,
    lastUpdated: new Date(Date.now() - 2 * 60 * 1000), // 2 minutes ago
    provider: 'XE',
    isActive: true,
  },
];

export function CurrencyPairTable() {
  const [pairs, setPairs] = useState<CurrencyPair[]>(mockCurrencyPairs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPair, setSelectedPair] = useState<CurrencyPair | null>(null);

  const filteredPairs = pairs.filter(
    (pair) =>
      `${pair.baseCurrency}${pair.quoteCurrency}`
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      pair.provider.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const refreshRates = () => {
    // Simulate rate refresh
    setPairs(
      pairs.map((pair) => ({
        ...pair,
        buyRate: pair.buyRate + (Math.random() - 0.5) * 0.01,
        sellRate: pair.sellRate + (Math.random() - 0.5) * 0.01,
        lastUpdated: new Date(),
      })),
    );
  };

  const formatRate = (rate: number, decimals = 4) => {
    return rate.toFixed(decimals);
  };

  const getTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / (1000 * 60));
    if (minutes < 1) return 'Just now';
    if (minutes === 1) return '1 minute ago';
    if (minutes < 60) return `${minutes} minutes ago`;
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return '1 hour ago';
    return `${hours} hours ago`;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Rate Management</h2>
          <p className="text-muted-foreground">
            Manage currency pairs and exchange rates
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={refreshRates}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Rates
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Pair
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Currency Pair</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Base Currency</Label>
                    <Input placeholder="EUR" />
                  </div>
                  <div className="space-y-2">
                    <Label>Quote Currency</Label>
                    <Input placeholder="USD" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Buy Rate</Label>
                    <Input type="number" step="0.0001" placeholder="1.0865" />
                  </div>
                  <div className="space-y-2">
                    <Label>Sell Rate</Label>
                    <Input type="number" step="0.0001" placeholder="1.0835" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Rate Provider</Label>
                  <Input placeholder="Reuters" />
                </div>
                <Button className="w-full">Add Currency Pair</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search currency pairs or providers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardHeader>
      </Card>

      {/* Currency Pairs Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border">
                <TableHead>Pair</TableHead>
                <TableHead>Buy Rate</TableHead>
                <TableHead>Sell Rate</TableHead>
                <TableHead>Spread</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Last Updated</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPairs.map((pair) => (
                <TableRow
                  key={pair.id}
                  className="border-b border-border hover:bg-data-row-hover cursor-pointer"
                  onClick={() => setSelectedPair(pair)}
                >
                  <TableCell>
                    <div className="font-medium">
                      {pair.baseCurrency}/{pair.quoteCurrency}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-success">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      {formatRate(pair.buyRate)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-destructive">
                      <TrendingDown className="h-3 w-3 mr-1" />
                      {formatRate(pair.sellRate)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{formatRate(pair.spread)}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground">
                      {pair.provider}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {getTimeAgo(pair.lastUpdated)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={pair.isActive ? 'default' : 'secondary'}>
                      {pair.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pair Details Dialog */}
      {selectedPair && (
        <Dialog
          open={!!selectedPair}
          onOpenChange={() => setSelectedPair(null)}
        >
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {selectedPair.baseCurrency}/{selectedPair.quoteCurrency} Details
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Rate Information</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Buy Rate:</span>
                      <span className="font-medium text-success">
                        {formatRate(selectedPair.buyRate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sell Rate:</span>
                      <span className="font-medium text-destructive">
                        {formatRate(selectedPair.sellRate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Spread:</span>
                      <span className="font-medium">
                        {formatRate(selectedPair.spread)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Mid Rate:</span>
                      <span className="font-medium">
                        {formatRate(
                          (selectedPair.buyRate + selectedPair.sellRate) / 2,
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-3">Provider Information</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Provider:</span>
                      <span className="font-medium">
                        {selectedPair.provider}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <Badge
                        variant={
                          selectedPair.isActive ? 'default' : 'secondary'
                        }
                      >
                        {selectedPair.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Last Updated:
                      </span>
                      <span className="font-medium text-sm">
                        {selectedPair.lastUpdated.toLocaleString()}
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
