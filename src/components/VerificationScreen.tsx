import React, { useState } from 'react';
import { ArrowLeft, Check, AlertTriangle, ShieldCheck, History, CornerDownLeft, Clock, User, PlusCircle } from 'lucide-react';
import { InvoiceLineItem, POLine, AuditLogEntry } from '../types';

interface VerificationScreenProps {
  invoiceItem: InvoiceLineItem;
  poLine: POLine;
  auditLogs: AuditLogEntry[];
  onAddComment: (comment: string) => void;
  onConfirmVerification: () => void;
  onCancel: () => void;
}

export default function VerificationScreen({
  invoiceItem,
  poLine,
  auditLogs,
  onAddComment,
  onConfirmVerification,
  onCancel
}: VerificationScreenProps) {
  const [commentText, setCommentText] = useState('');

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(commentText);
    setCommentText('');
  };

  // Calculations for diff
  const priceDiff = invoiceItem.unitPrice - poLine.unitPrice;
  const isPriceDifferent = priceDiff !== 0;
  const pricePercentDiff = ((priceDiff / poLine.unitPrice) * 100).toFixed(2);

  const isQtyDifferent = invoiceItem.quantity !== poLine.orderedQty;
  const isCodeDifferent = invoiceItem.itemCode !== poLine.itemCode;
  const isDescDifferent = invoiceItem.description !== poLine.description;

  return (
    <div className="flex flex-col lg:flex-row h-full bg-slate-50 overflow-hidden">
      {/* Left Column: Side-by-Side Diff Verification (70% wide) */}
      <div className="flex-1 overflow-y-auto p-6 border-r border-slate-200">
        
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center space-x-3">
            <button
              id="verification-back-btn"
              onClick={onCancel}
              className="p-2 hover:bg-slate-200 rounded-lg text-slate-600 transition-colors"
              title="Return to Line Matching"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
                  Step 6: Diff Verification
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-xs font-mono text-slate-500">GRN_VERIFY_LOCK_104</span>
              </div>
              <h1 className="text-xl font-bold text-slate-950 mt-1">
                Line Match Validation & Diff Audit
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/60">
              <AlertTriangle className="h-3 w-3 mr-1 text-amber-500" />
              Pending Discrepancy Approval
            </span>
          </div>
        </div>

        {/* Informational Warning Alert */}
        {isPriceDifferent && (
          <div className="mb-6 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-xl shadow-xs">
            <div className="flex space-x-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-amber-900">Contractual Unit Price Discrepancy Detected</h3>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  The invoice unit price is <span className="font-bold">${invoiceItem.unitPrice.toFixed(2)}</span>, which is <span className="font-bold text-rose-600">+${priceDiff.toFixed(2)} (+{pricePercentDiff}%)</span> above the authorized Purchase Order rate of <span className="font-bold">${poLine.unitPrice.toFixed(2)}</span>. This exceeds standard corporate tolerance thresholds of 2.0%. 
                </p>
                <p className="text-[11px] text-amber-700 mt-1 font-sans">
                  * Action Required: Provide a business rationale in the audit logs or accept terms to log authorization.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Side-by-Side Diff Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          
          {/* Purchase Order Specification (Source of Truth) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-700 font-mono font-bold text-sm">
                  PO
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Purchase Order Standard</h3>
                  <p className="text-[10px] text-slate-400 font-mono">PO Contract: {poLine.poNumber} | Line {poLine.lineNo}</p>
                </div>
              </div>
              <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
                Contractual Target
              </span>
            </div>

            {/* Attributes List */}
            <div className="space-y-4">
              {/* Part code */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Item/Part Code</span>
                <span className="font-mono text-xs font-black text-slate-900 mt-1 block">
                  {poLine.itemCode}
                </span>
              </div>

              {/* Description */}
              <div className={`p-3 rounded-lg border ${isDescDifferent ? 'bg-amber-50/20 border-amber-200/50' : 'bg-slate-50 border-slate-100'}`}>
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Line Description</span>
                <span className="text-xs text-slate-700 font-medium mt-1 block">
                  {poLine.description}
                </span>
                {isDescDifferent && (
                  <span className="text-[10px] text-amber-600 font-sans mt-1.5 block font-semibold">
                    * Minor naming mismatch detected
                  </span>
                )}
              </div>

              {/* Quantity */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Qty Allocated</span>
                  <span className="font-mono text-sm font-bold text-slate-900 mt-1 block">
                    {poLine.orderedQty} units
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Contract Price</span>
                  <span className="font-mono text-sm font-bold text-slate-900 mt-1 block">
                    ${poLine.unitPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Line total */}
              <div className="p-3.5 bg-slate-100 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 font-bold uppercase block tracking-wider">Authorized Value</span>
                <span className="font-mono text-base font-black text-slate-900 mt-0.5 block">
                  ${poLine.totalValue.toFixed(2)} USD
                </span>
              </div>
            </div>
          </div>

          {/* Extracted Inbound Invoice (Incoming Claim) */}
          <div className="bg-white border border-indigo-200 ring-2 ring-indigo-50 rounded-xl p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-indigo-100 pb-3.5 mb-4">
              <div className="flex items-center space-x-2.5">
                <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-700 font-mono font-bold text-sm">
                  INV
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Extracted Inbound Invoice</h3>
                  <p className="text-[10px] text-indigo-600 font-mono">Invoice Item ID: {invoiceItem.id}</p>
                </div>
              </div>
              <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full font-bold">
                Inbound Claim
              </span>
            </div>

            {/* Attributes List */}
            <div className="space-y-4">
              {/* Part code */}
              <div className={`p-3 rounded-lg border ${isCodeDifferent ? 'bg-amber-100/30 border-amber-300' : 'bg-emerald-50/20 border-emerald-200'}`}>
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Item/Part Code</span>
                <span className="font-mono text-xs font-black text-slate-900 mt-1 block flex items-center justify-between">
                  <span>{invoiceItem.itemCode}</span>
                  {isCodeDifferent ? (
                    <span className="text-[9px] font-mono bg-amber-500 text-white px-1.5 py-0.5 rounded font-bold">MISMATCH</span>
                  ) : (
                    <span className="text-[9px] font-mono bg-emerald-500 text-white px-1.5 py-0.5 rounded font-bold">MATCH</span>
                  )}
                </span>
              </div>

              {/* Description */}
              <div className={`p-3 rounded-lg border ${isDescDifferent ? 'bg-amber-100/30 border-amber-300' : 'bg-emerald-50/20 border-emerald-200'}`}>
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Line Description</span>
                <span className="text-xs text-slate-800 font-semibold mt-1 block">
                  {invoiceItem.description}
                </span>
                {isDescDifferent ? (
                  <span className="text-[10px] text-amber-700 font-sans mt-1.5 block font-bold">
                    * Extracted: Weatherproof vs PO: Coaxial
                  </span>
                ) : (
                  <span className="text-[10px] text-emerald-700 font-sans mt-1.5 block font-medium">
                    * Description matches contract exactly
                  </span>
                )}
              </div>

              {/* Quantity */}
              <div className="grid grid-cols-2 gap-3">
                <div className={`p-3 rounded-lg border ${isQtyDifferent ? 'bg-amber-100/30 border-amber-300' : 'bg-emerald-50/20 border-emerald-200'}`}>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Delivered Qty</span>
                  <span className="font-mono text-sm font-bold text-slate-900 mt-1 block flex items-center justify-between">
                    <span>{invoiceItem.quantity} units</span>
                    {isQtyDifferent && <span className="text-[10px] text-amber-600 font-bold">Diff: {invoiceItem.quantity - poLine.orderedQty}</span>}
                  </span>
                </div>
                
                {/* Price block */}
                <div className={`p-3 rounded-lg border ${isPriceDifferent ? 'bg-rose-50/50 border-rose-300 ring-1 ring-rose-50' : 'bg-emerald-50/20 border-emerald-200'}`}>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Inbound Price</span>
                  <span className="font-mono text-sm font-bold text-slate-900 mt-1 block flex items-center justify-between">
                    <span className={isPriceDifferent ? 'text-rose-700' : 'text-slate-900'}>${invoiceItem.unitPrice.toFixed(2)}</span>
                    {isPriceDifferent && <span className="text-[9px] font-mono bg-rose-600 text-white px-1.5 py-0.5 rounded font-bold">+{pricePercentDiff}%</span>}
                  </span>
                </div>
              </div>

              {/* Line total */}
              <div className="p-3.5 bg-indigo-50/70 rounded-lg border border-indigo-200">
                <span className="text-[10px] text-indigo-600 font-bold uppercase block tracking-wider">Total Claim Value</span>
                <span className="font-mono text-base font-black text-indigo-900 mt-0.5 block">
                  ${invoiceItem.amount.toFixed(2)} USD
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Central Verification Controls */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
          <div className="flex items-center space-x-3 mb-4">
            <ShieldCheck className="h-6 w-6 text-indigo-600 shrink-0" />
            <div>
              <h3 className="font-bold text-slate-900">Authorize Mapping Alignment</h3>
              <p className="text-xs text-slate-500">
                Accept terms and proceed with the remaining items in the 12-step Goods Receipt Note creation loop.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              id="confirm-verification-btn"
              onClick={onConfirmVerification}
              className="flex-1 inline-flex items-center justify-center px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm hover:shadow-md transition-all uppercase tracking-wider"
            >
              <Check className="h-4 w-4 mr-1.5" />
              Approve Match & Next Line
            </button>
            <button
              id="cancel-verification-btn"
              onClick={onCancel}
              className="px-4 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg transition-all"
            >
              Cancel Match
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Vertical Audit Trail Sidebar (30% wide) */}
      <div className="w-full lg:w-80 bg-white border-t lg:border-t-0 border-slate-200 flex flex-col h-full shrink-0">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <History className="h-4 w-4 text-slate-600" />
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Document Audit Trail
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            Realtime Log
          </span>
        </div>

        {/* Audit Trail List */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin">
          {auditLogs.slice().reverse().map((log) => {
            let badgeClass = 'bg-slate-100 text-slate-700 border-slate-200';
            if (log.type === 'success') badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-100';
            if (log.type === 'warning') badgeClass = 'bg-amber-50 text-amber-800 border-amber-100';
            if (log.type === 'change') badgeClass = 'bg-indigo-50 text-indigo-800 border-indigo-100';

            return (
              <div 
                key={log.id} 
                className="text-xs border-l-2 border-slate-200 pl-3.5 py-1 relative group hover:border-indigo-400 transition-colors"
              >
                {/* Bullet Node Indicator */}
                <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-slate-300 group-hover:bg-indigo-500 transition-colors" />

                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span className="font-mono text-slate-500 flex items-center gap-0.5 max-w-[80px] truncate" title={log.user}>
                    <User className="h-3 w-3" />
                    {log.user.split('@')[0]}
                  </span>
                </div>

                <div className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded border mt-1.5 ${badgeClass}`}>
                  {log.action}
                </div>

                <p className="text-slate-700 mt-1 font-sans text-[11px] leading-relaxed">
                  {log.details}
                </p>
              </div>
            );
          })}
        </div>

        {/* Add Comment/Action Form */}
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <form onSubmit={handleCommentSubmit} className="space-y-2">
            <label className="text-[10px] text-slate-500 font-bold uppercase block tracking-wider">
              Append Auditor Comment
            </label>
            <div className="relative">
              <input
                id="audit-comment-input"
                type="text"
                placeholder="Type explanation / note..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg pl-3 pr-8.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                title="Submit comment"
              >
                <PlusCircle className="h-4 w-4" />
              </button>
            </div>
            <p className="text-[9px] text-slate-400 leading-normal">
              Comments are digitally signed and committed to ERP system history upon approval.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
