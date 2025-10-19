import { useState, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThemeToggle } from '@/components/theme-toggle';
import {
  Users,
  TrendingUp,
  Settings,
  ArrowLeftRight,
  Calendar,
  DollarSign,
  BarChart3,
} from 'lucide-react';
import { ExchangeCalculator } from '@/components/CurrencyExchange/ExchangeCalculator';
import { CustomerTable } from '@/components/CustomerManagement/CustomerTable';
import { CurrencyPairTable } from '@/components/RateManagement/CurrencyPairTable';
import { LevelConfiguration } from '@/components/LevelManagement/LevelConfiguration';
import { SettlementTermsTable } from '@/components/SettlementTerms/SettlementTermsTable';

interface DashboardLayoutProps {
  children?: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [activeTab, setActiveTab] = useState('exchange');

  const navigationItems = [
    { id: 'exchange', label: 'Currency Exchange', icon: ArrowLeftRight },
    { id: 'customers', label: 'Customer Management', icon: Users },
    { id: 'levels', label: 'Level Configuration', icon: TrendingUp },
    { id: 'rates', label: 'Rate Management', icon: DollarSign },
    { id: 'settlement', label: 'Settlement Terms', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="flex h-16 items-center px-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-8 w-8 text-primary" />
              <h1 className="text-xl font-bold text-foreground">
                Beta Exchange
              </h1>
            </div>
          </div>
          <div className="ml-auto flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">
              Trading Platform v2.0
            </div>
            <ThemeToggle />
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex">
        {/* Navigation Sidebar */}
        <aside className="w-64 border-r border-border bg-card">
          <nav className="p-4">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              orientation="vertical"
              className="w-full"
            >
              <TabsList className="grid w-full grid-cols-1 gap-2 bg-transparent p-0">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <TabsTrigger
                      key={item.id}
                      value={item.id}
                      className="w-full justify-start gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </Tabs>
          </nav>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="exchange" className="mt-0">
              {children || <ExchangeCalculator />}
            </TabsContent>
            <TabsContent value="customers" className="mt-0">
              <CustomerTable />
            </TabsContent>
            <TabsContent value="levels" className="mt-0">
              <LevelConfiguration />
            </TabsContent>
            <TabsContent value="rates" className="mt-0">
              <CurrencyPairTable />
            </TabsContent>
            <TabsContent value="settlement" className="mt-0">
              <SettlementTermsTable />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
