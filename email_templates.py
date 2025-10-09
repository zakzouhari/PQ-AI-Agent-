def generate_customer_email(data):
    borrower_first = data['borrower_name'].split()[0]
    return f"""Hi {borrower_first},

Congratulations! You’ve been pre-qualified for your new home purchase — that’s a big step forward!

Below is a quick summary of your prequalification details:
________________________________________
Prequalification Snapshot
Purchase Price: ${data['purchase_price']:,.2f}
Loan Amount: ${data['loan_amount']:,.2f}
Interest Rate: {data['interest_rate']:.2f}%
Loan Term: {data['loan_term_years']} years
DTI: {data['dti']}
Down Payment: ${data['down_payment']:,.2f}
Estimated Closing Costs: ${data['closing_costs']:,.2f}
House to Sell or Close: {data['house_to_sell']}

General Info: {data['notes']}
________________________________________

Next Steps – What We’ll Need From You:
To move forward and keep things on track, please provide the following:
1. A copy of your 2024 and 2023 W-2s  
2. Your most recent two months of bank statements, including all pages

You can reply to this email with the documents attached, or if you prefer, I can send you a secure upload link.

________________________________________

Once we receive these, we’ll finalize your loan file and move you closer to full approval. My team and I are excited to help you through this process — you’re in great shape!

If you have any questions or need help gathering your documents, feel free to reach out.

Best regards,  
Zak Zouhari  
Mortgage Loan Originator  
RMC Home Mortgage, LLC  
NMLS# 2116211 | Equal Housing Lender  
Phone: 407-388-5737  
Email: zzouhari@rmchomemortgage.com  

IMPORTANT NOTICE: Never trust wiring instructions sent via email. Always independently confirm wiring instructions in person or via a telephone call to a trusted and verified phone number.
"""

def generate_sales_email(data):
    return f"""Hey team,

Congratulations on the pre-qualification for: {data['borrower_name']}
________________________________________
Prequalification Breakdown:
Sale Price: ${data['purchase_price']:,.2f}
Loan Amount: ${data['loan_amount']:,.2f}
Interest Rate: {data['interest_rate']:.2f}%
Loan Term: {data['loan_term_years']} years
DTI: {data['dti']}
Down Payment: ${data['down_payment']:,.2f}
Estimated Closing Costs: ${data['closing_costs']:,.2f}
House to Sell or Close: {data['house_to_sell']}

General Info:
• {data['notes']}
________________________________________

Based on the information provided, our client meets the prequalification criteria for the loan amount mentioned above. Please note that this prequalification is subject to verification of the details provided and may change based on a comprehensive evaluation.

If you have any specific requirements or documents you would like us to provide, please let us know, and we will be happy to assist. We are committed to working closely with you and ensuring a smooth transaction process.

Should you require any additional information or have any questions, please do not hesitate to contact me at 407-388-5737 or via email at zzouhari@rmchomemortgage.com. We look forward to collaborating with you and facilitating a successful sale.

Thank you for your attention to this matter.

Best regards,  
Zak Zouhari  
Mortgage Loan Originator  
RMC Home Mortgage, LLC  
NMLS# 2116211 | Equal Housing Lender
"""
