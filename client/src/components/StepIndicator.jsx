import { Check } from 'lucide-react';

export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className="flex items-center justify-center gap-0">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
              i < currentStep ? 'bg-success text-primary' :
              i === currentStep ? 'bg-accent text-primary' :
              'bg-surface-2 text-text-muted border border-border-base'
            }`}>
              {i < currentStep ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-[10px] mt-1.5 ${i <= currentStep ? 'text-text-primary' : 'text-text-dim'}`}>{step}</span>
          </div>
          {i < steps.length - 1 && (
            <div className={`w-12 sm:w-20 h-0.5 mx-1 mt-[-14px] ${i < currentStep ? 'bg-success' : 'bg-border-base'}`} />
          )}
        </div>
      ))}
    </div>
  );
}
