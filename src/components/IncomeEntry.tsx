import React, { useState } from "react";
import { Income, Route } from "../types";
import { formatMMK } from "../utils/currency";
import {
  useCars,
  useIncome,
  useAddIncome,
  useUpdateIncome,
  useDeleteIncome,
} from "../hooks/useQuery";
import toast from "react-hot-toast";
import {
  Plus,
  MapPin,
  Users,
  DollarSign,
  Filter,
  Edit2,
  Trash2,
} from "lucide-react";
import { format } from "date-fns";
import { db } from "../utils/database";

export const IncomeEntry: React.FC = () => {
  // Filters state
  const [filters, setFilters] = useState({
    carId: "all",
    period: "month",
    date: new Date(),
  });
  const [showFilters, setShowFilters] = useState(false);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [incomeToDelete, setIncomeToDelete] = useState<Income | null>(null);
  const [newIncome, setNewIncome] = useState({
    carId: "",
    type: "route" as "route" | "passenger" | "other",
    amount: 0,
    description: "",
    fromCity: "",
    toCity: "",
    passengerCount: 0,
    date: format(new Date(), "yyyy-MM-dd"),
  });

  // React Query hooks
  const { data: cars = [] } = useCars();
  const { data: income = [], isLoading: incomeLoading } = useIncome(filters);
  const addIncomeMutation = useAddIncome();
  const updateIncomeMutation = useUpdateIncome();
  const deleteIncomeMutation = useDeleteIncome();

  const handleCarChange = async (carId: string) => {
    setNewIncome({ ...newIncome, carId });
    try {
      const carRoutes = await db.getRoutesByCarId(carId);
      setRoutes(carRoutes);
    } catch (error) {
      console.error("Error loading routes:", error);
    }
  };

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();

    const loadingToast = toast.loading("ဝင်ငွေ သိမ်းနေသည်...");

    try {
      const incomeData: Income = {
        id: Date.now().toString(),
        carId: newIncome.carId,
        type: newIncome.type,
        amount: newIncome.amount,
        description:
          newIncome.description ||
          `${getIncomeTypeText(newIncome.type)} - ${format(
            new Date(newIncome.date),
            "MMM dd, yyyy"
          )}`,
        fromCity: newIncome.fromCity || undefined,
        toCity: newIncome.toCity || undefined,
        passengerCount: newIncome.passengerCount || undefined,
        date: new Date(newIncome.date),
      };

      await addIncomeMutation.mutateAsync(incomeData);
      resetForm();
      setShowIncomeForm(false);
      toast.success("ဝင်ငွေ အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ", {
        id: loadingToast,
      });
    } catch (error) {
      console.error("Error adding income:", error);
      toast.error("ဝင်ငွေထည့်သွင်းရာတွင် အမှားအယွင်းရှိပါသည်", {
        id: loadingToast,
      });
    }
  };

  const handleEditIncome = (incomeItem: Income) => {
    setEditingIncome(incomeItem);
    setNewIncome({
      carId: incomeItem.carId,
      type: incomeItem.type,
      amount: incomeItem.amount,
      description: incomeItem.description,
      fromCity: incomeItem.fromCity || "",
      toCity: incomeItem.toCity || "",
      passengerCount: incomeItem.passengerCount || 0,
      date: format(new Date(incomeItem.date), "yyyy-MM-dd"),
    });
    setShowEditForm(true);
  };

  const handleUpdateIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIncome) return;

    const loadingToast = toast.loading("ဝင်ငွေ ပြင်ဆင်နေသည်...");

    try {
      const updatedIncome: Income = {
        ...editingIncome,
        carId: newIncome.carId,
        type: newIncome.type,
        amount: newIncome.amount,
        description:
          newIncome.description ||
          `${getIncomeTypeText(newIncome.type)} - ${format(
            new Date(newIncome.date),
            "MMM dd, yyyy"
          )}`,
        fromCity: newIncome.fromCity || undefined,
        toCity: newIncome.toCity || undefined,
        passengerCount: newIncome.passengerCount || undefined,
        date: new Date(newIncome.date),
      };

      await updateIncomeMutation.mutateAsync(updatedIncome);
      resetForm();
      setShowEditForm(false);
      setEditingIncome(null);
      toast.success("ဝင်ငွေ အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ", {
        id: loadingToast,
      });
    } catch (error) {
      console.error("Error updating income:", error);
      toast.error("ဝင်ငွေပြင်ဆင်ရာတွင် အမှားအယွင်းရှိပါသည်", {
        id: loadingToast,
      });
    }
  };

  const handleDeleteClick = (incomeItem: Income) => {
    setIncomeToDelete(incomeItem);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!incomeToDelete) return;

    const loadingToast = toast.loading("ဝင်ငွေ ဖျက်နေသည်...");

    try {
      await deleteIncomeMutation.mutateAsync(incomeToDelete.id);
      setShowDeleteConfirm(false);
      setIncomeToDelete(null);
      toast.success("ဝင်ငွေ အောင်မြင်စွာ ဖျက်ပြီးပါပြီ", { id: loadingToast });
    } catch (error) {
      console.error("Error deleting income:", error);
      toast.error("ဝင်ငွေဖျက်ရာတွင် အမှားအယွင်းရှိပါသည်", { id: loadingToast });
    }
  };

  const resetForm = () => {
    setNewIncome({
      carId: "",
      type: "route",
      amount: 0,
      description: "",
      fromCity: "",
      toCity: "",
      passengerCount: 0,
      date: format(new Date(), "yyyy-MM-dd"),
    });
    setEditingIncome(null);
  };

  const getCarName = (carId: string) => {
    const car = cars.find((c) => c.id === carId);
    return car ? car.name : "Unknown Car";
  };

  const getIncomeTypeText = (type: string) => {
    switch (type) {
      case "route":
        return "လမ်းကြောင်း";
      case "passenger":
        return "ခရီးသည်";
      case "other":
        return "အခြား";
      default:
        return type;
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          ဝင်ငွေ ထည့်သွင်းမှု
        </h1>
        <button
          onClick={() => setShowIncomeForm(true)}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>ဝင်ငွေ ထည့်သွင်း</span>
        </button>
      </div>

      {/* Enhanced Filters Section */}
      <div className="mb-6 bg-white rounded-lg shadow-md overflow-hidden">
        {/* Filter Header */}
        <div className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-4 border-b border-green-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-green-500 p-2 rounded-lg">
                <Filter className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  ဝင်ငွေ စစ်ထုတ်မှု
                </h3>
                <p className="text-sm text-gray-600">
                  {filters.carId === "all"
                    ? "အားလုံး"
                    : cars.find((c) => c.id === filters.carId)?.name}{" "}
                  •
                  {filters.period === "today"
                    ? " ယနေ့"
                    : filters.period === "month"
                    ? " ဤလ"
                    : " ဤနှစ်"}{" "}
                  •{incomeLoading ? " ရှာနေသည်..." : ` ${income.length} ဝင်ငွေ`}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                showFilters
                  ? "bg-green-500 text-white shadow-lg"
                  : "bg-white text-green-600 hover:bg-green-50 border border-green-200"
              }`}
            >
              <Filter className="h-4 w-4" />
              <span>{showFilters ? "ပိတ်ရန်" : "စစ်ထုတ်ရန်"}</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        {showFilters && (
          <div className="p-6 space-y-6">
            {/* Quick Filter Buttons */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                အမြန်ရွေးချယ်ရန်
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    setFilters({
                      ...filters,
                      period: "today",
                      date: new Date(),
                    })
                  }
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filters.period === "today" &&
                    format(filters.date, "yyyy-MM-dd") ===
                      format(new Date(), "yyyy-MM-dd")
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  ယနေ့
                </button>
                <button
                  onClick={() => {
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    setFilters({
                      ...filters,
                      period: "today",
                      date: yesterday,
                    });
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  မနေ့က
                </button>
                <button
                  onClick={() =>
                    setFilters({
                      ...filters,
                      period: "month",
                      date: new Date(),
                    })
                  }
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filters.period === "month" &&
                    format(filters.date, "yyyy-MM") ===
                      format(new Date(), "yyyy-MM")
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  ဤလ
                </button>
                <button
                  onClick={() => {
                    const lastMonth = new Date();
                    lastMonth.setMonth(lastMonth.getMonth() - 1);
                    setFilters({
                      ...filters,
                      period: "month",
                      date: lastMonth,
                    });
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  ပြီးခဲ့သောလ
                </button>
                <button
                  onClick={() =>
                    setFilters({ ...filters, period: "year", date: new Date() })
                  }
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filters.period === "year" &&
                    filters.date.getFullYear() === new Date().getFullYear()
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  ဤနှစ်
                </button>
              </div>
            </div>

            {/* Detailed Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Car Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ကား ရွေးချယ်ပါ
                </label>
                <div className="relative">
                  <select
                    value={filters.carId}
                    onChange={(e) =>
                      setFilters({ ...filters, carId: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white"
                  >
                    <option value="all">🚗 အားလုံး</option>
                    {cars.map((car) => (
                      <option key={car.id} value={car.id}>
                        🚙 {car.name} ({car.plateNumber})
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Period Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ကာလ ရွေးချယ်ပါ
                </label>
                <div className="relative">
                  <select
                    value={filters.period}
                    onChange={(e) =>
                      setFilters({ ...filters, period: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none bg-white"
                  >
                    <option value="today">📅 တစ်နေ့</option>
                    <option value="month">📆 တစ်လ</option>
                    <option value="year">🗓️ တစ်နှစ်</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Date Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {filters.period === "today"
                    ? "ရက်စွဲ"
                    : filters.period === "month"
                    ? "လ/နှစ်"
                    : "နှစ်"}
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
                      newDate = new Date(
                        parseInt(year),
                        parseInt(month) - 1,
                        1
                      );
                    } else {
                      newDate = new Date(parseInt(e.target.value), 0, 1);
                    }
                    setFilters({ ...filters, date: newDate });
                  }}
                  min={filters.period === "year" ? "2020" : undefined}
                  max={
                    filters.period === "year"
                      ? new Date().getFullYear().toString()
                      : undefined
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Reset Filter Button */}
            <div className="flex justify-end">
              <button
                onClick={() =>
                  setFilters({
                    carId: "all",
                    period: "month",
                    date: new Date(),
                  })
                }
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                စစ်ထုတ်မှု ပြန်လည်သတ်မှတ်ရန်
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Income Form Modal */}
      {showIncomeForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">
              ဝင်ငွေအသစ် ထည့်သွင်းရန်
            </h2>
            <form onSubmit={handleAddIncome} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ကား ရွေးချယ်ပါ
                </label>
                <select
                  required
                  value={newIncome.carId}
                  onChange={(e) => handleCarChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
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
                  ဝင်ငွေ အမျိုးအစား
                </label>
                <select
                  value={newIncome.type}
                  onChange={(e) =>
                    setNewIncome({
                      ...newIncome,
                      type: e.target.value as "route" | "passenger" | "other",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="route">လမ်းကြောင်း ဝင်ငွေ</option>
                  <option value="passenger">ခရီးသည် ဝင်ငွေ</option>
                  <option value="other">အခြား ဝင်ငွေ</option>
                </select>
              </div>

              {(newIncome.type === "route" ||
                newIncome.type === "passenger") && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      မှ (မြို့)
                    </label>
                    <input
                      type="text"
                      required
                      value={newIncome.fromCity}
                      onChange={(e) =>
                        setNewIncome({ ...newIncome, fromCity: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="ဥပမာ: ရန်ကုန်"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      သို့ (မြို့)
                    </label>
                    <input
                      type="text"
                      required
                      value={newIncome.toCity}
                      onChange={(e) =>
                        setNewIncome({ ...newIncome, toCity: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="ဥပမာ: မန္တလေး"
                    />
                  </div>
                </>
              )}

              {newIncome.type === "passenger" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ခရီးသည် အရေအတွက်
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newIncome.passengerCount}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        passengerCount: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="ခရီးသည် အရေအတွက်"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ငွေပမာဏ (ကျပ်)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newIncome.amount}
                  onChange={(e) =>
                    setNewIncome({
                      ...newIncome,
                      amount: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ရက်စွဲ
                </label>
                <input
                  type="date"
                  required
                  value={newIncome.date}
                  onChange={(e) =>
                    setNewIncome({ ...newIncome, date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  မှတ်ချက်
                </label>
                <textarea
                  value={newIncome.description}
                  onChange={(e) =>
                    setNewIncome({ ...newIncome, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  rows={3}
                  placeholder="အပိုမှတ်ချက်များ..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={addIncomeMutation.isPending}
                  className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white py-2 px-4 rounded-md transition-colors"
                >
                  {addIncomeMutation.isPending
                    ? "သိမ်းနေသည်..."
                    : "သိမ်းဆည်းမည်"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowIncomeForm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
                >
                  ပိတ်ရန်
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Income Form Modal */}
      {showEditForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">ဝင်ငွေ ပြင်ဆင်ရန်</h2>
            <form onSubmit={handleUpdateIncome} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ကား ရွေးချယ်ပါ
                </label>
                <select
                  required
                  value={newIncome.carId}
                  onChange={(e) => handleCarChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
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
                  ဝင်ငွေ အမျိုးအစား
                </label>
                <select
                  value={newIncome.type}
                  onChange={(e) =>
                    setNewIncome({
                      ...newIncome,
                      type: e.target.value as "route" | "passenger" | "other",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="route">လမ်းကြောင်း ဝင်ငွေ</option>
                  <option value="passenger">ခရီးသည် ဝင်ငွေ</option>
                  <option value="other">အခြား ဝင်ငွေ</option>
                </select>
              </div>

              {(newIncome.type === "route" ||
                newIncome.type === "passenger") && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      မှ (မြို့)
                    </label>
                    <input
                      type="text"
                      required
                      value={newIncome.fromCity}
                      onChange={(e) =>
                        setNewIncome({ ...newIncome, fromCity: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="ဥပမာ: ရန်ကုန်"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      သို့ (မြို့)
                    </label>
                    <input
                      type="text"
                      required
                      value={newIncome.toCity}
                      onChange={(e) =>
                        setNewIncome({ ...newIncome, toCity: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="ဥပမာ: မန္တလေး"
                    />
                  </div>
                </>
              )}

              {newIncome.type === "passenger" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ခရီးသည် အရေအတွက်
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newIncome.passengerCount}
                    onChange={(e) =>
                      setNewIncome({
                        ...newIncome,
                        passengerCount: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="ခရီးသည် အရေအတွက်"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ငွေပမာဏ (ကျပ်)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newIncome.amount}
                  onChange={(e) =>
                    setNewIncome({
                      ...newIncome,
                      amount: parseInt(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ရက်စွဲ
                </label>
                <input
                  type="date"
                  required
                  value={newIncome.date}
                  onChange={(e) =>
                    setNewIncome({ ...newIncome, date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  မှတ်ချက်
                </label>
                <textarea
                  value={newIncome.description}
                  onChange={(e) =>
                    setNewIncome({ ...newIncome, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  rows={3}
                  placeholder="အပိုမှတ်ချက်များ..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={updateIncomeMutation.isPending}
                  className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white py-2 px-4 rounded-md transition-colors"
                >
                  {updateIncomeMutation.isPending
                    ? "ပြင်ဆင်နေသည်..."
                    : "ပြင်ဆင်မည်"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditForm(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
                >
                  ပိတ်ရန်
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && incomeToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-red-600">
              ဝင်ငွေ ဖျက်ရန် အတည်ပြုပါ
            </h2>
            <div className="mb-6">
              <p className="text-gray-700 mb-2">
                သင်သည် အောက်ပါဝင်ငွေကို ဖျက်လိုသည်မှာ သေချာပါသလား?
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-semibold text-gray-900">
                  {getCarName(incomeToDelete.carId)}
                </p>
                <p className="text-sm text-gray-600">
                  အမျိုးအစား: {getIncomeTypeText(incomeToDelete.type)}
                </p>
                <p className="text-sm text-gray-600">
                  ပမာဏ: {formatMMK(incomeToDelete.amount)}
                </p>
                <p className="text-sm text-gray-600">
                  ရက်စွဲ:{" "}
                  {format(new Date(incomeToDelete.date), "MMM dd, yyyy")}
                </p>
                {incomeToDelete.fromCity && incomeToDelete.toCity && (
                  <p className="text-sm text-gray-600">
                    လမ်းကြောင်း: {incomeToDelete.fromCity} →{" "}
                    {incomeToDelete.toCity}
                  </p>
                )}
              </div>
              <p className="text-red-600 text-sm mt-3 font-medium">
                ⚠️ ဤလုပ်ဆောင်ချက်ကို ပြန်လည်ပြင်ဆင်၍ မရပါ။
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleConfirmDelete}
                disabled={deleteIncomeMutation.isPending}
                className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white py-2 px-4 rounded-md transition-colors font-medium"
              >
                {deleteIncomeMutation.isPending ? "ဖျက်နေသည်..." : "ဖျက်မည်"}
              </button>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setIncomeToDelete(null);
                }}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
              >
                မဖျက်တော့ပါ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Income List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">ဝင်ငွေများ</h2>
        </div>

        {incomeLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
            <span className="ml-2 text-gray-600">ရှာနေသည်...</span>
          </div>
        ) : income.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              ဝင်ငွေ မရှိသေးပါ
            </h3>
            <p className="text-gray-500 mb-4">
              ရွေးချယ်ထားသော ကာလအတွင်း ဝင်ငွေ မရှိပါ
            </p>
            <button
              onClick={() => setShowIncomeForm(true)}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              ဝင်ငွေ ထည့်သွင်းရန်
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {income.map((incomeItem: Income) => (
              <div key={incomeItem.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      {incomeItem.type === "route" ? (
                        <MapPin className="h-5 w-5 text-green-600" />
                      ) : incomeItem.type === "passenger" ? (
                        <Users className="h-5 w-5 text-green-600" />
                      ) : (
                        <DollarSign className="h-5 w-5 text-green-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">
                          {getCarName(incomeItem.carId)}
                        </span>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-500">
                          {getIncomeTypeText(incomeItem.type)}
                        </span>
                      </div>
                      {incomeItem.fromCity && incomeItem.toCity && (
                        <p className="text-sm text-gray-600">
                          {incomeItem.fromCity} → {incomeItem.toCity}
                          {incomeItem.passengerCount &&
                            ` (${incomeItem.passengerCount} ယောက်)`}
                        </p>
                      )}
                      {incomeItem.description && (
                        <p className="text-sm text-gray-600">
                          {incomeItem.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-green-600">
                        {formatMMK(incomeItem.amount)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(incomeItem.date), "MMM dd, yyyy")}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditIncome(incomeItem)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="ပြင်ဆင်ရန်"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(incomeItem)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                        title="ဖျက်ရန်"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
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
