import type { ProductCategory } from "../types";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Debt collection",
  "Mortgage",
  "Checking or savings account",
  "Credit reporting or other personal consumer reports",
  "Credit card",
];

export const PRODUCT_SHORT_LABELS: Record<ProductCategory, string> = {
  "Debt collection": "Debt collection",
  Mortgage: "Mortgage",
  "Checking or savings account": "Checking & savings",
  "Credit reporting or other personal consumer reports": "Credit reporting",
  "Credit card": "Credit card",
};

export const PRODUCT_COLORS: Record<ProductCategory, string> = {
  "Debt collection": "#0B4DA2",
  Mortgage: "#0EA5E9",
  "Checking or savings account": "#10B981",
  "Credit reporting or other personal consumer reports": "#F59E0B",
  "Credit card": "#6366F1",
};
