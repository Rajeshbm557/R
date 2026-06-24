import { Invoice, InvoiceLineItem, POLine, AuditLogEntry, WorkflowStep } from './types';

export const mockInvoice: Invoice = {
  invoiceNumber: 'INV-2026-8842',
  vendorName: 'Global ElectroMech Systems Inc.',
  vendorAddress: '482 Logistics Blvd, Suite 10, Industrial District, IL 60611',
  invoiceDate: '2026-06-18',
  dueDate: '2026-07-18',
  subtotal: 11830.00,
  tax: 946.40,
  total: 12776.40,
  currency: 'USD',
  status: 'Waiting for GRN'
};

export const mockInvoiceLineItems: InvoiceLineItem[] = [
  {
    id: 'inv-item-1',
    itemCode: 'EM-4091',
    description: 'High-Torque Servo Motor (Industrial Grade)',
    quantity: 10,
    unitPrice: 450.00,
    amount: 4500.00,
    mappedPOLineId: 'po-line-1',
    ocrConfidence: 0.987,
    ocrBBox: { x: 5, y: 38, w: 90, h: 4.8 }
  },
  {
    id: 'inv-item-2',
    itemCode: 'EM-1102',
    description: 'Sealed Ball Bearings (20mm Stainless)',
    quantity: 250,
    unitPrice: 12.00,
    amount: 3000.00,
    mappedPOLineId: 'po-line-2',
    ocrConfidence: 0.954,
    ocrBBox: { x: 5, y: 44, w: 90, h: 4.8 }
  },
  {
    id: 'inv-item-3',
    itemCode: 'EM-9941',
    description: 'Armored Control Cable (50m Weatherproof)',
    quantity: 8,
    unitPrice: 185.00,
    amount: 1480.00,
    mappedPOLineId: null, // Start unmapped to prompt user mapping
    ocrConfidence: 0.991,
    ocrBBox: { x: 5, y: 50, w: 90, h: 4.8 }
  },
  {
    id: 'inv-item-4',
    itemCode: 'EM-0530',
    description: 'Digital Multimeter Unit (Calibrated)',
    quantity: 5,
    unitPrice: 320.00,
    amount: 1600.00,
    mappedPOLineId: 'po-line-4',
    ocrConfidence: 0.968,
    ocrBBox: { x: 5, y: 56, w: 90, h: 4.8 }
  },
  {
    id: 'inv-item-5',
    itemCode: 'EM-0044',
    description: 'Heavy Duty Steel Fasteners (100-Pack Box)',
    quantity: 50,
    unitPrice: 25.00,
    amount: 1250.00,
    mappedPOLineId: 'po-line-5',
    ocrConfidence: 0.923,
    ocrBBox: { x: 5, y: 62, w: 90, h: 4.8 }
  }
];

export const mockPOLines: POLine[] = [
  {
    id: 'po-line-1',
    poNumber: 'PO-2026-0301',
    lineNo: 1,
    itemCode: 'EM-4091',
    description: 'High-Torque Servo Motor (Industrial Grade)',
    orderedQty: 10,
    unitPrice: 450.00,
    totalValue: 4500.00,
    remainingQty: 10
  },
  {
    id: 'po-line-2',
    poNumber: 'PO-2026-0301',
    lineNo: 2,
    itemCode: 'EM-1102',
    description: 'Sealed Ball Bearings (20mm Stainless)',
    orderedQty: 250,
    unitPrice: 12.00,
    totalValue: 3000.00,
    remainingQty: 250
  },
  {
    id: 'po-line-3',
    poNumber: 'PO-2026-0301',
    lineNo: 3,
    itemCode: 'EM-9941',
    description: 'Armored Control Cable (50m Coaxial)', // Note minor difference in description & price
    orderedQty: 10,
    unitPrice: 180.00,
    totalValue: 1800.00,
    remainingQty: 10
  },
  {
    id: 'po-line-4',
    poNumber: 'PO-2026-0301',
    lineNo: 4,
    itemCode: 'EM-0530',
    description: 'Digital Multimeter Unit (Calibrated)',
    orderedQty: 5,
    unitPrice: 320.00,
    totalValue: 1600.00,
    remainingQty: 5
  },
  {
    id: 'po-line-5',
    poNumber: 'PO-2026-0301',
    lineNo: 5,
    itemCode: 'EM-0044',
    description: 'Heavy Duty Steel Fasteners (100-Pack Box)',
    orderedQty: 55, // Extra ordered
    unitPrice: 25.00,
    totalValue: 1375.00,
    remainingQty: 55
  },
  {
    id: 'po-line-6',
    poNumber: 'PO-2026-0301',
    lineNo: 6,
    itemCode: 'EM-8812',
    description: 'Industrial Alternator Unit (Auxiliary)',
    orderedQty: 2,
    unitPrice: 900.00,
    totalValue: 1800.00,
    remainingQty: 2
  }
];

export const mockWorkflowSteps: WorkflowStep[] = [
  { number: 1, name: 'Ingestion', status: 'completed', description: 'Document uploaded & virus scanned.' },
  { number: 2, name: 'OCR Extract', status: 'completed', description: 'Deep learning OCR extraction completed.' },
  { number: 3, name: 'Header Audit', status: 'completed', description: 'Tax registration & address verified.' },
  { number: 4, name: 'Vendor Match', status: 'completed', description: 'Global ElectroMech matched with vendor DB.' },
  { number: 5, name: 'Line Mapping', status: 'active', description: 'Map invoice items to Purchase Order items.' },
  { number: 6, name: 'Diff Audit', status: 'upcoming', description: 'Side-by-side reconciliation of PO differences.' },
  { number: 7, name: 'Price Audit', status: 'upcoming', description: 'Tolerance and exchange rates audit.' },
  { number: 8, name: 'Approval Routing', status: 'upcoming', description: 'Routing to Finance Supervisor.' },
  { number: 9, name: 'ERP Sync', status: 'upcoming', description: 'Simulation of NetSuite posting payload.' },
  { number: 10, name: 'GL Assignment', status: 'upcoming', description: 'Double entry ledger coding configuration.' },
  { number: 11, name: 'Logging & Sec', status: 'upcoming', description: 'Immutability hash written to blockchain.' },
  { number: 12, name: 'Voucher Release', status: 'upcoming', description: 'GRN voucher posted and ERP confirmation.' }
];

export const mockAuditLogs: AuditLogEntry[] = [
  {
    id: 'log-1',
    timestamp: '2026-06-24T01:10:12',
    user: 'system_daemon',
    action: 'Document Received',
    details: 'Invoice INV-2026-8842 uploaded from AP inbound mailbox.',
    type: 'info'
  },
  {
    id: 'log-2',
    timestamp: '2026-06-24T01:10:14',
    user: 'ocr_service_v4',
    action: 'OCR Pipeline Finished',
    details: 'OCR bounding-box detection completed with mean confidence of 96.46%.',
    type: 'success'
  },
  {
    id: 'log-3',
    timestamp: '2026-06-24T01:10:20',
    user: 'system_daemon',
    action: 'Vendor Autodetect',
    details: 'Tax ID US-9948210-B matches Global ElectroMech Systems Inc.',
    type: 'info'
  },
  {
    id: 'log-4',
    timestamp: '2026-06-24T01:12:45',
    user: 'rajeshbm557@gmail.com',
    action: 'Workspace Opened',
    details: 'User entered GRN line validation interface.',
    type: 'info'
  }
];
