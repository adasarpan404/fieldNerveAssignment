import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import VendorDetailPage from "./pages/VendorDetailPage";
import VendorsPage from "./pages/VendorsPage";
import WorkReqDetailPage from "./pages/WorkReqDetailPage";
import WorkReqsPage from "./pages/WorkReqsPage";
import Button from "./components/Button";

function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">FN</div>
          <div>
            <h1>Field Nerve</h1>
            <p>Vendor & Work Management</p>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Dashboard
          </NavLink>
          <NavLink to="/vendors" className={({ isActive }) => (isActive ? "active" : "")}>
            Vendors
          </NavLink>
          <NavLink
            to="/work-requirements"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            Work Requirements
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
          )}
          <Button variant="ghost" onClick={logout} className="logout-btn">
            Sign out
          </Button>
        </div>
      </aside>

      <main className="main">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/vendors" element={<VendorsPage />} />
          <Route path="/vendors/:id" element={<VendorDetailPage />} />
          <Route path="/work-requirements" element={<WorkReqsPage />} />
          <Route path="/work-requirements/:id" element={<WorkReqDetailPage />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;