import React, { useState, useEffect } from 'react';
import { Car, Income, Route } from '../types';
import { db } from '../utils/database';
import { formatMMK } from '../utils/currency';
import { Plus, MapPin, Users, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

export const IncomeEntry: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [recentIncome, setRecentIncome] = useState<Income[]>([]);
  const [showIncomeForm, setShowIncomeForm] = useState(false);
  const [newIncome, setNewIncome] = useState({
    carId: '',
    type: 'route' as 'route' | 'passenger' | 'other',
    amount: 0,
    description: '',
    fromCity: '',
    toCity: '',
    passengerCount: 0,
    date: format(new Date(), 'yyyy-MM-dd')
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const carsData = await db.getCars();
      setCars(carsData);
      
      // Load recent income (last 10 entries)
      const today = new Date();
      const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
      const incomeData = await db.getIncomeByDateRange(thirtyDaysAgo, today);
      setRecentIncome(incomeData.slice(-10).reverse());
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleCarChange = async (carId: string) => {
    setNewIncome({ ...newIncome, carId });
    try {
      const carRoutes = await db.getRoutesByCarId(carId);
      setRoutes(carRoutes);
    } catch (error) {
      console.error('Error loading routes:', error);
    }
  };

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const income: Income = {
        id: Date.now().toString(),
        carId: newIncome.carId,
        type: newIncome.type,
        amount: newIncome.amount,
        description: newIncome.description,
        fromCity: newIncome.fromCity || undefined,
        toCity: newIncome.toCity || undefined,
        passengerCount: newIncome.passengerCount || undefined,
        date: new Date(newIncome.date)
      };
      
      await db.addIncome(income);
      setRecentIncome([income, ...recentIncome.slice(0, 9)]);
      setNewIncome({
        carId: '',
        type: 'route',
        amount: 0,
        description: '',
        fromCity: '',
        toCity: '',
        passengerCount: 0,
        date: format(new Date(), 'yyyy-MM-dd')
      });
      setShowIncomeForm(false);
      alert('ဝင်ငွေ အောင်မြင်စွာ ထည့်သွင်းပြီးပါပြီ');
    } catch (error) {
      console.error('Error adding income:', error);
      alert('ဝင်ငွေထည့်သွင်းရာတွင် အမှားအယွင်းရှိပါသည်');
    }
  };

  const getCarName = (carId: string) => {
    const car = cars.find(c => c.id === carId);
    return car ? car.name : 'Unknown Car';
  };

  const getIncomeTypeText = (type: string) => {
    switch (type) {
      case 'route': return 'လမ်းကြောင်း';
      case 'passenger': return 'ခရီးသည်';
      case 'other': return 'အခြား';
      default: return type;
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">ဝင်ငွေ ထည့်သွင်းမှု</h1>
        <button
          onClick={() => setShowIncomeForm(true)}
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>ဝင်ငွေ ထည့်သွင်း</span>
        </button>
      </div>

      {/* Income Form Modal */}
      {showIncomeForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-4">ဝင်ငွေအသစ် ထည့်သွင်းရန်</h2>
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
                  onChange={(e) => setNewIncome({ ...newIncome, type: e.target.value as 'route' | 'passenger' | 'other' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="route">လမ်းကြောင်း ဝင်ငွေ</option>
                  <option value="passenger">ခရီးသည် ဝင်ငွေ</option>
                  <option value="other">အခြား ဝင်ငွေ</option>
                </select>
              </div>

              {(newIncome.type === 'route' || newIncome.type === 'passenger') && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      မှ (မြို့)
                    </label>
                    <input
                      type="text"
                      required
                      value={newIncome.fromCity}
                      onChange={(e) => setNewIncome({ ...newIncome, fromCity: e.target.value })}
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
                      onChange={(e) => setNewIncome({ ...newIncome, toCity: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="ဥပမာ: မန္တလေး"
                    />
                  </div>
                </>
              )}

              {newIncome.type === 'passenger' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ခရီးသည် အရေအတွက်
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newIncome.passengerCount}
                    onChange={(e) => setNewIncome({ ...newIncome, passengerCount: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="ခရီးသည် အရေအတွက်"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ငွေပမာণ (ကျပ်)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newIncome.amount}
                  onChange={(e) => setNewIncome({ ...newIncome, amount: parseInt(e.target.value) || 0 })}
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
                  onChange={(e) => setNewIncome({ ...newIncome, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  မှတ်ချက်
                </label>
                <textarea
                  value={newIncome.description}
                  onChange={(e) => setNewIncome({ ...newIncome, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  rows={3}
                  placeholder="အပိုမှတ်ချက်များ..."
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-md transition-colors"
                >
                  သိမ်းဆည်းမည်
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

      {/* Recent Income List */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">နောက်ဆုံး ဝင်ငွေများ</h2>
        </div>

        {recentIncome.length === 0 ? (
          <div className="text-center py-12">
            <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">ဝင်ငွေ မရှိသေးပါ</h3>
            <p className="text-gray-500 mb-4">သင်၏ ပထမဆုံး ဝင်ငွေကို ထည့်သွင်းပါ</p>
            <button
              onClick={() => setShowIncomeForm(true)}
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              ဝင်ငွေ ထည့်သွင်းရန်
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {recentIncome.map((income) => (
              <div key={income.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      {income.type === 'route' ? (
                        <MapPin className="h-5 w-5 text-green-600" />
                      ) : income.type === 'passenger' ? (
                        <Users className="h-5 w-5 text-green-600" />
                      ) : (
                        <DollarSign className="h-5 w-5 text-green-600" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">{getCarName(income.carId)}</span>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-500">{getIncomeTypeText(income.type)}</span>
                      </div>
                      {income.fromCity && income.toCity && (
                        <p className="text-sm text-gray-600">
                          {income.fromCity} → {income.toCity}
                          {income.passengerCount && ` (${income.passengerCount} ယောက်)`}
                        </p>
                      )}
                      {income.description && (
                        <p className="text-sm text-gray-600">{income.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-green-600">
                      {formatMMK(income.amount)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(income.date), 'MMM dd, yyyy')}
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