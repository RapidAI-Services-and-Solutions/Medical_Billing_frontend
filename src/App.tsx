import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useStore } from "./store/useStore";
import { Login } from "./components/Login";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { POS } from "./pages/POS";
import { Inventory } from "./pages/Inventory";
import { Customers } from "./pages/Customers";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import { AnalyticsPage } from "./pages/Analytics";

function App() {
  const { isAuthenticated, currentUser, checkAuth } = useStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      {!isAuthenticated ? (
        <Login />
      ) : (
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {currentUser?.role === "admin" && (
              <>
                <Route path="/inventory" element={<Inventory />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/settings" element={<Settings />} />
              </>
            )}
            {currentUser?.role === "cashier" && (
              <Route path="/pos" element={<POS />} />
            )}
            <Route path="/reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      )}
    </Router>
  );
}

export default App;
