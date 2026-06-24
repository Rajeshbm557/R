import { useState } from 'react';
import { FileText, Search, ZoomIn, ZoomOut, Check, HelpCircle, Eye, AlertCircle } from 'lucide-react';
import { Invoice, InvoiceLineItem } from '../types';

interface InvoiceViewerProps {
  invoice: Invoice;
  lineItems: InvoiceLineItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string) => void;
}

export default function InvoiceViewer({ invoice, lineItems, selectedItemId, onSelectItem }: InvoiceViewerProps) {
  // Simple Zoom Controls state (purely cosmetic/interactive)
  const [zoom, setZoom] = useState(100);

  const handleZoomIn = () => setZoom(z => Math.min(z + 10, 130));
  const handleZoomOut = () => setZoom(z => Math.max(z - 10, 80));

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-700 select-none">
      {/* OCR & View Controls Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center space-x-2">
          <FileText className="h-5 w-5 text-indigo-400" />
          <span className="text-sm font-semibold text-white">Digital Document (A4_PDF)</span>
        </div>
        
        {/* Zoom controls */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-1.5 bg-slate-900 rounded-md p-1 border border-slate-700">
            <button 
              id="zoom-out-btn"
              onClick={handleZoomOut}
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="text-slate-300 font-mono w-10 text-center">{zoom}%</span>
            <button 
              id="zoom-in-btn"
              onClick={handleZoomIn}
              className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
          
          <span className="text-xs text-slate-500 bg-slate-900 px-2 py-1 rounded border border-slate-700/50 font-mono">
            CONFIDENCE: 96.5%
          </span>
        </div>
      </div>

      {/* OCR Analytics bar */}
      <div className="grid grid-cols-3 gap-2 px-4 py-2.5 bg-slate-800/50 border-b border-slate-700 text-[11px] font-mono">
        <div className="text-slate-400">
          Source: <span className="text-indigo-400">Inbound_A4.pdf</span>
        </div>
        <div className="text-slate-400 text-center">
          Engine: <span className="text-indigo-400">Gemini-OCR-v2</span>
        </div>
        <div className="text-slate-400 text-right">
          Layers: <span className="text-emerald-400">OCR_HIGHLIGHTS</span>
        </div>
      </div>

      {/* PDF Scroll Area */}
      <div className="flex-1 p-6 overflow-y-auto bg-slate-950 flex justify-center items-start scrollbar-thin">
        {/* Document Wrapper */}
        <div 
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          className="relative w-full max-w-lg bg-white text-slate-950 p-8 shadow-2xl rounded-xs border border-slate-200 transition-transform duration-200 aspect-[1/1.4] overflow-hidden"
        >
          {/* Subtle Watermark */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
            <div className="text-9xl font-bold border-12 border-slate-950 rounded-full p-12 rotate-12">
              AUDITED
            </div>
          </div>

          {/* Document Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5 mb-5 relative">
            <div>
              <div className="flex items-center space-x-1.5 text-slate-900">
                <span className="font-sans font-black text-lg tracking-wider">GLOBAL ELECTROMECH</span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono mt-1">
                Tax ID: US-9948210-B | Web: www.global-electromech.com
              </p>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">
                {invoice.vendorAddress}
              </p>
            </div>
            
            <div className="text-right">
              <span className="inline-block bg-slate-900 text-white text-[10px] font-mono tracking-widest uppercase px-2 py-0.5 mb-1.5">
                INBOUND INVOICE
              </span>
              <p className="text-sm font-black text-slate-950 font-mono">{invoice.invoiceNumber}</p>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">DATE: {invoice.invoiceDate}</p>
              <p className="text-[10px] text-slate-500 font-mono">DUE DATE: {invoice.dueDate}</p>
            </div>
          </div>

          {/* Billing Info Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6 text-[10px]">
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200/60">
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">BILL TO</p>
              <p className="font-bold text-slate-900">Acme Heavy Industries LLC</p>
              <p className="text-slate-500 mt-0.5">Corporate Procurement Dept.</p>
              <p className="text-slate-500">100 Enterprise Way, Suite 400</p>
              <p className="text-slate-500">Chicago, IL 60601</p>
            </div>
            <div className="bg-slate-50 p-2.5 rounded border border-slate-200/60 relative">
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-1">SHIPPING METADATA</p>
              <p className="font-bold text-slate-900">Carrier: DHL Express Freight</p>
              <p className="text-slate-500 mt-0.5">Consignment ID: CON-4421-Y8</p>
              <p className="text-slate-500">Delivery Challan: DC-2026-991</p>
              <p className="text-slate-500">PO Ref Link: <span className="text-indigo-600 font-mono font-bold">PO-2026-0301</span></p>

              {/* Verified Stamp Badge */}
              <div className="absolute right-2 bottom-2 rotate-12 opacity-80 border-2 border-indigo-600/70 text-indigo-700 rounded px-1.5 py-0.5 text-[8px] font-mono font-bold">
                MAPPING STAGE
              </div>
            </div>
          </div>

          {/* Invoice Body Table Header */}
          <div className="grid grid-cols-12 gap-1 bg-slate-900 text-white p-1.5 text-[9px] font-bold tracking-wider rounded-t">
            <div className="col-span-1 text-center">LN</div>
            <div className="col-span-2">ITEM CODE</div>
            <div className="col-span-5">DESCRIPTION</div>
            <div className="col-span-1 text-right">QTY</div>
            <div className="col-span-1.5 text-right">UNIT PRICE</div>
            <div className="col-span-1.5 text-right">AMOUNT</div>
          </div>

          {/* Interactive Line Items Area */}
          <div className="relative border border-t-0 border-slate-200 min-h-[220px]">
            {lineItems.map((item, index) => {
              const isSelected = selectedItemId === item.id;
              
              return (
                <div 
                  key={item.id}
                  id={`invoice-item-ocr-${item.id}`}
                  onClick={() => onSelectItem(item.id)}
                  className={`grid grid-cols-12 gap-1 p-2 text-[10px] items-center border-b border-slate-100 transition-all cursor-pointer relative ${
                    isSelected 
                      ? 'bg-indigo-50/70 font-semibold text-indigo-950' 
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="col-span-1 text-center font-mono text-[9px] text-slate-400">
                    {index + 1}
                  </div>
                  <div className="col-span-2 font-mono font-bold text-slate-900">
                    {item.itemCode}
                  </div>
                  <div className="col-span-5 truncate text-slate-800 pr-1">
                    {item.description}
                  </div>
                  <div className="col-span-1 text-right font-mono text-slate-900">
                    {item.quantity}
                  </div>
                  <div className="col-span-1.5 text-right font-mono text-slate-900">
                    ${item.unitPrice.toFixed(2)}
                  </div>
                  <div className="col-span-1.5 text-right font-mono font-bold text-slate-950">
                    ${item.amount.toFixed(2)}
                  </div>

                  {/* OCR Highlight Overlay (simulates bounding box) */}
                  <div 
                    className={`absolute inset-0 pointer-events-none transition-all duration-300 ${
                      isSelected 
                        ? 'border-2 border-indigo-600 bg-indigo-500/10' 
                        : 'border border-dashed border-amber-400/40 bg-amber-400/5 hover:bg-amber-400/10'
                    }`} 
                  />

                  {/* Tiny OCR Confidence pill */}
                  {isSelected && (
                    <div className="absolute right-1 -top-2 z-50 px-1 py-0.5 rounded text-[8px] font-mono font-bold bg-indigo-600 text-white shadow-md flex items-center gap-1">
                      <Check className="h-2 w-2" />
                      OCR: {(item.ocrConfidence * 100).toFixed(1)}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Invoice Totals Block */}
          <div className="mt-5 border-t border-slate-200 pt-3 flex justify-between">
            {/* Barcode and notes */}
            <div className="w-[45%]">
              <div className="font-mono text-[8px] text-slate-400 leading-relaxed mb-3">
                Terms: Net 30 Days. Payments can be routed via digital clearinghouse or ACH under corporate routing rules. Automated invoice matching and verification processed in sandbox mode.
              </div>
              
              {/* Fake Barcode */}
              <div className="flex flex-col space-y-0.5 select-none">
                <div className="flex space-x-[1px] h-7 bg-white">
                  {[...Array(32)].map((_, i) => (
                    <div 
                      key={i} 
                      className="bg-slate-950" 
                      style={{ width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2)}px` }} 
                    />
                  ))}
                </div>
                <span className="font-mono text-[8px] tracking-[4px] text-slate-400 text-center uppercase">
                  *INV-2026-8842-SECURE*
                </span>
              </div>
            </div>

            {/* Calculations block */}
            <div className="w-[45%] text-[10px] space-y-1.5">
              <div className="flex justify-between text-slate-500 font-mono">
                <span>SUBTOTAL:</span>
                <span>${invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500 font-mono">
                <span>TAX (8.0%):</span>
                <span>${invoice.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t-2 border-slate-900 pt-1.5 text-slate-900 font-bold font-mono text-xs">
                <span>TOTAL AMOUNT:</span>
                <span>${invoice.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer certification */}
          <div className="mt-6 border-t border-slate-100 pt-2 flex items-center justify-between text-[8px] text-slate-400 font-mono">
            <span>SECURE INBOUND AP DIGEST HASH: a59cf2b8e...</span>
            <span>PAGE 1 OF 1</span>
          </div>
        </div>
      </div>

      {/* Floating Interactive Prompt */}
      <div className="p-4 bg-slate-800 border-t border-slate-700 text-xs">
        <div className="flex items-start space-x-2.5 text-indigo-300">
          <HelpCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-slate-200">Did you know?</p>
            <p className="text-slate-400 leading-relaxed">
              Hover or select a line on the invoice to see OCR highlights. Map the unmapped <span className="text-amber-400 font-semibold font-mono">EM-9941</span> on the right data grid to trigger the verification diff modal.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
