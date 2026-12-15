/**
 * mock-data.js — All reconciliation records, period data, and PAN map
 * Directly ported from SummaryScreen.tsx and App.tsx mock data
 */

// ── Base mock data (pre-reconciliation, initial load) ──────────────────────
const MOCK_DATA = [
  { id:"1",  tan:"DELC12345A", customerName:"Acme Corporation Ltd",    customerCode:"CUST-001", customerRole:"Buyer",       transactionDate:"2024-03-15", amount26AS:125000, bookAmount:125000, difference:0,       status:"Fully Matched",  agingDays:15  },
  { id:"11", tan:"DELC12345A", customerName:"Acme Finance Division",   customerCode:"CUST-011", customerRole:"Buyer",       transactionDate:"2024-03-28", issueType:"Amount Mismatch",  amount26AS:42000,  bookAmount:40000,  difference:2000,    status:"Partial Match",  agingDays:30  },
  { id:"12", tan:"DELC12345A", customerName:"Acme Leasing Ltd",        customerCode:"CUST-012", customerRole:"Vendor",      transactionDate:"2024-02-10", issueType:"Missing in Books", amount26AS:67500,  bookAmount:0,      difference:67500,   status:"Unmatched",      agingDays:48  },
  { id:"2",  tan:"MUMH98765B", customerName:"Tech Solutions Pvt Ltd",  customerCode:"CUST-002", customerRole:"Vendor",      transactionDate:"2024-02-28", issueType:"Amount Mismatch",  amount26AS:85000,  bookAmount:82000,  difference:3000,    status:"Partial Match",  agingDays:45  },
  { id:"3",  tan:"BANG45678C", customerName:"Global Industries Inc",   customerCode:"CUST-003", customerRole:"Buyer",       transactionDate:"2024-03-22", amount26AS:200000, bookAmount:200000, difference:0,       status:"Fully Matched",  agingDays:8   },
  { id:"4",  tan:"CHEN23456D", customerName:"Metro Traders",           customerCode:"CUST-004", customerRole:"Distributor", transactionDate:"2023-12-10", issueType:"Missing in Books", amount26AS:45000,  bookAmount:0,      difference:45000,   status:"Unmatched",      agingDays:92  },
  { id:"5",  tan:"KOLK67890E", customerName:"Sunrise Enterprises",     customerCode:"CUST-005", customerRole:"Buyer",       transactionDate:"2024-03-08", amount26AS:150000, bookAmount:150000, difference:0,       status:"Fully Matched",  agingDays:22  },
  { id:"6",  tan:"PUNE34567F", customerName:"Digital Ventures Ltd",    customerCode:"CUST-006", customerRole:"Vendor",      transactionDate:"2024-01-17", issueType:"Amount Mismatch",  amount26AS:92000,  bookAmount:95000,  difference:-3000,   status:"Partial Match",  agingDays:67  },
  { id:"7",  tan:"HYDD56789G", customerName:"Prime Consulting Group",  customerCode:"CUST-007", customerRole:"Consultant",  transactionDate:"2023-11-20", issueType:"Missing in Books", amount26AS:67000,  bookAmount:0,      difference:67000,   status:"Unmatched",      agingDays:105 },
  { id:"8",  tan:"AHMD78901H", customerName:"Apex Manufacturing Co",   customerCode:"CUST-008", customerRole:"Vendor",      transactionDate:"2024-02-18", issueType:"Missing in 26AS/168",  amount26AS:0,      bookAmount:180000, difference:-180000, status:"Unmatched",      agingDays:33  },
  { id:"9",  tan:"JAIPR89012I",customerName:"Urban Development Corp",  customerCode:"CUST-009", customerRole:"Buyer",       transactionDate:"2024-01-30", issueType:"Amount Mismatch",  amount26AS:115000, bookAmount:110000, difference:5000,    status:"Partial Match",  agingDays:55  },
  { id:"10", tan:"LUCK90123J", customerName:"Pacific Trade House",     customerCode:"CUST-010", customerRole:"Distributor", transactionDate:"2024-03-19", amount26AS:78000,  bookAmount:78000,  difference:0,       status:"Fully Matched",  agingDays:12  },
];

// ── Reconciled mock data (post-reconciliation Q2) ──────────────────────────
const MOCK_DATA_RECONCILED = [
  { id:"1",  tan:"DELC12345A", customerName:"Acme Corporation Ltd",    customerCode:"CUST-001", customerRole:"Buyer",       transactionDate:"2024-03-15", amount26AS:125000, bookAmount:125000, difference:0,       status:"Fully Matched",  agingDays:15  },
  { id:"11", tan:"DELC12345A", customerName:"Acme Finance Division",   customerCode:"CUST-011", customerRole:"Buyer",       transactionDate:"2024-03-28", issueType:"Amount Mismatch",  amount26AS:42000,  bookAmount:40000,  difference:2000,    status:"Partial Match",  agingDays:30  },
  { id:"12", tan:"DELC12345A", customerName:"Acme Leasing Ltd",        customerCode:"CUST-012", customerRole:"Vendor",      transactionDate:"2024-02-10", issueType:"Missing in Books", amount26AS:67500,  bookAmount:0,      difference:67500,   status:"Unmatched",      agingDays:48  },
  { id:"2",  tan:"MUMH98765B", customerName:"Tech Solutions Pvt Ltd",  customerCode:"CUST-002", customerRole:"Vendor",      transactionDate:"2024-02-28", amount26AS:85000,  bookAmount:85000,  difference:0,       status:"Fully Matched",  agingDays:45  },
  { id:"3",  tan:"BANG45678C", customerName:"Global Industries Inc",   customerCode:"CUST-003", customerRole:"Buyer",       transactionDate:"2024-03-22", amount26AS:200000, bookAmount:200000, difference:0,       status:"Fully Matched",  agingDays:8   },
  { id:"4",  tan:"CHEN23456D", customerName:"Metro Traders",           customerCode:"CUST-004", customerRole:"Distributor", transactionDate:"2023-12-10", issueType:"Missing in Books", amount26AS:45000,  bookAmount:0,      difference:45000,   status:"Unmatched",      agingDays:92  },
  { id:"5",  tan:"KOLK67890E", customerName:"Sunrise Enterprises",     customerCode:"CUST-005", customerRole:"Buyer",       transactionDate:"2024-03-08", amount26AS:150000, bookAmount:150000, difference:0,       status:"Fully Matched",  agingDays:22  },
  { id:"6",  tan:"PUNE34567F", customerName:"Digital Ventures Ltd",    customerCode:"CUST-006", customerRole:"Vendor",      transactionDate:"2024-01-17", amount26AS:92000,  bookAmount:92000,  difference:0,       status:"Fully Matched",  agingDays:67  },
  { id:"7",  tan:"HYDD56789G", customerName:"Prime Consulting Group",  customerCode:"CUST-007", customerRole:"Consultant",  transactionDate:"2023-11-20", issueType:"Amount Mismatch",  amount26AS:67000,  bookAmount:64000,  difference:3000,    status:"Partial Match",  agingDays:105 },
  { id:"8",  tan:"AHMD78901H", customerName:"Apex Manufacturing Co",   customerCode:"CUST-008", customerRole:"Vendor",      transactionDate:"2024-02-18", issueType:"Missing in 26AS/168",  amount26AS:0,      bookAmount:180000, difference:-180000, status:"Unmatched",      agingDays:33  },
  { id:"9",  tan:"JAIPR89012I",customerName:"Urban Development Corp",  customerCode:"CUST-009", customerRole:"Buyer",       transactionDate:"2024-01-30", amount26AS:115000, bookAmount:115000, difference:0,       status:"Fully Matched",  agingDays:55  },
  { id:"10", tan:"LUCK90123J", customerName:"Pacific Trade House",     customerCode:"CUST-010", customerRole:"Distributor", transactionDate:"2024-03-19", amount26AS:78000,  bookAmount:78000,  difference:0,       status:"Fully Matched",  agingDays:12  },
];

