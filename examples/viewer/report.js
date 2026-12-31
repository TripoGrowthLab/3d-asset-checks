// The receipt contains the local GLB preflight only. No model bytes or file paths.
export function downloadReport(report) {
  if (!report) return;
  const file = new Blob([JSON.stringify(report, null, 2) + '\n'], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(file);
  try {
    link.href = url;
    link.download = 'glb-check.json';
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
