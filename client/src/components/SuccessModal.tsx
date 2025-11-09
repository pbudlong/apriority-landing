import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Check } from 'lucide-react';

interface SuccessModalProps {
  show: boolean;
  onClose: () => void;
  queuePosition: number;
  isExisting?: boolean;
}

const SuccessModal = ({ show, onClose, queuePosition, isExisting = false }: SuccessModalProps) => {
  const modalTitle = isExisting ? "Already On The List!" : "You're On The List!";
  const modalDescription = isExisting 
    ? "This email has already been registered on our waitlist."
    : "We'll email you as soon as you've been selected.";

  return (
    <Dialog open={show} onOpenChange={onClose}>
      <DialogContent className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
        <DialogTitle className="sr-only">Waitlist Confirmation</DialogTitle>
        <DialogDescription className="sr-only">{modalDescription}</DialogDescription>
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold mb-2 text-[125%]">
            {modalTitle}
          </h3>
          <p className="text-gray-700 mb-6 text-[125%]">
            {isExisting ? "This email has already been registered on our waitlist." : "We'll email you as soon as you've been selected."}
          </p>
          <div className="text-sm text-gray-500 mb-6 p-4 bg-gray-50 rounded-lg">
            {isExisting ? (
              <p className="font-medium mb-1 text-[150%]">
                Your current wait time: <span className="text-primary font-bold">
                  {queuePosition > 5000 ? '< 3 weeks' : queuePosition > 1000 ? '< 2 weeks' : '< 1 week'}
                </span>
              </p>
            ) : (
              <p className="font-medium mb-1 text-[150%]">
                Your position: <span className="text-primary font-bold">#{queuePosition}</span>
              </p>
            )}
            <p className="text-[125%]">We're selecting users daily. Keep an eye on your inbox!</p>
          </div>
          <Button 
            className="bg-primary hover:bg-primary/90 text-white"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SuccessModal;
