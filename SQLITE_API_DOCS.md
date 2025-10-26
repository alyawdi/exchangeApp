# SQLite Integration - API Documentation

This document describes the SQLite database integration and IPC API for the Exchange App.

## Overview

The application now uses **SQLite** (via `better-sqlite3`) for data persistence. All data is stored locally in the user's application data directory.

### Database Location
- **Windows**: `%APPDATA%/BilalElectron/exchange.db`
- **macOS**: `~/Library/Application Support/BilalElectron/exchange.db`
- **Linux**: `~/.config/BilalElectron/exchange.db`

## Architecture

```
┌─────────────────┐
│  Renderer UI    │
│  (React)        │
└────────┬────────┘
         │
         │ Uses API helpers
         │
┌────────▼────────┐
│  lib/api.ts     │
│  (Type-safe API)│
└────────┬────────┘
         │
         │ window.electron.*
         │
┌────────▼────────┐
│  preload.ts     │
│  (IPC Bridge)   │
└────────┬────────┘
         │
         │ IPC Channels
         │
┌────────▼────────┐
│  ipcHandlers.ts │
│  (Main Process) │
└────────┬────────┘
         │
         │ Database Operations
         │
┌────────▼────────┐
│  database.ts    │
│  (SQLite)       │
└─────────────────┘
```

## Database Schema

### Tables

#### 1. **customers**
```sql
- id: TEXT PRIMARY KEY
- name: TEXT NOT NULL
- email: TEXT NOT NULL UNIQUE
- phone: TEXT
- level: TEXT (Bronze/Silver/Gold/Platinum/Diamond)
- created_at: INTEGER
- updated_at: INTEGER
- is_active: INTEGER (0/1)
```

#### 2. **currency_pairs**
```sql
- id: TEXT PRIMARY KEY
- base_currency: TEXT
- quote_currency: TEXT
- buy_rate: REAL
- sell_rate: REAL
- spread: REAL
- last_updated: INTEGER
- provider: TEXT
- is_active: INTEGER (0/1)
UNIQUE(base_currency, quote_currency)
```

#### 3. **margin_ranges**
```sql
- id: TEXT PRIMARY KEY
- level: TEXT UNIQUE
- min_amount: REAL
- max_amount: REAL
- margin_percentage: REAL
- created_at: INTEGER
- is_active: INTEGER (0/1)
```

#### 4. **settlement_terms**
```sql
- id: TEXT PRIMARY KEY
- code: TEXT UNIQUE
- name: TEXT
- description: TEXT
- days_count: INTEGER
- margin_adjustment: REAL
- adjustment_type: TEXT (percentage/fixed)
- is_active: INTEGER (0/1)
```

#### 5. **exchange_transactions**
```sql
- id: TEXT PRIMARY KEY
- customer_id: TEXT
- base_currency: TEXT
- quote_currency: TEXT
- side: TEXT (buy/sell)
- base_amount: REAL
- quote_amount: REAL
- exchange_rate: REAL
- settlement_term_id: TEXT
- pair_margin: REAL
- level_margin: REAL
- settlement_margin: REAL
- total_margin: REAL
- conversion_path: TEXT (JSON)
- timestamp: INTEGER
- status: TEXT (pending/completed/cancelled)
- notes: TEXT
```

## API Usage

### Customer Management

```typescript
import { customerApi } from '@/lib/api';

// Get all customers
const customers = await customerApi.getAll();

// Get customer by ID
const customer = await customerApi.getById('1');

// Create new customer
const newCustomer = await customerApi.create({
  name: 'ACME Corp',
  email: 'treasury@acme.com',
  phone: '+1-555-0123',
  level: 'Gold',
  createdAt: new Date(),
  updatedAt: new Date(),
  isActive: true,
});

// Update customer
const updated = await customerApi.update('1', {
  level: 'Platinum',
  updatedAt: new Date(),
});

// Delete customer
await customerApi.delete('1');
```

### Currency Pair Management

```typescript
import { currencyPairApi } from '@/lib/api';

// Get all currency pairs
const pairs = await currencyPairApi.getAll();

// Get pair by ID
const pair = await currencyPairApi.getById('1');

// Get pair by symbols
const eurUsd = await currencyPairApi.getBySymbols('EUR', 'USD');

// Create new pair
const newPair = await currencyPairApi.create({
  baseCurrency: 'GBP',
  quoteCurrency: 'EUR',
  buyRate: 1.1523,
  sellRate: 1.1498,
  spread: 0.0025,
  lastUpdated: new Date(),
  provider: 'Reuters',
  isActive: true,
});

// Update pair
const updated = await currencyPairApi.update('1', {
  buyRate: 1.0870,
  sellRate: 1.0840,
  lastUpdated: new Date(),
});

// Refresh all rates (simulated small changes)
const refreshedPairs = await currencyPairApi.refreshRates();

// Delete pair
await currencyPairApi.delete('1');
```

