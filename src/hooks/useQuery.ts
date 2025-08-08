import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { db } from "../utils/database";
import { Car, Income, Expense } from "../types";
import {
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
} from "date-fns";

// Query Keys
export const queryKeys = {
  cars: ["cars"] as const,
  income: (filters?: { carId?: string; period?: string; date?: Date }) =>
    ["income", filters] as const,
  expenses: (filters?: { carId?: string; period?: string; date?: Date }) =>
    ["expenses", filters] as const,
};

// Helper function to get date range based on period
const getDateRange = (period: string, date: Date) => {
  switch (period) {
    case "today":
      return { start: startOfDay(date), end: endOfDay(date) };
    case "month":
      return { start: startOfMonth(date), end: endOfMonth(date) };
    case "year":
      return { start: startOfYear(date), end: endOfYear(date) };
    default:
      return { start: startOfMonth(date), end: endOfMonth(date) };
  }
};

// Cars Hooks
export const useCars = () => {
  return useQuery({
    queryKey: queryKeys.cars,
    queryFn: () => db.getCars(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Income Hooks
export const useIncome = (
  filters: { carId?: string; period?: string; date?: Date } = {}
) => {
  const { carId = "all", period = "month", date = new Date() } = filters;

  return useQuery({
    queryKey: queryKeys.income(filters),
    queryFn: async () => {
      const { start, end } = getDateRange(period, date);

      if (carId === "all") {
        return await db.getIncomeByDateRange(start, end);
      } else {
        return await db.getIncomeByCarIdAndDateRange(carId, start, end);
      }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useAddIncome = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (income: Income) => db.addIncome(income),
    onSuccess: () => {
      // Invalidate all income queries to refetch data
      queryClient.invalidateQueries({ queryKey: ["income"] });
    },
  });
};

// Expenses Hooks
export const useExpenses = (
  filters: { carId?: string; period?: string; date?: Date } = {}
) => {
  const { carId = "all", period = "month", date = new Date() } = filters;

  return useQuery({
    queryKey: queryKeys.expenses(filters),
    queryFn: async () => {
      const { start, end } = getDateRange(period, date);

      if (carId === "all") {
        return await db.getExpensesByDateRange(start, end);
      } else {
        return await db.getExpensesByCarIdAndDateRange(carId, start, end);
      }
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

export const useAddExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (expense: Expense) => db.addExpense(expense),
    onSuccess: () => {
      // Invalidate all expense queries to refetch data
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
};
export const useUpdateIncome = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (income: Income) => db.updateIncome(income),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["income"] });
    },
  });
};

export const useDeleteIncome = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (incomeId: string) => db.deleteIncome(incomeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["income"] });
    },
  });
};

export const useUpdateExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (expense: Expense) => db.updateExpense(expense),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
};

export const useDeleteExpense = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (expenseId: string) => db.deleteExpense(expenseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
};
