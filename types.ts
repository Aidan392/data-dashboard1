
export interface SalesRecord {
  month: string;
  product: string;
  amount: number;
}

export interface MonthlySummary {
  month: string;
  totalSales: number;
  products: {
    [key: string]: number;
  };
}

export interface DashboardStats {
  totalRevenue: number;
  avgMonthlyRevenue: number;
  bestMonth: string;
  bestMonthRevenue: number;
  totalProductsCount: number;
}
