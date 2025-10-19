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
} from 'lucide-react';

interface ExchangeCalculatorProps {
  onCalculate?: (result: ExchangeResult) => void;
}

interface ExchangeResult {
  baseAmount: number;
  quoteAmount: number;
  rate: number;
  margins: {
    pairMargin: number;
    levelMargin: number;
    settlementMargin: number;
    totalMargin: number;
  };
  breakdown: string[];
}

export function ExchangeCalculator({ onCalculate }: ExchangeCalculatorProps) {
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [quoteCurrency, setQuoteCurrency] = useState('EUR');
  const [amount, setAmount] = useState('');
  const [customer, setCustomer] = useState('');
  const [side, setSide] = useState('buy');
  const [settlementTerm, setSettlementTerm] = useState('D0');
  const [result, setResult] = useState<ExchangeResult | null>(null);
  const [loading, setLoading] = useState(false);

  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD'];
  const customers = [
    { id: '1', name: 'ACME Corp', level: 'Gold' },
    { id: '2', name: 'Tech Solutions Ltd', level: 'Platinum' },
    { id: '3', name: 'Global Imports Inc', level: 'Silver' },
  ];
  const settlementTerms = [
    { id: 'D0', name: 'Same Day', margin: 0 },
    { id: 'D1', name: '1 Day', margin: 0.1 },
    { id: 'D2', name: '2 Days', margin: 0.15 },
    { id: 'W1', name: '1 Week', margin: 0.25 },
    { id: 'M1', name: '1 Month', margin: 0.5 },
  ];

  const handleSwapCurrencies = () => {
    const temp = baseCurrency;
    setBaseCurrency(quoteCurrency);
    setQuoteCurrency(temp);
  };

  const calculateExchange = async () => {
    if (!amount || !customer) return;

    setLoading(true);

    // Simulate calculation with realistic margins
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const baseRate = 1.085; // Simulated EUR/USD rate
    const pairMargin = 0.002; // 0.2% pair margin
    const levelMargin = 0.001; // Customer level margin
    const settlementMargin =
      settlementTerms.find((t) => t.id === settlementTerm)?.margin || 0;
    const totalMargin = pairMargin + levelMargin + settlementMargin / 100;

    const finalRate =
      side === 'buy' ? baseRate + totalMargin : baseRate - totalMargin;
    const calculatedAmount = parseFloat(amount) * finalRate;

    const exchangeResult: ExchangeResult = {
      baseAmount: parseFloat(amount),
      quoteAmount: calculatedAmount,
      rate: finalRate,
      margins: {
        pairMargin: pairMargin * 100,
        levelMargin: levelMargin * 100,
        settlementMargin: settlementMargin,
        totalMargin: totalMargin * 100,
      },
      breakdown: [
        `Base Rate: ${baseRate.toFixed(4)}`,
        `Pair Margin: +${(pairMargin * 100).toFixed(3)}%`,
        `Level Margin: +${(levelMargin * 100).toFixed(3)}%`,
        `Settlement Margin: +${settlementMargin.toFixed(3)}%`,
        `Final Rate: ${finalRate.toFixed(4)}`,
      ],
    };

    setResult(exchangeResult);
    onCalculate?.(exchangeResult);
    setLoading(false);
  };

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
              <Select value={side} onValueChange={setSide}>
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
                  {currencies.map((currency) => (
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
                  {currencies.map((currency) => (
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
                          {term.margin > 0 ? `+${term.margin}%` : 'No fee'}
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
                    {result.rate.toFixed(4)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold">Margin Breakdown</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Pair Margin:</span>
                      <span>{result.margins.pairMargin.toFixed(3)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Level Margin:</span>
                      <span>{result.margins.levelMargin.toFixed(3)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Settlement Margin:</span>
                      <span>{result.margins.settlementMargin.toFixed(3)}%</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t border-border pt-1">
                      <span>Total Margin:</span>
                      <span>{result.margins.totalMargin.toFixed(3)}%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold">Calculation Steps</h4>
                  <div className="space-y-1 text-sm">
                    {result.breakdown.map((step, index) => (
                      <div key={index} className="text-muted-foreground">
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
