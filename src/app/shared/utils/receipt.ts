/**
 * Renders a donation receipt as a styled HTML document in a popup window
 * and triggers the print dialog. The user picks "Save as PDF" (or any
 * connected printer). Zero deps.
 */
export interface ReceiptInput {
  receiptNumber: string;
  donorName: string;
  donorEmail?: string | null;
  paymentMethod: string;
  paymentRef?: string | null;
  requestTitle: string;
  beneficiaryName?: string | null;
  amountPkr: number;
  message?: string | null;
  isAnonymous: boolean;
  donatedAt: string;
}

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function pkr(n: number): string {
  return 'PKR ' + (n ?? 0).toLocaleString('en-PK');
}

export function downloadDonationReceipt(input: ReceiptInput): void {
  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Receipt ${escape(input.receiptNumber)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1c2331; padding: 0; margin: 0; background: #f5f7fb; }
  .sheet { max-width: 720px; margin: 24px auto; background: #fff; border-radius: 14px; overflow: hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.06); }
  .header { background: linear-gradient(135deg, #f47b29, #d96618); color: #fff; padding: 28px 32px; display: flex; align-items: center; justify-content: space-between; }
  .header h1 { margin: 0; font-size: 1.6rem; }
  .header .brand { font-weight: 700; opacity: 0.9; letter-spacing: 0.04em; }
  .meta { display: flex; flex-wrap: wrap; gap: 18px; padding: 18px 32px; background: #faf5f0; border-bottom: 1px solid #f1e4d4; }
  .meta div { font-size: 0.85rem; color: #4b5563; }
  .meta strong { display: block; color: #1c2331; font-size: 0.95rem; margin-top: 2px; }
  .body { padding: 28px 32px; }
  .body h2 { margin: 0 0 6px; color: #1c2331; font-size: 1.1rem; }
  .body p { color: #6b7280; margin: 0 0 18px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { text-align: left; padding: 10px 12px; font-size: 0.92rem; }
  th { background: #f9fafb; color: #6b7280; font-weight: 600; border-bottom: 1px solid #e5e7eb; }
  td { border-bottom: 1px solid #f1f3f5; }
  .total { display: flex; justify-content: space-between; margin: 22px 0 0; padding: 18px 0; border-top: 2px solid #1c2331; font-size: 1.05rem; font-weight: 700; }
  .total span:last-child { color: #f47b29; font-size: 1.4rem; }
  .note { padding: 16px 32px; background: #faf5f0; color: #6b7280; font-size: 0.82rem; border-top: 1px dashed #f1e4d4; }
  .footer { padding: 18px 32px; text-align: center; font-size: 0.78rem; color: #9ca3af; }
  @media print {
    body { background: #fff; }
    .sheet { box-shadow: none; margin: 0; border-radius: 0; }
  }
</style></head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">EASYGIV</div>
        <h1>Donation receipt</h1>
      </div>
      <div style="text-align: right; font-size: 0.85rem; opacity: 0.95;">
        <div>Receipt No.</div>
        <strong>${escape(input.receiptNumber)}</strong>
      </div>
    </div>

    <div class="meta">
      <div>Donor<strong>${escape(input.isAnonymous ? 'Anonymous' : input.donorName)}</strong></div>
      ${input.donorEmail ? `<div>Email<strong>${escape(input.donorEmail)}</strong></div>` : ''}
      <div>Date<strong>${escape(new Date(input.donatedAt).toLocaleString())}</strong></div>
      <div>Method<strong>${escape(input.paymentMethod)}</strong></div>
      ${input.paymentRef ? `<div>Reference<strong>${escape(input.paymentRef)}</strong></div>` : ''}
    </div>

    <div class="body">
      <h2>Funded request</h2>
      <p>${escape(input.requestTitle)}${input.beneficiaryName ? ' — for ' + escape(input.beneficiaryName) : ''}</p>

      <table>
        <thead><tr><th>Item</th><th style="text-align:right">Amount</th></tr></thead>
        <tbody>
          <tr>
            <td>${escape(input.requestTitle)}</td>
            <td style="text-align:right">${pkr(input.amountPkr)}</td>
          </tr>
          ${input.message ? `<tr><td><em>"${escape(input.message)}"</em></td><td></td></tr>` : ''}
        </tbody>
      </table>

      <div class="total">
        <span>Total donated</span>
        <span>${pkr(input.amountPkr)}</span>
      </div>
    </div>

    <div class="note">
      Easygiv is a registered non-profit. This receipt confirms the donation has been received and assigned to the request above. Tax-deductibility is subject to local regulations.
    </div>
    <div class="footer">Thank you for changing a life · easygiv.org</div>
  </div>
  <script>setTimeout(function(){ window.print(); }, 250);</script>
</body></html>`;
  const w = window.open('', '_blank', 'width=820,height=900');
  if (!w) return;
  w.document.write(html);
  w.document.close();
  w.focus();
}