// ── App-level records (for queue and approval) ─────────────────────────────
const MOCK_DATA_ALL = [
  { id:"1",  tan:"DELC12345A", customerName:"Acme Corporation Ltd",        customerCode:"CUST-001", customerRole:"Buyer",       transactionDate:"2024-03-15", amount26AS:125000, bookAmount:125000, difference:0,       status:"Fully Matched",  agingDays:15, initialQueueStatus:"approved" },
  { id:"2",  tan:"MUMH98765B", customerName:"Tech Solutions Pvt Ltd",      customerCode:"CUST-002", customerRole:"Vendor",      transactionDate:"2024-02-28", issueType:"Amount Mismatch",   amount26AS:85000,  bookAmount:82000,  difference:3000,    status:"Partial Match",  agingDays:45, initialQueueStatus:"pending" },
  { id:"3",  tan:"BANG45678C", customerName:"Global Industries Inc",       customerCode:"CUST-003", customerRole:"Buyer",       transactionDate:"2024-03-22", amount26AS:200000, bookAmount:200000, difference:0,       status:"Fully Matched",  agingDays:8,  initialQueueStatus:"auto-verified" },
  { id:"4",  tan:"CHEN23456D", customerName:"Metro Traders",               customerCode:"CUST-004", customerRole:"Distributor", transactionDate:"2023-12-10", issueType:"Missing in Books",  amount26AS:45000,  bookAmount:0,      difference:45000,   status:"Unmatched",      agingDays:92, initialQueueStatus:"exception" },
  { id:"5",  tan:"KOLK67890E", customerName:"Sunrise Enterprises",         customerCode:"CUST-005", customerRole:"Buyer",       transactionDate:"2024-03-08", amount26AS:150000, bookAmount:150000, difference:0,       status:"Fully Matched",  agingDays:22, initialQueueStatus:"approved" },
  { id:"6",  tan:"PUNE34567F", customerName:"Digital Ventures Ltd",        customerCode:"CUST-006", customerRole:"Vendor",      transactionDate:"2024-01-17", issueType:"Amount Mismatch",   amount26AS:92000,  bookAmount:95000,  difference:-3000,   status:"Partial Match",  agingDays:67, initialQueueStatus:"exception" },
  { id:"7",  tan:"HYDD56789G", customerName:"Prime Consulting Group",      customerCode:"CUST-007", customerRole:"Consultant",  transactionDate:"2023-11-20", issueType:"Missing in Books",  amount26AS:67000,  bookAmount:0,      difference:67000,   status:"Unmatched",      agingDays:105,initialQueueStatus:"exception" },
  { id:"8",  tan:"AHMD78901H", customerName:"Apex Manufacturing Co",       customerCode:"CUST-008", customerRole:"Vendor",      transactionDate:"2024-02-18", issueType:"Missing in 26AS/168",amount26AS:0,     bookAmount:180000, difference:-180000, status:"Unmatched",      agingDays:33, initialQueueStatus:"exception" },
  { id:"9",  tan:"JAIPR89012I",customerName:"Urban Development Corp",      customerCode:"CUST-009", customerRole:"Buyer",       transactionDate:"2024-01-30", issueType:"Amount Mismatch",   amount26AS:115000, bookAmount:110000, difference:5000,    status:"Partial Match",  agingDays:55, initialQueueStatus:"pending" },
  { id:"10", tan:"LUCK90123J", customerName:"Pacific Trade House",         customerCode:"CUST-010", customerRole:"Distributor", transactionDate:"2024-03-19", amount26AS:78000,  bookAmount:78000,  difference:0,       status:"Fully Matched",  agingDays:12, initialQueueStatus:"auto-verified" },
  { id:"11", tan:"DELC12345A", customerName:"Acme Finance Division",       customerCode:"CUST-011", customerRole:"Buyer",       transactionDate:"2024-03-28", issueType:"Amount Mismatch",   amount26AS:42000,  bookAmount:40000,  difference:2000,    status:"Partial Match",  agingDays:30, initialQueueStatus:"pending" },
  { id:"12", tan:"DELC12345A", customerName:"Acme Leasing Ltd",            customerCode:"CUST-012", customerRole:"Vendor",      transactionDate:"2024-02-10", issueType:"Missing in Books",  amount26AS:67500,  bookAmount:0,      difference:67500,   status:"Unmatched",      agingDays:48, initialQueueStatus:"exception" },
  { id:"13", tan:"MUMH98765B", customerName:"Reliance Infra Projects",     customerCode:"CUST-013", customerRole:"Buyer",       transactionDate:"2024-03-11", amount26AS:310000, bookAmount:310000, difference:0,       status:"Fully Matched",  agingDays:14, initialQueueStatus:"approved" },
  { id:"14", tan:"BANG45678C", customerName:"Infosys Digital Systems",     customerCode:"CUST-014", customerRole:"Vendor",      transactionDate:"2024-03-04", amount26AS:180000, bookAmount:180000, difference:0,       status:"Fully Matched",  agingDays:20, initialQueueStatus:"auto-verified" },
  { id:"15", tan:"MUMH98765B", customerName:"Tata Consultancy Services",   customerCode:"CUST-015", customerRole:"Buyer",       transactionDate:"2024-03-18", amount26AS:450000, bookAmount:450000, difference:0,       status:"Fully Matched",  agingDays:10, initialQueueStatus:"approved" },
  { id:"16", tan:"MUMH98765B", customerName:"Larsen & Toubro Heavy Eng",   customerCode:"CUST-016", customerRole:"Vendor",      transactionDate:"2024-02-14", issueType:"Amount Mismatch",   amount26AS:215000, bookAmount:210000, difference:5000,    status:"Partial Match",  agingDays:40, initialQueueStatus:"pending" },
  { id:"17", tan:"DELC12345A", customerName:"HDFC Bank Corporate Banking", customerCode:"CUST-017", customerRole:"Buyer",       transactionDate:"2024-03-25", amount26AS:520000, bookAmount:520000, difference:0,       status:"Fully Matched",  agingDays:5,  initialQueueStatus:"auto-verified" },
  { id:"18", tan:"DELC12345A", customerName:"Bharti Airtel Telecom Services",customerCode:"CUST-018",customerRole:"Vendor",      transactionDate:"2024-01-22", issueType:"Missing in Books",  amount26AS:95000,  bookAmount:0,      difference:95000,   status:"Unmatched",      agingDays:85, initialQueueStatus:"exception" },
  { id:"19", tan:"BANG45678C", customerName:"Wipro Technologies Ltd",      customerCode:"CUST-019", customerRole:"Buyer",       transactionDate:"2024-03-09", amount26AS:165000, bookAmount:165000, difference:0,       status:"Fully Matched",  agingDays:18, initialQueueStatus:"approved" },
  { id:"20", tan:"PUNE34567F", customerName:"Mahindra & Mahindra Logistics",customerCode:"CUST-020",customerRole:"Vendor",      transactionDate:"2024-02-05", issueType:"Amount Mismatch",   amount26AS:135000, bookAmount:130000, difference:5000,    status:"Partial Match",  agingDays:50, initialQueueStatus:"pending" },
  { id:"21", tan:"PUNE34567F", customerName:"Bajaj Auto Financial Services",customerCode:"CUST-021",customerRole:"Buyer",       transactionDate:"2024-03-14", amount26AS:240000, bookAmount:240000, difference:0,       status:"Fully Matched",  agingDays:16, initialQueueStatus:"auto-verified" },
  { id:"22", tan:"AHMD78901H", customerName:"Adani Ports & Special Economic",customerCode:"CUST-022",customerRole:"Vendor",     transactionDate:"2024-02-20", issueType:"Missing in 26AS/168",amount26AS:0,    bookAmount:195000, difference:-195000, status:"Unmatched",      agingDays:38, initialQueueStatus:"exception" },
  { id:"23", tan:"MUMH98765B", customerName:"Godrej Consumer Products",    customerCode:"CUST-023", customerRole:"Buyer",       transactionDate:"2024-03-02", amount26AS:175000, bookAmount:175000, difference:0,       status:"Fully Matched",  agingDays:25, initialQueueStatus:"approved" },
  { id:"24", tan:"AHMD78901H", customerName:"Sun Pharmaceutical Industries",customerCode:"CUST-024",customerRole:"Vendor",     transactionDate:"2024-01-29", issueType:"Amount Mismatch",   amount26AS:110000, bookAmount:106000, difference:4000,    status:"Partial Match",  agingDays:60, initialQueueStatus:"pending" },
  { id:"25", tan:"KOLK67890E", customerName:"ITC Agri Business Division",  customerCode:"CUST-025", customerRole:"Buyer",       transactionDate:"2024-03-21", amount26AS:280000, bookAmount:280000, difference:0,       status:"Fully Matched",  agingDays:9,  initialQueueStatus:"auto-verified" },
  { id:"26", tan:"KOLK67890E", customerName:"Vedanta Aluminium Ltd",       customerCode:"CUST-026", customerRole:"Vendor",      transactionDate:"2024-01-15", issueType:"Missing in Books",  amount26AS:82000,  bookAmount:0,      difference:82000,   status:"Unmatched",      agingDays:95, initialQueueStatus:"exception" },
  { id:"27", tan:"MUMH98765B", customerName:"Kotak Mahindra Prime Ltd",    customerCode:"CUST-027", customerRole:"Buyer",       transactionDate:"2024-03-12", amount26AS:340000, bookAmount:340000, difference:0,       status:"Fully Matched",  agingDays:13, initialQueueStatus:"approved" },
  { id:"28", tan:"DELC12345A", customerName:"Maruti Suzuki India Ltd",     customerCode:"CUST-028", customerRole:"Vendor",      transactionDate:"2024-02-12", issueType:"Amount Mismatch",   amount26AS:155000, bookAmount:150000, difference:5000,    status:"Partial Match",  agingDays:42, initialQueueStatus:"pending" },
  { id:"29", tan:"MUMH98765B", customerName:"Hindustan Unilever Supply",   customerCode:"CUST-029", customerRole:"Buyer",       transactionDate:"2024-03-17", amount26AS:390000, bookAmount:390000, difference:0,       status:"Fully Matched",  agingDays:8,  initialQueueStatus:"auto-verified" },
  { id:"30", tan:"MUMH98765B", customerName:"UltraTech Cement Ltd",        customerCode:"CUST-030", customerRole:"Vendor",      transactionDate:"2024-02-24", issueType:"Missing in 26AS/168",amount26AS:0,    bookAmount:220000, difference:-220000, status:"Unmatched",      agingDays:32, initialQueueStatus:"exception" },
  { id:"31", tan:"BANG45678C", customerName:"Titan Company Ltd",           customerCode:"CUST-031", customerRole:"Buyer",       transactionDate:"2024-03-05", amount26AS:195000, bookAmount:195000, difference:0,       status:"Fully Matched",  agingDays:20, initialQueueStatus:"approved" },
  { id:"32", tan:"MUMH98765B", customerName:"Asian Paints Commercial",     customerCode:"CUST-032", customerRole:"Vendor",      transactionDate:"2024-01-25", issueType:"Amount Mismatch",   amount26AS:125000, bookAmount:121000, difference:4000,    status:"Partial Match",  agingDays:58, initialQueueStatus:"pending" },
  { id:"33", tan:"CHEN23456D", customerName:"Apollo Hospitals Enterprise", customerCode:"CUST-033", customerRole:"Buyer",       transactionDate:"2024-03-27", amount26AS:160000, bookAmount:160000, difference:0,       status:"Fully Matched",  agingDays:6,  initialQueueStatus:"auto-verified" },
  { id:"34", tan:"MUMH98765B", customerName:"Bharat Petroleum Corporation",customerCode:"CUST-034",customerRole:"Vendor",      transactionDate:"2024-01-10", issueType:"Missing in Books",  amount26AS:74000,  bookAmount:0,      difference:74000,   status:"Unmatched",      agingDays:102,initialQueueStatus:"exception" },
  { id:"35", tan:"HYDD56789G", customerName:"Dr. Reddy's Laboratories",    customerCode:"CUST-035", customerRole:"Buyer",       transactionDate:"2024-03-16", amount26AS:265000, bookAmount:265000, difference:0,       status:"Fully Matched",  agingDays:11, initialQueueStatus:"approved" },
  { id:"36", tan:"MUMH98765B", customerName:"Cipla Healthcare Division",   customerCode:"CUST-036", customerRole:"Vendor",      transactionDate:"2024-02-08", issueType:"Amount Mismatch",   amount26AS:140000, bookAmount:136000, difference:4000,    status:"Partial Match",  agingDays:48, initialQueueStatus:"pending" },
  { id:"37", tan:"DELC12345A", customerName:"Siemens Energy India",         customerCode:"CUST-037", customerRole:"Buyer",       transactionDate:"2024-03-24", amount26AS:310000, bookAmount:310000, difference:0,       status:"Fully Matched",  agingDays:7,  initialQueueStatus:"approved" },
  { id:"38", tan:"DELC12345A", customerName:"ABB Power Grid Systems",       customerCode:"CUST-038", customerRole:"Vendor",      transactionDate:"2024-02-17", issueType:"Amount Mismatch",   amount26AS:175000, bookAmount:170000, difference:5000,    status:"Partial Match",  agingDays:44, initialQueueStatus:"pending" },
  { id:"39", tan:"BANG45678C", customerName:"Biocon Biologics Ltd",         customerCode:"CUST-039", customerRole:"Buyer",       transactionDate:"2024-03-10", amount26AS:220000, bookAmount:220000, difference:0,       status:"Fully Matched",  agingDays:15, initialQueueStatus:"approved" },
  { id:"40", tan:"BANG45678C", customerName:"Bosch Automotive Systems",     customerCode:"CUST-040", customerRole:"Vendor",      transactionDate:"2024-02-22", issueType:"Amount Mismatch",   amount26AS:130000, bookAmount:126000, difference:4000,    status:"Partial Match",  agingDays:36, initialQueueStatus:"pending" },
  { id:"41", tan:"MUMH98765B", customerName:"Lupin Pharma Commercial",      customerCode:"CUST-041", customerRole:"Buyer",       transactionDate:"2024-03-13", amount26AS:185000, bookAmount:185000, difference:0,       status:"Fully Matched",  agingDays:12, initialQueueStatus:"approved" },
  { id:"42", tan:"MUMH98765B", customerName:"Glenmark Life Sciences",       customerCode:"CUST-042", customerRole:"Vendor",      transactionDate:"2024-01-28", issueType:"Missing in Books",  amount26AS:92000,  bookAmount:0,      difference:92000,   status:"Unmatched",      agingDays:65, initialQueueStatus:"pending" },
  { id:"43", tan:"CHEN23456D", customerName:"TVS Motor Co Ltd",             customerCode:"CUST-043", customerRole:"Buyer",       transactionDate:"2024-03-20", amount26AS:295000, bookAmount:295000, difference:0,       status:"Fully Matched",  agingDays:9,  initialQueueStatus:"approved" },
  { id:"44", tan:"CHEN23456D", customerName:"Ashok Leyland Defense Div",    customerCode:"CUST-044", customerRole:"Vendor",      transactionDate:"2024-02-15", issueType:"Amount Mismatch",   amount26AS:210000, bookAmount:205000, difference:5000,    status:"Partial Match",  agingDays:51, initialQueueStatus:"pending" },
  { id:"45", tan:"PUNE34567F", customerName:"Bharat Forge Heavy Castings",  customerCode:"CUST-045", customerRole:"Buyer",       transactionDate:"2024-03-07", amount26AS:340000, bookAmount:340000, difference:0,       status:"Fully Matched",  agingDays:18, initialQueueStatus:"approved" },
  { id:"46", tan:"PUNE34567F", customerName:"Cummins India Engine Ops",     customerCode:"CUST-046", customerRole:"Vendor",      transactionDate:"2024-01-19", issueType:"Missing in 26AS/168",amount26AS:0,   bookAmount:165000, difference:-165000, status:"Unmatched",      agingDays:72, initialQueueStatus:"pending" },
  { id:"47", tan:"KOLK67890E", customerName:"CESC Power Distribution",      customerCode:"CUST-047", customerRole:"Buyer",       transactionDate:"2024-03-18", amount26AS:410000, bookAmount:410000, difference:0,       status:"Fully Matched",  agingDays:11, initialQueueStatus:"approved" },
  { id:"48", tan:"KOLK67890E", customerName:"Exide Industries Battery Div", customerCode:"CUST-048", customerRole:"Vendor",      transactionDate:"2024-02-11", issueType:"Amount Mismatch",   amount26AS:115000, bookAmount:112000, difference:3000,    status:"Partial Match",  agingDays:49, initialQueueStatus:"pending" },
  { id:"49", tan:"HYDD56789G", customerName:"Aurobindo Pharma Global",      customerCode:"CUST-049", customerRole:"Buyer",       transactionDate:"2024-03-01", amount26AS:275000, bookAmount:275000, difference:0,       status:"Fully Matched",  agingDays:24, initialQueueStatus:"approved" },
  { id:"50", tan:"HYDD56789G", customerName:"Divis Laboratories Special",   customerCode:"CUST-050", customerRole:"Vendor",      transactionDate:"2024-02-03", issueType:"Amount Mismatch",   amount26AS:145000, bookAmount:140000, difference:5000,    status:"Partial Match",  agingDays:57, initialQueueStatus:"pending" },
  { id:"51", tan:"AHMD78901H", customerName:"Torrent Power Utilities",      customerCode:"CUST-051", customerRole:"Buyer",       transactionDate:"2024-03-29", amount26AS:380000, bookAmount:380000, difference:0,       status:"Fully Matched",  agingDays:5,  initialQueueStatus:"approved" },
  { id:"52", tan:"AHMD78901H", customerName:"Zydus Lifesciences Group",     customerCode:"CUST-052", customerRole:"Buyer",       transactionDate:"2024-03-12", amount26AS:230000, bookAmount:230000, difference:0,       status:"Fully Matched",  agingDays:14, initialQueueStatus:"approved" },
  { id:"53", tan:"DELC12345A", customerName:"DCM Shriram Enterprises",      customerCode:"CUST-053", customerRole:"Buyer",       transactionDate:"2024-03-06", amount26AS:190000, bookAmount:190000, difference:0,       status:"Fully Matched",  agingDays:19, initialQueueStatus:"approved" },
];

