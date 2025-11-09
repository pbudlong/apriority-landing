import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

const FloatingCta = () => {
  const [visible, setVisible] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      // Only show on mobile
      if (window.innerWidth >= 768) return;
      
      const scrollPosition = window.scrollY;
      const waitlistSection = document.getElementById('waitlist');
      
      if (!waitlistSection) return;
      
      const waitlistPosition = waitlistSection.offsetTop;
      
      // Show floating CTA when scrolled past hero but not at waitlist section
      if (scrollPosition > 300 && scrollPosition < waitlistPosition - 300) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return (
    <div className={`fixed bottom-0 left-0 w-full bg-white shadow-lg border-t border-gray-200 p-4 transform floating-cta z-40 md:hidden ${visible ? 'translate-y-0 opacity-100' : 'floating-cta-hidden'}`}>
      <div className="flex justify-between items-center">
        <div>
          <p className="font-medium text-gray-800">Ready to optimize your debt?</p>
          <p className="text-sm text-gray-600">Join our waitlist today</p>
        </div>
        <a href="#waitlist">
          <Button className="bg-primary hover:bg-primary/90 text-white rounded-lg font-medium whitespace-nowrap">
            Join Now
          </Button>
        </a>
      </div>
    </div>
  );
};

export default FloatingCta;
