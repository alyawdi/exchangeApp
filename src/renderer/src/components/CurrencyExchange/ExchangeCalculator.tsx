import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeftRight,
  Calculator,
  TrendingUp,
  TrendingDown,
  Loader2,
} from 'lucide-react';
import {
  Customer,
  SettlementTerm,
  ExchangeCalculationResult,
} from '@/types/trading';
import {
  customerApi,
  settlementTermApi,
  exchangeApi,
  currencyPairApi,
} from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface ExchangeCalculatorProps {
  onCalculate?: (result: ExchangeCalculationResult) => void;
}

export function ExchangeCalculator({ onCalculate }: ExchangeCalculatorProps) {
  const [baseCurrency, setBaseCurrency] = useState('EUR');
  const [quoteCurrency, setQuoteCurrency] = useState('USD');
  const [amount, setAmount] = useState('');
  const [customer, setCustomer] = useState('');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [settlementTerm, setSettlementTerm] = useState('');
  const [result, setResult] = useState<ExchangeCalculationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [settlementTerms, setSettlementTerms] = useState<SettlementTerm[]>([]);
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);
  const { toast } = useToast();

  const loadInitialData = async () => {
    try {
      setLoadingData(true);
      const [customersData, termsData, pairsData] = await Promise.all([
        customerApi.getAll(),
        settlementTermApi.getAll(),
        currencyPairApi.getAll(),
      ]);

      setCustomers(customersData);
      setSettlementTerms(termsData);

      // Get unique currencies from pairs
      const currencies = new Set<string>();
      pairsData.forEach((pair) => {
        currencies.add(pair.baseCurrency);
        currencies.add(pair.quoteCurrency);
      });
      setAvailableCurrencies(Array.from(currencies).sort());

      // Set default values
      if (customersData.length > 0) {
        setCustomer(customersData[0].id);
      }
      if (termsData.length > 0) {
        setSettlementTerm(termsData[0].id);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to load initial data',
        variant: 'destructive',
      });
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSwapCurrencies = () => {
    const temp = baseCurrency;
    setBaseCurrency(quoteCurrency);
    setQuoteCurrency(temp);
  };

  const calculateExchange = async () => {
    if (!amount || !customer || !settlementTerm) return;

    setLoading(true);
    try {
      const params = {
        customerId: customer,
        baseCurrency,
        quoteCurrency,
        amount: parseFloat(amount),
        side,
        settlementTermId: settlementTerm,
      };

      const calcResult = await exchangeApi.calculate(params);
      setResult(calcResult);
      onCalculate?.(calcResult);

      toast({
        title: 'Success',
        description: 'Exchange calculated successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to calculate exchange',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Exchange Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Currency Exchange Calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Customer Selection */}
            <div className="space-y-2">
              <Label htmlFor="customer">Customer</Label>
              <Select value={customer} onValueChange={setCustomer}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{c.name}</span>
                        <Badge variant="outline" className="ml-2">
                          {c.level}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Transaction Side */}
            <div className="space-y-2">
              <Label htmlFor="side">Transaction Side</Label>
              <Select
                value={side}
                onValueChange={(value) => setSide(value as 'buy' | 'sell')}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-success" />
                      Customer Buying
                    </div>
                  </SelectItem>
                  <SelectItem value="sell">
                    <div className="flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-destructive" />
                      Customer Selling
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Currency Pair Selection */}
          <div className="flex items-center gap-2">
            <div className="flex-1 space-y-2">
              <Label htmlFor="base-currency">Base Currency</Label>
              <Select value={baseCurrency} onValueChange={setBaseCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableCurrencies.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={handleSwapCurrencies}
              className="mt-8"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </Button>

            <div className="flex-1 space-y-2">
              <Label htmlFor="quote-currency">Quote Currency</Label>
              <Select value={quoteCurrency} onValueChange={setQuoteCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableCurrencies.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Amount Input */}
            <div className="space-y-2">
              <Label htmlFor="amount">Amount ({baseCurrency})</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>

            {/* Settlement Terms */}
            <div className="space-y-2">
              <Label htmlFor="settlement">Settlement Term</Label>
              <Select value={settlementTerm} onValueChange={setSettlementTerm}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {settlementTerms.map((term) => (
                    <SelectItem key={term.id} value={term.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{term.name}</span>
                        <span className="text-muted-foreground ml-2">
                          {term.marginAdjustment > 0
                            ? `+${term.marginAdjustment}%`
                            : 'No fee'}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={calculateExchange}
            disabled={!amount || !customer || loading}
            className="w-full"
          >
            {loading ? 'Calculating...' : 'Calculate Exchange'}
          </Button>
        </CardContent>
      </Card>

      {/* Results Display */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Exchange Result</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-data-row rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">
                    You will receive
                  </p>
                  <p className="text-2xl font-bold text-success">
                    {result.quoteAmount.toFixed(2)} {quoteCurrency}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Exchange Rate</p>
                  <p className="text-lg font-semibold">
                    {result.exchangeRate.toFixed(4)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold">Margin Breakdown</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Pair Margin:</span>
                      <span>
                        {result.marginBreakdown.pairMargin.toFixed(3)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Level Margin:</span>
                      <span>
                        {result.marginBreakdown.levelMargin.toFixed(3)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Settlement Margin:</span>
                      <span>
                        {result.marginBreakdown.settlementMargin.toFixed(3)}%
                      </span>
                    </div>
                    <div className="flex justify-between font-semibold border-t border-border pt-1">
                      <span>Total Margin:</span>
                      <span>
                        {result.marginBreakdown.totalMargin.toFixed(3)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold">Calculation Steps</h4>
                  <div className="space-y-1 text-sm">
                    {result.breakdown.map((step) => (
                      <div key={step} className="text-muted-foreground">
                        {step}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