// ── Period-specific data (per quarter) ────────────────────────────────────
const PERIOD_DATA = {
  Q1: [
    { id:"1",  tan:"DELC12345A", customerName:"Acme Corporation Ltd",    customerCode:"CUST-001", customerRole:"Buyer",       transactionDate:"2024-04-12", amount26AS:98000,  bookAmount:98000,  difference:0,       status:"Fully Matched",  agingDays:10  },
    { id:"11", tan:"DELC12345A", customerName:"Acme Finance Division",   customerCode:"CUST-011", customerRole:"Buyer",       transactionDate:"2024-05-02", issueType:"Amount Mismatch",  amount26AS:36000,  bookAmount:34000,  difference:2000,    status:"Partial Match",  agingDays:22  },
    { id:"12", tan:"DELC12345A", customerName:"Acme Leasing Ltd",        customerCode:"CUST-012", customerRole:"Vendor",      transactionDate:"2024-04-25", issueType:"Missing in Books", amount26AS:51000,  bookAmount:0,      difference:51000,   status:"Unmatched",      agingDays:38  },
    { id:"2",  tan:"MUMH98765B", customerName:"Tech Solutions Pvt Ltd",  customerCode:"CUST-002", customerRole:"Vendor",      transactionDate:"2024-05-20", issueType:"Amount Mismatch",  amount26AS:71000,  bookAmount:68000,  difference:3000,    status:"Partial Match",  agingDays:38  },
    { id:"3",  tan:"BANG45678C", customerName:"Global Industries Inc",   customerCode:"CUST-003", customerRole:"Buyer",       transactionDate:"2024-06-05", amount26AS:185000, bookAmount:185000, difference:0,       status:"Fully Matched",  agingDays:5   },
    { id:"4",  tan:"CHEN23456D", customerName:"Metro Traders",           customerCode:"CUST-004", customerRole:"Distributor", transactionDate:"2024-04-28", issueType:"Missing in Books", amount26AS:39000,  bookAmount:0,      difference:39000,   status:"Unmatched",      agingDays:82  },
    { id:"5",  tan:"KOLK67890E", customerName:"Sunrise Enterprises",     customerCode:"CUST-005", customerRole:"Buyer",       transactionDate:"2024-05-14", amount26AS:132000, bookAmount:132000, difference:0,       status:"Fully Matched",  agingDays:18  },
    { id:"6",  tan:"PUNE34567F", customerName:"Digital Ventures Ltd",    customerCode:"CUST-006", customerRole:"Vendor",      transactionDate:"2024-06-22", issueType:"TAN Mismatch",     amount26AS:84000,  bookAmount:84000,  difference:0,       status:"Fully Matched",  agingDays:55  },
    { id:"7",  tan:"HYDD56789G", customerName:"Prime Consulting Group",  customerCode:"CUST-007", customerRole:"Consultant",  transactionDate:"2024-04-09", issueType:"Missing in Books", amount26AS:55000,  bookAmount:0,      difference:55000,   status:"Unmatched",      agingDays:90  },
    { id:"8",  tan:"AHMD78901H", customerName:"Apex Manufacturing Co",   customerCode:"CUST-008", customerRole:"Vendor",      transactionDate:"2024-05-30", amount26AS:160000, bookAmount:160000, difference:0,       status:"Fully Matched",  agingDays:28  },
    { id:"9",  tan:"JAIPR89012I",customerName:"Urban Development Corp",  customerCode:"CUST-009", customerRole:"Buyer",       transactionDate:"2024-06-18", issueType:"Amount Mismatch",  amount26AS:108000, bookAmount:103000, difference:5000,    status:"Partial Match",  agingDays:48  },
    { id:"10", tan:"LUCK90123J", customerName:"Pacific Trade House",     customerCode:"CUST-010", customerRole:"Distributor", transactionDate:"2024-05-07", amount26AS:66000,  bookAmount:66000,  difference:0,       status:"Fully Matched",  agingDays:9   },
  ],
  Q2: MOCK_DATA_RECONCILED,
  Q3: [
    { id:"1",  tan:"DELC12345A", customerName:"Acme Corporation Ltd",    customerCode:"CUST-001", customerRole:"Buyer",       transactionDate:"2024-10-08", amount26AS:142000, bookAmount:142000, difference:0,       status:"Fully Matched",  agingDays:12  },
    { id:"11", tan:"DELC12345A", customerName:"Acme Finance Division",   customerCode:"CUST-011", customerRole:"Buyer",       transactionDate:"2024-10-22", issueType:"Amount Mismatch",  amount26AS:48000,  bookAmount:45000,  difference:3000,    status:"Partial Match",  agingDays:28  },
    { id:"12", tan:"DELC12345A", customerName:"Acme Leasing Ltd",        customerCode:"CUST-012", customerRole:"Vendor",      transactionDate:"2024-11-08", issueType:"Missing in Books", amount26AS:73000,  bookAmount:0,      difference:73000,   status:"Unmatched",      agingDays:44  },
    { id:"2",  tan:"MUMH98765B", customerName:"Tech Solutions Pvt Ltd",  customerCode:"CUST-002", customerRole:"Vendor",      transactionDate:"2024-11-15", issueType:"Amount Mismatch",  amount26AS:96000,  bookAmount:91000,  difference:5000,    status:"Partial Match",  agingDays:52  },
    { id:"3",  tan:"BANG45678C", customerName:"Global Industries Inc",   customerCode:"CUST-003", customerRole:"Buyer",       transactionDate:"2024-12-01", amount26AS:230000, bookAmount:230000, difference:0,       status:"Fully Matched",  agingDays:6   },
    { id:"4",  tan:"CHEN23456D", customerName:"Metro Traders",           customerCode:"CUST-004", customerRole:"Distributor", transactionDate:"2024-10-19", issueType:"Missing in Books", amount26AS:52000,  bookAmount:0,      difference:52000,   status:"Unmatched",      agingDays:110 },
    { id:"5",  tan:"KOLK67890E", customerName:"Sunrise Enterprises",     customerCode:"CUST-005", customerRole:"Buyer",       transactionDate:"2024-11-03", amount26AS:174000, bookAmount:174000, difference:0,       status:"Fully Matched",  agingDays:25  },
    { id:"6",  tan:"PUNE34567F", customerName:"Digital Ventures Ltd",    customerCode:"CUST-006", customerRole:"Vendor",      transactionDate:"2024-12-14", amount26AS:108000, bookAmount:108000, difference:0,       status:"Fully Matched",  agingDays:70  },
    { id:"7",  tan:"HYDD56789G", customerName:"Prime Consulting Group",  customerCode:"CUST-007", customerRole:"Consultant",  transactionDate:"2024-10-27", issueType:"Amount Mismatch",  amount26AS:78000,  bookAmount:74000,  difference:4000,    status:"Partial Match",  agingDays:115 },
    { id:"8",  tan:"AHMD78901H", customerName:"Apex Manufacturing Co",   customerCode:"CUST-008", customerRole:"Vendor",      transactionDate:"2024-11-22", issueType:"Missing in 26AS/168",  amount26AS:0,      bookAmount:210000, difference:-210000, status:"Unmatched",      agingDays:40  },
    { id:"9",  tan:"JAIPR89012I",customerName:"Urban Development Corp",  customerCode:"CUST-009", customerRole:"Buyer",       transactionDate:"2024-12-09", amount26AS:135000, bookAmount:135000, difference:0,       status:"Fully Matched",  agingDays:62  },
    { id:"10", tan:"LUCK90123J", customerName:"Pacific Trade House",     customerCode:"CUST-010", customerRole:"Distributor", transactionDate:"2024-11-28", amount26AS:91000,  bookAmount:91000,  difference:0,       status:"Fully Matched",  agingDays:14  },
  ],
  Q4: [
    { id:"1",  tan:"DELC12345A", customerName:"Acme Corporation Ltd",    customerCode:"CUST-001", customerRole:"Buyer",       transactionDate:"2025-01-10", amount26AS:163000, bookAmount:163000, difference:0,       status:"Fully Matched",  agingDays:8   },
    { id:"11", tan:"DELC12345A", customerName:"Acme Finance Division",   customerCode:"CUST-011", customerRole:"Buyer",       transactionDate:"2025-01-28", issueType:"Amount Mismatch",  amount26AS:54000,  bookAmount:51000,  difference:3000,    status:"Partial Match",  agingDays:20  },
    { id:"12", tan:"DELC12345A", customerName:"Acme Leasing Ltd",        customerCode:"CUST-012", customerRole:"Vendor",      transactionDate:"2025-02-14", issueType:"Missing in Books", amount26AS:81000,  bookAmount:0,      difference:81000,   status:"Unmatched",      agingDays:35  },
    { id:"2",  tan:"MUMH98765B", customerName:"Tech Solutions Pvt Ltd",  customerCode:"CUST-002", customerRole:"Vendor",      transactionDate:"2025-02-18", issueType:"Amount Mismatch",  amount26AS:112000, bookAmount:107000, difference:5000,    status:"Partial Match",  agingDays:44  },
    { id:"3",  tan:"BANG45678C", customerName:"Global Industries Inc",   customerCode:"CUST-003", customerRole:"Buyer",       transactionDate:"2025-03-05", amount26AS:258000, bookAmount:258000, difference:0,       status:"Fully Matched",  agingDays:4   },
    { id:"4",  tan:"CHEN23456D", customerName:"Metro Traders",           customerCode:"CUST-004", customerRole:"Distributor", transactionDate:"2025-01-22", issueType:"Missing in Books", amount26AS:61000,  bookAmount:0,      difference:61000,   status:"Unmatched",      agingDays:98  },
    { id:"5",  tan:"KOLK67890E", customerName:"Sunrise Enterprises",     customerCode:"CUST-005", customerRole:"Buyer",       transactionDate:"2025-02-09", amount26AS:196000, bookAmount:196000, difference:0,       status:"Fully Matched",  agingDays:20  },
    { id:"6",  tan:"PUNE34567F", customerName:"Digital Ventures Ltd",    customerCode:"CUST-006", customerRole:"Vendor",      transactionDate:"2025-03-20", amount26AS:124000, bookAmount:124000, difference:0,       status:"Fully Matched",  agingDays:60  },
    { id:"7",  tan:"HYDD56789G", customerName:"Prime Consulting Group",  customerCode:"CUST-007", customerRole:"Consultant",  transactionDate:"2025-01-31", issueType:"Missing in Books", amount26AS:88000,  bookAmount:0,      difference:88000,   status:"Unmatched",      agingDays:120 },
    { id:"8",  tan:"AHMD78901H", customerName:"Apex Manufacturing Co",   customerCode:"CUST-008", customerRole:"Vendor",      transactionDate:"2025-02-25", issueType:"Missing in 26AS/168",  amount26AS:0,      bookAmount:240000, difference:-240000, status:"Unmatched",      agingDays:36  },
    { id:"9",  tan:"JAIPR89012I",customerName:"Urban Development Corp",  customerCode:"CUST-009", customerRole:"Buyer",       transactionDate:"2025-03-12", amount26AS:149000, bookAmount:149000, difference:0,       status:"Fully Matched",  agingDays:50  },
    { id:"10", tan:"LUCK90123J", customerName:"Pacific Trade House",     customerCode:"CUST-010", customerRole:"Distributor", transactionDate:"2025-02-14", amount26AS:105000, bookAmount:105000, difference:0,       status:"Fully Matched",  agingDays:11  },
  ],
};

