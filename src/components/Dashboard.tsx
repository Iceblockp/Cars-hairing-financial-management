import React, { useState, useEffect } from "react";
import { Car, DailyAnalytics, CarAnalytics } from "../types";
import { db } from "../utils/database";
import { formatMMK } from "../utils/currency";
import {
  Car as CarIcon,
  TrendingUp,
  TrendingDown,
  DollarSign,
  BarChart3,
} from "lucide-react";
import {
  format,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
} from "date-fns";

interface DashboardProps {
  onNavigate: (section: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [todayAnalytics, setTodayAnalytics] = useState<DailyAnalytics | null>(
    null
  );
  const [monthAnalytics, setMonthAnalytics] = useState<DailyAnalytics | null>(
    null
  );
  const [carAnalytics, setCarAnalytics] = useState<CarAnalytics[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const carsData = await db.getCars();
      setCars(carsData);

      // Today's analytics
      const today = new Date();
      const todayStart = startOfDay(today);
      const todayEnd = endOfDay(today);

      const todayIncome = await db.getIncomeByDateRange(todayStart, todayEnd);
      const todayExpenses = await db.getExpensesByDateRange(
        todayStart,
        todayEnd
      );

      const todayTotalIncome = todayIncome.reduce(
        (sum, income) => sum + income.amount,
        0
      );
      const todayTotalExpense = todayExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
      );

      setTodayAnalytics({
        date: format(today, "yyyy-MM-dd"),
        totalIncome: todayTotalIncome,
        totalExpense: todayTotalExpense,
        profit: todayTotalIncome - todayTotalExpense,
        carsActive: new Set(todayIncome.map((i) => i.carId)).size,
      });

      // This month's analytics
      const monthStart = startOfMonth(today);
      const monthEnd = endOfMonth(today);

      const monthIncome = await db.getIncomeByDateRange(monthStart, monthEnd);
      const monthExpenses = await db.getExpensesByDateRange(
        monthStart,
        monthEnd
      );

      const monthTotalIncome = monthIncome.reduce(
        (sum, income) => sum + income.amount,
        0
      );
      const monthTotalExpense = monthExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
      );

      setMonthAnalytics({
        date: format(today, "yyyy-MM"),
        totalIncome: monthTotalIncome,
        totalExpense: monthTotalExpense,
        profit: monthTotalIncome - monthTotalExpense,
        carsActive: new Set(monthIncome.map((i) => i.carId)).size,
      });

      // Car analytics
      const carAnalyticsData: CarAnalytics[] = [];
      for (const car of carsData) {
        const carIncome = monthIncome.filter(
          (income) => income.carId === car.id
        );
        const carExpenses = monthExpenses.filter(
          (expense) => expense.carId === car.id
        );

        const totalIncome = carIncome.reduce(
          (sum, income) => sum + income.amount,
          0
        );
        const totalExpense = carExpenses.reduce(
          (sum, expense) => sum + expense.amount,
          0
        );

        const routeIncome = carIncome
          .filter((i) => i.type === "route")
          .reduce((sum, i) => sum + i.amount, 0);
        const passengerIncome = carIncome
          .filter((i) => i.type === "passenger")
          .reduce((sum, i) => sum + i.amount, 0);
        const otherIncome = carIncome
          .filter((i) => i.type === "other")
          .reduce((sum, i) => sum + i.amount, 0);

        const fuelExpense = carExpenses
          .filter((e) => e.type === "fuel")
          .reduce((sum, e) => sum + e.amount, 0);
        const driverExpense = carExpenses
          .filter((e) => e.type === "driver")
          .reduce((sum, e) => sum + e.amount, 0);
        const repairExpense = carExpenses
          .filter((e) => e.type === "repair")
          .reduce((sum, e) => sum + e.amount, 0);
        const maintenanceExpense = carExpenses
          .filter((e) => e.type === "maintenance")
          .reduce((sum, e) => sum + e.amount, 0);

        const tripCount = carIncome.filter((i) => i.type === "route").length;

        carAnalyticsData.push({
          carId: car.id,
          carName: car.name,
          driverName: car.driverName,
          totalIncome,
          totalExpense,
          profit: totalIncome - totalExpense,
          tripCount,
          avgIncomePerTrip: tripCount > 0 ? totalIncome / tripCount : 0,
          avgExpensePerTrip: tripCount > 0 ? totalExpense / tripCount : 0,
          avgProfitPerTrip:
            tripCount > 0 ? (totalIncome - totalExpense) / tripCount : 0,
          fuelExpense,
          driverExpense,
          repairExpense,
          maintenanceExpense,
          routeIncome,
          passengerIncome,
          otherIncome,
          totalDistance: carIncome.reduce(
            (sum, i) => sum + (i.fromCity && i.toCity ? 1 : 0),
            0
          ),
        });
      }

