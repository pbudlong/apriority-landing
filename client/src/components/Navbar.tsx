import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import apriorityLogo from '../assets/apriority-logo.png';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="absolute left-0 top-0 right-0 z-50 border-0 border-none shadow-none -mt-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-24 md:h-28 items-center py-0 overflow-visible">
          <div className="flex items-center">
            <a href="#" className="flex items-center">
              <img 
                src={apriorityLogo} 
                alt="Apriority Logo" 
                className="h-[78px] md:h-[104px] w-auto"
              />
            </a>
          </div>
          
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-gray-700 hover:text-primary transition-colors font-medium">Features</a>
            <a href="#demo-video" className="text-gray-700 hover:text-primary transition-colors font-medium">Demo</a>
            <a href="#how-it-works" className="text-gray-700 hover:text-primary transition-colors font-medium">How It Works</a>
            <a href="#faq" className="text-gray-700 hover:text-primary transition-colors font-medium">FAQ</a>
            <a href="#waitlist">
              <Button className="bg-primary hover:bg-primary/90 text-white font-medium shadow-lg shadow-primary/20 rounded-full">
                Join Waitlist
              </Button>
            </a>
          </div>
          
          <div className="md:hidden">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              <Menu className="h-6 w-6 text-gray-600" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      <div className={`md:hidden bg-transparent ${mobileMenuOpen ? 'block' : 'hidden'}`}>
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <a 
            href="#features" 
            className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors font-medium"
            onClick={() => setMobileMenuOpen(false)}
          >
            Features
          </a>
          <a 
            href="#demo-video" 
            className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors font-medium"
            onClick={() => setMobileMenuOpen(false)}
          >
            Demo
          </a>
          <a 
            href="#how-it-works" 
            className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors font-medium"
            onClick={() => setMobileMenuOpen(false)}
          >
            How It Works
          </a>
          <a 
            href="#faq" 
            className="block px-3 py-2 text-gray-700 hover:text-primary transition-colors font-medium"
            onClick={() => setMobileMenuOpen(false)}
          >
            FAQ
          </a>
          <a 
            href="#waitlist" 
            className="block mx-3 my-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <Button className="w-full bg-primary hover:bg-primary/90 text-white font-medium shadow-lg shadow-primary/20 rounded-full">
              Join Waitlist
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
