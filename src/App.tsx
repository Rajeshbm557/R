import { useState } from 'react';
import { 
  mockInvoice, 
  mockInvoiceLineItems, 
  mockPOLines, 
  mockWorkflowSteps, 
  mockAuditLogs 
} from './mockData';
import { InvoiceLineItem, POLine, AuditLogEntry, WorkflowStep } from './types';
import TopBar from './components/TopBar';
import InvoiceViewer from './components/InvoiceViewer';
import DataGrid from './components/DataGrid';
import VerificationScreen from './components/VerificationScreen';
import ConfirmationModal from './components/ConfirmationModal';
import { Check, ShieldCheck, FileSpreadsheet, ListTodo, AlertTriangle, ArrowRightLeft } from 'lucide-react';

export default function App() {
  // --- Core Domain States ---
  const [invoice, setInvoice] = useState(mockInvoice);
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>(mockInvoiceLineItems);
  const [poLines] = useState<POLine[]>(mockPOLines);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(mockAuditLogs);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>(mockWorkflowSteps);
  
  // --- UI Layout / Navigation States ---
  const [selectedItemId, setSelectedItemId] = useState<string | null>('inv-item-3'); // Default to unmapped item EM-9941 to prompt user immediately
  const [isVerificationMode, setIsVerificationMode] = useState(false);
  const [activeStep, setActiveStep] = useState(5); // Current step is 5 - Line Mapping
  
  // --- Modal / Proposed Change States ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [pendingMatch, setPendingMatch] = useState<{ itemId: string; poLineId: string | null } | null>(null);

  // --- Helper: Find item by ID ---
  const getSelectedInvoiceItem = (): InvoiceLineItem | null => {
    if (!selectedItemId) return null;
    return lineItems.find(item => item.id === selectedItemId) || null;
  };

  // --- Action: Select an Invoice Item ---
  const handleSelectItem = (id: string) => {
    setSelectedItemId(id);
  };

  // --- Action: Proposed PO line mapping dropdown changed ---
  const handleMapLineItem = (invoiceItemId: string, poLineId: string | null) => {
    const item = lineItems.find(li => li.id === invoiceItemId);
    if (!item) return;

    // Do nothing if unchanged
    if (item.mappedPOLineId === poLineId) return;

    // Open confirmation modal with proposed transition details
    setPendingMatch({ itemId: invoiceItemId, poLineId });
    setSelectedItemId(invoiceItemId); // focus on this item
    setIsModalOpen(true);
  };

  // --- Action: Confirm Assignment in Modal ---
  const handleConfirmModal = () => {
    if (!pendingMatch) return;
    const { itemId, poLineId } = pendingMatch;
    
    // Find the item and proposed PO line details for the log
    const item = lineItems.find(li => li.id === itemId);
    const poLine = poLines.find(po => po.id === poLineId);
    
    // Update line items mapping
    setLineItems(prevItems => 
      prevItems.map(li => li.id === itemId ? { ...li, mappedPOLineId: poLineId } : li)
    );

    // Append Audit Trail
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().split('.')[0],
      user: 'rajeshbm557@gmail.com',
      action: poLineId ? 'PO Mapping Reassigned' : 'PO Mapping Cleared',
      details: poLineId && item
        ? `User mapped Invoice item ${item.itemCode} to PO Contract Line ${poLine?.lineNo} (${poLine?.itemCode}).`
        : `User cleared Purchase Order association for Invoice item ${item?.itemCode}.`,
      type: 'change'
    };
    setAuditLogs(prev => [...prev, newLog]);

    // Close modal
    setIsModalOpen(false);
    setPendingMatch(null);

    // Automatically transition to Step 6: Diff Verification screen
    setIsVerificationMode(true);
    setActiveStep(6); // Step 6 is Diff Audit
    
    // Update step list statuses visually
    setWorkflowSteps(prevSteps => 
      prevSteps.map(step => {
        if (step.number === 5) return { ...step, status: 'completed' };
        if (step.number === 6) return { ...step, status: 'active' };
        return step;
      })
    );
  };

  // --- Action: Cancel Assignment in Modal ---
  const handleCancelModal = () => {
    setIsModalOpen(false);
    setPendingMatch(null);
  };

  // --- Action: Approve Validation in Verification view (Next) ---
  const handleConfirmVerification = () => {
    const activeItem = getSelectedInvoiceItem();
    if (!activeItem) return;

    const matchedPoLine = poLines.find(po => po.id === activeItem.mappedPOLineId);

    // Append Audit Trail
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().split('.')[0],
      user: 'rajeshbm557@gmail.com',
      action: 'Match Verified',
      details: matchedPoLine
        ? `Auditor verified side-by-side diff. Accept tolerance parameters for ${activeItem.itemCode} ➜ PO Line ${matchedPoLine.lineNo}.`
        : `Auditor verified cleared state for item ${activeItem.itemCode}.`,
      type: 'success'
    };
    setAuditLogs(prev => [...prev, newLog]);

    // Transition back to main list
    setIsVerificationMode(false);
    setActiveStep(5); // Step 5 - Line Mapping
    
    // Reset steps states
    setWorkflowSteps(prevSteps => 
      prevSteps.map(step => {
        if (step.number === 5) return { ...step, status: 'active' };
        if (step.number === 6) return { ...step, status: 'upcoming' };
        return step;
      })
    );

    // AUTO-ADVANCE LOOP: Select the next unmapped line item to speed up processing
    const nextUnmappedItem = lineItems.find(li => li.id !== activeItem.id && li.mappedPOLineId === null);
    if (nextUnmappedItem) {
      setSelectedItemId(nextUnmappedItem.id);
    } else {
      // If all are mapped, select the first item or let them know they are done
      const firstItem = lineItems[0];
      if (firstItem) setSelectedItemId(firstItem.id);
    }
  };

  // --- Action: Cancel/Revert on the verification screen ---
  const handleCancelVerification = () => {
    // Return to primary dashboard
    setIsVerificationMode(false);
    setActiveStep(5);

    setWorkflowSteps(prevSteps => 
      prevSteps.map(step => {
        if (step.number === 5) return { ...step, status: 'active' };
        if (step.number === 6) return { ...step, status: 'upcoming' };
        return step;
      })
    );
  };

  // --- Action: Add Comment in Audit Trail Sidebar ---
  const handleAddComment = (commentText: string) => {
    const activeItem = getSelectedInvoiceItem();
    const newLog: AuditLogEntry = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().split('.')[0],
      user: 'rajeshbm557@gmail.com',
      action: 'Auditor Comment Added',
      details: activeItem
        ? `[Comment regarding ${activeItem.itemCode}]: "${commentText}"`
        : `[General Comment]: "${commentText}"`,
      type: 'info'
    };
    setAuditLogs(prev => [...prev, newLog]);
  };

  // --- Action: Neural Auto-Match Lines (Bulk reconciliation) ---
  const handleAutoMatchAll = () => {
    // Map items automatically if they share the itemCode and are currently unmapped
    let matchCount = 0;
    const updatedItems = lineItems.map(item => {
      if (item.mappedPOLineId === null) {
        // Find a PO line with matching itemCode
        const matchedPo = poLines.find(po => po.itemCode === item.itemCode);
        if (matchedPo) {
          matchCount++;
          return { ...item, mappedPOLineId: matchedPo.id };
        }
      }
      return item;
    });

    if (matchCount > 0) {
      setLineItems(updatedItems);
      
      const newLog: AuditLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString().split('.')[0],
        user: 'system_daemon',
        action: 'Neural Auto-Match Sync',
        details: `Neural match optimizer executed. Auto-mapped ${matchCount} line items with confidence exceeding 95%.`,
        type: 'success'
      };
      setAuditLogs(prev => [...prev, newLog]);

      // Set selection to the first mapped or any remaining unmapped item
      const firstUnmapped = updatedItems.find(item => item.mappedPOLineId === null);
      if (firstUnmapped) {
        setSelectedItemId(firstUnmapped.id);
      }
    }
  };

  // Find proposed lines for the Modal
  const getPendingModalData = () => {
    if (!pendingMatch) return { item: null, prevPo: null, nextPo: null };
    const item = lineItems.find(li => li.id === pendingMatch.itemId) || null;
    const prevPo = item ? poLines.find(po => po.id === item.mappedPOLineId) || null : null;
    const nextPo = pendingMatch.poLineId ? poLines.find(po => po.id === pendingMatch.poLineId) || null : null;
    return { item, prevPo, nextPo };
  };

  const { item: modalItem, prevPo: modalPrevPo, nextPo: modalNextPo } = getPendingModalData();
  const currentActiveItem = getSelectedInvoiceItem();
  const currentActivePOLine = currentActiveItem && currentActiveItem.mappedPOLineId 
    ? poLines.find(po => po.id === currentActiveItem.mappedPOLineId) || null 
    : null;

  // Render App
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-100 text-slate-900 font-sans antialiased">
      {/* Top Header / Nav Bar / Progress Pipeline */}
      <TopBar 
        steps={workflowSteps} 
        invoice={invoice} 
        activeStep={activeStep}
        onStepClick={(num) => {
          // Allow switching views if the step clicked is validated
          if (num === 5 && isVerificationMode) {
            setIsVerificationMode(false);
            setActiveStep(5);
          } else if (num === 6 && !isVerificationMode && currentActiveItem?.mappedPOLineId) {
            setIsVerificationMode(true);
            setActiveStep(6);
          }
        }}
      />

      {/* Main Workspace Frame */}
      <main className="flex-1 overflow-hidden relative">
        {isVerificationMode && currentActiveItem && currentActivePOLine ? (
          /* High-Fidelity Step 6 Verification screen */
          <VerificationScreen
            invoiceItem={currentActiveItem}
            poLine={currentActivePOLine}
            auditLogs={auditLogs}
            onAddComment={handleAddComment}
            onConfirmVerification={handleConfirmVerification}
            onCancel={handleCancelVerification}
          />
        ) : (
          /* High-Fidelity Split-Screen Invoice Processing workspace */
          <div className="flex h-full flex-col lg:flex-row">
            {/* Left 40% Column - Digital PDF Viewer with OCR Overlays */}
            <div className="w-full lg:w-[40%] h-[40vh] lg:h-full shrink-0">
              <InvoiceViewer
                invoice={invoice}
                lineItems={lineItems}
                selectedItemId={selectedItemId}
                onSelectItem={handleSelectItem}
              />
            </div>

            {/* Right 60% Column - PO Line Mapping Grid */}
            <div className="flex-1 h-[60vh] lg:h-full">
              <DataGrid
                lineItems={lineItems}
                poLines={poLines}
                selectedItemId={selectedItemId}
                onSelectItem={handleSelectItem}
                onMapLineItem={handleMapLineItem}
                onAutoMatchAll={handleAutoMatchAll}
              />
            </div>
          </div>
        )}
      </main>

      {/* Glassmorphic confirmation modal */}
      <ConfirmationModal
        isOpen={isModalOpen}
        item={modalItem}
        previousPOLine={modalPrevPo}
        newPOLine={modalNextPo}
        onConfirm={handleConfirmModal}
        onCancel={handleCancelModal}
      />
    </div>
  );
}
