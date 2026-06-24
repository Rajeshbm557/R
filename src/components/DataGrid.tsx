import { useState } from 'react';
import { Search, Info, AlertTriangle, ArrowRightLeft, Layers, SlidersHorizontal, CheckCircle } from 'lucide-react';
import { InvoiceLineItem, POLine } from '../types';

interface DataGridProps {
  lineItems: InvoiceLineItem[];
  poLines: POLine[];
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
  onMapLineItem: (invoiceItemId: string, poLineId: string | null) => void;
  onAutoMatchAll: () => void;
}

export default function DataGrid({
  lineItems,
  poLines,
  selectedItemId,
  onSelectItem,
  onMapLineItem,
  onAutoMatchAll
}: DataGridProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'mapped' | 'unmapped'>('all');

  // Filter items based on user search and filter tabs
  const filteredItems = lineItems.filter(item => {
    const matchesSearch = 
      item.itemCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterStatus === 'all') return matchesSearch;
    if (filterStatus === 'mapped') return matchesSearch && item.mappedPOLineId !== null;
    if (filterStatus === 'unmapped') return matchesSearch && item.mappedPOLineId === null;
    return matchesSearch;
  });

  // Find associated PO Line helper
  const getPOLine = (id: string | null): POLine | undefined => {
    if (!id) return undefined;
    return poLines.find(po => po.id === id);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Grid Controls Area */}
      <div className="bg-white border-b border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-950 flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-600" />
              Goods Receipt Note (GRN) Line-Mapping Table
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Align extracted invoice line items to authorized Purchase Order (PO-2026-0301) line allocations.
            </p>
          </div>
          <button
            id="bulk-auto-match-btn"
            onClick={onAutoMatchAll}
            className="inline-flex items-center justify-center px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow transition-all font-sans shrink-0 gap-1.5"
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            Neural Auto-Match Lines
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200/60">
            <button
              id="filter-all-btn"
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                filterStatus === 'all'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              All Extracted Lines ({lineItems.length})
            </button>
            <button
              id="filter-mapped-btn"
              onClick={() => setFilterStatus('mapped')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                filterStatus === 'mapped'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Mapped ({lineItems.filter(i => i.mappedPOLineId !== null).length})
            </button>
            <button
              id="filter-unmapped-btn"
              onClick={() => setFilterStatus('unmapped')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                filterStatus === 'unmapped'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50 hover:bg-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Unmapped ({lineItems.filter(i => i.mappedPOLineId === null).length})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              id="grid-search-input"
              type="text"
              placeholder="Filter by part or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-8.5 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all font-sans"
            />
          </div>
        </div>
      </div>

      {/* Main Grid Table */}
      <div className="flex-1 overflow-auto p-4">
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <table className="w-full table-auto text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-mono text-[10px] tracking-wider uppercase border-b border-slate-200">
                <th className="py-3 px-4 w-12 text-center">Status</th>
                <th className="py-3 px-4 w-28">Part Number</th>
                <th className="py-3 px-4">Invoice Line Details (Extracted)</th>
                <th className="py-3 px-4 text-right w-20">Qty</th>
                <th className="py-3 px-4 text-right w-24">Unit Price</th>
                <th className="py-3 px-4 text-right w-24">Total Amt</th>
                <th className="py-3 px-4 w-64">Purchase Order Line Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-sans">
                    <Info className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                    No line items match your active filters or search terms.
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const isSelected = selectedItemId === item.id;
                  const poLine = getPOLine(item.mappedPOLineId);
                  
                  return (
                    <tr
                      key={item.id}
                      id={`grid-row-${item.id}`}
                      onClick={() => onSelectItem(item.id)}
                      className={`group transition-all duration-150 cursor-pointer ${
                        isSelected 
                          ? 'bg-indigo-50/50 font-medium' 
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      {/* Mapping Status Badge */}
                      <td className="py-3.5 px-4 text-center">
                        {item.mappedPOLineId ? (
                          <span 
                            className="inline-flex h-2 w-2 rounded-full bg-indigo-500" 
                            title="Line Mapped Successfully"
                          />
                        ) : (
                          <span 
                            className="inline-flex h-2 w-2 rounded-full bg-amber-500 animate-ping" 
                            title="Unmapped Line - Action Required"
                          />
                        )}
                      </td>

                      {/* Part Number Code */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-slate-900 bg-slate-100 group-hover:bg-slate-200/70 px-1.5 py-0.5 rounded transition-colors">
                          {item.itemCode}
                        </span>
                      </td>

                      {/* Invoice details */}
                      <td className="py-3.5 px-4 pr-3 max-w-[240px]">
                        <p className="text-slate-800 line-clamp-1 group-hover:text-indigo-950 transition-colors">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-mono text-slate-400">
                            OCR Confidence: 
                            <span className={`font-semibold ml-0.5 ${
                              item.ocrConfidence > 0.95 ? 'text-emerald-600' : 'text-amber-500'
                            }`}>
                              {(item.ocrConfidence * 100).toFixed(1)}%
                            </span>
                          </span>
                        </div>
                      </td>

                      {/* Qty */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700">
                        {item.quantity}
                      </td>

                      {/* Unit Price */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-700">
                        ${item.unitPrice.toFixed(2)}
                      </td>

                      {/* Total Amount */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        ${item.amount.toFixed(2)}
                      </td>

                      {/* PO Mapping Dropdown Selection */}
                      <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="relative">
                          <select
                            id={`po-dropdown-${item.id}`}
                            value={item.mappedPOLineId || ''}
                            onChange={(e) => {
                              const value = e.target.value === '' ? null : e.target.value;
                              onMapLineItem(item.id, value);
                            }}
                            className={`w-full text-xs rounded-lg px-2.5 py-1.5 font-sans border shadow-xs focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                              item.mappedPOLineId 
                                ? 'bg-indigo-50/40 text-indigo-900 border-indigo-200 hover:bg-indigo-50' 
                                : 'bg-amber-50/40 text-amber-900 border-amber-200 hover:bg-amber-50 animate-pulse'
                            }`}
                          >
                            <option value="">-- UNMAPPED (Select PO Allocation) --</option>
                            {poLines.map(po => {
                              // Is this PO line already mapped to another item?
                              const isOtherMapped = lineItems.some(li => li.id !== item.id && li.mappedPOLineId === po.id);
                              
                              return (
                                <option key={po.id} value={po.id}>
                                  Line {po.lineNo}: {po.itemCode} - {po.description.substring(0, 30)}... [Order Qty: {po.orderedQty} @ ${po.unitPrice}] {isOtherMapped ? '(ALREADY MAPPED)' : ''}
                                </option>
                              );
                            })}
                          </select>
                          
                          {/* Indicator Details on mapping */}
                          {poLine && (
                            <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500 font-sans pl-1">
                              <span className="font-semibold text-slate-700">Matched PO Line {poLine.lineNo}</span>
                              <span className="text-slate-300">|</span>
                              <span>PO Price: ${poLine.unitPrice}</span>
                              {poLine.unitPrice !== item.unitPrice && (
                                <span className="text-amber-500 font-semibold inline-flex items-center gap-0.5">
                                  <AlertTriangle className="h-3 w-3" />
                                  Price Diff
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid footer metrics */}
      <div className="bg-slate-100 border-t border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex flex-wrap gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-indigo-600" />
            Mapped: <span className="font-semibold text-slate-900">{lineItems.filter(i => i.mappedPOLineId !== null).length} of {lineItems.length} lines</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Unmapped: <span className="font-semibold text-slate-900">{lineItems.filter(i => i.mappedPOLineId === null).length} items remaining</span>
          </span>
        </div>
        <div>
          <span>PO Contract Reference: </span>
          <span className="font-mono font-bold text-indigo-700">PO-2026-0301 (General Machinery & Spares)</span>
        </div>
      </div>
    </div>
  );
}
