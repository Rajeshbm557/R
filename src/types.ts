export interface Invoice {
  invoiceNumber: string;
  vendorName: string;
  vendorAddress: string;
  invoiceDate: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  total: number;
  currency: string;
  status: string;
}

export interface InvoiceLineItem {
  id: string;
  itemCode: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  mappedPOLineId: string | null;
  ocrConfidence: number; // e.g. 0.95
  ocrBBox: {
    x: number; // percent from left
    y: number; // percent from top
    w: number; // percent width
    h: number; // percent height
  };
}

export interface POLine {
  id: string;
  poNumber: string;
  lineNo: number;
  itemCode: string;
  description: string;
  orderedQty: number;
  unitPrice: number;
  totalValue: number;
  remainingQty: number;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  type: 'info' | 'warning' | 'success' | 'change';
}

export interface WorkflowStep {
  number: number;
  name: string;
  status: 'completed' | 'active' | 'upcoming';
  description: string;
}
