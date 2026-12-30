import { DEFAULT_PAYMENT_METHOD, type PaymentMethod } from "../constants/payment-methods";

export type RevenueRecord = {
  record_type: "job" | "sale";
  line_total: number | null;
  quantity: number;
  unit_price: number | null;
  unit_cost: number | null;
  payment_method?: PaymentMethod | null;
  status: string;
  completed_at: string | null;
  created_at: string;
  created_by: string | null;
  created_by_name: string | null;
  sale_group_id?: string | null;
};

export type OfflineSaleRevenue = {
  paymentMethod?: PaymentMethod;
  lines: { quantity: number; unit_price: number }[];
};

export function calculateSalesByPaymentMethod(
  sales: RevenueRecord[],
  queuedSales: OfflineSaleRevenue[] = [],
) {
  const totals: Record<PaymentMethod | "notRecorded", number> = {
    cash: 0,
    transfer: 0,
    pos: 0,
    notRecorded: 0,
  };

  for (const sale of sales) {
    if (sale.record_type !== "sale") continue;
    const method = sale.payment_method;
    if (method === "cash" || method === "transfer" || method === "pos") {
      totals[method] += sale.line_total ?? 0;
    } else {
      totals.notRecorded += sale.line_total ?? 0;
    }
  }

  for (const sale of queuedSales) {
    const method = sale.paymentMethod ?? DEFAULT_PAYMENT_METHOD;
    totals[method] += sale.lines.reduce(
      (sum, line) => sum + line.quantity * line.unit_price,
      0,
    );
  }

  return totals;
}

export function getJobProfit(
  record: Pick<RevenueRecord, "quantity" | "unit_price" | "unit_cost">,
): number | null {
  if (record.unit_price == null || record.unit_cost == null) return null;

  return record.quantity * (record.unit_price - record.unit_cost);
}

export function calculateRevenueMetrics(
  jobs: RevenueRecord[],
  sales: RevenueRecord[],
) {
  const completedJobs = jobs.filter((job) => job.status === "done");
  const pendingJobs = jobs.filter(
    (job) => job.status === "pending" || job.status === "in_progress",
  );
  const profitRecords = [...sales, ...completedJobs];
  const unknownCostSaleGroups = new Set<string>();
  sales.forEach((sale, index) => {
    if (getJobProfit(sale) == null) {
      unknownCostSaleGroups.add(
        sale.sale_group_id == null
          ? `line:${index}`
          : `group:${sale.sale_group_id}`,
      );
    }
  });
  const unknownCostSalesCount = unknownCostSaleGroups.size;
  const unknownCostCompletedJobsCount = completedJobs.filter(
    (job) => getJobProfit(job) == null,
  ).length;

  const jobsRevenue = completedJobs.reduce(
    (sum, job) => sum + (job.line_total ?? 0),
    0,
  );
  const salesRevenue = sales.reduce(
    (sum, sale) => sum + (sale.line_total ?? 0),
    0,
  );

  return {
    jobsRevenue,
    salesRevenue,
    totalRevenue: jobsRevenue + salesRevenue,
    pendingJobsRevenue: pendingJobs.reduce(
      (sum, job) => sum + (job.line_total ?? 0),
      0,
    ),
    profitToday: profitRecords.reduce(
      (sum, record) => sum + (getJobProfit(record) ?? 0),
      0,
    ),
    knownCostProfitCount: profitRecords.filter(
      (record) => getJobProfit(record) != null,
    ).length,
    unknownCostSalesCount,
    unknownCostCompletedJobsCount,
  };
}