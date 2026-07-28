import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

function unsupportedColorToRgb(colorStr: string): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0a0908';
      ctx.fillStyle = colorStr;
      const computed = ctx.fillStyle;
      if (computed && !computed.includes('oklch') && !computed.includes('oklab') && !computed.includes('color-mix')) {
        return computed;
      }
    }
  } catch (e) {
    // ignore fallback
  }

  try {
    const temp = document.createElement('div');
    temp.style.color = colorStr;
    document.body.appendChild(temp);
    const computed = window.getComputedStyle(temp).color;
    document.body.removeChild(temp);
    if (computed && !computed.includes('oklch') && !computed.includes('oklab') && !computed.includes('color-mix')) {
      return computed;
    }
  } catch (e) {
    // ignore fallback
  }

  return 'rgb(204, 160, 126)';
}

function sanitizeUnsupportedColors(cssText: string, cache: Map<string, string>): string {
  if (!cssText) return cssText;
  const matchRegex = /(?:oklch|oklab|color-mix|light-dark)\s*\([^)]+(?:\([^)]*\)[^)]*)*\)/gi;
  return cssText.replace(matchRegex, (match) => {
    if (cache.has(match)) return cache.get(match)!;
    const rgb = unsupportedColorToRgb(match);
    cache.set(match, rgb);
    return rgb;
  });
}

export async function exportItineraryToPDF(elementId: string, filename: string = 'Holidays-Plan-Itinerary.pdf'): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error('Itinerary element not found for PDF export.');
  }

  const cache = new Map<string, string>();

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#0a0908',
    onclone: (clonedDoc, clonedElement) => {
      // 1. Sanitize all <style> elements in clonedDoc
      const styles = Array.from(clonedDoc.querySelectorAll('style'));
      for (const style of styles) {
        if (style.textContent) {
          style.textContent = sanitizeUnsupportedColors(style.textContent, cache);
        }
      }

      // 2. Sanitize inline styles on all elements in clonedDoc
      const allEls = Array.from(clonedDoc.querySelectorAll('*')) as HTMLElement[];
      for (const el of allEls) {
        if (el.style && el.style.cssText) {
          el.style.cssText = sanitizeUnsupportedColors(el.style.cssText, cache);
        }
      }

      // 3. Replace embedded Google Map iframes with clean text cards for smooth PDF rendering
      const iframes = Array.from(clonedElement.querySelectorAll('iframe'));
      for (const iframe of iframes) {
        const placeholder = clonedDoc.createElement('div');
        placeholder.className = 'p-6 rounded-xl bg-[#22333b] text-[#c6ac8f] text-xs font-bold text-center border border-[#5e503f]/40 shadow-sm my-2';
        placeholder.textContent = '📍 Interactive Map Location (View in Web App for Live Sightseeing Navigation)';
        iframe.parentNode?.replaceChild(placeholder, iframe);
      }
    }
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = pdfWidth;
  const imgHeight = (canvas.height * pdfWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pdfHeight;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;
  }

  pdf.save(filename);
}


