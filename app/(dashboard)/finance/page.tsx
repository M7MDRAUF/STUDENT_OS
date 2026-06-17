import { PageHeader } from "@/components/layout/page-header";
import { listTransactionsAction, listBudgetsAction, getFinanceSummaryAction } from "./actions";
import { FinanceClient } from "./finance-client";

export const metadata = { title: "Finance" };

export default async function FinancePage() {
  const [txs, budgets, summary] = await Promise.all([
    listTransactionsAction(),
    listBudgetsAction(),
    getFinanceSummaryAction(),
  ]);
  return (
    <div>
      <PageHeader title="Finance" description="Track income, expenses, and monthly budgets." />
      <FinanceClient
        initialTransactions={txs.map((t) => ({
          id: t.id,
          type: t.type,
          amount: t.amount,
          category: t.category,
          description: t.description,
          date: t.date,
        }))}
        initialBudgets={budgets.map((b) => ({
          id: b.id,
          category: b.category,
          monthlyLimit: b.monthlyLimit,
        }))}
        summary={summary}
      />
    </div>
  );
}
