import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Auth from "./pages/Auth.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import Account from "./pages/Account.tsx";
import Rewards from "./pages/Rewards.tsx";
import Checkout from "./pages/Checkout.tsx";
import Terms from "./pages/Terms.tsx";
import Privacy from "./pages/Privacy.tsx";
import Refund from "./pages/Refund.tsx";
import Shipping from "./pages/Shipping.tsx";
import Admin from "./pages/Admin.tsx";
import AdminQRCodes from "./pages/AdminQRCodes.tsx";
import AdminCustomers from "./pages/AdminCustomers.tsx";
import AdminInventory from "./pages/AdminInventory.tsx";
import AdminAffiliates from "./pages/AdminAffiliates.tsx";
import AdminAnalytics from "./pages/AdminAnalytics.tsx";
import AdminOrders from "./pages/AdminOrders.tsx";
import AdminFulfillment from "./pages/AdminFulfillment.tsx";
import Product from "./pages/Product.tsx";
import ResearchLibrary from "./pages/ResearchLibrary.tsx";
import Compliance from "./pages/Compliance.tsx";
import TestResults from "./pages/TestResults.tsx";
import Faq from "./pages/Faq.tsx";
import AdminPromo from "./pages/AdminPromo.tsx";
import AffiliateDashboard from "./pages/AffiliateDashboard.tsx";
import AdminMessages from "./pages/AdminMessages.tsx";
import Contact from "./pages/Contact.tsx";
import BecomeAffiliate from "./pages/BecomeAffiliate.tsx";
import ReferralCapture from "./components/ReferralCapture";
import { LanguageProvider } from "./i18n/LanguageContext";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import AgeGate from "./components/AgeGate";
import CookieConsent from "./components/CookieConsent";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <div id="site-content">
              <AgeGate />
              <ReferralCapture />
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/product/:id" element={<Product />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/account" element={<Account />} />
                <Route path="/rewards" element={<Rewards />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/refund-policy" element={<Refund />} />
                <Route path="/shipping-policy" element={<Shipping />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/admin/qr-codes" element={<AdminQRCodes />} />
                <Route path="/admin/customers" element={<AdminCustomers />} />
                <Route path="/admin/inventory" element={<AdminInventory />} />
                <Route path="/admin/affiliates" element={<AdminAffiliates />} />
                <Route path="/admin/analytics" element={<AdminAnalytics />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/fulfillment" element={<AdminFulfillment />} />
                <Route path="/research-library" element={<ResearchLibrary />} />
                <Route path="/compliance" element={<Compliance />} />
                <Route path="/test-results" element={<TestResults />} />
                <Route path="/faq" element={<Faq />} />
                <Route path="/admin/promo" element={<AdminPromo />} />
                <Route path="/affiliate" element={<AffiliateDashboard />} />
                <Route path="/admin/messages" element={<AdminMessages />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/become-an-affiliate" element={<BecomeAffiliate />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              </div>
              <CookieConsent />
            </BrowserRouter>
          </TooltipProvider>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