// ── PAN map: customerCode → PAN number ────────────────────────────────────
const PAN_MAP = {
  "CUST-001": "AAACM2587K",
  "CUST-002": "AABCT4321L",
  "CUST-003": "AAGCG1234B",
  "CUST-004": "AAACM8765D",
  "CUST-005": "AAECS3456F",
  "CUST-006": "AABDV7890G",
  "CUST-007": "AABPC5678H",
  "CUST-008": "AABAM9012I",
  "CUST-009": "AABUD3456J",
  "CUST-010": "AABPT6789K",
  "CUST-011": "AAACM3312P",
  "CUST-012": "AAACM9901R",
  "CUST-013": "AABCR1122D",
  "CUST-014": "AAGCI5566G",
  "CUST-015": "AAATT3344F",
  "CUST-016": "AABCL7788P",
  "CUST-017": "AABCH9900M",
  "CUST-018": "AAACB2233N",
  "CUST-019": "AAGCW4455Q",
  "CUST-020": "AABCM6677T",
  "CUST-021": "AABCB8899V",
  "CUST-022": "AABCA1234X",
  "CUST-023": "AABCG5678Z",
  "CUST-024": "AABCS9012Y",
  "CUST-025": "AABCI3456W",
  "CUST-026": "AABCV7890U",
  "CUST-027": "AABCK2345S",
  "CUST-028": "AABCM6789R",
  "CUST-029": "AABCH0123Q",
  "CUST-030": "AABCU4567P",
  "CUST-031": "AABCT8901N",
  "CUST-032": "AABCA2345M",
  "CUST-033": "AABCA6789L",
  "CUST-034": "AABCB0123K",
  "CUST-035": "AABCD4567J",
  "CUST-036": "AABCC8901H",
  "CUST-037": "AABCS1234G",
  "CUST-038": "AABCA5678F",
  "CUST-039": "AABCB9012E",
  "CUST-040": "AABCB3456D",
  "CUST-041": "AABCL7890C",
  "CUST-042": "AABCG1234B",
  "CUST-043": "AABCT5678A",
  "CUST-044": "AABCA9012Z",
  "CUST-045": "AABCB3456Y",
  "CUST-046": "AABCC7890X",
  "CUST-047": "AABCC1234W",
  "CUST-048": "AABCE5678V",
  "CUST-049": "AABCA9012U",
  "CUST-050": "AABCD3456T",
  "CUST-051": "AABCT7890S",
  "CUST-052": "AABCZ1234R",
  "CUST-053": "AABCD5678Q",
};

