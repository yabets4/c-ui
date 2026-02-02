import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './layouts/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import TenantRegistration from './pages/TenantRegistration';
import BranchManagement from './pages/branches/BranchManagement';
import ProductManagement from './pages/products/ProductManagement';
import OrderManagement from './pages/orders/OrderManagement';
import AuctionManagement from './pages/auctions/AuctionManagement';
import StoreSettings from './pages/StoreSettings';
import StoreProfile from './pages/StoreProfile';
import VideoFeed from './pages/VideoFeed';
import SearchResults from './pages/SearchResults';
import ProductDetail from './pages/ProductDetail';
import Chat from './pages/Chat';
import SubscriptionPlans from './pages/SubscriptionPlans';
import PaymentStatus from './pages/PaymentStatus';
import { useAuth } from './components/AuthContext';

const SellerRoute = ({ children }) => {
  const { isTenant, loading } = useAuth();
  if (loading) return null;
  return isTenant ? <Navigate to="/dashboard" replace /> : children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="become-a-seller" element={
            <SellerRoute>
              <TenantRegistration />
            </SellerRoute>
          } />
          <Route path="branches" element={<BranchManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="auctions" element={<AuctionManagement />} />
          <Route path="settings" element={<StoreSettings />} />
          <Route path="store/:slug" element={<StoreProfile />} />
          <Route path="discover" element={<VideoFeed />} />
          <Route path="search" element={<SearchResults />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="messages" element={<Chat />} />
          <Route path="messages/:id" element={<Chat />} />
          <Route path="subscription" element={<SubscriptionPlans />} />
          <Route path="payment-status" element={<PaymentStatus />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;