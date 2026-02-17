import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// PDF worker setup
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

function App() {
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(null);

  // ============== SAMPLE DATA ==============
  const claimData = {
    claim_summary: {
      claim_id: "CLM-2024-789456",
      type: "Hospitalization",
      status: "pending_review",
      claimed_amount: 12500.00,
      discrepancy_reason: "Items missing itemization"
    },
    patient_info: {
      name: "John Michael Smith",
      dob: "March 15, 1985",
      policy_number: "POL-987654321",
      phone: "+1-555-0123",
      email: "john.smith@email.com",
      address: "123 Main Street, Boston, MA 02101"
    },
    bills: [
      {
        invoice_number: "INV-2025-001",
        date: "2025-01-15",
        total_amount: 450.00,
        page_number: 1,
        items: [
          { name: "Consultation with Dr. Sarah Johnson", category: "Professional Fees", amount: 150.00, is_nme: false, deduction_reason: null },
          { name: "Chest X-Ray", category: "Radiology", amount: 200.00, is_nme: false, deduction_reason: null },
          { name: "Amoxicillin 500mg", category: "Pharmacy", amount: 50.00, is_nme: true, deduction_reason: "Brand name not covered - generic available" },
          { name: "Acetaminophen 500mg", category: "Pharmacy", amount: 25.00, is_nme: false, deduction_reason: null },
          { name: "Cetirizine 10mg", category: "Pharmacy", amount: 25.00, is_nme: true, deduction_reason: "Non-formulary medication" }
        ]
      },
      {
        invoice_number: "INV-2025-002",
        date: "2025-01-20",
        total_amount: 350.00,
        page_number: 2,
        items: [
          { name: "Follow-up Consultation", category: "Professional Fees", amount: 150.00, is_nme: true, deduction_reason: "Not medically necessary" },
          { name: "Blood Tests - Complete Panel", category: "Laboratory", amount: 200.00, is_nme: false, deduction_reason: null }
        ]
      }
    ],
    audit_issues: [
      { category: "Medical Necessity", issue: "Follow-up visit may not be medically necessary", details: "Patient recovered without complications" },
      { category: "Policy Violation", issue: "Non-formulary medication without prior authorization", details: "Amoxicillin and Cetirizine are not on preferred drug list" }
    ],
    document_segments: [
      { type: "Claim Form", start_page: 1, end_page: 1 },
      { type: "Medical Records", start_page: 2, end_page: 5 },
      { type: "Itemized Bills", start_page: 6, end_page: 8 },
      { type: "Prescriptions", start_page: 9, end_page: 12 },
      { type: "Hospital Records", start_page: 13, end_page: 18 }
    ]
  };

  // Calculate totals
  const billsTotal = claimData.bills.reduce((sum, b) => sum + b.total_amount, 0);
  const discrepancy = claimData.claim_summary.claimed_amount - billsTotal;

  // ============== STYLES ==============
  const styles = {
    // Layout
    container: {
      display: 'flex',
      height: '100vh',
      fontFamily: 'Arial, sans-serif'
    },
    leftPanel: {
      width: '50%',
      borderRight: '2px solid #ccc',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#1a1a1a'
    },
    rightPanel: {
      width: '50%',
      overflowY: 'auto',
      padding: '25px',
      backgroundColor: '#f8f9fa'
    },
    
    // PDF Viewer
    pdfHeader: {
      backgroundColor: '#2d2d2d',
      color: 'white',
      padding: '12px 20px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid #444'
    },
    pdfContainer: {
      flex: 1,
      overflow: 'auto',
      backgroundColor: '#3d3d3d',
      padding: '20px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start'
    },
    
    // Typography
    mainTitle: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#1a1a1a',
      marginBottom: '25px',
      borderBottom: '3px solid #007bff',
      paddingBottom: '10px'
    },
    sectionTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#2c3e50',
      marginBottom: '15px',
      borderBottom: '2px solid #dee2e6',
      paddingBottom: '8px'
    },
    subsectionTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#495057',
      marginBottom: '10px'
    },
    
    // Content sections
    section: {
      marginBottom: '30px',
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    
    // Grid layouts
    grid2: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '15px',
      marginBottom: '10px'
    },
    grid3: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: '15px',
      marginBottom: '10px'
    },
    grid4: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr 1fr',
      gap: '15px',
      marginBottom: '10px'
    },
    
    // Text styling
    label: {
      fontWeight: '600',
      color: '#495057',
      marginRight: '8px',
      fontSize: '14px'
    },
    value: {
      color: '#212529',
      fontSize: '14px'
    },
    line: {
      marginBottom: '8px',
      fontSize: '14px'
    },
    
    // Badges
    badge: {
      backgroundColor: '#ffc107',
      color: '#000',
      padding: '4px 10px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      display: 'inline-block'
    },
    nmeBadge: {
      backgroundColor: '#dc3545',
      color: 'white',
      padding: '3px 8px',
      borderRadius: '4px',
      fontSize: '11px',
      fontWeight: '600',
      display: 'inline-block'
    },
    categoryBadge: {
      backgroundColor: '#e9ecef',
      color: '#495057',
      padding: '3px 8px',
      borderRadius: '4px',
      fontSize: '11px',
      display: 'inline-block',
      marginLeft: '5px'
    },
    
    // Tables
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '10px',
      fontSize: '13px'
    },
    th: {
      textAlign: 'left',
      padding: '10px',
      backgroundColor: '#e9ecef',
      borderBottom: '2px solid #dee2e6',
      fontWeight: '600',
      color: '#495057'
    },
    td: {
      padding: '8px 10px',
      borderBottom: '1px solid #dee2e6'
    },
    nmeRow: {
      backgroundColor: '#fff5f5'
    },
    nmeText: {
      color: '#c62828',
      fontWeight: '600'
    },
    
    // Bill header
    billHeader: {
      backgroundColor: '#f8f9fa',
      padding: '12px',
      borderRadius: '6px',
      marginBottom: '10px',
      border: '1px solid #dee2e6'
    },
    
    // Buttons and links
    button: {
      backgroundColor: '#007bff',
      color: 'white',
      border: 'none',
      padding: '6px 12px',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '500',
      marginRight: '5px'
    },
    pageLink: {
      color: '#007bff',
      textDecoration: 'underline',
      cursor: 'pointer',
      fontWeight: '500'
    },
    docButton: {
      backgroundColor: '#28a745',
      color: 'white',
      border: 'none',
      padding: '5px 10px',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '12px'
    },
    
    // Issue box
    issueBox: {
      backgroundColor: '#fff5f5',
      padding: '12px',
      marginBottom: '10px',
      borderRadius: '6px',
      border: '1px solid #f5c6cb'
    },
    issueHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '5px'
    },
    issueTitle: {
      fontWeight: '600',
      color: '#721c24'
    },
    
    // Document segment
    docSegment: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '12px',
      backgroundColor: '#f8f9fa',
      marginBottom: '8px',
      borderRadius: '6px',
      border: '1px solid #dee2e6'
    },
    
    // Info box
    infoBox: {
      backgroundColor: '#f8f9fa',
      padding: '12px',
      borderRadius: '6px'
    },
    
    // Declaration
    declaration: {
      fontStyle: 'italic',
      color: '#6c757d',
      marginTop: '10px',
      padding: '10px',
      backgroundColor: '#f8f9fa',
      borderRadius: '4px'
    },
    
    // Footer
    footer: {
      marginTop: '30px',
      textAlign: 'center',
      color: '#6c757d',
      fontSize: '12px',
      borderTop: '1px solid #dee2e6',
      paddingTop: '15px'
    }
  };

  return (
    <div style={styles.container}>
      {/* ========== LEFT PANEL - PDF VIEWER ========== */}
      <div style={styles.leftPanel}>
        <div style={styles.pdfHeader}>
          <span style={{fontWeight: '500'}}>📄 PDF Viewer - Page {pageNumber} of {numPages || '?'}</span>
          <div>
            <button 
              style={{...styles.button, backgroundColor: pageNumber <= 1 ? '#6c757d' : '#007bff'}}
              onClick={() => setPageNumber(p => Math.max(1, p-1))}
              disabled={pageNumber <= 1}
            >
              ← Previous
            </button>
            <button 
              style={{...styles.button, backgroundColor: pageNumber >= numPages ? '#6c757d' : '#007bff'}}
              onClick={() => setPageNumber(p => Math.min(numPages, p+1))}
              disabled={pageNumber >= numPages}
            >
              Next →
            </button>
          </div>
        </div>
        <div style={styles.pdfContainer}>
          <Document
            file="/final.pdf"
            onLoadSuccess={({ numPages }) => setNumPages(numPages)}
            loading={<div style={{color: 'white'}}>Loading PDF...</div>}
          >
            <Page pageNumber={pageNumber} width={550} />
          </Document>
        </div>
      </div>

      {/* ========== RIGHT PANEL - CLAIM DATA ========== */}
      <div style={styles.rightPanel}>
        <h1 style={styles.mainTitle}>🏥 Medical Claim Review</h1>

        {/* SECTION 1: MEDICAL CLAIM FORM */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>MEDICAL CLAIM FORM</h2>
          <div style={styles.line}><span style={styles.label}>HealthCare Insurance Company</span></div>
          <div style={styles.line}><span style={styles.label}>Claim Reference:</span> {claimData.claim_summary.claim_id}</div>
          <div style={styles.line}><span style={styles.label}>Date Filed:</span> January 15, 2025</div>
        </div>

        {/* SECTION 2: PATIENT INFORMATION */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>PATIENT INFORMATION</h2>
          
          {/* Claim Summary within Patient Info */}
          <div style={styles.grid3}>
            <div><span style={styles.label}>Claim ID:</span> {claimData.claim_summary.claim_id}</div>
            <div><span style={styles.label}>Type:</span> {claimData.claim_summary.type}</div>
            <div><span style={styles.label}>Status:</span> <span style={styles.badge}>{claimData.claim_summary.status}</span></div>
          </div>
          
          {/* Patient Details */}
          <div style={styles.grid2}>
            <div><span style={styles.label}>Patient Name:</span> {claimData.patient_info.name}</div>
            <div><span style={styles.label}>Date of Birth:</span> {claimData.patient_info.dob}</div>
            <div><span style={styles.label}>Policy Number:</span> {claimData.patient_info.policy_number}</div>
            <div><span style={styles.label}>Contact Number:</span> {claimData.patient_info.phone}</div>
            <div style={{gridColumn: 'span 2'}}><span style={styles.label}>Email:</span> {claimData.patient_info.email}</div>
          </div>
        </div>

        {/* SECTION 3: CLAIM DETAILS */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>CLAIM DETAILS</h2>
          <div style={styles.grid2}>
            <div><span style={styles.label}>Type of Service:</span> Outpatient Consultation</div>
            <div><span style={styles.label}>Date of Service:</span> January 10, 2025</div>
            <div><span style={styles.label}>Provider Name:</span> Dr. Sarah Johnson, MD</div>
            <div><span style={styles.label}>Hospital/Clinic:</span> City Medical Center</div>
            <div style={{gridColumn: 'span 2'}}><span style={styles.label}>Diagnosis:</span> Acute Bronchitis (ICD-10 J20.9)</div>
            <div style={{gridColumn: 'span 2'}}><span style={styles.label}>Treatment Provided:</span> Consultation, Chest X-Ray, Prescription</div>
            <div><span style={styles.label}>Total Amount Claimed:</span> $450.00</div>
            <div><span style={styles.label}>Insurance Coverage:</span> 80%</div>
            <div><span style={styles.label}>Patient Responsibility:</span> $90.00</div>
          </div>
        </div>

        {/* SECTION 4: DECLARATION */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>DECLARATION</h2>
          <div style={styles.declaration}>
            I hereby declare that the information provided above is true and accurate to the best of my knowledge.
          </div>
          <div style={{marginTop: '15px', display: 'flex', gap: '30px'}}>
            <div><span style={styles.label}>Signature:</span> ______________________</div>
            <div><span style={styles.label}>Date:</span> ______________________</div>
          </div>
        </div>

        {/* SECTION 5: CLAIM SUMMARY */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Claim Summary</h2>
          <div style={styles.grid3}>
            <div><span style={styles.label}>Claim ID:</span> {claimData.claim_summary.claim_id}</div>
            <div><span style={styles.label}>Type:</span> {claimData.claim_summary.type}</div>
            <div><span style={styles.label}>Status:</span> <span style={styles.badge}>{claimData.claim_summary.status}</span></div>
          </div>
          <div style={styles.grid3}>
            <div><span style={styles.label}>Claimed Amount:</span> <strong>${claimData.claim_summary.claimed_amount}</strong></div>
            <div><span style={styles.label}>Bills Total:</span> <strong>${billsTotal}</strong></div>
            <div>
              <span style={styles.label}>Discrepancy:</span>{' '}
              <strong style={{color: discrepancy !== 0 ? '#dc3545' : '#28a745'}}>
                ${discrepancy}
              </strong>
            </div>
          </div>
          <div style={{marginTop: '10px', padding: '10px', backgroundColor: '#fff3cd', borderRadius: '4px'}}>
            <span style={styles.label}>Reason:</span> {claimData.claim_summary.discrepancy_reason}
          </div>
        </div>

        {/* SECTION 6: PATIENT INFORMATION (duplicate as per your UI) */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Patient Information</h2>
          <div style={styles.grid2}>
            <div><span style={styles.label}>Name:</span> {claimData.patient_info.name}</div>
            <div><span style={styles.label}>DOB:</span> {claimData.patient_info.dob}</div>
            <div><span style={styles.label}>Policy #:</span> {claimData.patient_info.policy_number}</div>
            <div><span style={styles.label}>Phone:</span> {claimData.patient_info.phone}</div>
            <div style={{gridColumn: 'span 2'}}><span style={styles.label}>Email:</span> {claimData.patient_info.email}</div>
          </div>
        </div>

        {/* SECTION 7: BILLS & ITEMS (with NME highlighting) */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Bills & Items</h2>
          
          {claimData.bills.map((bill, billIndex) => (
            <div key={billIndex} style={{marginBottom: '25px'}}>
              {/* Bill Header */}
              <div style={styles.billHeader}>
                <div style={styles.grid4}>
                  <div><span style={styles.label}>Invoice:</span> {bill.invoice_number}</div>
                  <div><span style={styles.label}>Date:</span> {bill.date}</div>
                  <div><span style={styles.label}>Total:</span> <strong>${bill.total_amount}</strong></div>
                  <div>
                    <span style={styles.label}>Page:</span>{' '}
                    <span 
                      style={styles.pageLink}
                      onClick={() => setPageNumber(bill.page_number)}
                    >
                      Page {bill.page_number}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Item Name</th>
                    <th style={styles.th}>Category</th>
                    <th style={styles.th}>Amount</th>
                    <th style={styles.th}>NME</th>
                    <th style={styles.th}>Deduction Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {bill.items.map((item, itemIndex) => (
                    <tr key={itemIndex} style={item.is_nme ? styles.nmeRow : {}}>
                      <td style={{...styles.td, ...(item.is_nme ? styles.nmeText : {})}}>
                        {item.name}
                      </td>
                      <td style={styles.td}>
                        {item.category}
                      </td>
                      <td style={styles.td}><strong>${item.amount}</strong></td>
                      <td style={styles.td}>
                        {item.is_nme && <span style={styles.nmeBadge}>NME</span>}
                      </td>
                      <td style={styles.td}>{item.deduction_reason || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>

        {/* SECTION 8: AUDIT ISSUES */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Audit Issues</h2>
          
          {/* Counts */}
          <div style={{display: 'flex', gap: '10px', marginBottom: '15px'}}>
            <span style={{...styles.badge, backgroundColor: '#dc3545', color: 'white'}}>
              Medical Necessity: 1
            </span>
            <span style={{...styles.badge, backgroundColor: '#dc3545', color: 'white'}}>
              Policy Violation: 1
            </span>
          </div>

          {/* Issues List */}
          {claimData.audit_issues.map((issue, idx) => (
            <div key={idx} style={styles.issueBox}>
              <div style={styles.issueHeader}>
                <span style={styles.issueTitle}>{issue.issue}</span>
                <span style={{...styles.categoryBadge, backgroundColor: '#dc3545', color: 'white'}}>
                  {issue.category}
                </span>
              </div>
              <div style={{fontSize: '13px', color: '#6c757d', marginTop: '5px'}}>
                {issue.details}
              </div>
            </div>
          ))}
        </div>

        {/* SECTION 9: DOCUMENT SEGMENTS (with clickable pages) */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Document Segments</h2>
          
          {claimData.document_segments.map((segment, idx) => (
            <div key={idx} style={styles.docSegment}>
              <div>
                <strong style={{fontSize: '14px'}}>{segment.type}</strong>
                <div style={{fontSize: '12px', color: '#6c757d', marginTop: '2px'}}>
                  Pages {segment.start_page} - {segment.end_page}
                </div>
              </div>
              <button 
                style={styles.docButton}
                onClick={() => setPageNumber(segment.start_page)}
              >
                Go to page {segment.start_page}
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <p>Medical Claim Review Dashboard • Click on page numbers to navigate in PDF</p>
          <p style={{marginTop: '5px'}}>NME items are highlighted in red</p>
        </div>
      </div>
    </div>
  );
}

export default App;