// ── Quarter → months mapping ───────────────────────────────────────────────
const QUARTER_MONTHS = { Q1:[4,5,6], Q2:[7,8,9], Q3:[10,11,12], Q4:[1,2,3] };

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

// ── Initial checker remarks for notifications ─────────────────────────────
const CHECKER_REMARK_NOTIFS = [
  { id:"1", customerName:"Acme Corporation Ltd",   remark:"Looks good. Approved." },
  { id:"2", customerName:"Tech Solutions Pvt Ltd", remark:"Please re-verify the ₹3,000 gap." },
  { id:"5", customerName:"Sunrise Enterprises",    remark:"Verified. Approved without exceptions." },
  { id:"9", customerName:"Urban Development Corp", remark:"Need supporting documents for the ₹5,000 difference." },
];

// ── Queue: initial remarks per record ─────────────────────────────────────
const INITIAL_REMARKS = {
  "1":  [
    { role:"maker",   name:"Priya Sharma",  text:"Verified against ITD records. No discrepancy found.", date:"12 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Looks good. Approved.", date:"13 Jun 2025" },
  ],
  "2":  [
    { role:"maker",   name:"Priya Sharma",  text:"Amounts reconcile post adjustment. Sent for checker review.", date:"14 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Partial match noted. Please re-verify the ₹3,000 gap.", date:"15 Jun 2025" },
  ],
  "3":  [{ role:"maker", name:"Priya Sharma", text:"Auto-matched entries confirmed.", date:"10 Jun 2025" }],
  "4":  [],
  "5":  [
    { role:"maker",   name:"Priya Sharma",  text:"Fully matched. Forwarded for checker approval.", date:"15 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Verified. Approved without exceptions.", date:"16 Jun 2025" },
  ],
  "6":  [],
  "7":  [],
  "8":  [],
  "9":  [
    { role:"maker",   name:"Priya Sharma",  text:"Partial match — ₹5,000 difference. Pending checker review.", date:"16 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Need supporting documents for the ₹5,000 difference.", date:"17 Jun 2025" },
  ],
  "10": [],
  "11": [],
  "12": [],
  "13": [
    { role:"maker",   name:"Priya Sharma",  text:"Reconciled with 26AS challan ITNS-281.", date:"14 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Approved. Ready for GL posting.", date:"15 Jun 2025" },
  ],
  "14": [],
  "15": [
    { role:"maker",   name:"Priya Sharma",  text:"Corporate tax deducted matched with Form 16A.", date:"19 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Verified. Approved.", date:"20 Jun 2025" },
  ],
  "16": [
    { role:"maker",   name:"Priya Sharma",  text:"Amount gap ₹5,000 flagged for checker clarification.", date:"15 Jun 2025" },
  ],
  "17": [],
  "18": [],
  "19": [
    { role:"maker",   name:"Priya Sharma",  text:"Annual audit reconciliation complete.", date:"17 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Approved.", date:"18 Jun 2025" },
  ],
  "20": [
    { role:"maker",   name:"Priya Sharma",  text:"Logistics freight TDS difference of ₹5,000.", date:"13 Jun 2025" },
  ],
  "21": [],
  "22": [],
  "23": [
    { role:"maker",   name:"Priya Sharma",  text:"Consumer goods division quarterly credit confirmed.", date:"16 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Approved by checker.", date:"17 Jun 2025" },
  ],
  "24": [
    { role:"maker",   name:"Priya Sharma",  text:"Partial discrepancy ₹4,000 under investigation.", date:"15 Jun 2025" },
  ],
  "25": [],
  "26": [],
  "27": [
    { role:"maker",   name:"Priya Sharma",  text:"Lease transaction credit verified.", date:"14 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Checked and approved.", date:"15 Jun 2025" },
  ],
  "28": [
    { role:"maker",   name:"Priya Sharma",  text:"Vehicle dealer reimbursement gap of ₹5,000.", date:"16 Jun 2025" },
  ],
  "29": [
    { role:"maker",   name:"Priya Sharma",  text:"Auto-verified FMCG supplier entries.", date:"08 Jun 2025" },
  ],
  "30": [
    { role:"maker",   name:"Priya Sharma",  text:"Missing from 26AS portal. 24Q correction requested.", date:"13 Jun 2025" },
  ],
  "31": [
    { role:"maker",   name:"Priya Sharma",  text:"Retail division transaction verified with e-challan.", date:"17 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Approved.", date:"18 Jun 2025" },
  ],
  "32": [
    { role:"maker",   name:"Priya Sharma",  text:"₹4,000 timing difference on commercial invoice.", date:"14 Jun 2025" },
  ],
  "33": [
    { role:"maker",   name:"Priya Sharma",  text:"Auto-verified hospital services TDS entry.", date:"07 Jun 2025" },
  ],
  "34": [
    { role:"maker",   name:"Priya Sharma",  text:"Missing in books. Fuel supply vendor transaction.", date:"12 Jun 2025" },
  ],
  "35": [
    { role:"maker",   name:"Priya Sharma",  text:"Pharma bulk drug supply 194Q entry reconciled.", date:"18 Jun 2025" },
    { role:"checker", name:"Rajesh Kumar",  text:"Approved without remarks.", date:"19 Jun 2025" },
  ],
  "36": [
    { role:"maker",   name:"Priya Sharma",  text:"Difference ₹4,000 pending healthcare voucher verification.", date:"15 Jun 2025" },
  ],
};

