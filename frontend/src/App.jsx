import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Items from './pages/Items';
import ItemDetails from './pages/ItemDetails';
import ReportItem from './pages/ReportItem';
import ClaimItem from './pages/ClaimItem';
import MyClaims from './pages/MyClaims';
import FounderItems from './pages/FounderItems';
import FounderClaims from './pages/FounderClaims';
import AdminDashboard from './pages/admin/Dashboard';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/items" element={<Items />} />
          <Route path="/items/:id" element={<ItemDetails />} />
          <Route path="/report" element={<ProtectedRoute><ReportItem /></ProtectedRoute>} />
          <Route path="/items/:id/claim" element={<ProtectedRoute><ClaimItem /></ProtectedRoute>} />
          <Route path="/my-claims" element={<ProtectedRoute><MyClaims /></ProtectedRoute>} />
          <Route path="/founder/my-items" element={<ProtectedRoute><FounderItems /></ProtectedRoute>} />
          <Route path="/founder/claims" element={<ProtectedRoute><FounderClaims /></ProtectedRoute>} />
          <Route path="/admin/*" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}
