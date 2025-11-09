import { useState, useEffect, useRef } from 'react';
import { Play, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import dashboardScreenshot from '../assets/dashboard-screenshot.png';
import productImage from '@assets/Screen Shot 2025-05-08 at 7.02.37 PM.png';

const testimonials = [
  {
    initial: "RY",
    name: "Roy",
    category: "Mortgage",
    quote: "My brick-and-mortar bank offered me a 7.5% mortgage rate on my new home. Apriority found me a 6.5% rate. Incredible!",
    avatar: "https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
  },
  {
    initial: "MC",
    name: "Michelle",
    category: "Student Loan",
    quote: "I had no idea what my student loan rate was. Apriority cut my total interest in half without a payment increase.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
  },
  {
    initial: "RA",
    name: "Ray",
    category: "VA Mortgage",
    quote: "Holy cow, I appear to be eligible.. I swore I looked before. It's definitely worth it.. I will apply today.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
  }
];

const DemoVideo = () => {
  const [videoOpen, setVideoOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  
  // Default to desktop view (2 testimonials) until client-side code can update
  const [visibleCount, setVisibleCount] = useState(2);
  
  useEffect(() => {
    const handleResize = () => {
      setVisibleCount(window.innerWidth < 768 ? 1 : 2);
    };
    
    // Set initial value based on current window size
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);


  
  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      (prevIndex + 1) % (testimonials.length - visibleCount + 1)
    );
  };
  
  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? testimonials.length - visibleCount : prevIndex - 1
    );
  };
  
  return (
    <section id="demo-video" className="py-4 md:py-6 relative">
      <div className="absolute left-0 top-0 w-1/2 h-full bg-gradient-to-r from-primary/10 to-transparent opacity-70 z-0"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">See the Demo</h2>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            Watch our short demo to see how Apriority's debt optimizer works to save you money.
          </p>
        </div>
        
        <div className="aspect-w-16 aspect-h-9 max-w-2xl mx-auto">
          <div className="rounded-xl overflow-hidden shadow-xl border-4 border-white bg-gray-900 relative">
            <img 
              src={productImage} 
              alt="Apriority debt portfolio dashboard showing savings and payment recommendations"
              className="w-full h-auto"
            />
            
            <div className="absolute inset-0 flex items-center justify-center">
              <button 
                className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                onClick={() => setVideoOpen(true)}
              >
                <Play className="h-6 w-6 text-primary fill-current" />
              </button>
            </div>
          </div>
          
          <div className="mt-12 relative max-w-3xl mx-auto">
            <h3 className="text-xl md:text-2xl font-semibold text-center mb-8">What Our First Users Are Saying</h3>
            
            <div className="relative">
              <button 
                onClick={prevSlide} 
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 p-2 rounded-full bg-white shadow-md hover:bg-gray-50 transition-colors z-10"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              
              <button 
                onClick={nextSlide} 
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 p-2 rounded-full bg-white shadow-md hover:bg-gray-50 transition-colors z-10"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              
              <div className="overflow-hidden px-10" ref={carouselRef}>
                <div 
                  className="flex transition-transform duration-300 ease-in-out" 
                  style={{ transform: `translateX(-${currentIndex * (100 / visibleCount)}%)` }}
                >
                  {testimonials.map((testimonial, index) => (
                    <div 
                      key={index}
                      className="bg-white rounded-lg p-6 shadow-md border border-gray-100 flex-shrink-0 mx-2"
                      style={{ width: `${100 / visibleCount}%` }}
                    >
                      <div className="flex items-center mb-4">
                        <img 
                          src={testimonial.avatar} 
                          alt={`${testimonial.name}'s avatar`}
                          className="w-10 h-10 rounded-full mr-3 object-cover border border-gray-200"
                        />
                        <div>
                          <p className="font-semibold">{testimonial.name}</p>
                          <p className="text-sm text-gray-500">{testimonial.category}</p>
                        </div>
                      </div>
                      <p className="text-gray-700">"{testimonial.quote}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-center mt-6">
              {[...Array(testimonials.length - visibleCount + 1)].map((_, idx) => (
                <button
                  key={idx}
                  className={`w-2 h-2 mx-1 rounded-full transition-colors ${idx === currentIndex ? 'bg-primary' : 'bg-gray-300'}`}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to testimonial slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
        <DialogContent className="max-w-4xl w-[90vw] p-0 border-0 bg-transparent overflow-hidden">
          <div className="sr-only">Apriority Demo Video</div>
          <div className="relative w-full pb-[56.25%] bg-black rounded-lg overflow-hidden">
            <iframe 
              className="absolute top-0 left-0 w-full h-full"
              src="https://www.youtube-nocookie.com/embed/ZzYm_wtz-F4?autoplay=1&vq=hd2160&hd=1&rel=0&modestbranding=1&playsinline=1&start=0&end=0&enablejsapi=1" 
              title="Apriority Debt Optimization Demo"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
          <button
            onClick={() => setVideoOpen(false)}
            className="absolute right-2 top-2 rounded-full w-8 h-8 flex items-center justify-center bg-black/50 text-white opacity-70 hover:opacity-100 transition-opacity z-10"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default DemoVideo;