import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Stats from "@/components/Stats";
import Shop from "@/components/Shop";
import Features from "@/components/Features";
import OrderProcess from "@/components/OrderProcess";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";
import About from "@/components/About";
import TrustStrip from "@/components/TrustStrip";
import PageMetadata from "@/components/PageMetadata";
import Product360 from "@/components/Product360";
import RecentResults from "@/components/RecentResults";

const Index = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.replace("#", ""));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <main className="min-h-screen bg-background">
      <PageMetadata title="Research-Grade Peptides & Reagents" description="Explore Cell Sync Solutions research peptides, product test results, and USA shipping. All products are for research use only." path="/" />
      <Navbar />
      <Hero />
      <Product360 />
      <TrustStrip />
      <RecentResults />
      <About />
      <Stats />
      <Shop />
      <Features />
      <OrderProcess />
      <CTA />
      <Footer />
    </main>
  );
};

export default Index;
