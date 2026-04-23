import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatMoney, formatDate } from "./format";
import { Transaction } from "@workspace/api-client-react";

export function downloadTransactionsPdf(
  transactions: Transaction[],
  month: string,
  currency: string
) {
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(20);
  doc.setTextColor(22, 40, 31); // emerald dark
  doc.text("FinTrack Transactions", 14, 22);
  
  // Subtitle
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  doc.text(`Report for: ${month || "All Time"}`, 14, 30);
  
  // Totals
  const totalIncome = transactions.filter(t => t.type === "income").reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "expense").reduce((acc, t) => acc + t.amount, 0);
  
  doc.setFontSize(10);
  doc.text(`Total Income: ${formatMoney(totalIncome, currency)}`, 14, 38);
  doc.text(`Total Expense: ${formatMoney(totalExpense, currency)}`, 80, 38);
  doc.text(`Net: ${formatMoney(totalIncome - totalExpense, currency)}`, 150, 38);

  const tableData = transactions.map((t) => [
    formatDate(t.date),
    t.category,
    t.type === "income" ? "Income" : "Expense",
    t.note || "-",
    formatMoney(t.amount, currency)
  ]);

  autoTable(doc, {
    startY: 45,
    head: [["Date", "Category", "Type", "Note", "Amount"]],
    body: tableData,
    theme: "striped",
    headStyles: { fillColor: [22, 101, 52] }, // emerald primary
    styles: { fontSize: 9 },
    columnStyles: {
      4: { halign: 'right' }
    }
  });

  doc.save(`fintrack-transactions-${month || "all"}.pdf`);
}
