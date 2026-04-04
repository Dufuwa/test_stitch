import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';

const LandingPage     = lazy(() => import('./pages/LandingPage'));
const ProductPage     = lazy(() => import('./pages/ProductPage'));
const EssentialsPage  = lazy(() => import('./pages/EssentialsPage'));
const SearchPage      = lazy(() => import('./pages/SearchPage'));
const WishlistPage    = lazy(() => import('./pages/WishlistPage'));
const CheckoutPage    = lazy(() => import('./pages/CheckoutPage'));
const CartPage        = lazy(() => import('./pages/CartPage'));
const ConfirmationPage = lazy(() => import('./pages/ConfirmationPage'));
const OrdersPage      = lazy(() => import('./pages/OrdersPage'));
const SupportPage     = lazy(() => import('./pages/SupportPage'));
const ContactPage     = lazy(() => import('./pages/ContactPage'));
const AboutPage       = lazy(() => import('./pages/AboutPage'));
const LoginPage       = lazy(() => import('./pages/LoginPage'));
const NotFoundPage    = lazy(() => import('./pages/NotFoundPage'));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div style={{ minHeight: '100vh', background: '#f7f9fb' }} />}>
        <Routes>
          <Route path="/"             element={<LandingPage />} />
          <Route path="/product"      element={<ProductPage />} />
          <Route path="/essentials"   element={<EssentialsPage />} />
          <Route path="/search"       element={<SearchPage />} />
          <Route path="/wishlist"     element={<WishlistPage />} />
          <Route path="/checkout"     element={<CheckoutPage />} />
          <Route path="/cart"         element={<CartPage />} />
          <Route path="/confirmation" element={<ConfirmationPage />} />
          <Route path="/orders"       element={<OrdersPage />} />
          <Route path="/support"      element={<SupportPage />} />
          <Route path="/contact"      element={<ContactPage />} />
          <Route path="/about"        element={<AboutPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="*"             element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
