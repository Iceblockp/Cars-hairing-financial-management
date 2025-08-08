import React, { useState, useEffect } from "react";
import { Car } from "../types";
import { db } from "../utils/database";
import toast from "react-hot-toast";
import { Car as CarIcon, Plus, Edit2, Trash2 } from "lucide-react";

export const CarManagement: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCar, setNewCar] = useState({
    name: "",
    plateNumber: "",
    model: "",
    year: new Date().getFullYear(),
    driverName: "",
    driverPhone: "",
  });

  useEffect(() => {
    loadCars();
  }, []);

  const loadCars = async () => {
    try {
      const carsData = await db.getCars();
      setCars(carsData);
    } catch (error) {
      console.error("Error loading cars:", error);
    }
  };

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();

    const loadingToast = toast.loading("ကား သိမ်းနေသည်...");

    try {
      const car: Car = {
        id: Date.now().toString(),
        ...newCar,
        createdAt: new Date(),
      };

      await db.addCar(car);
      setCars([...cars, car]);
      setNewCar({
        name: "",
        plateNumber: "",
        model: "",
        year: new Date().getFullYear(),
        driverName: "",
        driverPhone: "",
      });
      setShowAddForm(false);
      toast.success("ကား အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ", {
        id: loadingToast,
      });
    } catch (error) {
      console.error("Error adding car:", error);
      toast.error(
        "ကားထည့်သွင်းရာတွင် အမှားအယွင်းရှိပါသည်။ နံပါတ်ပြားသည် ထပ်ခါတူနေနိုင်ပါသည်။",
        { id: loadingToast }
      );
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          ကားများ စီမံခန့်ခွဲမှု
        </h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>ကားအသစ် ထည့်သွင်း</span>
        </button>
      </div>

      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <h2 className="text-xl font-semibold mb-4">ကားအသစ် ထည့်သွင်းရန်</h2>
            <form onSubmit={handleAddCar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ကားအမည်
                </label>
                <input
                  type="text"
                  required
                  value={newCar.name}
                  onChange={(e) =>
                    setNewCar({ ...newCar, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ဥပမာ: ကား-၁"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  နံပါတ်ပြား
                </label>
                <input
                  type="text"
                  required
                  value={newCar.plateNumber}
                  onChange={(e) =>
                    setNewCar({ ...newCar, plateNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ဥပမာ: 1A-1234"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ကားအမျိုးအစား
                </label>
                <input
                  type="text"
                  required
                  value={newCar.model}
                  onChange={(e) =>
                    setNewCar({ ...newCar, model: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ဥပမာ: Toyota Hiace"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ထုတ်လုပ်သည့်နှစ်
                </label>
                <input
                  type="number"
                  required
                  min="1990"
                  max="2025"
                  value={newCar.year}
                  onChange={(e) =>
                    setNewCar({ ...newCar, year: parseInt(e.target.value) })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ယာဉ်မောင်းအမည်
                </label>
                <input
                  type="text"
                  required
                  value={newCar.driverName}
                  onChange={(e) =>
                    setNewCar({ ...newCar, driverName: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ဥပမာ: မောင်မောင်"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ယာဉ်မောင်း ဖုန်းနံပါတ် (ရွေးချယ်နိုင်သည်)
                </label>
                <input
                  type="tel"
                  value={newCar.driverPhone}
                  onChange={(e) =>
                    setNewCar({ ...newCar, driverPhone: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="ဥပမာ: 09123456789"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md transition-colors"
                >
                  သိမ်းဆည်းမည်
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
                >
                  ပိတ်ရန်
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.map((car) => (
          <div
            key={car.id}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <CarIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {car.name}
                  </h3>
                  <p className="text-sm text-gray-500">{car.plateNumber}</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                  <Edit2 className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">အမျိုးအစား:</span>
                <span className="font-medium">{car.model}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ထုတ်လုပ်သည့်နှစ်:</span>
                <span className="font-medium">{car.year}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">ယာဉ်မောင်း:</span>
                <span className="font-medium">{car.driverName}</span>
              </div>
              {car.driverPhone && (
                <div className="flex justify-between">
                  <span className="text-gray-600">ဖုန်းနံပါတ်:</span>
                  <span className="font-medium">{car.driverPhone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">ထည့်သွင်းသည့်ရက်:</span>
                <span className="font-medium">
                  {new Date(car.createdAt).toLocaleDateString("my-MM")}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cars.length === 0 && (
        <div className="text-center py-12">
          <CarIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            ကားများ မရှိသေးပါ
          </h3>
          <p className="text-gray-500 mb-4">
            သင်၏ ကားလုပ်ငန်း စတင်ရန် ပထမဆုံး ကားထည့်သွင်းပါ
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
          >
            ကားအသစ် ထည့်သွင်းရန်
          </button>
        </div>
      )}
    </div>
  );
};
