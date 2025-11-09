import { useState } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiRequest } from '@/lib/queryClient';
import { useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';



interface WaitlistFormProps {
  onSubmitSuccess: (queuePosition: number, isExisting?: boolean) => void;
}

const formSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Please enter a valid email address"),
  totalDebt: z.string().optional(),
  mortgage: z.boolean().optional(),
  studentLoan: z.boolean().optional(),
  autoLoan: z.boolean().optional(),
  personalLoan: z.boolean().optional(),
}).refine((data) => {
  // If any debt type is selected, then totalDebt should be selected too
  const hasDebtType = data.mortgage || data.studentLoan || data.autoLoan || data.personalLoan;
  if (hasDebtType) {
    return !!data.totalDebt;
  }
  return true;
}, {
  message: "Please select your debt range if you've selected a debt type",
  path: ["totalDebt"]
});

type FormValues = z.infer<typeof formSchema>;

const WaitlistForm = ({ onSubmitSuccess }: WaitlistFormProps) => {
  const { toast } = useToast();
  
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      totalDebt: "",
      mortgage: false,
      studentLoan: false,
      autoLoan: false,
      personalLoan: false
    }
  });

  // Watch checkbox values
  const mortgage = watch("mortgage");
  const studentLoan = watch("studentLoan");
  const autoLoan = watch("autoLoan");
  const personalLoan = watch("personalLoan");
  
  const { mutate, isPending } = useMutation({
    mutationFn: async (data: FormValues) => {
      // Convert boolean checkboxes to string array for the API
      const debtTypes: string[] = [];
      if (data.mortgage) debtTypes.push('mortgage');
      if (data.studentLoan) debtTypes.push('studentLoan');
      if (data.autoLoan) debtTypes.push('autoLoan');
      if (data.personalLoan) debtTypes.push('personalLoan');
      
      const apiData = {
        fullName: data.fullName,
        email: data.email,
        debtTypes,
        totalDebt: data.totalDebt
      };
      
      const response = await apiRequest('POST', '/api/waitlist', apiData);
      const result = await response.json();
      return result;
    },
    onSuccess: (data, variables) => {
      reset();
      

      // Check if this is an existing user (we changed server to return 200 with isExisting flag)
      if (data.isExisting) {
        onSubmitSuccess(data.queuePosition, true);
      } else {
        onSubmitSuccess(data.queuePosition);
      }
    },
    onError: (error: any) => {
      console.error("Error submitting form:", error);
      toast({
        title: "Error",
        description: "There was a problem submitting your information. Please try again.",
        variant: "destructive"
      });
    }
  });
  
  const onSubmit = (data: FormValues) => {
    mutate(data);
  };
  
  return (
    <section id="waitlist" className="py-16 md:py-24 bg-gradient-to-br from-primary to-primary/80 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-20 z-0"></div>
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Join Our Early Access Beta Program</h2>
            <p className="text-xl mb-8 text-white/90">
              Be among the first to experience our patented debt optimization technology and start saving hundreds every month.
            </p>
            
            <div className="space-y-6 mb-10">
              <div className="flex items-start">
                <div className="flex-shrink-0 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mt-1">
                  <Check className="h-4 w-4 text-secondary" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium">Free Early Access</h3>
                  <p className="text-white/80">
                    Get the service completely free (will be $9.99/mo for those joining after launch)
                  </p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mt-1">
                  <Check className="h-4 w-4 text-secondary" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium">Priority Support</h3>
                  <p className="text-white/80">
                    Get help from our team whenever you need it
                  </p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mt-1">
                  <Check className="h-4 w-4 text-secondary" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium">Guide New Features</h3>
                  <p className="text-white/80">
                    Be the first to try new features and give us feedback
                  </p>
                </div>
              </div>
            </div>

          </div>
          
          <div className="bg-white rounded-xl p-6 md:p-8 shadow-2xl">
            <h3 className="text-2xl font-bold mb-6 text-center">Secure Your Spot</h3>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  id="fullName"
                  {...register("fullName")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-primary transition-colors" 
                  placeholder="John Smith" 
                />
                {errors.fullName && (
                  <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input 
                  type="email" 
                  id="email"
                  {...register("email")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-primary transition-colors" 
                  placeholder="john@example.com" 
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>
              
              <div className="border-t pt-4 mt-4">
                <p className="font-bold text-gray-700 mb-3">Optional - may improve chances of selection</p>
                <label className="block text-sm font-medium text-gray-700 mb-1">What types of debt do you have? (Select all that apply)</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${mortgage ? 'border-primary bg-primary/5' : 'border-gray-200'}`}>
                    <input 
                      type="checkbox" 
                      {...register("mortgage")}
                      className="h-4 w-4 text-primary focus:ring-primary hidden"
                    />
                    <span className={`flex items-center justify-center w-4 h-4 border rounded mr-2 ${mortgage ? 'bg-primary border-primary text-white' : 'border-gray-300'}`}>
                      {mortgage && <Check className="h-3 w-3" />}
                    </span>
                    <span className="text-gray-700">Mortgage</span>
                  </label>
                  
                  <label className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${studentLoan ? 'border-primary bg-primary/5' : 'border-gray-200'}`}>
                    <input 
                      type="checkbox" 
                      {...register("studentLoan")}
                      className="h-4 w-4 text-primary focus:ring-primary hidden"
                    />
                    <span className={`flex items-center justify-center w-4 h-4 border rounded mr-2 ${studentLoan ? 'bg-primary border-primary text-white' : 'border-gray-300'}`}>
                      {studentLoan && <Check className="h-3 w-3" />}
                    </span>
                    <span className="text-gray-700">Student Loan</span>
                  </label>
                  
                  <label className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${autoLoan ? 'border-primary bg-primary/5' : 'border-gray-200'}`}>
                    <input 
                      type="checkbox" 
                      {...register("autoLoan")}
                      className="h-4 w-4 text-primary focus:ring-primary hidden"
                    />
                    <span className={`flex items-center justify-center w-4 h-4 border rounded mr-2 ${autoLoan ? 'bg-primary border-primary text-white' : 'border-gray-300'}`}>
                      {autoLoan && <Check className="h-3 w-3" />}
                    </span>
                    <span className="text-gray-700">Auto Loan</span>
                  </label>
                  
                  <label className={`flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 ${personalLoan ? 'border-primary bg-primary/5' : 'border-gray-200'}`}>
                    <input 
                      type="checkbox" 
                      {...register("personalLoan")}
                      className="h-4 w-4 text-primary focus:ring-primary hidden"
                    />
                    <span className={`flex items-center justify-center w-4 h-4 border rounded mr-2 ${personalLoan ? 'bg-primary border-primary text-white' : 'border-gray-300'}`}>
                      {personalLoan && <Check className="h-3 w-3" />}
                    </span>
                    <span className="text-gray-700">Personal Loan</span>
                  </label>
                </div>
                {Object.keys(errors).some(key => ["mortgage", "studentLoan", "autoLoan", "personalLoan"].includes(key)) && (
                  <p className="mt-1 text-sm text-red-600">Please select at least one debt type</p>
                )}
              </div>
              
              <div>
                <label htmlFor="totalDebt" className="block text-sm font-medium text-gray-700 mb-1">Approximate Total Debt</label>
                <select 
                  id="totalDebt"
                  {...register("totalDebt")}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-primary transition-colors"
                >
                  <option value="" disabled>Select range</option>
                  <option value="under25k">Under $25,000</option>
                  <option value="25k-100k">$25,000 - $100,000</option>
                  <option value="100k-250k">$100,000 - $250,000</option>
                  <option value="250k-500k">$250,000 - $500,000</option>
                  <option value="over500k">Over $500,000</option>
                </select>
                {errors.totalDebt && (
                  <p className="mt-1 text-sm text-red-600">{errors.totalDebt.message}</p>
                )}
              </div>
              
              <div className="pt-2">
                <Button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 text-white px-6 py-6 h-auto rounded-lg font-medium shadow-lg"
                  disabled={isPending}
                >
                  {isPending ? 'Joining...' : 'Join the Waitlist'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WaitlistForm;
