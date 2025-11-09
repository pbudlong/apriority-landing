import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-14 md:py-20 bg-gray-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-10 z-0"></div>
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/20 to-transparent opacity-70 z-0"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How The Waitlist Works</h2>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
            Join our early access beta program and be among the first to experience Apriority.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          <div className="bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-700 relative">
            <div className="absolute -top-5 -left-5 w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold text-lg">1</div>
            <h3 className="text-xl font-semibold mb-4 mt-2">Join the Waitlist</h3>
            <p className="text-gray-300 mb-4">
              Sign up with your email and basic information to secure your spot in our waitlist queue.
            </p>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Quick signup</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>No credit card required</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Position confirmed immediately</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-700 relative">
            <div className="absolute -top-5 -left-5 w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold text-lg">2</div>
            <h3 className="text-xl font-semibold mb-4 mt-2">Daily Selections</h3>
            <p className="text-gray-300 mb-4">
              Each day, we select a group of users from the waitlist to receive their access codes.
            </p>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Fair selection process</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Email notification when selected</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Short wait</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gray-800/80 backdrop-blur-sm rounded-xl p-6 border border-gray-700 relative">
            <div className="absolute -top-5 -left-5 w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold text-lg">3</div>
            <h3 className="text-xl font-semibold mb-4 mt-2">Free Beta Access</h3>
            <p className="text-gray-300 mb-4">
              Use your access code to create your account and start using Apriority completely free.
            </p>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Full feature access</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>No time limitations</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Priority customer support</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="mt-16 text-center">
          <a href="#waitlist">
            <Button className="bg-primary hover:bg-primary/90 text-white px-8 py-6 h-auto rounded-full font-medium shadow-lg shadow-primary/20">
              Get Your Spot Now
            </Button>
          </a>
          <p className="mt-3 text-gray-400 text-sm">
            Limited spots available for beta testers. Join now to secure your spot!
          </p>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
