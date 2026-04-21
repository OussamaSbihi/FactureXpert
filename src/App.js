import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";

import Dashboard from "./pages/admin/Dashboard";
import AdminInvoices from "./pages/admin/AdminInvoices";
import CreateUser from "./pages/admin/CreateUser";
import Categories from "./pages/admin/Categories";
import Articles from "./pages/admin/Articles";
import Statistics from "./pages/admin/Statistics";

import AgentDashboard from "./pages/agent/AgentDashboard";
import InvoiceList from "./pages/agent/InvoiceList";
import Clients from "./pages/agent/Clients";
import Invoice from "./pages/agent/Invoice";
import DownloadInvoice from "./pages/DownloadInvoice";

import AgentRoute from "./routes/AgentRoute";
import AdminRoute from "./routes/AdminRoute";

function App() {
  return (
    <Router>
      <Routes>

        {/* PUBLIC */}
        <Route path="/" element={<Login />} />
        

        {/* ================= ADMIN ================= */}

        <Route
          path="/admin/dashboard"
          element={
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/invoices"
          element={
            <AdminRoute>
              <AdminInvoices />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/create-user"
          element={
            <AdminRoute>
              <CreateUser />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/articles"
          element={
            <AdminRoute>
              <Articles />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/categories"
          element={
            <AdminRoute>
              <Categories />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/statistics"
          element={
            <AdminRoute>
              <Statistics />
            </AdminRoute>
          }
        />

        {/* OPTIONAL: redirect /admin → dashboard */}
        <Route
          path="/admin"
          element={<Navigate to="/admin/dashboard" />}
        />

        {/* ================= AGENT ================= */}

        <Route
          path="/agent"
          element={
            <AgentRoute>
              <AgentDashboard />
            </AgentRoute>
          }
        />

        <Route
          path="/agent/invoice"
          element={
            <AgentRoute>
              <Invoice />
            </AgentRoute>
          }
        />

        <Route
          path="/agent/invoices"
          element={
            <AgentRoute>
              <InvoiceList />
            </AgentRoute>
          }
        />

        <Route
          path="/agent/clients"
          element={
            <AgentRoute>
              <Clients />
            </AgentRoute>
          }
        />

        <Route path="/download/:downloadId" element={<DownloadInvoice />} />

      </Routes>
    </Router>
  );
}

export default App; 