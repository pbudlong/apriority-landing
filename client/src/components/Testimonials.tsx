import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Star, StarHalf } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: "Roy",
    location: "Mortgage",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
    text: "My brick-and-mortar bank offered me a 7.5% mortgage rate on my new home. Apriority found me a 6.5% rate. Incredible!",
    rating: 5
  },
  {
    id: 2,
    name: "Michelle",
    location: "Student Loans",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
    text: "I had no idea what my student loan rate was. Apriority cut my total interest in half without a payment increase.",
    rating: 5
  },
  {
    id: 3,
    name: "Ray",
    location: "VA Mortgage",
    image: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
    text: "Holy cow, I appear to be eligible.. I swore I looked before. It's definitely worth it.. I will apply today.",
    rating: 5
  }
];

const Testimonials = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextTestimonial = () => {
    setActiveIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length);
  };
  
  return (
    <section id="testimonials" className="py-16 md:py-24 bg-gray-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Early Users Are Saying</h2>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            Hear from people who've used Apriority through our employer programs.
          </p>
        </div>
        
        <div className="relative">
          <div className="overflow-hidden">
            <div 
              className="flex transition-transform duration-300 ease-in-out"
              style={{ transform: `translateX(-${activeIndex * 100}%)` }}
            >
              {testimonials.map((testimonial) => (
                <div 
                  key={testimonial.id} 
                  className="w-full md:w-[350px] flex-shrink-0 px-2 md:px-4"
                >
                  <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 h-full">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center">
                        <img 
                          src={testimonial.image}
                          alt={`${testimonial.name} avatar`} 
                          className="w-12 h-12 rounded-full mr-4 object-cover"
                        />
                        <div>
                          <h4 className="font-medium">{testimonial.name}</h4>
                          <p className="text-sm text-gray-500">{testimonial.location}</p>
                        </div>
                      </div>
                      <div className="text-primary">
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          className="h-6 w-6 opacity-50" 
                          fill="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                        </svg>
                      </div>
                    </div>
                    <p className="text-gray-700 mb-6">
                      {testimonial.text}
                    </p>
                    <div className="flex items-center text-yellow-400">
                      {[...Array(Math.floor(testimonial.rating))].map((_, i) => (
                        <Star key={i} className="fill-current" />
                      ))}
                      {testimonial.rating % 1 !== 0 && (
                        <StarHalf className="fill-current" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="absolute -left-4 top-1/2 -translate-y-1/2 hidden md:block">
            <Button 
              variant="outline" 
              size="icon" 
              className="rounded-full"
              onClick={prevTestimonial}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="absolute -right-4 top-1/2 -translate-y-1/2 hidden md:block">
            <Button 
              variant="outline" 
              size="icon" 
              className="rounded-full"
              onClick={nextTestimonial}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
          
          <div className="flex justify-center mt-6 gap-2">
            {testimonials.map((_, index) => (
              <button 
                key={index}
                className={`w-3 h-3 rounded-full ${index === activeIndex ? 'bg-primary' : 'bg-gray-300'}`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
              ></button>
            ))}
          </div>
        </div>
        
        <div className="mt-16 bg-white rounded-2xl p-8 md:p-12 shadow-xl border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 opacity-80"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="md:w-2/3">
              <h3 className="text-2xl md:text-3xl font-bold mb-4">Ready to Optimize Your Debt?</h3>
              <p className="text-gray-700 mb-6">
                Join thousands of others who are saving hundreds of dollars monthly with our patented debt optimization technology.
              </p>
              <div className="flex flex-wrap gap-4 items-center">
                <div className="flex -space-x-2">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&auto=format&fit=crop&w=50&h=50" className="w-10 h-10 rounded-full border-2 border-white" alt="User avatar" />
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=50&h=50" className="w-10 h-10 rounded-full border-2 border-white" alt="User avatar" />
                  <img src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?ixlib=rb-4.0.3&auto=format&fit=crop&w=50&h=50" className="w-10 h-10 rounded-full border-2 border-white" alt="User avatar" />
                </div>
                <span className="text-gray-600 text-sm">Join 5,000+ people saving on their debt</span>
              </div>
            </div>
            
            <div className="md:w-1/3">
              <a href="#waitlist">
                <Button className="w-full bg-primary hover:bg-primary/90 text-white px-6 py-7 h-auto rounded-xl font-medium shadow-lg shadow-primary/20">
                  Join the Waitlist
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
