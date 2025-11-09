import { Button } from '@/components/ui/button';
import { Check, CheckCircle, Play } from 'lucide-react';

const Hero = () => {
  return (
    <section className="pt-24 pb-8 md:pt-28 md:pb-12 overflow-hidden relative">
      <div className="absolute inset-0 bg-grid opacity-50 z-0"></div>
      <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-3/4 h-3/4 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full blur-3xl opacity-70 z-0"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center text-center">
          <div className="inline-block px-4 py-1 rounded-full bg-primary/10 text-primary font-medium text-sm mb-6">
            <span className="flex items-center">
              Get Early Access - Join Our Waitlist
            </span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight max-w-4xl">
            Pay <span className="gradient-text">Less</span> On All Your Debt. <span className="gradient-text">Automatically</span><span className="ml-[0.01px]">.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-700 mb-8 leading-relaxed max-w-3xl">
            Our AI-powered debt optimizer constantly monitors your complete debt portfolio to find savings across all your loans while eliminating those annoying sales calls.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <a href="#waitlist">
              <Button className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white px-8 py-6 h-auto rounded-full font-medium shadow-lg shadow-primary/20">
                Join The Waitlist
              </Button>
            </a>
            <a href="#demo-video">
              <Button variant="outline" className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-6 h-auto rounded-full font-medium">
                <Play className="h-4 w-4" /> Watch Demo
              </Button>
            </a>
          </div>
          
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-sm text-gray-600 mb-8">
            <div className="flex items-center">
              <CheckCircle className="text-secondary mr-2 h-4 w-4" />
              Free beta access
            </div>
            <div className="flex items-center">
              <CheckCircle className="text-secondary mr-2 h-4 w-4" />
              Patented ML technology
            </div>
            <div className="flex items-center">
              <CheckCircle className="text-secondary mr-2 h-4 w-4" />
              Bank-level security
            </div>
          </div>
          
          <div className="flex justify-center mb-0">
            <a 
              href="https://betabound.com/apriority-ai-private-beta/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="transition-transform hover:scale-105"
            >
              <img 
                src="https://betabound.com/wp-content/uploads/2024/07/Betabound-Badge-4.png" 
                alt="Betabound Private Beta Program" 
                className="h-16 w-auto"
                loading="lazy"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