// ── Helper: build 26AS data for a record ─────────────────────────────────
function get26ASData(t) {
  return {
    tan: t.tan,
    amount: t.amount26AS,
    deductionDate: "15 Jul 2024",
    section: "Section 194J",
    challanNumber: "ITNS 281-00156",
    tdsCertificate: "FY 2024-25 Q2",
  };
}

// ── Helper: build book bifurcation entries for a record ───────────────────
function getBookBifurcation(t) {
  const total = t.bookAmount;
  if (total === 0) return [];
  const seed = parseInt(t.id, 10) || 1;
  const a = Math.round(total * (0.5 + ((seed * 7) % 11) / 100));
  const b = Math.round(total * (0.3 - ((seed * 3) % 7) / 100));
  const c = total - a - b;
  return [
    { subsystem:"Lending",  reference:"LN-2024-00567", glAccount:"2100-5678", postingDate:"12 Jul 2024", amount:a },
    { subsystem:"Leasing",  reference:"LS-77821",       glAccount:"4400-1230", postingDate:"13 Jul 2024", amount:b },
    { subsystem:"Treasury", reference:"TR-9912",         glAccount:"5200-9001", postingDate:"14 Jul 2024", amount:c },
  ].filter(e => e.amount > 0);
}

// ── Helper: build journal entries for accounting preview ──────────────────
function buildJournalEntries(record) {
  const today = new Date();
  const postDate = today.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
  const amt = record.amount26AS;
  const diff = record.difference;
  const absDiff = Math.abs(diff);

  const entries = [
    { id:"1", subsystem:"GL",       glCode:"1310-TDS-REC", glDescription:"TDS Receivable — Form 26AS",       debit:amt,     credit:0,      postingDate:postDate, status:"Ready" },
    { id:"2", subsystem:"Treasury", glCode:"2130-TDS-CLR", glDescription:"TDS Payable Clearing Account",     debit:0,       credit:amt,    postingDate:postDate, status:"Ready" },
  ];
  if (absDiff > 0) {
    entries.push(
      { id:"3", subsystem:"Lending", glCode:"6200-RECO-ADJ", glDescription:"Reconciliation Adjustment Entry", debit:diff>0?absDiff:0, credit:diff<0?absDiff:0, postingDate:postDate, status:"Warning" },
      { id:"4", subsystem:"Leasing", glCode:"1900-SUSPENSE",  glDescription:"Suspense Account — Cleared",      debit:diff<0?absDiff:0, credit:diff>0?absDiff:0, postingDate:postDate, status:"Warning" }
    );
  }
  return entries;
}
