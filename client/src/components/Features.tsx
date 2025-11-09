import { 
  Search, 
  Bot, 
  Bell, 
  Home, 
  GraduationCap, 
  Car, 
  CreditCard, 
  Check,
  Ban,
  Award,
  DollarSign,
  BarChart2,
  Layers,
  Zap,
  BellRing,
  AlertCircle,
  ArrowRight,
  MessageSquare
} from 'lucide-react';

const Features = () => {
  return (
    <section id="features" className="pt-12 pb-16 md:pt-20 md:pb-24 bg-gray-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold">Let Us Do All the Work and Save You Money</h2>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center mb-4">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center mr-4">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold">Pre-Negotiated Rates</h3>
            </div>
            <p className="text-gray-700 mb-4">
              We pre-negotiate rates with lenders instead of selling them leads, so you get the best deal and skip all the sales calls.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>No robocalls or spam</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Unbiased recommendations</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Start with lowest rates on the market</span>
              </li>
            </ul>
          </div>
          
          {/* Feature 2 */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center mb-4">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center mr-4">
                <BarChart2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold">Holistic Debt Monitoring</h3>
            </div>
            <p className="text-gray-700 mb-4">
              Our AI scans markets 24/7 relative to your debt portfolio simulating millions of scenarios simultaneously.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Delivers best quotes to you</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Loan restructuring to lower cost</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Uncovers refinance opportunities</span>
              </li>
            </ul>
          </div>
          
          {/* Feature 3 */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
            <div className="flex items-center mb-4">
              <div className="w-14 h-14 bg-primary/10 text-primary rounded-full flex items-center justify-center mr-4">
                <DollarSign className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold">Unlock Savings</h3>
            </div>
            <p className="text-gray-700 mb-4">
              Get alerted instantly when we find savings opportunities and have peace of mind that you're always getting the best deal.
            </p>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Savings alerts</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Only notified when savings found</span>
              </li>
              <li className="flex items-start">
                <Check className="text-secondary mt-1 mr-2 h-4 w-4 flex-shrink-0" />
                <span>Guided steps to capture savings</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