### Margin Range Management

```typescript
import { marginRangeApi } from '@/lib/api';

// Get all margin ranges
const ranges = await marginRangeApi.getAll();

// Get by ID
const range = await marginRangeApi.getById('1');

// Get by level
const goldRange = await marginRangeApi.getByLevel('Gold');

// Create new range
const newRange = await marginRangeApi.create({
  level: 'Gold',
  minAmount: 0,
  maxAmount: 100000,
  marginPercentage: 0.3,
  createdAt: new Date(),
  isActive: true,
});

// Update range
const updated = await marginRangeApi.update('1', {
  marginPercentage: 0.25,
});

// Delete range
await marginRangeApi.delete('1');
```

### Settlement Term Management

```typescript
import { settlementTermApi } from '@/lib/api';

// Get all settlement terms
const terms = await settlementTermApi.getAll();

// Get by ID
const term = await settlementTermApi.getById('1');

// Create new term
const newTerm = await settlementTermApi.create({
  code: 'W2',
  name: 'Two Weeks',
  description: 'Settlement in two weeks',
  daysCount: 14,
  marginAdjustment: 0.35,
  adjustmentType: 'percentage',
  isActive: true,
});

// Update term
const updated = await settlementTermApi.update('1', {
  marginAdjustment: 0.05,
});

// Delete term
await settlementTermApi.delete('1');
```

### Exchange Calculations

```typescript
import { exchangeApi } from '@/lib/api';
import { ExchangeCalculationParams } from '@/types/trading';

// Calculate exchange rate with margins
const params: ExchangeCalculationParams = {
  customerId: '1',
  baseCurrency: 'EUR',
  quoteCurrency: 'USD',
  amount: 10000,
  side: 'buy',
  settlementTermId: '2', // D1
};

const calculation = await exchangeApi.calculate(params);
console.log(calculation);
// {
//   baseAmount: 10000,
//   quoteAmount: 10875.50,
//   exchangeRate: 1.087550,
//   marginBreakdown: {
//     pairMargin: 0.3,
//     levelMargin: 0.3,
//     ruleMargins: [],
//     settlementMargin: 0.1,
//     totalMargin: 0.7,
//   },
//   breakdown: [
//     "Base Rate: 1.086500",
//     "Pair Spread: 0.300%",
//     "Level Margin (Gold): 0.300%",
//     "Settlement Margin (D1): 0.100%",
//     "Total Margin: 0.700%",
//     "Final Rate: 1.087550",
//     "10000.00 EUR = 10875.50 USD",
//   ],
//   canExecute: true,
// }

// Execute exchange (saves to database)
const transaction = await exchangeApi.execute(params);

// Get customer's transaction history
const history = await exchangeApi.getTransactionsByCustomer('1');
```

## React Component Usage Example

```typescript
import { useEffect, useState } from 'react';
import { customerApi } from '@/lib/api';
import { Customer } from '@/types/trading';

export function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await customerApi.getAll();
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await customerApi.delete(id);
      await loadCustomers(); // Refresh list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete customer');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {customers.map(customer => (
        <div key={customer.id}>
          <h3>{customer.name}</h3>
          <p>Level: {customer.level}</p>
          <button onClick={() => handleDelete(customer.id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}
```

## Error Handling

All API methods throw errors if the operation fails. Always wrap calls in try-catch blocks:

```typescript
try {
  const customer = await customerApi.getById('invalid-id');
} catch (error) {
  console.error('Error:', error.message);
  // Show error to user
}
```

## Default Data

The database is automatically seeded with default data on first run:

- **3 sample customers** (ACME Corp, Tech Solutions Ltd, Global Imports Inc)
- **6 currency pairs** (EUR/USD, GBP/USD, USD/JPY, USD/CHF, USD/CAD, AUD/USD)
- **5 margin ranges** (Bronze, Silver, Gold, Platinum, Diamond)
- **6 settlement terms** (D0, D1, D2, W1, W2, M1)

## Performance Considerations

- SQLite uses **WAL mode** (Write-Ahead Logging) for better concurrency
- Indexes are created on commonly queried fields
- All IPC calls are async and non-blocking
- Database connection is managed by the main process

## Next Steps

To integrate the API into your UI components:

1. Import the API helpers: `import { customerApi, currencyPairApi, ... } from '@/lib/api'`
2. Use React hooks (useState, useEffect) to manage data state
3. Handle loading and error states appropriately
4. Call API methods in response to user actions

Example integration is available in the components already created in your project.
