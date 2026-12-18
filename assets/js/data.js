window.AGD = {
  meta: {
    key: 'ap',
    name: 'AP Exception Agent',
    tag: 'Autonomous invoice triage',
    titleSuffix: 'FPA AI · AP Exception Agent',
    store: 'fpa.apagent.state.v1',
    contextTag: 'SAP FI-AP · simulated',
    entityLabel: 'Company code',
    queueTitle: 'Invoice exception queue',
    queueSub: 'Invoices blocked from payment by SAP',
    recordTitle: 'Invoice, PO & goods receipt',
    recordSub: 'Three-way match evidence pulled from SAP',
    draftTitle: 'Proposed resolution',
    draftHint: 'Editable before posting. Nothing is written back to SAP in this prototype.',
    actionRun: 'Run agent',
    actionApprove: 'Approve & post',
    actionReject: 'Reject',
    actionEscalate: 'Escalate',
    actionReopen: 'Reopen case',
    approvedVerb: 'posted to SAP',
    pendingVerb: 'ready for review',
    copilotName: 'AP Agent Copilot',
    copilotPlaceholder: 'Ask about exceptions, duplicates, confidence or guardrails…',
    valueLabel: 'value at risk',
    statusLabels: {
      new: 'Unassigned', running: 'Agent running', ready: 'Ready for review',
      approved: 'Posted to SAP', rejected: 'Rejected', escalated: 'Escalated', auto: 'Auto-posted'
    }
  },
  org: {
    name: 'SAPBDC Consulting LLC',
    entityType: 'US GAAP · USD group currency',
    fiscalYear: 'FY2026',
    hq: 'Austin, TX'
  },
  todayLong: 'Monday, 9 November 2026',
  todayISO: '2026-11-09',
  disclaimer: 'Prototype with deterministic sample data. Agent runs, SAP reads and postings are simulated in the browser — no ERP connection and no write-back.',
  policy: {
    maxAutoValue: 50000,
    tolerancePct: 1.5,
    dualApprovalValue: 25000,
    duplicateWindowDays: 90,
    highRiskAuto: false
  },
  copilotPrompts: [
    'What needs my approval today?',
    'Show duplicate invoice risk',
    'Where is confidence lowest?',
    'Summarize value at risk'
  ],
  entities: [
    { id: 'all', name: 'Group scope', short: 'Group scope' },
    { id: '1000', name: 'SAPBDC US · 1000', short: 'US · 1000' },
    { id: '2000', name: 'SAPBDC Canada · 2000', short: 'Canada · 2000' },
    { id: '3000', name: 'SAPBDC UK · 3000', short: 'UK · 3000' },
    { id: '4000', name: 'SAPBDC Germany · 4000', short: 'Germany · 4000' },
    { id: '5000', name: 'SAPBDC APAC · 5000', short: 'APAC · 5000' }
  ],
  trend: [
    { label: 'W40', open: 18, resolved: 22 },
    { label: 'W41', open: 21, resolved: 25 },
    { label: 'W42', open: 17, resolved: 29 },
    { label: 'W43', open: 23, resolved: 31 },
    { label: 'W44', open: 20, resolved: 34 },
    { label: 'W45', open: 14, resolved: 38 }
  ],
  cases: [
    {
      id: 'EXC-2041', title: 'Invoice exceeds PO by $4,820', vendor: 'Northwind Facilities Ltd', vendorId: 'V-100482',
      entity: '1000', type: 'Price variance', po: '4500098123', invoice: '5100123410', gr: '5000987712',
      amount: 48200, amountUsd: 48200, currency: 'USD', invoiceDate: '2026-10-28', dueDate: '2026-11-27',
      ageDays: 12, risk: 'Medium', confidence: 92, owner: 'Priya Raman', summary: 'Invoice price is 11.1% above the purchase order line price. Quantity and goods receipt agree.',
      recommendation: 'Hold the variance and request a supplier credit note for $4,820.00, or route a PO price change for controller approval.', action: 'Request credit note', rootCause: 'Unit price increased after PO release without an approved change order.',
      findings: ['PO price $43,380.00 vs invoice $48,200.00', 'Goods receipt quantity fully matched', 'Vendor has no open credit notes'],
      evidence: [
        { label: 'Invoice amount', value: '$48,200.00', tone: '', icon: 'file-text' },
        { label: 'PO value', value: '$43,380.00', tone: 'amber', icon: 'shopping-cart' },
        { label: 'GR value', value: '$43,380.00', tone: 'green', icon: 'package-check' },
        { label: 'Variance', value: '+$4,820.00 · 11.1%', tone: 'red', icon: 'trending-up' },
        { label: 'Tolerance', value: '1.5% · breached', tone: 'red', icon: 'gauge' },
        { label: 'Duplicate check', value: 'No match in 90 days', tone: 'green', icon: 'copy-check' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: '5100123410', amount: '$48,200.00', status: 'Blocked', tone: 'red' },
        { doc: 'Purchase order', ref: '4500098123', amount: '$43,380.00', status: 'Released', tone: 'green' },
        { doc: 'Goods receipt', ref: '5000987712', amount: '$43,380.00', status: 'Posted', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Pulled blocked invoice 5100123410 for company code 1000.', result: 'Block code 52 · price variance' },
        { title: 'Match invoice to PO and GR', tool: '3-way match', detail: 'Compared line price, quantity and receipt value.', result: 'Quantity matched · price variance 11.1%' },
        { title: 'Search duplicate history', tool: 'Duplicate scan', detail: 'Scanned 90 days of invoices for vendor V-100482.', result: 'No duplicate candidate found' },
        { title: 'Draft supplier resolution', tool: 'Resolution planner', detail: 'Selected credit-note workflow within the tolerance policy.', result: 'Credit note request drafted' }
      ],
      draft: 'Supplier: Northwind Facilities Ltd (V-100482)\nInvoice 5100123410 is blocked in SAP for a price variance of $4,820.00 (11.1%) against PO 4500098123.\n\nProposed resolution: request a credit note for $4,820.00 before releasing payment. If the supplier confirms an approved price increase, route a PO change order to the controller with the attached evidence.\n\nDo not post until the variance is resolved.'
    },
    {
      id: 'EXC-2042', title: 'Possible duplicate of invoice 5100119874', vendor: 'Helix Cloud Services Inc', vendorId: 'V-100311',
      entity: '1000', type: 'Duplicate invoice', po: '4500097655', invoice: '5100124002', gr: '—',
      amount: 86400, amountUsd: 86400, currency: 'USD', invoiceDate: '2026-11-02', dueDate: '2026-12-02',
      ageDays: 7, risk: 'High', confidence: 97, owner: 'Daniel Okafor', summary: 'A second invoice with the same amount and service period was posted 11 days ago under a different invoice number.',
      recommendation: 'Block payment and confirm service period with the vendor. Recover the duplicate if confirmed.', action: 'Block duplicate payment', rootCause: 'Vendor rebilled the October cloud subscription under a new invoice number.',
      findings: ['Prior invoice 5100119874 paid on 2026-10-22', 'Same amount and service period', 'No credit note on account'],
      evidence: [
        { label: 'Invoice amount', value: '$86,400.00', tone: '', icon: 'file-text' },
        { label: 'Prior invoice', value: '5100119874 · paid', tone: 'red', icon: 'copy' },
        { label: 'Match score', value: '98% duplicate', tone: 'red', icon: 'scan-search' },
        { label: 'Service period', value: 'Oct 2026 · repeated', tone: 'amber', icon: 'calendar' },
        { label: 'Vendor account', value: 'No open credit', tone: 'amber', icon: 'wallet' },
        { label: 'Payment terms', value: 'Net 30 · not due', tone: 'green', icon: 'clock' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: '5100124002', amount: '$86,400.00', status: 'Blocked', tone: 'red' },
        { doc: 'Prior invoice', ref: '5100119874', amount: '$86,400.00', status: 'Paid', tone: 'green' },
        { doc: 'Purchase order', ref: '4500097655', amount: '$86,400.00', status: 'Consumed', tone: 'amber' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Detected duplicate-suspicion block on invoice 5100124002.', result: 'Block code 71 · duplicate' },
        { title: 'Scan payment history', tool: 'Invoice ledger', detail: 'Compared vendor, amount and service period across 90 days.', result: 'Prior paid invoice matched at 98%' },
        { title: 'Verify purchase order consumption', tool: 'PO analytics', detail: 'Checked remaining PO value and consumed quantity.', result: 'PO fully consumed by prior invoice' },
        { title: 'Draft recovery action', tool: 'Resolution planner', detail: 'Prepared payment block and supplier confirmation request.', result: 'Duplicate payment block drafted' }
      ],
      draft: 'Supplier: Helix Cloud Services Inc (V-100311)\nInvoice 5100124002 appears to duplicate invoice 5100119874, which was paid on 2026-10-22 for the same October service period.\n\nProposed resolution: keep the payment block, ask the vendor to confirm the billing period and issue a credit note if the duplicate is confirmed. Do not release payment before vendor confirmation.'
    },
    {
      id: 'EXC-2043', title: 'Goods receipt missing for $128,500 invoice', vendor: 'Meridian Industrial Supply', vendorId: 'V-100128',
      entity: '2000', type: 'Missing GR', po: '4500098401', invoice: 'CA-771204', gr: '—',
      amount: 128500, amountUsd: 94120, currency: 'CAD', invoiceDate: '2026-10-30', dueDate: '2026-11-29',
      ageDays: 10, risk: 'High', confidence: 81, owner: 'Sofia Tremblay', summary: 'No goods receipt exists for the full PO quantity. Warehouse confirms partial delivery of 60%.',
      recommendation: 'Accrue the received portion only and request the supplier to invoice the remaining quantity after delivery.', action: 'Partial accrual', rootCause: 'Supplier invoiced ahead of the final delivery milestone.',
      findings: ['PO quantity 1,000 units · received 600', 'Invoice covers full 1,000 units', 'Warehouse ticket WH-88421 confirms 600 units'],
      evidence: [
        { label: 'Invoice amount', value: 'CA$128,500.00', tone: '', icon: 'file-text' },
        { label: 'PO value', value: 'CA$128,500.00', tone: 'green', icon: 'shopping-cart' },
        { label: 'Goods received', value: '600 / 1,000 units', tone: 'amber', icon: 'package' },
        { label: 'Accrual basis', value: 'CA$77,100.00', tone: 'cyan', icon: 'calculator' },
        { label: 'Delivery ticket', value: 'WH-88421', tone: 'green', icon: 'clipboard-check' },
        { label: 'Supplier status', value: 'Active · preferred', tone: 'green', icon: 'building-2' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'CA-771204', amount: 'CA$128,500.00', status: 'Blocked', tone: 'red' },
        { doc: 'Purchase order', ref: '4500098401', amount: 'CA$128,500.00', status: 'Open', tone: 'amber' },
        { doc: 'Goods receipt', ref: '5000990021', amount: 'CA$77,100.00', status: 'Partial', tone: 'amber' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice CA-771204 blocked for missing goods receipt.', result: 'Block code 43 · GR missing' },
        { title: 'Reconcile PO and receipt', tool: '3-way match', detail: 'Compared ordered, received and invoiced quantities.', result: 'Received 60% · invoiced 100%' },
        { title: 'Review warehouse evidence', tool: 'Logistics', detail: 'Retrieved delivery ticket and receiving notes.', result: 'WH-88421 confirms 600 units' },
        { title: 'Draft partial accrual', tool: 'Resolution planner', detail: 'Calculated the received-value accrual and vendor follow-up.', result: 'CA$77,100 accrual proposed' }
      ],
      draft: 'Supplier: Meridian Industrial Supply (V-100128)\nInvoice CA-771204 covers 1,000 units, but only 600 units have been received against PO 4500098401 (ticket WH-88421).\n\nProposed resolution: accrue CA$77,100.00 for the received quantity and ask the supplier to reissue the remaining CA$51,400.00 after the final delivery. Hold the balance of the payment.'
    },
    {
      id: 'EXC-2044', title: 'Tax code mismatch on professional services', vendor: 'Brightline Advisory GmbH', vendorId: 'V-200074',
      entity: '4000', type: 'Tax mismatch', po: '4500098019', invoice: 'DE-884120', gr: '5000989120',
      amount: 24360, amountUsd: 26309, currency: 'EUR', invoiceDate: '2026-10-25', dueDate: '2026-11-24',
      ageDays: 15, risk: 'Medium', confidence: 88, owner: 'Lena Hoffmann', summary: 'The invoice applies 19% VAT to a service that is reverse-charged under the German VAT rules for the consulting engagement.',
      recommendation: 'Ask the supplier to reissue with reverse-charge note and tax code V0. No cash impact expected.', action: 'Request reissued invoice', rootCause: 'Supplier master tax configuration does not reflect the reverse-charge agreement.',
      findings: ['Invoice VAT EUR 4,628.40', 'Contract states reverse charge', 'Previous three invoices used tax code V0'],
      evidence: [
        { label: 'Invoice amount', value: '€24,360.00', tone: '', icon: 'file-text' },
        { label: 'VAT applied', value: '€4,628.40 · 19%', tone: 'red', icon: 'percent' },
        { label: 'Expected tax code', value: 'V0 · reverse charge', tone: 'cyan', icon: 'landmark' },
        { label: 'Contract clause', value: 'Section 4.2', tone: 'green', icon: 'file-check-2' },
        { label: 'Prior invoices', value: '3 × tax code V0', tone: 'green', icon: 'history' },
        { label: 'Cash impact', value: '€0.00 after reissue', tone: 'green', icon: 'wallet' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'DE-884120', amount: '€24,360.00', status: 'Tax hold', tone: 'red' },
        { doc: 'Purchase order', ref: '4500098019', amount: '€20,560.00', status: 'Released', tone: 'green' },
        { doc: 'Service entry', ref: '5000989120', amount: '€20,560.00', status: 'Posted', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Opened invoice DE-884120 from the tax mismatch block.', result: 'Block code 64 · tax code' },
        { title: 'Validate tax determination', tool: 'SAP tax engine', detail: 'Compared contract terms, supplier master and prior postings.', result: 'Reverse charge expected · V0' },
        { title: 'Quantify exposure', tool: 'Tax analyzer', detail: 'Calculated VAT difference and cash impact of reissue.', result: '€4,628.40 VAT · no net cash impact' },
        { title: 'Draft supplier request', tool: 'Resolution planner', detail: 'Prepared invoice reissue request with contract reference.', result: 'Reissue request drafted' }
      ],
      draft: 'Supplier: Brightline Advisory GmbH (V-200074)\nInvoice DE-884120 applies 19% German VAT (€4,628.40) to services that are subject to reverse charge under section 4.2 of the engagement contract.\n\nProposed resolution: request a reissued invoice with tax code V0 and the reverse-charge note. Hold the current invoice until the corrected document is received.'
    },
    {
      id: 'EXC-2045', title: 'Supplier bank change needs verification', vendor: 'Cobalt Logistics Pte Ltd', vendorId: 'V-500219',
      entity: '5000', type: 'Bank change', po: '4500097770', invoice: 'SG-441209', gr: '5000988210',
      amount: 39200, amountUsd: 29110, currency: 'SGD', invoiceDate: '2026-10-31', dueDate: '2026-11-30',
      ageDays: 9, risk: 'High', confidence: 74, owner: 'Wei Ling Tan', summary: 'The invoice quotes a new bank account that differs from the vendor master. A callback was requested and is not yet logged.',
      recommendation: 'Do not update the bank master until a dual-channel callback is completed and verified by treasury.', action: 'Hold for callback', rootCause: 'Vendor master bank details were not updated; invoice carries an unverified account.',
      findings: ['Account ending 8891 differs from master 4420', 'No callback evidence in the case', 'Invoice amount and PO agree'],
      evidence: [
        { label: 'Invoice amount', value: 'S$39,200.00', tone: '', icon: 'file-text' },
        { label: 'Bank account', value: '•••• 8891 · new', tone: 'red', icon: 'landmark' },
        { label: 'Master account', value: '•••• 4420 · verified', tone: 'green', icon: 'shield-check' },
        { label: 'Callback status', value: 'Not completed', tone: 'red', icon: 'phone-off' },
        { label: 'PO match', value: '100% · amount and qty', tone: 'green', icon: 'check-check' },
        { label: 'Treasury review', value: 'Required', tone: 'amber', icon: 'users' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'SG-441209', amount: 'S$39,200.00', status: 'Payment hold', tone: 'red' },
        { doc: 'Purchase order', ref: '4500097770', amount: 'S$39,200.00', status: 'Released', tone: 'green' },
        { doc: 'Vendor master', ref: 'V-500219', amount: 'Acct •••• 4420', status: 'Verified', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice SG-441209 flagged for bank detail change.', result: 'Block code 82 · bank change' },
        { title: 'Compare vendor master', tool: 'Vendor master', detail: 'Compared remit-to account with the approved master record.', result: 'Mismatch · 8891 vs 4420' },
        { title: 'Check callback evidence', tool: 'Case history', detail: 'Searched for treasury callback and approval records.', result: 'No callback evidence found' },
        { title: 'Draft control action', tool: 'Resolution planner', detail: 'Prepared dual-channel verification task for treasury.', result: 'Payment hold and callback drafted' }
      ],
      draft: 'Supplier: Cobalt Logistics Pte Ltd (V-500219)\nInvoice SG-441209 quotes bank account ending 8891, which differs from the verified vendor master account ending 4420. No callback evidence is present.\n\nProposed resolution: keep the payment on hold, complete a dual-channel callback with treasury, and update the vendor master only after independent verification. Escalate to the finance control owner if the bank change is confirmed.'
    },
    {
      id: 'EXC-2046', title: 'No purchase order for $18,750 invoice', vendor: 'Atlas Legal Partners', vendorId: 'V-100902',
      entity: '1000', type: 'No PO', po: '—', invoice: '5100123887', gr: '—',
      amount: 18750, amountUsd: 18750, currency: 'USD', invoiceDate: '2026-11-01', dueDate: '2026-12-01',
      ageDays: 8, risk: 'High', confidence: 69, owner: 'Priya Raman', summary: 'Invoice is not linked to a purchase order. A legal services retainer exists but the invoice was submitted outside the PO process.',
      recommendation: 'Route to legal budget owner for after-the-fact PO approval or reject the invoice and request PO-backed resubmission.', action: 'Route for approval', rootCause: 'Invoice submitted outside the procurement channel for a recurring retainer.',
      findings: ['No PO reference on invoice', 'Legal retainer contract expires 2026-12-31', 'Budget owner approval missing'],
      evidence: [
        { label: 'Invoice amount', value: '$18,750.00', tone: '', icon: 'file-text' },
        { label: 'PO reference', value: 'None', tone: 'red', icon: 'file-x-2' },
        { label: 'Contract', value: 'Retainer · active', tone: 'amber', icon: 'file-signature' },
        { label: 'Budget owner', value: 'Legal · unapproved', tone: 'amber', icon: 'user-x' },
        { label: 'Vendor risk', value: 'Low · 6 year tenure', tone: 'green', icon: 'shield-check' },
        { label: 'Payment terms', value: 'Net 30 · not due', tone: 'green', icon: 'clock' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: '5100123887', amount: '$18,750.00', status: 'No PO', tone: 'red' },
        { doc: 'Contract', ref: 'CTR-LEG-2026', amount: '$225,000 / yr', status: 'Active', tone: 'green' },
        { doc: 'Purchase order', ref: '—', amount: '$0.00', status: 'Missing', tone: 'red' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Opened invoice 5100123887 from the no-PO block.', result: 'Block code 09 · no PO' },
        { title: 'Search contract coverage', tool: 'Contract repository', detail: 'Looked for an active retainer that permits invoicing.', result: 'Retainer found · no PO linkage' },
        { title: 'Check budget owner approval', tool: 'Workflow', detail: 'Retrieved the legal cost-centre approval trail.', result: 'Approval missing for this invoice' },
        { title: 'Draft routing action', tool: 'Resolution planner', detail: 'Selected after-the-fact approval path for the budget owner.', result: 'Approval task drafted' }
      ],
      draft: 'Supplier: Atlas Legal Partners (V-100902)\nInvoice 5100123887 for $18,750.00 has no purchase order. An active legal retainer exists, but the invoice was submitted outside the procurement process.\n\nProposed resolution: route to the legal budget owner for after-the-fact PO approval. If approval is not granted, reject the invoice and request a PO-backed resubmission.'
    },
    {
      id: 'EXC-2047', title: 'Quantity variance of 120 units', vendor: 'Peak Components Ltd', vendorId: 'V-300441',
      entity: '3000', type: 'Quantity variance', po: '4500098207', invoice: 'UK-330981', gr: '5000989430',
      amount: 31680, amountUsd: 40100, currency: 'GBP', invoiceDate: '2026-10-27', dueDate: '2026-11-26',
      ageDays: 13, risk: 'Medium', confidence: 90, owner: 'Amelia Clarke', summary: 'The invoice bills 1,320 units, while the PO and goods receipt show 1,200 units accepted.',
      recommendation: 'Pay the matched quantity and request a corrected invoice for the 120-unit difference after receipt verification.', action: 'Pay matched quantity', rootCause: 'Supplier invoiced units still in transit and not yet received.',
      findings: ['PO quantity 1,200', 'Received 1,200', 'Invoiced 1,320 · +10%'],
      evidence: [
        { label: 'Invoice amount', value: '£31,680.00', tone: '', icon: 'file-text' },
        { label: 'PO value', value: '£28,800.00', tone: 'green', icon: 'shopping-cart' },
        { label: 'GR quantity', value: '1,200 units', tone: 'green', icon: 'package-check' },
        { label: 'Invoiced quantity', value: '1,320 units', tone: 'red', icon: 'boxes' },
        { label: 'Variance', value: '+120 units · £2,880', tone: 'amber', icon: 'delta' },
        { label: 'Duplicate check', value: 'No match', tone: 'green', icon: 'copy-check' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'UK-330981', amount: '£31,680.00', status: 'Blocked', tone: 'red' },
        { doc: 'Purchase order', ref: '4500098207', amount: '£28,800.00', status: 'Released', tone: 'green' },
        { doc: 'Goods receipt', ref: '5000989430', amount: '£28,800.00', status: 'Posted', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice UK-330981 blocked for quantity variance.', result: 'Block code 46 · quantity' },
        { title: 'Reconcile quantities', tool: '3-way match', detail: 'Compared invoiced, ordered and received units.', result: '120 units invoiced without receipt' },
        { title: 'Verify receiving notes', tool: 'Logistics', detail: 'Checked open deliveries and warehouse tickets.', result: 'No additional receipt logged' },
        { title: 'Draft matched payment', tool: 'Resolution planner', detail: 'Prepared partial payment for the received quantity.', result: '£28,800 matched · £2,880 held' }
      ],
      draft: 'Supplier: Peak Components Ltd (V-300441)\nInvoice UK-330981 bills 1,320 units, but PO 4500098207 and goods receipt 5000989430 support 1,200 units.\n\nProposed resolution: release payment for the matched £28,800.00 and request a corrected invoice for the additional 120 units once they are received. Hold the £2,880.00 variance.'
    },
    {
      id: 'EXC-2048', title: 'Currency conversion variance on EUR invoice', vendor: 'Vista Packaging SA', vendorId: 'V-400118',
      entity: '3000', type: 'Currency variance', po: '4500097922', invoice: 'UK-330744', gr: '5000988770',
      amount: 21450, amountUsd: 27180, currency: 'GBP', invoiceDate: '2026-10-24', dueDate: '2026-11-23',
      ageDays: 16, risk: 'Low', confidence: 95, owner: 'Amelia Clarke', summary: 'FX rate used by the supplier differs from the SAP rate on the PO by 0.7%, inside the contractual tolerance of 1.5%.',
      recommendation: 'Accept the variance and post at the SAP rate; the difference is within the approved tolerance.', action: 'Post within tolerance', rootCause: 'Supplier used a month-end FX rate instead of the PO-date rate.',
      findings: ['Variance 0.7%', 'Policy tolerance 1.5%', 'Amount impact £148.20'],
      evidence: [
        { label: 'Invoice amount', value: '£21,450.00', tone: '', icon: 'file-text' },
        { label: 'PO amount', value: '£21,301.80', tone: 'green', icon: 'shopping-cart' },
        { label: 'FX variance', value: '0.7%', tone: 'green', icon: 'arrow-left-right' },
        { label: 'Tolerance', value: '1.5% · within', tone: 'green', icon: 'gauge' },
        { label: 'Cash impact', value: '£148.20', tone: 'amber', icon: 'wallet' },
        { label: 'Duplicate check', value: 'No match', tone: 'green', icon: 'copy-check' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'UK-330744', amount: '£21,450.00', status: 'Blocked', tone: 'amber' },
        { doc: 'Purchase order', ref: '4500097922', amount: '£21,301.80', status: 'Released', tone: 'green' },
        { doc: 'Goods receipt', ref: '5000988770', amount: '£21,301.80', status: 'Posted', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice UK-330744 blocked for currency variance.', result: 'Block code 57 · FX variance' },
        { title: 'Recompute FX exposure', tool: 'SAP currency', detail: 'Compared supplier rate with the PO-date SAP rate.', result: '0.7% variance · £148.20' },
        { title: 'Apply tolerance policy', tool: 'Policy engine', detail: 'Evaluated the variance against the 1.5% threshold.', result: 'Within tolerance · auto-post eligible' },
        { title: 'Draft posting note', tool: 'Resolution planner', detail: 'Prepared the posting recommendation and audit note.', result: 'Post at SAP rate' }
      ],
      draft: 'Supplier: Vista Packaging SA (V-400118)\nInvoice UK-330744 uses a supplier FX rate that differs from the PO-date SAP rate by 0.7% (£148.20).\n\nProposed resolution: accept the difference because it is within the approved 1.5% tolerance, post the invoice at the SAP rate and retain this note for audit. No supplier action is required.'
    },
    {
      id: 'EXC-2049', title: 'Duplicate freight charge across two invoices', vendor: 'Summit Freight Co', vendorId: 'V-100655',
      entity: '1000', type: 'Duplicate invoice', po: '4500098555', invoice: '5100124550', gr: '5000990101',
      amount: 12780, amountUsd: 12780, currency: 'USD', invoiceDate: '2026-11-04', dueDate: '2026-12-04',
      ageDays: 5, risk: 'High', confidence: 87, owner: 'Daniel Okafor', summary: 'Freight charge of $1,280 appears on both this invoice and invoice 5100124011 posted four days earlier for the same shipment.',
      recommendation: 'Hold the freight line only and request a credit note for $1,280; the underlying goods lines are valid.', action: 'Request freight credit', rootCause: 'Freight was added to the invoice after the shipment was already billed separately.',
      findings: ['Same shipment SH-22841 on both invoices', 'Freight $1,280 billed twice', 'Goods lines and PO match'],
      evidence: [
        { label: 'Invoice amount', value: '$12,780.00', tone: '', icon: 'file-text' },
        { label: 'Duplicate line', value: '$1,280.00 freight', tone: 'red', icon: 'copy' },
        { label: 'Prior invoice', value: '5100124011 · posted', tone: 'green', icon: 'receipt' },
        { label: 'Shipment', value: 'SH-22841 · same', tone: 'amber', icon: 'truck' },
        { label: 'Goods match', value: '100% · PO and GR', tone: 'green', icon: 'check-check' },
        { label: 'Duplicate score', value: '87% · line level', tone: 'amber', icon: 'scan-search' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: '5100124550', amount: '$12,780.00', status: 'Partial hold', tone: 'amber' },
        { doc: 'Prior invoice', ref: '5100124011', amount: '$11,500.00', status: 'Posted', tone: 'green' },
        { doc: 'Shipment', ref: 'SH-22841', amount: '$1,280 freight', status: 'Billed', tone: 'red' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice 5100124550 from the duplicate-suspicion block.', result: 'Block code 71 · duplicate' },
        { title: 'Compare line-level detail', tool: 'Invoice ledger', detail: 'Matched shipment and freight lines against prior invoices.', result: 'Freight line duplicated · goods valid' },
        { title: 'Check shipment records', tool: 'Logistics', detail: 'Confirmed shipment SH-22841 was billed once.', result: 'Second freight charge identified' },
        { title: 'Draft partial credit', tool: 'Resolution planner', detail: 'Prepared a line-level credit request and matched payment.', result: '$11,500 payable · $1,280 held' }
      ],
      draft: 'Supplier: Summit Freight Co (V-100655)\nInvoice 5100124550 repeats the $1,280.00 freight charge already billed on invoice 5100124011 for shipment SH-22841.\n\nProposed resolution: request a credit note for the duplicated freight line and pay the validated $11,500.00 goods amount. Keep the freight line blocked until the credit note is received.'
    },
    {
      id: 'EXC-2050', title: 'Missing GR on milestone billing', vendor: 'Orion Engineering LLC', vendorId: 'V-100733',
      entity: '2000', type: 'Missing GR', po: '4500098333', invoice: 'CA-771388', gr: '—',
      amount: 76200, amountUsd: 55800, currency: 'CAD', invoiceDate: '2026-10-29', dueDate: '2026-11-28',
      ageDays: 11, risk: 'Medium', confidence: 84, owner: 'Sofia Tremblay', summary: 'Milestone 2 invoice has been received, but the service entry sheet is missing and the project manager has not confirmed completion.',
      recommendation: 'Request the service entry sheet from the project manager; accrue after confirmation.', action: 'Request service entry', rootCause: 'Milestone completion was not documented in the service entry workflow.',
      findings: ['Milestone 2 · 40% of contract', 'Service entry missing', 'Project manager confirmation pending'],
      evidence: [
        { label: 'Invoice amount', value: 'CA$76,200.00', tone: '', icon: 'file-text' },
        { label: 'Contract value', value: 'CA$190,500.00', tone: 'green', icon: 'file-signature' },
        { label: 'Milestone', value: '2 of 4 · 40%', tone: 'cyan', icon: 'milestone' },
        { label: 'Service entry', value: 'Missing', tone: 'red', icon: 'clipboard-x' },
        { label: 'PM confirmation', value: 'Pending', tone: 'amber', icon: 'user-clock' },
        { label: 'Prior milestone', value: 'Paid · on time', tone: 'green', icon: 'history' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'CA-771388', amount: 'CA$76,200.00', status: 'Blocked', tone: 'red' },
        { doc: 'Purchase order', ref: '4500098333', amount: 'CA$76,200.00', status: 'Open', tone: 'amber' },
        { doc: 'Service entry', ref: '—', amount: 'CA$0.00', status: 'Missing', tone: 'red' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded milestone invoice CA-771388 with a missing goods receipt.', result: 'Block code 43 · service entry' },
        { title: 'Review contract milestones', tool: 'Contract repository', detail: 'Mapped the invoice to milestone 2 of the engineering contract.', result: '40% milestone · CA$76,200' },
        { title: 'Check project confirmation', tool: 'Project system', detail: 'Searched for service entry and project manager sign-off.', result: 'No confirmation posted' },
        { title: 'Draft confirmation request', tool: 'Resolution planner', detail: 'Prepared a project manager task with the milestone evidence.', result: 'Service entry request drafted' }
      ],
      draft: 'Supplier: Orion Engineering LLC (V-100733)\nInvoice CA-771388 relates to milestone 2 of PO 4500098333, but no service entry sheet or project manager confirmation is posted.\n\nProposed resolution: request the service entry from the project manager. Once confirmed, accrue CA$76,200.00 and release payment under the contract terms.'
    },
    {
      id: 'EXC-2051', title: 'Price variance on annual maintenance renewal', vendor: 'Apex Software Ltd', vendorId: 'V-300205',
      entity: '3000', type: 'Price variance', po: '4500097860', invoice: 'UK-330902', gr: '5000989015',
      amount: 45600, amountUsd: 57720, currency: 'GBP', invoiceDate: '2026-10-26', dueDate: '2026-11-25',
      ageDays: 14, risk: 'Medium', confidence: 91, owner: 'Amelia Clarke', summary: 'Renewal invoice is 3.2% above the contracted annual uplift cap of 2.0%.',
      recommendation: 'Hold the excess £528.00 and ask the supplier to apply the contractual 2% cap.', action: 'Request contract correction', rootCause: 'Supplier applied a 5.2% uplift instead of the contracted 2.0% cap.',
      findings: ['Contract cap 2.0%', 'Invoice uplift 5.2%', 'Prior year value £43,320'],
      evidence: [
        { label: 'Invoice amount', value: '£45,600.00', tone: '', icon: 'file-text' },
        { label: 'Expected renewal', value: '£45,072.00', tone: 'green', icon: 'file-check-2' },
        { label: 'Uplift applied', value: '5.2%', tone: 'red', icon: 'trending-up' },
        { label: 'Contract cap', value: '2.0%', tone: 'cyan', icon: 'shield-check' },
        { label: 'Excess', value: '£528.00', tone: 'amber', icon: 'delta' },
        { label: 'Prior invoices', value: '2 · matched', tone: 'green', icon: 'history' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'UK-330902', amount: '£45,600.00', status: 'Blocked', tone: 'red' },
        { doc: 'Purchase order', ref: '4500097860', amount: '£45,072.00', status: 'Released', tone: 'green' },
        { doc: 'Contract', ref: 'CTR-SW-2024', amount: 'Cap 2.0%', status: 'Active', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded renewal invoice UK-330902 for a price variance.', result: 'Block code 52 · price variance' },
        { title: 'Apply contract terms', tool: 'Contract repository', detail: 'Compared the invoice uplift with the renewal cap.', result: '5.2% applied · 2.0% cap' },
        { title: 'Recalculate expected value', tool: 'Pricing engine', detail: 'Recomputed the renewal at the contracted uplift.', result: 'Expected £45,072 · excess £528' },
        { title: 'Draft supplier correction', tool: 'Resolution planner', detail: 'Prepared a correction request with the contract clause.', result: 'Correction request drafted' }
      ],
      draft: 'Supplier: Apex Software Ltd (V-300205)\nInvoice UK-330902 applies a 5.2% renewal uplift, but contract CTR-SW-2024 caps the annual increase at 2.0%.\n\nProposed resolution: hold the £528.00 excess and ask the supplier to reissue at £45,072.00. Release payment once the corrected invoice is received.'
    },
    {
      id: 'EXC-2052', title: 'Bank change on treasury-managed vendor', vendor: 'Rhine Valley Chemicals AG', vendorId: 'V-400091',
      entity: '4000', type: 'Bank change', po: '4500098128', invoice: 'DE-884301', gr: '5000989601',
      amount: 63200, amountUsd: 68256, currency: 'EUR', invoiceDate: '2026-11-03', dueDate: '2026-12-03',
      ageDays: 6, risk: 'High', confidence: 79, owner: 'Lena Hoffmann', summary: 'Invoice requests payment to a new IBAN. Treasury has a pending bank-change case but no signed confirmation.',
      recommendation: 'Keep the invoice blocked until the signed bank confirmation is verified by two treasury approvers.', action: 'Dual approval required', rootCause: 'Bank master change request is still in treasury workflow.',
      findings: ['IBAN ending 7742 vs master 1150', 'Treasury case BC-2026-118 open', 'Two approvers required'],
      evidence: [
        { label: 'Invoice amount', value: '€63,200.00', tone: '', icon: 'file-text' },
        { label: 'New IBAN', value: '•••• 7742', tone: 'red', icon: 'landmark' },
        { label: 'Master IBAN', value: '•••• 1150', tone: 'green', icon: 'shield-check' },
        { label: 'Treasury case', value: 'BC-2026-118 · open', tone: 'amber', icon: 'folder-clock' },
        { label: 'Signed confirmation', value: 'Missing', tone: 'red', icon: 'file-x-2' },
        { label: 'PO match', value: '100% · goods and price', tone: 'green', icon: 'check-check' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'DE-884301', amount: '€63,200.00', status: 'Payment hold', tone: 'red' },
        { doc: 'Purchase order', ref: '4500098128', amount: '€63,200.00', status: 'Released', tone: 'green' },
        { doc: 'Vendor master', ref: 'V-400091', amount: 'IBAN •••• 1150', status: 'Verified', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice DE-884301 flagged for a bank change.', result: 'Block code 82 · bank change' },
        { title: 'Compare master data', tool: 'Vendor master', detail: 'Compared invoice IBAN with the approved vendor master.', result: 'Mismatch · 7742 vs 1150' },
        { title: 'Check treasury workflow', tool: 'Treasury', detail: 'Retrieved the open bank-change case and approver trail.', result: 'Case open · confirmation missing' },
        { title: 'Draft dual approval task', tool: 'Resolution planner', detail: 'Prepared two-approver verification task.', result: 'Dual approval drafted' }
      ],
      draft: 'Supplier: Rhine Valley Chemicals AG (V-400091)\nInvoice DE-884301 requests payment to IBAN ending 7742, which differs from the verified master IBAN ending 1150. Treasury case BC-2026-118 is open and the signed confirmation is missing.\n\nProposed resolution: keep the payment blocked until two treasury approvers verify the signed bank confirmation. Do not update the vendor master from this invoice alone.'
    },
    {
      id: 'EXC-2053', title: 'Tax mismatch on cross-border services', vendor: 'Lumen Analytics Inc', vendorId: 'V-100517',
      entity: '1000', type: 'Tax mismatch', po: '4500098444', invoice: '5100124220', gr: '5000989810',
      amount: 34800, amountUsd: 34800, currency: 'USD', invoiceDate: '2026-11-02', dueDate: '2026-12-02',
      ageDays: 7, risk: 'Low', confidence: 93, owner: 'Priya Raman', summary: 'Canadian withholding tax was not applied to a cross-border analytics service. The tax engine shows 15% withholding on the payment.',
      recommendation: 'Apply 15% withholding at payment and request a corrected invoice showing the tax treatment.', action: 'Apply withholding', rootCause: 'Supplier invoice omitted the treaty withholding line.',
      findings: ['Cross-border service to Canada', 'Treaty withholding 15%', 'Invoice shows $0 withholding'],
      evidence: [
        { label: 'Invoice amount', value: '$34,800.00', tone: '', icon: 'file-text' },
        { label: 'Withholding', value: '15% · $5,220.00', tone: 'amber', icon: 'percent' },
        { label: 'Net payment', value: '$29,580.00', tone: 'cyan', icon: 'wallet' },
        { label: 'Tax treaty', value: 'US–Canada · active', tone: 'green', icon: 'landmark' },
        { label: 'Supplier W-8', value: 'On file', tone: 'green', icon: 'file-check-2' },
        { label: 'PO match', value: '100%', tone: 'green', icon: 'check-check' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: '5100124220', amount: '$34,800.00', status: 'Tax review', tone: 'amber' },
        { doc: 'Purchase order', ref: '4500098444', amount: '$34,800.00', status: 'Released', tone: 'green' },
        { doc: 'Service entry', ref: '5000989810', amount: '$34,800.00', status: 'Posted', tone: 'green' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice 5100124220 from the tax mismatch block.', result: 'Block code 64 · withholding' },
        { title: 'Determine tax treatment', tool: 'SAP tax engine', detail: 'Applied treaty and vendor tax status to the service line.', result: '15% withholding required' },
        { title: 'Calculate net payment', tool: 'Tax analyzer', detail: 'Computed withholding and net supplier payment.', result: '$5,220 withheld · $29,580 net' },
        { title: 'Draft corrected payment', tool: 'Resolution planner', detail: 'Prepared withholding note and corrected invoice request.', result: 'Withholding posting drafted' }
      ],
      draft: 'Supplier: Lumen Analytics Inc (V-100517)\nInvoice 5100124220 for $34,800.00 omits the 15% US–Canada treaty withholding on cross-border services.\n\nProposed resolution: apply $5,220.00 withholding at payment, pay the $29,580.00 net amount and request a corrected invoice that shows the withholding treatment. The supplier W-8 is already on file.'
    },
    {
      id: 'EXC-2054', title: 'Payment block from compliance review', vendor: 'Kestrel Trading DMCC', vendorId: 'V-500388',
      entity: '5000', type: 'Payment block', po: '4500098701', invoice: 'SG-441330', gr: '5000990477',
      amount: 58800, amountUsd: 43670, currency: 'SGD', invoiceDate: '2026-11-05', dueDate: '2026-12-05',
      ageDays: 4, risk: 'High', confidence: 66, owner: 'Wei Ling Tan', summary: 'Compliance placed a manual payment block while a sanctions screening review is open. Invoice and PO match, but the block has not been released.',
      recommendation: 'Do not release payment until compliance closes the screening review; prepare the posting so it can be released immediately after clearance.', action: 'Hold for compliance', rootCause: 'Open sanctions screening review on the vendor group.',
      findings: ['Manual block by compliance', 'Review case COMP-4471 open', 'Invoice and PO fully matched'],
      evidence: [
        { label: 'Invoice amount', value: 'S$58,800.00', tone: '', icon: 'file-text' },
        { label: 'Compliance case', value: 'COMP-4471 · open', tone: 'red', icon: 'shield-alert' },
        { label: 'Screening hit', value: 'Potential name match', tone: 'red', icon: 'scan-face' },
        { label: 'PO match', value: '100% · amount and qty', tone: 'green', icon: 'check-check' },
        { label: 'Block owner', value: 'Compliance · J. Lim', tone: 'amber', icon: 'user-check' },
        { label: 'Payment due', value: '2026-12-05', tone: 'green', icon: 'calendar' }
      ],
      records: [
        { doc: 'Supplier invoice', ref: 'SG-441330', amount: 'S$58,800.00', status: 'Compliance hold', tone: 'red' },
        { doc: 'Purchase order', ref: '4500098701', amount: 'S$58,800.00', status: 'Released', tone: 'green' },
        { doc: 'Compliance case', ref: 'COMP-4471', amount: '—', status: 'Open', tone: 'red' }
      ],
      steps: [
        { title: 'Read exception queue', tool: 'SAP FI-AP', detail: 'Loaded invoice SG-441330 under a manual payment block.', result: 'Block code 91 · compliance' },
        { title: 'Match invoice and PO', tool: '3-way match', detail: 'Verified amount, quantity and receipt against the PO.', result: '100% matched · no commercial issue' },
        { title: 'Check compliance case', tool: 'Compliance', detail: 'Retrieved the screening review and block owner.', result: 'COMP-4471 open · no release' },
        { title: 'Draft release-ready posting', tool: 'Resolution planner', detail: 'Prepared the posting package pending compliance clearance.', result: 'Hold · release package drafted' }
      ],
      draft: 'Supplier: Kestrel Trading DMCC (V-500388)\nInvoice SG-441330 is fully matched to PO 4500098701, but compliance case COMP-4471 remains open and the payment block has not been released.\n\nProposed resolution: do not release payment. Prepare the posting so it can be released immediately after compliance confirms clearance, and escalate to the finance control owner if the review exceeds five business days.'
    }
  ]
};
