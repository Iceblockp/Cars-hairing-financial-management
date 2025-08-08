import React, { useState, useEffect, useCallback } from "react";
import { Car, Income, Expense } from "../types";
import { db } from "../utils/database";
import { formatMMK } from "../utils/currency";
import { Calendar, TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  eachDayOfInterval,
  eachMonthOfInterval,
} from "date-fns";

interface AnalyticsData {
  period: Date;
  income: number;
  expense: number;
  profit: number;
  transactions: number;
}

interface CarInsights {
  carName: string;
  driverName: string;
  totalTrips: number;
  totalPassengers: number;
  avgIncomePerTrip: number;
  avgExpensePerTrip: number;
  avgProfitPerTrip: number;
  incomeBreakdown: {
    route: number;
    passenger: number;
    other: number;
  };
  expenseBreakdown: {
    fuel: number;
    driver: number;
    repair: number;
    maintenance: number;
    other: number;
  };
  mostProfitableRoute: Income | null;
  avgFuelPerTrip: number;
  totalMileage: number;
}

export const Analytics: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [viewType, setViewType] = useState<"daily" | "monthly" | "yearly">(
    "daily"
  );
  const [selectedCarId, setSelectedCarId] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [analytics, setAnalytics] = useState<AnalyticsData[]>([]);
  const [carInsights, setCarInsights] = useState<CarInsights | null>(null);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    profit: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCars();
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [viewType, selectedDate, selectedCarId]);

  const loadCars = async () => {
    try {
      const carsData = await db.getCars();
      setCars(carsData);
    } catch (error) {
      console.error("Error loading cars:", error);
    }
  };

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      let startDate: Date, endDate: Date;

      if (viewType === "daily") {
        startDate = startOfMonth(selectedDate);
        endDate = endOfMonth(selectedDate);
      } else if (viewType === "monthly") {
        startDate = startOfYear(selectedDate);
        endDate = endOfYear(selectedDate);
      } else {
        // Yearly - show last 5 years
        startDate = new Date(selectedDate.getFullYear() - 4, 0, 1);
        endDate = endOfYear(selectedDate);
      }

      let income: Income[], expenses: Expense[];

      if (selectedCarId === "all") {
        income = await db.getIncomeByDateRange(startDate, endDate);
        expenses = await db.getExpensesByDateRange(startDate, endDate);
      } else {
        income = await db.getIncomeByCarIdAndDateRange(
          selectedCarId,
          startDate,
          endDate
        );
        expenses = await db.getExpensesByCarIdAndDateRange(
          selectedCarId,
          startDate,
          endDate
        );
      }

      // Calculate summary
      const totalIncome = income.reduce((sum, inc) => sum + inc.amount, 0);
      const totalExpense = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      setSummary({
        totalIncome,
        totalExpense,
        profit: totalIncome - totalExpense,
      });

      // Generate car insights if specific car is selected
      if (selectedCarId !== "all") {
        const selectedCar = cars.find((c) => c.id === selectedCarId);
        if (selectedCar) {
          const routeIncome = income.filter((i) => i.type === "route");
          const passengerIncome = income.filter((i) => i.type === "passenger");
          const otherIncome = income.filter((i) => i.type === "other");

          const fuelExpenses = expenses.filter((e) => e.type === "fuel");
          const driverExpenses = expenses.filter((e) => e.type === "driver");
          const repairExpenses = expenses.filter((e) => e.type === "repair");
          const maintenanceExpenses = expenses.filter(
            (e) => e.type === "maintenance"
          );
          const otherExpenses = expenses.filter((e) => e.type === "other");

          const totalTrips = routeIncome.length;
          const totalPassengers = passengerIncome.reduce(
            (sum, p) => sum + (p.passengerCount || 0),
            0
          );

          setCarInsights({
            carName: selectedCar.name,
            driverName: selectedCar.driverName,
            totalTrips,
            totalPassengers,
            avgIncomePerTrip: totalTrips > 0 ? totalIncome / totalTrips : 0,
            avgExpensePerTrip: totalTrips > 0 ? totalExpense / totalTrips : 0,
            avgProfitPerTrip:
              totalTrips > 0 ? (totalIncome - totalExpense) / totalTrips : 0,
            incomeBreakdown: {
              route: routeIncome.reduce((sum, i) => sum + i.amount, 0),
              passenger: passengerIncome.reduce((sum, i) => sum + i.amount, 0),
              other: otherIncome.reduce((sum, i) => sum + i.amount, 0),
            },
            expenseBreakdown: {
              fuel: fuelExpenses.reduce((sum, e) => sum + e.amount, 0),
              driver: driverExpenses.reduce((sum, e) => sum + e.amount, 0),
              repair: repairExpenses.reduce((sum, e) => sum + e.amount, 0),
              maintenance: maintenanceExpenses.reduce(
                (sum, e) => sum + e.amount,
                0
              ),
              other: otherExpenses.reduce((sum, e) => sum + e.amount, 0),
            },
            mostProfitableRoute:
              routeIncome.length > 0
                ? routeIncome.reduce((max, current) =>
                    current.amount > max.amount ? current : max
                  )
                : null,
            avgFuelPerTrip:
              totalTrips > 0
                ? fuelExpenses.reduce((sum, e) => sum + e.amount, 0) /
                  totalTrips
                : 0,
            totalMileage: fuelExpenses.reduce(
              (sum, e) => sum + (e.mileage || 0),
              0
            ),
          });
        }
      } else {
        setCarInsights(null);
      }

      // Group data by period
      let periods: Date[] = [];

      if (viewType === "daily") {
        periods = eachDayOfInterval({ start: startDate, end: endDate });
      } else if (viewType === "monthly") {
        periods = eachMonthOfInterval({ start: startDate, end: endDate });
      } else {
        // Yearly
        for (
          let year = selectedDate.getFullYear() - 4;
          year <= selectedDate.getFullYear();
          year++
        ) {
          periods.push(new Date(year, 0, 1));
        }
      }

      const analyticsData = periods.map((period) => {
        let periodIncome: Income[] = [];
        let periodExpenses: Expense[] = [];

        if (viewType === "daily") {
          const periodStart = period;
          const periodEnd = new Date(
            period.getTime() + 24 * 60 * 60 * 1000 - 1
          );
          periodIncome = income.filter((inc) => {
            const incDate = new Date(inc.date);
            return incDate >= periodStart && incDate <= periodEnd;
          });
          periodExpenses = expenses.filter((exp) => {
            const expDate = new Date(exp.date);
            return expDate >= periodStart && expDate <= periodEnd;
          });
        } else if (viewType === "monthly") {
          const periodStart = startOfMonth(period);
          const periodEnd = endOfMonth(period);
          periodIncome = income.filter((inc) => {
            const incDate = new Date(inc.date);
            return incDate >= periodStart && incDate <= periodEnd;
          });
          periodExpenses = expenses.filter((exp) => {
            const expDate = new Date(exp.date);
            return expDate >= periodStart && expDate <= periodEnd;
          });
        } else {
          // Yearly
          const year = period.getFullYear();
          periodIncome = income.filter(
            (inc) => new Date(inc.date).getFullYear() === year
          );
          periodExpenses = expenses.filter(
            (exp) => new Date(exp.date).getFullYear() === year
          );
        }

        const periodTotalIncome = periodIncome.reduce(
          (sum, inc) => sum + inc.amount,
          0
        );
        const periodTotalExpense = periodExpenses.reduce(
          (sum, exp) => sum + exp.amount,
          0
        );

        return {
          period,
          income: periodTotalIncome,
          expense: periodTotalExpense,
          profit: periodTotalIncome - periodTotalExpense,
          transactions: periodIncome.length + periodExpenses.length,
        };
      });

      setAnalytics(analyticsData);
      setLoading(false);
    } catch (error) {
      console.error("Error loading analytics:", error);
      setLoading(false);
    }
  }, [viewType, selectedDate, selectedCarId, cars]);

  const formatPeriod = (period: Date) => {
    if (viewType === "daily") {
      return format(period, "MMM dd");
    } else if (viewType === "monthly") {
      return format(period, "MMM yyyy");
    } else {
      return format(period, "yyyy");
    }
  };

  const getViewTitle = () => {
    const carName =
      selectedCarId === "all"
        ? "အားလုံး"
        : cars.find((c) => c.id === selectedCarId)?.name || "";
    if (viewType === "daily") {
      return `${carName} - ${format(
        selectedDate,
        "yyyy ခုနှစ် MMMM လ"
      )} နေ့စဉ် ခွဲခြမ်း`;
    } else if (viewType === "monthly") {
      return `${carName} - ${format(
        selectedDate,
        "yyyy ခုနှစ်"
      )} လစဉ် ခွဲခြမ်း`;
    } else {
      return `${carName} - နှစ်စဉ် ခွဲခြမ်း`;
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">ခွဲခြမ်းချက်များ</h1>
        <div className="flex space-x-2">
          <select
            value={selectedCarId}
            onChange={(e) => setSelectedCarId(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">အားလုံး</option>
            {cars.map((car) => (
              <option key={car.id} value={car.id}>
                {car.name} ({car.driverName})
              </option>
            ))}
          </select>
          <button
            onClick={() => setViewType("daily")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewType === "daily"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            နေ့စဉ်
          </button>
          <button
            onClick={() => setViewType("monthly")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewType === "monthly"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            လစဉ်
          </button>
          <button
            onClick={() => setViewType("yearly")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              viewType === "yearly"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            နှစ်စဉ်
          </button>
        </div>
      </div>

      {/* Date Selector */}
      {viewType !== "yearly" && (
        <div className="mb-6 flex items-center space-x-4">
          <Calendar className="h-5 w-5 text-gray-500" />
          <input
            type={viewType === "daily" ? "month" : "number"}
            value={
              viewType === "daily"
                ? format(selectedDate, "yyyy-MM")
                : selectedDate.getFullYear()
            }
            onChange={(e) => {
              if (viewType === "daily") {
                const [year, month] = e.target.value.split("-");
                setSelectedDate(
                  new Date(parseInt(year), parseInt(month) - 1, 1)
                );
              } else {
                setSelectedDate(new Date(parseInt(e.target.value), 0, 1));
              }
            }}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Car-specific Insights */}
      {carInsights && (
        <div className="mb-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            {carInsights.carName} - အသေးစိတ် ခွဲခြမ်းချက်
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800 mb-2">
                ယာဉ်မောင်း
              </h3>
              <p className="text-lg font-semibold text-blue-900">
                {carInsights.driverName}
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-green-800 mb-2">
                စုစုပေါင်း ခရီးစဉ်
              </h3>
              <p className="text-lg font-semibold text-green-900">
                {carInsights.totalTrips}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-purple-800 mb-2">
                စုစုပေါင်း ခရီးသည်
              </h3>
              <p className="text-lg font-semibold text-purple-900">
                {carInsights.totalPassengers}
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-orange-800 mb-2">
                စုစုပေါင်း မိုင်ကိုင်း
              </h3>
              <p className="text-lg font-semibold text-orange-900">
                {carInsights.totalMileage}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-800 mb-2">
                ခရီးစဉ်တစ်ခုလျှင် ပျမ်းမျှ ဝင်ငွေ
              </h3>
              <p className="text-lg font-semibold text-green-600">
                {formatMMK(carInsights.avgIncomePerTrip)}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-800 mb-2">
                ခရီးစဉ်တစ်ခုလျှင် ပျမ်းမျှ ကုန်ကျစရိတ်
              </h3>
              <p className="text-lg font-semibold text-red-600">
                {formatMMK(carInsights.avgExpensePerTrip)}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-gray-800 mb-2">
                ခရီးစဉ်တစ်ခုလျှင် ပျမ်းမျှ အမြတ်
              </h3>
              <p
                className={`text-lg font-semibold ${
                  carInsights.avgProfitPerTrip >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {formatMMK(carInsights.avgProfitPerTrip)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                ဝင်ငွေ ခွဲခြမ်းချက်
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">လမ်းကြောင်း ဝင်ငွေ:</span>
                  <span className="font-medium text-green-600">
                    {formatMMK(carInsights.incomeBreakdown.route)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">ခရီးသည် ဝင်ငွေ:</span>
                  <span className="font-medium text-green-600">
                    {formatMMK(carInsights.incomeBreakdown.passenger)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">အခြား ဝင်ငွေ:</span>
                  <span className="font-medium text-green-600">
                    {formatMMK(carInsights.incomeBreakdown.other)}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                ကုန်ကျစရိတ် ခွဲခြမ်းချက်
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">လောင်စာဆီ:</span>
                  <span className="font-medium text-red-600">
                    {formatMMK(carInsights.expenseBreakdown.fuel)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">ယာဉ်မောင်း လခ:</span>
                  <span className="font-medium text-red-600">
                    {formatMMK(carInsights.expenseBreakdown.driver)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">ပြုပြင်ခြင်း:</span>
                  <span className="font-medium text-red-600">
                    {formatMMK(carInsights.expenseBreakdown.repair)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">ထိန်းသိမ်းခြင်း:</span>
                  <span className="font-medium text-red-600">
                    {formatMMK(carInsights.expenseBreakdown.maintenance)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">အခြား:</span>
                  <span className="font-medium text-red-600">
                    {formatMMK(carInsights.expenseBreakdown.other)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {carInsights.mostProfitableRoute && (
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                အမြတ်အများဆုံး လမ်းကြောင်း
              </h3>
              <p className="text-yellow-700">
                {carInsights.mostProfitableRoute.fromCity} →{" "}
                {carInsights.mostProfitableRoute.toCity} -
                <span className="font-semibold ml-2">
                  {formatMMK(carInsights.mostProfitableRoute.amount)}
                </span>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                စုစုပေါင်း ဝင်ငွေ
              </p>
              <p className="text-lg lg:text-xl font-semibold text-green-600 break-words leading-tight">
                {formatMMK(summary.totalIncome)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingDown className="h-8 w-8 text-red-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                စုစုပေါင်း ကုန်ကျစရိတ်
              </p>
              <p className="text-lg lg:text-xl font-semibold text-red-600 break-words leading-tight">
                {formatMMK(summary.totalExpense)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">
                စုစုပေါင်း အမြတ်
              </p>
              <p
                className={`text-lg lg:text-xl font-semibold break-words leading-tight ${
                  summary.profit >= 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {formatMMK(summary.profit)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {getViewTitle()}
        </h2>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>
        ) : analytics.length === 0 ? (
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">ခွဲခြမ်းရန် ဒေတာ မရှိပါ</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ကာလ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ဝင်ငွေ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ကုန်ကျစရိတ်
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    အမြတ်
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    အင်္ဂါရပ်များ
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {analytics.map((data, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatPeriod(data.period)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                      {formatMMK(data.income)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                      {formatMMK(data.expense)}
                    </td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                        data.profit >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {formatMMK(data.profit)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {data.transactions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