      setCarAnalytics(carAnalyticsData);
      setLoading(false);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">
          Car investing financial management
        </h1>
        <div className="text-sm text-gray-500">
          {format(new Date(), "yyyy  MMMM  dd ")}
        </div>
      </div>

      {/* Today's Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
        <div className="bg-white rounded-lg shadow-md p-4 lg:p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-6 w-6 lg:h-8 lg:w-8 text-green-500" />
            </div>
            <div className="ml-3 lg:ml-4 min-w-0 flex-1">
              <p className="text-xs lg:text-sm font-medium text-gray-500 mb-1">
                Today Income
              </p>
              <p className="text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-900 break-words leading-tight">
                {formatMMK(todayAnalytics?.totalIncome || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 lg:p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingDown className="h-6 w-6 lg:h-8 lg:w-8 text-red-500" />
            </div>
            <div className="ml-3 lg:ml-4 min-w-0 flex-1">
              <p className="text-xs lg:text-sm font-medium text-gray-500 mb-1">
                Today Expense
              </p>
              <p className="text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-900 break-words leading-tight">
                {formatMMK(todayAnalytics?.totalExpense || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 lg:p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <DollarSign className="h-6 w-6 lg:h-8 lg:w-8 text-blue-500" />
            </div>
            <div className="ml-3 lg:ml-4 min-w-0 flex-1">
              <p className="text-xs lg:text-sm font-medium text-gray-500 mb-1">
                Today Profit
              </p>
              <p
                className={`text-sm md:text-base lg:text-lg xl:text-xl font-semibold break-words leading-tight ${
                  (todayAnalytics?.profit || 0) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {formatMMK(todayAnalytics?.profit || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 lg:p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CarIcon className="h-6 w-6 lg:h-8 lg:w-8 text-purple-500" />
            </div>
            <div className="ml-3 lg:ml-4 min-w-0 flex-1">
              <p className="text-xs lg:text-sm font-medium text-gray-500 mb-1">
                Active cars
              </p>
              <p className="text-sm md:text-base lg:text-lg xl:text-xl font-semibold text-gray-900">
                {todayAnalytics?.carsActive || 0} / {cars.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Summary */}
      <div className="bg-white rounded-lg shadow-md p-4 lg:p-6">
        <h2 className="text-lg lg:text-xl font-semibold text-gray-900 mb-4">
          This Month Analytics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
          <div className="text-center p-3 lg:p-4 bg-green-50 rounded-lg">
            <p className="text-xs lg:text-sm text-gray-600 mb-2">
              Total Income
            </p>
            <p className="text-sm md:text-base lg:text-lg xl:text-xl font-bold text-green-600 break-words leading-tight">
              {formatMMK(monthAnalytics?.totalIncome || 0)}
            </p>
          </div>
          <div className="text-center p-3 lg:p-4 bg-red-50 rounded-lg">
            <p className="text-xs lg:text-sm text-gray-600 mb-2">
              Total Expense
            </p>
            <p className="text-sm md:text-base lg:text-lg xl:text-xl font-bold text-red-600 break-words leading-tight">
              {formatMMK(monthAnalytics?.totalExpense || 0)}
            </p>
          </div>
          <div className="text-center p-3 lg:p-4 bg-blue-50 rounded-lg">
            <p className="text-xs lg:text-sm text-gray-600 mb-2">
              Total profit
            </p>
            <p
              className={`text-sm md:text-base lg:text-lg xl:text-xl font-bold break-words leading-tight ${
                (monthAnalytics?.profit || 0) >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {formatMMK(monthAnalytics?.profit || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Car Performance */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Car Performance
          </h2>
          <button
            onClick={() => onNavigate("cars")}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All
          </button>
        </div>

        {carAnalytics.length === 0 ? (
          <div className="text-center py-8">
            <CarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Add cars</p>
            <button
              onClick={() => onNavigate("cars")}
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Add Car
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Car Name
                  </th>
                  <th className="px-3 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-3 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Income
                  </th>
                  <th className="px-3 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Expense
                  </th>
                  <th className="px-3 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Profit
                  </th>
                  <th className="px-3 lg:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trips
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {carAnalytics.map((analytics) => (
                  <tr key={analytics.carId} className="hover:bg-gray-50">
                    <td className="px-3 lg:px-6 py-4 text-sm font-medium text-gray-900">
                      <div
                        className="truncate max-w-[120px] lg:max-w-none"
                        title={analytics.carName}
                      >
                        {analytics.carName}
                      </div>
                    </td>
                    <td className="px-3 lg:px-6 py-4 text-sm text-gray-600">
                      <div
                        className="truncate max-w-[100px] lg:max-w-none"
                        title={analytics.driverName}
                      >
                        {analytics.driverName}
                      </div>
                    </td>
                    <td className="px-3 lg:px-6 py-4 text-xs lg:text-sm text-green-600">
                      <div className="break-words leading-tight">
                        {formatMMK(analytics.totalIncome)}
                      </div>
                    </td>
                    <td className="px-3 lg:px-6 py-4 text-xs lg:text-sm text-red-600">
                      <div className="break-words leading-tight">
                        {formatMMK(analytics.totalExpense)}
                      </div>
                    </td>
                    <td
                      className={`px-3 lg:px-6 py-4 text-xs lg:text-sm font-medium ${
                        analytics.profit >= 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      <div className="break-words leading-tight">
                        {formatMMK(analytics.profit)}
                      </div>
                    </td>
                    <td className="px-3 lg:px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {analytics.tripCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <button
          onClick={() => onNavigate("income")}
          className="bg-green-500 hover:bg-green-600 text-white p-4 lg:p-6 rounded-lg shadow-md transition-colors text-center"
        >
          <TrendingUp className="h-6 w-6 lg:h-8 lg:w-8 mx-auto mb-2" />
          <h3 className="text-base lg:text-lg font-semibold mb-1">
            Add Income
          </h3>
          <p className="text-xs lg:text-sm opacity-90">
            Trip and Passenger Income
          </p>
        </button>

        <button
          onClick={() => onNavigate("expenses")}
          className="bg-red-500 hover:bg-red-600 text-white p-4 lg:p-6 rounded-lg shadow-md transition-colors text-center"
        >
          <TrendingDown className="h-6 w-6 lg:h-8 lg:w-8 mx-auto mb-2" />
          <h3 className="text-base lg:text-lg font-semibold mb-1">
            Add Expense
          </h3>
          <p className="text-xs lg:text-sm opacity-90">
            Fuel, Driver, Repair expenses
          </p>
        </button>

        <button
          onClick={() => onNavigate("analytics")}
          className="bg-blue-500 hover:bg-blue-600 text-white p-4 lg:p-6 rounded-lg shadow-md transition-colors text-center sm:col-span-2 lg:col-span-1"
        >
          <BarChart3 className="h-6 w-6 lg:h-8 lg:w-8 mx-auto mb-2" />
          <h3 className="text-base lg:text-lg font-semibold mb-1">
            Complete Analytics
          </h3>
          <p className="text-xs lg:text-sm opacity-90">
            daily, monthly, yearly analytics
          </p>
        </button>
      </div>
    </div>
  );
};
