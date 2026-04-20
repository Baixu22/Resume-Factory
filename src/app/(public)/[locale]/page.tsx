'use client';

import LandingHeader from "@/components/home/LandingHeader";
import HeroSection from "@/components/home/HeroSection";
import FeaturesSection from "@/components/home/FeaturesSection";
import CTASection from "@/components/home/CTASection";
import Footer from "@/components/home/Footer";
import FAQSection from "@/components/home/FAQSection";

export default function LandingPage() {
  return (
    <div id="landing-content" className="relative bg-white dark:bg-el-dark-bg">
      <LandingHeader />
      <HeroSection />
      <FeaturesSection />
      <FAQSection />
      <CTASection />
      <Footer />
    </div>
  );
}
