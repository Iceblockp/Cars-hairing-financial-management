import React, { useState } from "react";
import { Expense } from "../types";
import { formatMMK } from "../utils/currency";
import { useCars, useExpenses, useAddExpense } from "../hooks/useQuery";
import toast from "react-hot-toast";
import {
  Plus,
  Fuel,
  User,
  Wrench,
  AlertTriangle,
  DollarSign,
  Filter,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";

export const ExpenseEntry: React.FC = () => {
  // Filters state
  const [filters, setFilters] = useState({
    carId: "all",
    period: "month",
    date: new Date(),
  });
  const [showFilters, setShowFilters] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [newExpense, setNewExpense] = useState({
    carId: "",
    type: "fuel" as "fuel" | "driver" | "repair" | "maintenance" | "other",
    amount: 0,
    description: "",
    mileage: 0,
    date: format(new Date(), "yyyy-MM-dd"),
  });

  // React Query hooks
  const { data: cars = [], isLoading: carsLoading } = useCars();
  const {
    data: expenses = [],
    isLoading: expensesLoading,
    refetch,
  } = useExpenses(filters);
  const addExpenseMutation = useAddExpense();

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    const loadingToast = toast.loading("ကုန်ကျစရိတ် သိမ်းနေသည်...");

    try {
      const expense: Expense = {
        id: Date.now().toString(),
        carId: newExpense.carId,
        type: newExpense.type,
        amount: newExpense.amount,
        description:
          newExpense.description ||
          `${getExpenseTypeText(newExpense.type)} - ${format(
            new Date(newExpense.date),
            "MMM dd, yyyy"
          )}`,
        mileage: newExpense.mileage || undefined,
        date: new Date(newExpense.date),
      };

      await addExpenseMutation.mutateAsync(expense);
      setNewExpense({
        carId: "",
        type: "fuel",
        amount: 0,
        description: "",
        mileage: 0,
        date: format(new Date(), "yyyy-MM-dd"),
      });
      setShowExpenseForm(false);
      toast.success("ကုန်ကျစရိတ် အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ", {
        id: loadingToast,
      });
    } catch (error) {
      console.error("Error adding expense:", error);
      toast.error("ကုန်ကျစရိတ်ထည့်သွင်းရာတွင် အမှားအယွင်းရှိပါသည်", {
        id: loadingToast,
      });
    }
  };

  const getCarName = (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    return car ? car.name : "Unknown Car";
  };

  const getExpenseTypeText = (type: string) => {
    switch (type) {
      case "fuel":
        return "လောင်စာဆီ";
      case "driver":
        return "ယာဉ်မောင်း လခ";
      case "repair":
        return "ပြုပြင်ခြင်း";
      case "maintenance":
        return "ထိန်းသိမ်းခြင်း";
      case "other":
        return "အခြား";
      default:
        return type;
    }
  };

  const getExpenseIcon = (type: string) => {
    switch (type) {
      case "fuel":
        return <Fuel className="h-5 w-5 text-red-600" />;
      case "driver":
        return <User className="h-5 w-5 text-red-600" />;
      case "repair":
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case "maintenance":
        return <Wrench className="h-5 w-5 text-red-600" />;
      default:
        return <DollarSign className="h-5 w-5 text-red-600" />;
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          ကုန်ကျစရိတ် ထည့်သွင်းမှု
        </h1>
        <button
          onClick={() => setShowExpenseForm(true)}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>ကုန်ကျစရိတ် ထည့်သွင်း</span>
        </button>
      </div>

      {/* Expense Form Modal */}
      {showExpenseForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">
              ကုန်ကျစရိတ်အသစ် ထည့်သွင်းရန်
            </h2>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ကား ရွေးချယ်ပါ
                </label>
                <select
                  required
                  value={newExpense.carId}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, carId: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="">ကား ရွေးချယ်ပါ</option>
                  {cars.map((car) => (
                    <option key={car.id} value={car.id}>
                      {car.name} ({car.plateNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ကုန်ကျစရိတ် အမျိုးအစား
                </label>
                <select
                  value={newExpense.type}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      type: e.target.value as any,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                  <option value="fuel">လောင်စာဆီ</option>
                  <option value="driver">ယာဉ်မောင်း လခ</option>
                  <option value="repair">ပြုပြင်ခြင်း</option>
                  <option value="maintenance">ထိန်းသိမ်းခြင်း</option>
                  <option value="other">အခြား</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ငွေပမာဏ (ကျပ်)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newExpense.amount}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      amount: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="0"
                />
              </div>

              {newExpense.type === "fuel" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    မိုင်ကိုင်းပမာဏ (ရွေးချယ်နိုင်သည်)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newExpense.mileage}
                    onChange={(e) =>
                      setNewExpense({
                        ...newExpense,
                        mileage: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    placeholder="မိုင်ကိုင်းပမာဏ"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ရက်စွဲ
                </label>
                <input
                  type="date"
                  required
                  value={newExpense.date}
                  onChange={(e) =>
                    setNewExpense({ ...newExpense, date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  မှတ်ချက် (ရွေးချယ်နိုင်သည်)
                </label>
                <textarea
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense({
                      ...newExpense,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={3}
                  placeholder="ကုန်ကျစရိတ် အကြောင်း အသေးစိတ်..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={addExpenseMutation.isPending}
                  className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white py-2 px-4 rounded-md transition-colors"
                >
                  {addExpenseMutation.isPending
                    ? "သိမ်းနေသည်..."
                    : "သိမ်းဆည်းမည်"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowExpenseForm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
                >
                  ပိတ်ရန်
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters Section */}
      <div className="mb-6 bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">စစ်ထုတ်မှု</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Filter className="h-4 w-4" />
            <span>စစ်ထုတ်ရန်</span>
          </button>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ကား ရွေးချယ်ပါ
              </label>
              <select
                value={filters.carId}
                onChange={(e) =>
                  setFilters({ ...filters, carId: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="all">အားလုံး</option>
                {cars.map((car) => (
                  <option key={car.id} value={car.id}>
                    {car.name} ({car.plateNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ကာလ
              </label>
              <select
                value={filters.period}
                onChange={(e) =>
                  setFilters({ ...filters, period: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                <option value="today">ယနေ့</option>
                <option value="month">ဤလ</option>
                <option value="year">ဤနှစ်</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ရက်စွဲ
              </label>
              <input
                type={
                  filters.period === "today"
                    ? "date"
                    : filters.period === "month"
                    ? "month"
                    : "number"
                }
                value={
                  filters.period === "today"
                    ? format(filters.date, "yyyy-MM-dd")
                    : filters.period === "month"
                    ? format(filters.date, "yyyy-MM")
                    : filters.date.getFullYear().toString()
                }
                onChange={(e) => {
                  let newDate: Date;
                  if (filters.period === "today") {
                    newDate = new Date(e.target.value);
                  } else if (filters.period === "month") {
                    const [year, month] = e.target.value.split("-");
                    newDate = new Date(parseInt(year), parseInt(month) - 1, 1);
                  } else {
                    newDate = new Date(parseInt(e.target.value), 0, 1);
                  }
                  setFilters({ ...filters, date: newDate });
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
          <span>
            {filters.carId === "all"
              ? "အားလုံး"
              : cars.find((c) => c.id === filters.carId)?.name}{" "}
            -
            {filters.period === "today"
              ? " ယနေ့"
              : filters.period === "month"
              ? " ဤလ"
              : " ဤနှစ်"}
          </span>
          <span>
            {expensesLoading ? "ရှာနေသည်..." : `${expenses.length} ကုန်ကျစရိတ်`}
          </span>
        </div>
      </div>

      {/* Expenses List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            ကုန်ကျစရိတ်များ
          </h2>
        </div>

        {expensesLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
            <span className="ml-2 text-gray-600">ရှာနေသည်...</span>
          </div>
        ) : expenses.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              ကုန်ကျစရိတ် မရှိသေးပါ
            </h3>
            <p className="text-gray-500 mb-4">
              ရွေးချယ်ထားသော ကာလအတွင်း ကုန်ကျစရိတ် မရှိပါ
            </p>
            <button
              onClick={() => setShowExpenseForm(true)}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              ကုန်ကျစရိတ် ထည့်သွင်းရန်
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {expenses.map((expense: Expense) => (
              <div key={expense.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-red-100 p-2 rounded-lg">
                      {getExpenseIcon(expense.type)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">
                          {getCarName(expense.carId)}
                        </span>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-500">
                          {getExpenseTypeText(expense.type)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        {expense.description}
                      </p>
                      {expense.mileage && (
                        <p className="text-sm text-gray-500">
                          မိုင်ကိုင်း: {expense.mileage}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-red-600">
                      -{formatMMK(expense.amount)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(expense.date), "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
