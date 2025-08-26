import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  FileText,
  Settings,
  Building2,
  LogOut,
  BarChart3,
} from "lucide-react";
import { useStore } from "../store/useStore";

export const Sidebar: React.FC = () => {
  const { currentUser, logout } = useStore();
  const location = useLocation();

  const adminRoutes = [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/inventory", icon: Package, label: "Inventory" },
    { path: "/customers", icon: Users, label: "Customers" },
    { path: "/analytics", icon: BarChart3, label: "Analytics" },
    { path: "/reports", icon: FileText, label: "Reports" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  const cashierRoutes = [
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/pos", icon: ShoppingCart, label: "POS" },
    { path: "/reports", icon: FileText, label: "Sales History" },
  ];

  const routes = currentUser?.role === "admin" ? adminRoutes : cashierRoutes;

  return (
    <div className="w-64 bg-white dark:bg-gray-800 shadow-lg">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <Building2 className="h-8 w-8 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">
            MedCare
          </h1>
        </div>
      </div>

      <nav className="mt-8">
        <div className="px-4 space-y-2">
          {routes.map((route) => {
            const Icon = route.icon;
            return (
              <NavLink
                key={route.path}
                to={route.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                <span className="font-medium">{route.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <div className="absolute bottom-0 w-64 p-4 border-t dark:border-gray-700">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white font-medium text-sm">
              {currentUser?.name.charAt(0)}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800 dark:text-white">
              {currentUser?.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
              {currentUser?.role}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center space-x-2 w-full px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
};
