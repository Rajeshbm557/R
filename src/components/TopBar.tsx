import { ChevronRight, CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import { WorkflowStep, Invoice } from '../types';

interface TopBarProps {
  steps: WorkflowStep[];
  invoice: Invoice;
  activeStep: number;
  onStepClick?: (stepNumber: number) => void;
}

export default function TopBar({ steps, invoice, activeStep, onStepClick }: TopBarProps) {
  return (
    <header className="border-b border-slate-200 bg-white shadow-xs">
      {/* Upper Meta Bar */}
      <div className="flex flex-wrap items-center justify-between px-6 py-3 bg-slate-50 border-b border-slate-100">
        <div className="flex items-center space-x-3 text-xs text-slate-500 font-mono">
          <span className="flex items-center text-slate-700 font-semibold font-sans">
            ERP Workspace
          </span>
          <span className="h-4 w-px bg-slate-200" />
          <span>Active Session ID: <span className="text-indigo-600 font-semibold">GRN-2026-X892</span></span>
          <span className="h-4 w-px bg-slate-200" />
          <span>Inbound Channel: <span className="text-slate-700">AP_MAILBOX_SECURE</span></span>
        </div>
        <div className="flex items-center space-x-4 text-xs font-mono">
          <span className="text-slate-500">API Gateway: <span className="text-emerald-600 font-semibold">ONLINE</span></span>
          <span className="h-4 w-px bg-slate-200" />
          <span className="text-slate-500">Auto-Matching Engine: <span className="text-indigo-600 font-semibold">v3.4-neural</span></span>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between px-6 py-4 gap-4">
        {/* Breadcrumbs and status */}
        <div className="flex items-center flex-wrap gap-3">
          <nav className="flex items-center space-x-1 text-sm font-medium text-slate-500">
            <span>Finance</span>
            <ChevronRight id="breadcrumb-arrow-1" className="h-4 w-4 text-slate-400" />
            <span className="text-slate-800 font-semibold">GRN Creation</span>
          </nav>
          
          <span className="h-5 w-px bg-slate-200 hidden sm:block" />

          {/* Status badge: 'Waiting for GRN' */}
          <div className="flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/60 shadow-xs animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 mr-1.5" />
            {invoice.status}
          </div>

          <div className="flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            Invoice: {invoice.invoiceNumber}
          </div>
        </div>

        {/* Invoice Summary Indicator */}
        <div className="flex items-center space-x-6 text-sm">
          <div className="text-right">
            <p className="text-xs text-slate-400 font-medium">VENDOR ENTITY</p>
            <p className="font-semibold text-slate-800">{invoice.vendorName}</p>
          </div>
          <div className="h-8 w-px bg-slate-200" />
          <div className="text-right">
            <p className="text-xs text-slate-400 font-medium font-mono">TOTAL VALUE</p>
            <p className="font-bold text-slate-900 font-mono text-base">
              ${invoice.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {invoice.currency}
            </p>
          </div>
        </div>
      </div>

      {/* 12-Step Horizontal Pipeline */}
      <div className="px-6 pb-4 pt-1 bg-slate-50 overflow-x-auto border-t border-slate-100 scrollbar-thin">
        <div className="flex items-center justify-between min-w-[1000px] py-2">
          {steps.map((step, idx) => {
            const isActive = step.number === activeStep;
            const isCompleted = step.status === 'completed' || step.number < activeStep;
            
            return (
              <div 
                key={step.number} 
                className={`flex items-center relative group flex-1 ${idx !== steps.length - 1 ? 'w-full' : ''}`}
              >
                {/* Connector Line */}
                {idx !== steps.length - 1 && (
                  <div 
                    className={`absolute left-5 top-1/2 -translate-y-1/2 w-full h-[2px] transition-colors duration-300 ${
                      isCompleted ? 'bg-indigo-600' : 'bg-slate-200'
                    }`} 
                  />
                )}

                {/* Step Node */}
                <div 
                  id={`step-node-${step.number}`}
                  className="relative z-10 flex flex-col items-center cursor-pointer"
                  onClick={() => onStepClick?.(step.number)}
                >
                  <div 
                    className={`h-9 w-9 rounded-full flex items-center justify-center border-2 shadow-xs transition-all duration-300 ${
                      isActive 
                        ? 'bg-indigo-50 border-indigo-600 ring-4 ring-indigo-100 text-indigo-700 font-bold scale-110' 
                        : isCompleted 
                        ? 'bg-indigo-600 border-indigo-600 text-white' 
                        : 'bg-white border-slate-300 text-slate-500 hover:border-slate-400'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <span className="text-xs font-mono font-bold">{step.number}</span>
                    )}
                  </div>
                  
                  {/* Step Label */}
                  <span className={`mt-1.5 text-[11px] font-medium transition-colors duration-300 truncate max-w-[80px] text-center ${
                    isActive ? 'text-indigo-700 font-bold' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                  }`}>
                    {step.name}
                  </span>
                </div>

                {/* Rich Tooltip */}
                <div className="absolute top-12 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-900 text-white text-xs rounded-lg p-3 shadow-xl z-50 w-52 pointer-events-none border border-slate-800">
                  <div className="font-semibold text-indigo-300 mb-1">
                    Step {step.number}: {step.name}
                  </div>
                  <div className="text-[11px] text-slate-200 leading-normal">
                    {step.description}
                  </div>
                  <div className="mt-1.5 pt-1.5 border-t border-slate-800 flex justify-between items-center text-[10px]">
                    <span className="text-slate-400">Status:</span>
                    <span className={`font-semibold ${
                      step.number === activeStep ? 'text-amber-400' : isCompleted ? 'text-emerald-400' : 'text-slate-400'
                    }`}>
                      {step.number === activeStep ? 'Active Processing' : isCompleted ? 'Validated' : 'Queued'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </header>
  );
}
