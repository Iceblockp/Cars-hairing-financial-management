import { Car, Route, Income, Expense } from "../types";

const DB_NAME = "CarFinanceDB";
const DB_VERSION = 1;

class Database {
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Cars store
        if (!db.objectStoreNames.contains("cars")) {
          const carsStore = db.createObjectStore("cars", { keyPath: "id" });
          carsStore.createIndex("plateNumber", "plateNumber", { unique: true });
        }

        // Routes store
        if (!db.objectStoreNames.contains("routes")) {
          const routesStore = db.createObjectStore("routes", { keyPath: "id" });
          routesStore.createIndex("carId", "carId", { unique: false });
        }

        // Income store
        if (!db.objectStoreNames.contains("income")) {
          const incomeStore = db.createObjectStore("income", { keyPath: "id" });
          incomeStore.createIndex("carId", "carId", { unique: false });
          incomeStore.createIndex("date", "date", { unique: false });
        }

        // Expenses store
        if (!db.objectStoreNames.contains("expenses")) {
          const expensesStore = db.createObjectStore("expenses", {
            keyPath: "id",
          });
          expensesStore.createIndex("carId", "carId", { unique: false });
          expensesStore.createIndex("date", "date", { unique: false });
        }
      };
    });
  }

  async addCar(car: Car): Promise<void> {
    const transaction = this.db!.transaction(["cars"], "readwrite");
    const store = transaction.objectStore("cars");
    await store.add(car);
  }

  async getCars(): Promise<Car[]> {
    const transaction = this.db!.transaction(["cars"], "readonly");
    const store = transaction.objectStore("cars");
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async updateCar(car: Car): Promise<void> {
    const transaction = this.db!.transaction(["cars"], "readwrite");
    const store = transaction.objectStore("cars");
    return new Promise((resolve, reject) => {
      const request = store.put(car);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteCar(carId: string): Promise<void> {
    const transaction = this.db!.transaction(["cars"], "readwrite");
    const store = transaction.objectStore("cars");
    return new Promise((resolve, reject) => {
      const request = store.delete(carId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async addRoute(route: Route): Promise<void> {
    const transaction = this.db!.transaction(["routes"], "readwrite");
    const store = transaction.objectStore("routes");
    await store.add(route);
  }

  async getRoutesByCarId(carId: string): Promise<Route[]> {
    const transaction = this.db!.transaction(["routes"], "readonly");
    const store = transaction.objectStore("routes");
    const index = store.index("carId");
    return new Promise((resolve, reject) => {
      const request = index.getAll(carId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async addIncome(income: Income): Promise<void> {
    const transaction = this.db!.transaction(["income"], "readwrite");
    const store = transaction.objectStore("income");
    await store.add(income);
  }

  async updateIncome(income: Income): Promise<void> {
    const transaction = this.db!.transaction(["income"], "readwrite");
    const store = transaction.objectStore("income");
    return new Promise((resolve, reject) => {
      const request = store.put(income);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteIncome(incomeId: string): Promise<void> {
    const transaction = this.db!.transaction(["income"], "readwrite");
    const store = transaction.objectStore("income");
    return new Promise((resolve, reject) => {
      const request = store.delete(incomeId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async addExpense(expense: Expense): Promise<void> {
    const transaction = this.db!.transaction(["expenses"], "readwrite");
    const store = transaction.objectStore("expenses");
    await store.add(expense);
  }

  async updateExpense(expense: Expense): Promise<void> {
    const transaction = this.db!.transaction(["expenses"], "readwrite");
    const store = transaction.objectStore("expenses");
    return new Promise((resolve, reject) => {
      const request = store.put(expense);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteExpense(expenseId: string): Promise<void> {
    const transaction = this.db!.transaction(["expenses"], "readwrite");
    const store = transaction.objectStore("expenses");
    return new Promise((resolve, reject) => {
      const request = store.delete(expenseId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getIncomeByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<Income[]> {
    const transaction = this.db!.transaction(["income"], "readonly");
    const store = transaction.objectStore("income");
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const results = request.result.filter((income) => {
          const incomeDate = new Date(income.date);
          return incomeDate >= startDate && incomeDate <= endDate;
        });
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getExpensesByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<Expense[]> {
    const transaction = this.db!.transaction(["expenses"], "readonly");
    const store = transaction.objectStore("expenses");
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const results = request.result.filter((expense) => {
          const expenseDate = new Date(expense.date);
          return expenseDate >= startDate && expenseDate <= endDate;
        });
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getIncomeByCarId(carId: string): Promise<Income[]> {
    const transaction = this.db!.transaction(["income"], "readonly");
    const store = transaction.objectStore("income");
    const index = store.index("carId");
    return new Promise((resolve, reject) => {
      const request = index.getAll(carId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getExpensesByCarId(carId: string): Promise<Expense[]> {
    const transaction = this.db!.transaction(["expenses"], "readonly");
    const store = transaction.objectStore("expenses");
    const index = store.index("carId");
    return new Promise((resolve, reject) => {
      const request = index.getAll(carId);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getIncomeByCarIdAndDateRange(
    carId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Income[]> {
    const transaction = this.db!.transaction(["income"], "readonly");
    const store = transaction.objectStore("income");
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const results = request.result.filter((income) => {
          const incomeDate = new Date(income.date);
          return (
            income.carId === carId &&
            incomeDate >= startDate &&
            incomeDate <= endDate
          );
        });
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getExpensesByCarIdAndDateRange(
    carId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Expense[]> {
    const transaction = this.db!.transaction(["expenses"], "readonly");
    const store = transaction.objectStore("expenses");
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const results = request.result.filter((expense) => {
          const expenseDate = new Date(expense.date);
          return (
            expense.carId === carId &&
            expenseDate >= startDate &&
            expenseDate <= endDate
          );
        });
        resolve(results);
      };
      request.onerror = () => reject(request.error);
    });
  }
}

export const db = new Database();
