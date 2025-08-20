import React, { useState, useEffect } from "react";
import { Car } from "../types";
import { db } from "../utils/database";
import toast from "react-hot-toast";
import { Car as CarIcon, Plus, Edit2, Trash2 } from "lucide-react";

export const CarManagement: React.FC = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [carToDelete, setCarToDelete] = useState<Car | null>(null);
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

    const loadingToast = toast.loading("Adding Car...");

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
      toast.success("Car has been added successfully!", {
        id: loadingToast,
      });
    } catch (error) {
      console.error("Error adding car:", error);
      toast.error(
        " There is an error when adding car. May be duplicate plate number. ",
        { id: loadingToast }
      );
    }
  };

  const handleEditCar = (car: Car) => {
    setEditingCar(car);
    setNewCar({
      name: car.name,
      plateNumber: car.plateNumber,
      model: car.model,
      year: car.year,
      driverName: car.driverName,
      driverPhone: car.driverPhone || "",
    });
    setShowEditForm(true);
  };

  const handleUpdateCar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCar) return;

    const loadingToast = toast.loading("Editing Car...");

    try {
      const updatedCar: Car = {
        ...editingCar,
        ...newCar,
      };

      await db.updateCar(updatedCar);
      setCars(cars.map((car) => (car.id === editingCar.id ? updatedCar : car)));
      setNewCar({
        name: "",
        plateNumber: "",
        model: "",
        year: new Date().getFullYear(),
        driverName: "",
        driverPhone: "",
      });
      setShowEditForm(false);
      setEditingCar(null);
      toast.success("Car has been updated successfully!", {
        id: loadingToast,
      });
    } catch (error) {
      console.error("Error updating car:", error);
      toast.error(
        "There is an error when updaing car. May be duplicate plate number.",
        { id: loadingToast }
      );
    }
  };

  const handleDeleteClick = (car: Car) => {
    setCarToDelete(car);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!carToDelete) return;

    const loadingToast = toast.loading("Deleting Car...");

    try {
      await db.deleteCar(carToDelete.id);
      setCars(cars.filter((car) => car.id !== carToDelete.id));
      setShowDeleteConfirm(false);
      setCarToDelete(null);
      toast.success("Car has been deleted successfully!", {
        id: loadingToast,
      });
    } catch (error) {
      console.error("Error deleting car:", error);
      toast.error("There is an error when deleting car.", {
        id: loadingToast,
      });
    }
  };

  const resetForm = () => {
    setNewCar({
      name: "",
      plateNumber: "",
      model: "",
      year: new Date().getFullYear(),
      driverName: "",
      driverPhone: "",
    });
    setEditingCar(null);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Cars Management</h1>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Add New Car</span>
        </button>
      </div>

      {/* Add Car Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <h2 className="text-xl font-semibold mb-4">Add New Car</h2>
            <form onSubmit={handleAddCar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Car Name
                </label>
                <input
                  type="text"
                  required
                  value={newCar.name}
                  onChange={(e) =>
                    setNewCar({ ...newCar, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: car-၁"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plate Number
                </label>
                <input
                  type="text"
                  required
                  value={newCar.plateNumber}
                  onChange={(e) =>
                    setNewCar({ ...newCar, plateNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: 1A-1234"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model
                </label>
                <input
                  type="text"
                  required
                  value={newCar.model}
                  onChange={(e) =>
                    setNewCar({ ...newCar, model: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: Toyota Hiace"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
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
                  Driver Name
                </label>
                <input
                  type="text"
                  required
                  value={newCar.driverName}
                  onChange={(e) =>
                    setNewCar({ ...newCar, driverName: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: Mg Mg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Driver Phone (optional)
                </label>
                <input
                  type="tel"
                  value={newCar.driverPhone}
                  onChange={(e) =>
                    setNewCar({ ...newCar, driverPhone: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: 09123456789"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md transition-colors"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Car Form */}
      {showEditForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <h2 className="text-xl font-semibold mb-4">Edit Car</h2>
            <form onSubmit={handleUpdateCar} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Car Name
                </label>
                <input
                  type="text"
                  required
                  value={newCar.name}
                  onChange={(e) =>
                    setNewCar({ ...newCar, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: Car-၁"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plate Number
                </label>
                <input
                  type="text"
                  required
                  value={newCar.plateNumber}
                  onChange={(e) =>
                    setNewCar({ ...newCar, plateNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: 1A-1234"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Modal
                </label>
                <input
                  type="text"
                  required
                  value={newCar.model}
                  onChange={(e) =>
                    setNewCar({ ...newCar, model: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: Toyota Hiace"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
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
                  Driver Name
                </label>
                <input
                  type="text"
                  required
                  value={newCar.driverName}
                  onChange={(e) =>
                    setNewCar({ ...newCar, driverName: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: Mg Mg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Driver Phone (optional)
                </label>
                <input
                  type="tel"
                  value={newCar.driverPhone}
                  onChange={(e) =>
                    setNewCar({ ...newCar, driverPhone: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="eg: 09123456789"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-md transition-colors"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEditForm(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && carToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-red-600">
              Confirm Delete
            </h2>
            <div className="mb-6">
              <p className="text-gray-700 mb-2">
                Are you sure to delete this car?
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="font-semibold text-gray-900">
                  {carToDelete.name}
                </p>
                <p className="text-sm text-gray-600">
                  Plate Number: {carToDelete.plateNumber}
                </p>
                <p className="text-sm text-gray-600">
                  Driver: {carToDelete.driverName}
                </p>
              </div>
              <p className="text-red-600 text-sm mt-3 font-medium">
                ⚠️ Can not reverse this action. Income and Expense data related
                to this car will be deleted.
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleConfirmDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-md transition-colors font-medium"
              >
                Delete
              </button>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setCarToDelete(null);
                }}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-md transition-colors"
              >
                Cancel
              </button>
            </div>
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
                <button
                  onClick={() => handleEditCar(car)}
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  title="Update"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDeleteClick(car)}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  title="Cancel"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Model:</span>
                <span className="font-medium">{car.model}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Year:</span>
                <span className="font-medium">{car.year}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Driver:</span>
                <span className="font-medium">{car.driverName}</span>
              </div>
              {car.driverPhone && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Driver Phone:</span>
                  <span className="font-medium">{car.driverPhone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Created Date:</span>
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
            There is no car yet.
          </h3>
          <p className="text-gray-500 mb-4">
            Add your first car to start management.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Add New Car
          </button>
        </div>
      )}
    </div>
  );
};
