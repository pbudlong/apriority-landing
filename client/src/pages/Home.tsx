import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import DemoVideo from "@/components/DemoVideo";
import HowItWorks from "@/components/HowItWorks";
import Faq from "@/components/Faq";
import WaitlistForm from "@/components/WaitlistForm";
import Footer from "@/components/Footer";
import FloatingCta from "@/components/FloatingCta";
import SuccessModal from "@/components/SuccessModal";

export default function Home() {
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [queuePosition, setQueuePosition] = useState(0);
  const [isExistingUser, setIsExistingUser] = useState(false);

  return (
    <div className="overflow-x-hidden">
      <div className="bg-gradient-to-br from-primary/5 to-secondary/10 pt-0 pb-0">
        <Navbar />
        <Hero />
      </div>
      <Features />
      <DemoVideo />
      <HowItWorks />
      <Faq />
      <WaitlistForm 
        onSubmitSuccess={(position, isExisting = false) => {
          setQueuePosition(position);
          setIsExistingUser(isExisting);
          setShowSuccessModal(true);
        }} 
      />
      <Footer />
      <FloatingCta />
      <SuccessModal 
        show={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        queuePosition={queuePosition}
        isExisting={isExistingUser}
      />
    </div>
  );
}
