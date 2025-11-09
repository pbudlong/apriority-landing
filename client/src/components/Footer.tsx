import { 
  Facebook, 
  Instagram,
  Youtube
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="text-2xl font-bold mb-4">
            <a href="https://apriority.ai/" target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">
              <span className="text-primary">apriority</span>
              <span className="text-secondary">.ai</span>
            </a>
          </div>
          <p className="text-gray-400 mb-6 max-w-md">
            Apriority's AI-powered debt optimizer ensures you pay the lowest amount possible on your debt while bypassing the annoying sales calls.
          </p>
          <div className="flex space-x-4">
            <a href="https://www.youtube.com/@ApriorityFinancial" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
              <Youtube className="h-5 w-5" />
            </a>
            <a href="https://www.instagram.com/bretrietow/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
              <Instagram className="h-5 w-5" />
            </a>
            <a href="https://www.facebook.com/profile.php?id=61576609989487" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
              <Facebook className="h-5 w-5" />
            </a>

          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-800 text-center">
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-6 mb-4">
            <a 
              href="https://apriority.ai/legal/terms-of-use" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Terms of Use
            </a>
            <a 
              href="https://apriority.ai/legal/privacy-policy" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
          </div>
          <p className="text-sm text-gray-500">© {new Date().getFullYear()} Apriority Financial, Inc. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
