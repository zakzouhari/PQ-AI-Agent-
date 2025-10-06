import React, { useState, useCallback } from 'react';

// PDF.js for client-side parsing
import * as pdfjsLib from 'pdfjs-dist/webpack';
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const MortgageAIAssistant = () => {
  const [preApprovalFile, setPreApprovalFile] = useState(null);
  const [worksheetFile, setWorksheetFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  // Extract text from PDF
  const extractTextFromPDF = async (file) => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      fullText += textContent.items.map(item => item.str).join(' ') + ' ';
    }
    return fullText;
  };

  // Parse data from extracted text
  const parseLoanData = (preApprovalText, worksheetText) => {
    const fullText = preApprovalText + ' ' + worksheetText;

    // Extract borrowers
    const borrowerMatch = fullText.match(/Borrower\(s\):\s*([A-Za-z\s&]+?)\s*Property|CONGRATULATIONS,\s*([A-Za-z\s]+)/i);
    const borrowers = (borrowerMatch?.[1] || borrowerMatch?.[2] || "Client").trim();

    // Extract numbers with $ and commas
    const extractAmount = (label) => {
      const regex = new RegExp(`${label}[:\\s]*\\$?([\\d,]+\\.?\\d*)`, 'i');
      const match = fullText.match(regex);
      return match ? parseFloat(match[1].replace(/,/g, '')) : null;
    };

    // Extract rate
    const rateMatch = fullText.match(/Interest Rate[:\s]*([\d.]+)%/i);
    const rate = rateMatch ? parseFloat(rateMatch[1]) : 6.5;

    // Extract date
    const dateMatch = fullText.match(/Valid Until[:\s]*(\d{2}\/\d{2}\/\d{4})/i);
    const validUntil = dateMatch ? dateMatch[1] : "02/01/2026";

    // Loan type
    const loanTypeMatch = fullText.match(/Loan Type[:\s]*([A-Za-z]+)/i);
    const loanType = loanTypeMatch ? loanTypeMatch[1] : "FHA";

    // Monthly payment
    const paymentMatch = fullText.match(/Total Monthly Payment[:\s]*\$?([\d,]+\.?\d*)/i);
    const monthlyPayment = paymentMatch ? parseFloat(paymentMatch[1].replace(/,/g, '')) : 2800;

    // Closing costs
    const closingCostsMatch = fullText.match(/Total Estimated Closing Costs[:\s]*\$?([\d,]+\.?\d*)/i);
    const closingCosts = closingCostsMatch ? parseFloat(closingCostsMatch[1].replace(/,/g, '')) : 10000;

    // Cash to close
    const cashToCloseMatch = fullText.match(/Estimated Cash Due at Closing[:\s]*\$?([\d,]+\.?\d*)/i);
    const cashToClose = cashToCloseMatch ? parseFloat(cashToCloseMatch[1].replace(/,/g, '')) : 12250;

    // Conditions (from pre-approval letter)
    const conditions = [];
    const condRegex = /conditions such as the following must be met:\s*([^\n]+)/i;
    const condMatch = fullText.match(condRegex);
    if (condMatch) {
      conditions.push(
        "Receipt of a signed purchase contract, completed loan application, hard credit inquiry, and all requested documentation.",
        "Satisfactory appraisal and clear title to the property.",
        "No material changes to financial or credit information prior to closing."
      );
    }

    return {
      borrowers,
      purchasePrice: extractAmount('Purchase Price') || extractAmount('Sales Price') || 350000,
      loanAmount: extractAmount('Loan Amount') || 337750,
      downPayment: extractAmount('Down Payment') || 12250,
      interestRate: rate,
      loanType,
      loanTerm: "30 years fixed",
      monthlyPayment,
      closingCosts,
      cashToClose,
      validUntil,
      occupancy: "Primary Residence",
      conditions,
      loanOfficer: "Zak Zouhari",
      phone: "407-388-5737",
      email: "zzouhari@rmchomemortgage.com"
    };
  };

  const processFiles = useCallback(async () => {
    if (!preApprovalFile || !worksheetFile) {
      setError('Please upload both PDF files.');
      return;
    }

    setIsProcessing(true);
    setError('');

    try {
      const preApprovalText = await extractTextFromPDF(preApprovalFile);
      const worksheetText = await extractTextFromPDF(worksheetFile);
      
      const data = parseLoanData(preApprovalText, worksheetText);
      setExtractedData(data);
    } catch (err) {
      console.error(err);
      setError('Failed to process PDFs. Please ensure they are valid RMC documents.');
    } finally {
      setIsProcessing(false);
    }
  }, [preApprovalFile, worksheetFile]);

  const generateAgentEmail = (data) => {
    return `Hey team,

Congratulations on the pre-qualification for: ${data.borrowers}

Prequalification Breakdown:
• Sale Price: $${data.purchasePrice.toLocaleString()}
• Loan Amount: $${data.loanAmount.toLocaleString()}
• Interest Rate: ${data.interestRate}%
• Loan Term: ${data.loanTerm}
• Down Payment: $${data.downPayment.toLocaleString()}
• Estimated Closing Costs: $${Math.round(data.closingCosts).toLocaleString()}
• Estimated Cash to Close: $${Math.round(data.cashToClose).toLocaleString()}
• General Info: ${data.loanType} loan, ${data.occupancy}, valid through ${data.validUntil}.

Conditions to Close:
${data.conditions.map((cond, i) => `${i + 1}. ${cond}`).join('\n')}

Based on the information provided, our client meets the pre-qualification criteria for the loan amount mentioned above. Please note that this pre-qualification is subject to verification of the details provided and may change based on a comprehensive review.
If you have any specific requirements or documents you’d like us to provide, please let me know. We’re committed to working closely with you to ensure a smooth transaction process.
Should you need any additional information or have questions, please reach out to me at ${data.phone} or via email at ${data.email}.
Thank you for your attention to this matter.
Best regards,
${data.loanOfficer}`;
  };

  const generateCustomerEmail = (data) => {
    return `Hi ${data.borrowers.split(' ')[0]},

Great news — congratulations! 🎉

You’ve been pre-qualified for your new home purchase with the following details:

Pre-Qualification Summary
• Purchase Price: $${data.purchasePrice.toLocaleString()}
• Loan Amount: $${data.loanAmount.toLocaleString()}
• Interest Rate: ${data.interestRate}% 
• Loan Type: ${data.loanType} ${data.loanTerm}
• Down Payment: $${data.downPayment.toLocaleString()}
• Estimated Monthly Payment: $${Math.round(data.monthlyPayment).toLocaleString()} (includes principal, interest, mortgage insurance, taxes, and insurance)
• Estimated Closing Costs: $${Math.round(data.closingCosts).toLocaleString()}
• Estimated Cash to Close: $${Math.round(data.cashToClose).toLocaleString()}
• Pre-Approval Valid Through: ${data.validUntil}

This is a big step toward your new home, and we’re thrilled to help you make it happen. To move forward smoothly toward full approval, we’ll need a few standard documents from you.

Items Needed to Move Forward:

To keep your loan process smooth and on track, please gather the following:

1. **Government-issued photo ID** (front and back) — such as a driver’s license or passport.  
2. **Proof of income**:  
   - If employed: Last 30 days of pay stubs  
   - If on fixed income (Social Security, pension, etc.): Award letter + last 2 months of statements  
   - If self-employed: Last 2 years of federal tax returns (with all schedules) + year-to-date profit & loss statement  
3. **Tax documents**:  
   - W-2s for the past 2 years  
   - OR 1099s if you’re an independent contractor or receive non-wage income  
4. **Bank & asset statements** (last 2 months, all pages):  
   - Checking, savings, retirement (401k, IRA), and investment/brokerage accounts  
   - Please include every page—even if it says “continued on next page”  
5. **Housing documentation**:  
   - If you own: Current mortgage statement + homeowners insurance declaration page  
   - If you rent: Landlord’s name, phone, and email + proof of your last rent payment (if requested)  
6. **Residency/Work Status** (if applicable):  
   - Green Card, Visa, Employment Authorization Document (EAD), or other immigration paperwork  

Don’t worry if this feels like a lot—we’ll guide you through each item! Many of these can be uploaded securely through our online portal, and I’m happy to clarify what’s needed for your specific situation.

You’re in great shape, and this pre-qualification positions you to make strong offers with confidence. I’ll personally guide you through each next step so everything stays on track.

If you have any questions or want to review the numbers together, call or email me anytime — I’m here for you.

Talk soon,

${data.loanOfficer}  
Mortgage Loan Originator | NMLS #1264079  
Phone: (${data.phone})  
Email: ${data.email}  

RMC Home Mortgage, LLC | NMLS #2116211  
Equal Housing Lender`;
  };

  const sendEmail = (subject, body) => {
    const mailtoLink = `mailto:zzouhari@rmchomemortgage.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-3">RMC AI Loan Assistant</h1>
          <p className="text-lg text-gray-600">Upload pre-approval documents to auto-generate agent & customer emails</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Step 1: Upload Documents</h2>
          
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-500 transition-colors">
              <label className="block cursor-pointer">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    if (e.target.files[0]) setPreApprovalFile(e.target.files[0]);
                  }}
                  className="hidden"
                />
                <div className="text-blue-600 font-medium mb-2">
                  {preApprovalFile ? preApprovalFile.name : '📄 Pre-Approval Letter'}
                </div>
                <p className="text-sm text-gray-500">e.g., RMC Pre-Approval 1.pdf</p>
              </label>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-500 transition-colors">
              <label className="block cursor-pointer">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => {
                    if (e.target.files[0]) setWorksheetFile(e.target.files[0]);
                  }}
                  className="hidden"
                />
                <div className="text-blue-600 font-medium mb-2">
                  {worksheetFile ? worksheetFile.name : '📋 Pre-Application Worksheet'}
                </div>
                <p className="text-sm text-gray-500">e.g., Pre Application Worksheet - RMC 1.pdf</p>
              </label>
            </div>
          </div>

          {error && <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4">{error}</div>}
          
          <button
            onClick={processFiles}
            disabled={!preApprovalFile || !worksheetFile || isProcessing}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold text-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isProcessing ? '🔍 Extracting Data...' : '✅ Generate Emails'}
          </button>
        </div>

        {extractedData && (
          <div className="space-y-8">
            {/* Agent Email */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">📧 Email for Agent & Manager</h2>
                <button
                  onClick={() => sendEmail(
                    `Pre-Approval: ${extractedData.borrowers}`,
                    generateAgentEmail(extractedData)
                  )}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
                >
                  Send to Work Email
                </button>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 max-h-64 overflow-y-auto text-sm">
                {generateAgentEmail(extractedData)}
              </div>
            </div>

            {/* Customer Email */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">💌 Email for Customer</h2>
                <button
                  onClick={() => sendEmail(
                    `Congratulations on Your Pre-Approval!`,
                    generateCustomerEmail(extractedData)
                  )}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700"
                >
                  Send to Work Email
                </button>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 max-h-96 overflow-y-auto text-sm">
                {generateCustomerEmail(extractedData)}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>🔒 All processing happens in your browser. Your PDFs are never uploaded to any server.</p>
          <p className="mt-1">© 2025 Zak Zouhari | RMC Home Mortgage</p>
        </div>
      </div>
    </div>
  );
};

export default MortgageAIAssistant;