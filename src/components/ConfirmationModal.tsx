import { AlertTriangle, AlertCircle, HelpCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import { InvoiceLineItem, POLine } from '../types';

interface ConfirmationModalProps {
  isOpen: boolean;
  item: InvoiceLineItem | null;
  previousPOLine: POLine | null;
  newPOLine: POLine | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationModal({
  isOpen,
  item,
  previousPOLine,
  newPOLine,
  onConfirm,
  onCancel
}: ConfirmationModalProps) {
  if (!isOpen || !item) return null;

  const isPriceDifferent = newPOLine ? item.unitPrice !== newPOLine.unitPrice : false;
  const priceDiff = newPOLine ? item.unitPrice - newPOLine.unitPrice : 0;
  const pricePercentDiff = newPOLine ? ((priceDiff / newPOLine.unitPrice) * 100).toFixed(1) : '0';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark backdrop blur */}
      <div 
        id="modal-backdrop"
        onClick={onCancel}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-md transition-opacity duration-300" 
      />

      {/* Glassmorphic Modal Dialog Box */}
      <div 
        id="modal-container"
        className="relative w-full max-w-lg bg-white/95 border border-slate-200/80 rounded-2xl shadow-2xl p-6 overflow-hidden backdrop-blur-xl transition-all scale-100 animate-in fade-in-50 zoom-in-95 duration-150"
      >
        {/* Dynamic Warning Icon Banner */}
        <div className="flex items-center space-x-3 mb-4 text-amber-600">
          <div className="h-10 w-10 rounded-full bg-amber-50 flex items-center justify-center">
            {isPriceDifferent ? (
              <ShieldAlert className="h-5 w-5 text-rose-600" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              {isPriceDifferent ? 'Tolerance Discrepancy Flag' : 'Reassign Purchase Order Allocation'}
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              System Action Required: PO Matching Transition Link
            </p>
          </div>
        </div>

        {/* Details of item being changed */}
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 mb-4">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Extracted Invoice Line</span>
          <span className="font-mono text-xs font-black text-indigo-950 mt-1 block">
            {item.itemCode}
          </span>
          <span className="text-xs text-slate-700 font-medium mt-0.5 block line-clamp-1">
            {item.description}
          </span>
          <span className="text-xs font-mono font-bold text-slate-900 mt-1.5 block">
            Extracted Invoice Rate: ${item.unitPrice.toFixed(2)} (Qty: {item.quantity})
          </span>
        </div>

        {/* Transition flow visualizer */}
        <div className="grid grid-cols-5 gap-1 items-center mb-5 text-center text-xs">
          <div className="col-span-2 p-2.5 bg-slate-100 border border-slate-200 rounded-lg">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Previous Link</span>
            <span className="font-mono text-slate-800 font-semibold truncate block">
              {previousPOLine ? `Line ${previousPOLine.lineNo}` : 'UNMAPPED'}
            </span>
          </div>

          <div className="col-span-1 flex justify-center">
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </div>

          <div className="col-span-2 p-2.5 bg-indigo-50 border border-indigo-100 rounded-lg">
            <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-wider block mb-1">Proposed Match</span>
            <span className="font-mono text-indigo-900 font-bold truncate block">
              {newPOLine ? `Line ${newPOLine.lineNo}` : 'UNMAPPED'}
            </span>
          </div>
        </div>

        {/* Price Difference Indicator in Modal */}
        {newPOLine && isPriceDifferent && (
          <div className="mb-5 p-3.5 bg-rose-50 border border-rose-100 rounded-lg text-rose-950 text-xs">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 text-rose-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold">Contractual Mismatch Detected</p>
                <p className="text-[11px] text-rose-700 mt-0.5 leading-relaxed">
                  Mapping to PO Line {newPOLine.lineNo} will trigger a diff validation check. Inbound Price (${item.unitPrice.toFixed(2)}) is <span className="font-bold text-rose-800">+{pricePercentDiff}%</span> higher than Purchase Order Rate (${newPOLine.unitPrice.toFixed(2)}).
                </p>
              </div>
            </div>
          </div>
        )}

        {!isPriceDifferent && newPOLine && (
          <div className="mb-5 p-3.5 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-950 text-xs">
            <div className="flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-emerald-800">Exact Rate Match</p>
                <p className="text-[11px] text-emerald-700 mt-0.5 leading-relaxed">
                  Proposed PO line rate matches the invoice unit price perfectly (${item.unitPrice.toFixed(2)}).
                </p>
              </div>
            </div>
          </div>
        )}

        <p className="text-xs text-slate-500 mb-5 leading-normal font-sans">
          To maintain rigorous financial audit standards, confirming this match will log the transition and redirect you to the **Reconciliation Diff & Audit Trail Workspace**.
        </p>

        {/* Confirmation buttons */}
        <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
          <button
            id="modal-cancel-btn"
            onClick={onCancel}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-all"
          >
            Go Back
          </button>
          <button
            id="modal-confirm-btn"
            onClick={onConfirm}
            className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-xs hover:shadow transition-all uppercase tracking-wide flex items-center gap-1.5"
          >
            Confirm & Verify Diff
          </button>
        </div>
      </div>
    </div>
  );
}
