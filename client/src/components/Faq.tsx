import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    id: 1,
    question: "How much does Apriority cost?",
    answer: "After the early access period, Apriority will be available directly to consumers for $10 per month. However, users selected from the waitlist will receive free access to the full service. There is no time limit on this free access – it's our way of thanking our beta testers for the valuable feedback they provide to us."
  },
  {
    id: 2,
    question: "How does the waitlist selection work?",
    answer: "Every day, we select a limited number of beta testers from our waitlist on a first-come, first-served basis (though you may improve your spot in line by answering the debt questionnaire). When you're selected, you'll receive an email with your unique access code and instructions for setting up your account."
  },
  {
    id: 3,
    question: "Is my financial information secure?",
    answer: "Absolutely. We use bank-level encryption and follow industry best practices for data security. And we never sell your data. Your privacy and security are our top priority."
  },
  {
    id: 4,
    question: "How much can I expect to save?",
    answer: "While savings vary based on your specific debt portfolio, our early users have been able to unlock an average savings of nearly $10k per person across all their debt. Our system provides you with a personalized savings estimate after analyzing your debt profile."
  },
  {
    id: 5,
    question: "What kinds of debt can Apriority optimize?",
    answer: "Apriority optimizes all major forms of personal debt, including mortgages, student loans (both federal and private), auto loans, and personal loans. Our system analyzes interest rates, terms, and market conditions across all your debt to find optimization opportunities."
  },
  {
    id: 6,
    question: "Does Apriority affect my credit score?",
    answer: "No, simply using Apriority does not affect your credit score in any way. Our service does not perform any kind of \"hard pulls\" that would impact your credit score. If you choose to pursue specific recommendations like refinancing, those actions might involve credit checks, but you'll always be clearly informed before you take any such steps."
  },
  {
    id: 7,
    question: "How do I provide feedback to you?",
    answer: "We'd love to hear your feedback or answer any questions you have at support<at>apriority.ai"
  }
];

const Faq = () => {
  const [expandedId, setExpandedId] = useState(0);
  
  const toggleFaq = (id: number) => {
    setExpandedId(expandedId === id ? 0 : id);
  };
  
  return (
    <section id="faq" className="py-14 md:py-20 bg-white relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          <p className="text-lg text-gray-700 max-w-3xl mx-auto">
            Get answers to common questions about our waitlist and service.
          </p>
        </div>
        
        <div className="space-y-4">
          {faqs.map((faq) => (
            <div 
              key={faq.id} 
              className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200"
            >
              <button 
                className="w-full px-6 py-4 flex justify-between items-center"
                onClick={() => toggleFaq(faq.id)}
              >
                <h3 className="text-lg font-medium text-left">{faq.question}</h3>
                <span className={`text-primary transform transition-transform duration-300 ${expandedId === faq.id ? 'rotate-180' : ''}`}>
                  <ChevronDown className="h-5 w-5" />
                </span>
              </button>
              <div className={`faq-content ${expandedId === faq.id ? 'expanded' : ''} px-6 pb-4`}>
                <p className="text-gray-700">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Faq;
