export interface Car {
  id: string;
  name: string;
  plateNumber: string;
  model: string;
  year: number;
  driverName: string;
  driverPhone?: string;
  createdAt: Date;
}

export interface Route {
  id: string;
  carId: string;
  fromCity: string;
  toCity: string;
  distance: number;
  baseRate: number;
  createdAt: Date;
}

export interface Income {
  id: string;
  carId: string;
  routeId?: string;
  type: 'route' | 'passenger' | 'other';
  amount: number;
  description: string;
  date: Date;
  fromCity?: string;
  toCity?: string;
  passengerCount?: number;
}

export interface Expense {
  id: string;
  carId: string;
  type: 'fuel' | 'driver' | 'repair' | 'maintenance' | 'other';
  amount: number;
  description: string;
  date: Date;
  mileage?: number;
}

export interface DailyAnalytics {
  date: string;
  totalIncome: number;
  totalExpense: number;
  profit: number;
  carsActive: number;
}

export interface CarAnalytics {
  carId: string;
  carName: string;
  driverName: string;
  totalIncome: number;
  totalExpense: number;
  profit: number;
  tripCount: number;
  avgIncomePerTrip: number;
  avgExpensePerTrip: number;
  fuelExpense: number;
  driverExpense: number;
  repairExpense: number;
  maintenanceExpense: number;
  routeIncome: number;
  passengerIncome: number;
  otherIncome: number;
  totalDistance: number;
  avgProfitPerTrip: number;
}