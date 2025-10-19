import { DashboardLayout } from '@/components/DashboardLayout';
import { ExchangeCalculator } from '@/components/CurrencyExchange/ExchangeCalculator';

const Index = () => {
  return (
    <DashboardLayout>
      <ExchangeCalculator />
    </DashboardLayout>
  );
};

export default Index;
