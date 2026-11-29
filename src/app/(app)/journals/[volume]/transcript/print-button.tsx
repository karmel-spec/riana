"use client";

/** Opens the browser's print box, where "Save as PDF" makes a PDF of the whole transcript. */
export function PrintButton() {
  return <button type="button" onClick={() => window.print()} className="btn-primary">Print or save as PDF</button>;
}
