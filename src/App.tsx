import React, { useState, useEffect } from "react";
import { db } from "./utils/database";
import { Dashboard } from "./components/Dashboard";
import { CarManagement } from "./components/CarManagement";
import { IncomeEntry } from "./components/IncomeEntry";
import { ExpenseEntry } from "./components/ExpenseEntry";
import { Analytics } from "./components/Analytics";
import {
  Home,
  Car,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Menu,
  X,
} from "lucide-react";

function App() {
  const [currentSection, setCurrentSection] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dbInitialized, setDbInitialized] = useState(false);

  useEffect(() => {
    initializeDatabase();
  }, []);

  const initializeDatabase = async () => {
    try {
      await db.init();
      setDbInitialized(true);
    } catch (error) {
      console.error("Failed to initialize database:", error);
      alert("Database initialization failed. Please refresh the page.");
    }
  };

  const navItems = [
    { id: "dashboard", name: "Dashboard", icon: Home },
    { id: "cars", name: "Cars", icon: Car },
    { id: "income", name: "Incomes", icon: TrendingUp },
    { id: "expenses", name: "Expenses", icon: TrendingDown },
    { id: "analytics", name: "Analytics", icon: BarChart3 },
  ];

  const renderCurrentSection = () => {
    switch (currentSection) {
      case "dashboard":
        return <Dashboard onNavigate={setCurrentSection} />;
      case "cars":
        return <CarManagement />;
      case "income":
        return <IncomeEntry />;
      case "expenses":
        return <ExpenseEntry />;
      case "analytics":
        return <Analytics />;
      default:
        return <Dashboard onNavigate={setCurrentSection} />;
    }
  };

  if (!dbInitialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900">Loading...</h2>
          <p className="text-gray-600 mt-2">starting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white p-2 rounded-md shadow-md"
        >
          {sidebarOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex-shrink-0 px-6 py-8">
            <h1 className="text-xl font-bold text-gray-900">
              Financial Management
            </h1>
            <p className="text-sm text-gray-600 mt-1">Myanmar</p>
          </div>

          <nav className="flex-1 px-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentSection(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                    currentSection === item.id
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </button>
              );
            })}
          </nav>

          <div className="flex-shrink-0 px-6 py-4 border-t border-gray-200">
            <div className="text-xs text-gray-500">
              Car Investing
              <br />
              Management v1.0
            </div>
          </div>
        </div>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="lg:pl-64">
        <main className="min-h-screen">{renderCurrentSection()}</main>
      </div>
    </div>
  );
}

export default App;
