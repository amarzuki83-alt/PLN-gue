import html2canvas from 'html2canvas';

export async function exportReceiptAsImage(elementId: string, filename = 'struk-pln.png'): Promise<string | null> {
  const element = document.getElementById(elementId);
  if (!element) return null;

  try {
    const canvas = await html2canvas(element, {
      scale: 3, // High resolution
      useCORS: true,
      backgroundColor: '#ffffff',
      ignoreElements: (node) => {
        // Ignore any elements with oklch if needed
        return false;
      }
    });

    const dataUrl = canvas.toDataURL('image/png');
    return dataUrl;
  } catch (error) {
    console.error('Export canvas error:', error);
    // Fallback: trigger browser print dialog if html2canvas fails due to oklch or canvas restrictions
    window.print();
    return null;
  }
}

export async function downloadReceiptImage(elementId: string, filename = 'struk-pln.png') {
  const dataUrl = await exportReceiptAsImage(elementId, filename);
  if (!dataUrl) return;

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function shareReceiptImage(elementId: string, filename = 'struk-pln.png'): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) return false;

  try {
    const canvas = await html2canvas(element, {
      scale: 3,
      useCORS: true,
      backgroundColor: '#ffffff'
    });

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) {
      window.print();
      return true;
    }

    const file = new File([blob], filename, { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'Struk Bukti Pembayaran PLN',
        text: 'Berikut adalah struk resmi pembayaran tagihan / token listrik PLN.',
        files: [file]
      });
      return true;
    } else if (navigator.share) {
      await navigator.share({
        title: 'Struk PLN',
        text: 'Bukti pembayaran PLN sukses.'
      });
      return true;
    } else {
      await downloadReceiptImage(elementId, filename);
      return true;
    }
  } catch (error) {
    console.error('Share error:', error);
    if ((error as any).name !== 'AbortError') {
      window.print();
    }
    return false;
  }
}
