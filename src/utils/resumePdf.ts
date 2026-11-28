import {
  achievements,
  certifications,
  educationEntries,
  leadershipEntries,
  personalInfo,
  projects,
  researchPaper,
  skillCategories,
} from '../data/portfolioData';
import { resolveAssetUrl } from './assetUrl';

function escapePdfText(text: string): string {
  return text
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

function wrapLine(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

/**
 * Generates a valid, self-contained single-page PDF (%PDF-1.4) using strictly
 * the verified information from portfolioData.ts.
 */
export function generateResumePdfBytes(): Uint8Array<ArrayBuffer> {
  const ops: string[] = [];
  const marginX = 44;
  const pageWidth = 612;
  let y = 754;

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    size: number,
    font: 'F1' | 'F2' = 'F1'
  ) => {
    ops.push(`BT /${font} ${size} Tf ${x} ${yPos} Td (${escapePdfText(text)}) Tj ET`);
  };

  const drawSectionHeading = (title: string) => {
    y -= 10;
    drawText(title.toUpperCase(), marginX, y, 9.5, 'F2');
    y -= 4;
    ops.push(`0.75 w ${marginX} ${y} m ${pageWidth - marginX} ${y} l S`);
    y -= 12;
  };

  // Header
  drawText(personalInfo.name, marginX, y, 18, 'F2');
  y -= 15;
  drawText(personalInfo.professionalTitle, marginX, y, 9.5, 'F1');
  y -= 12;
  drawText(
    `${personalInfo.location} | ${personalInfo.email} | ${personalInfo.phoneDisplay}`,
    marginX,
    y,
    8.5,
    'F1'
  );
  y -= 11;
  drawText(
    `GitHub: ${personalInfo.github} | LinkedIn: ${personalInfo.linkedin}`,
    marginX,
    y,
    8.5,
    'F1'
  );
  y -= 6;

  // Education
  drawSectionHeading('Education');
  for (const edu of educationEntries) {
    drawText(
      `${edu.institution} - ${edu.program} (${edu.period})`,
      marginX,
      y,
      8.8,
      'F2'
    );
    y -= 10.5;
    drawText(
      `${edu.scoreLabel}: ${edu.scoreValue} | ${edu.location}`,
      marginX + 8,
      y,
      8.2,
      'F1'
    );
    y -= 11;
  }

  // Technical Skills
  drawSectionHeading('Technical Skills');
  for (const cat of skillCategories) {
    const line = `${cat.title}: ${cat.skills.join(', ')}`;
    for (const wrapped of wrapLine(line, 102)) {
      drawText(wrapped, marginX, y, 8.2, 'F1');
      y -= 10;
    }
  }

  // Featured Projects
  drawSectionHeading('Engineering Projects');
  for (const project of projects) {
    const statusSuffix = project.status ? ` [${project.status}]` : '';
    drawText(`${project.title}${statusSuffix}`, marginX, y, 8.8, 'F2');
    y -= 10;
    drawText(`Tech: ${project.technologies.join(', ')}`, marginX + 8, y, 7.8, 'F1');
    y -= 9.5;
    for (const wrapped of wrapLine(project.overview, 100)) {
      drawText(wrapped, marginX + 8, y, 8.0, 'F1');
      y -= 9.5;
    }
    if (project.verifiedResults && project.verifiedResults.length > 0) {
      const resultsText = `Verified: ${project.verifiedResults
        .map((m) => `${m.label}: ${m.value}`)
        .join(' | ')}`;
      drawText(resultsText, marginX + 8, y, 7.8, 'F1');
      y -= 10;
    } else if (project.targetCapabilities && project.targetCapabilities.length > 0) {
      drawText(
        `Target capabilities (In Development): ${project.targetCapabilities.join(', ')}`,
        marginX + 8,
        y,
        7.8,
        'F1'
      );
      y -= 10;
    }
    y -= 3;
  }

  // Research & Publication
  drawSectionHeading('Research & Publication');
  for (const wrapped of wrapLine(
    `${researchPaper.paperTitle} (${researchPaper.awardLabel}, ${researchPaper.venue})`,
    98
  )) {
    drawText(wrapped, marginX, y, 8.4, 'F2');
    y -= 10;
  }
  drawText(
    `Dataset: ${researchPaper.datasetSize} | Accuracy: 97.53% | F1: 92.76% | AUC-ROC: 0.9911 | Tech: ${researchPaper.technologies.join(', ')}`,
    marginX + 8,
    y,
    8.0,
    'F1'
  );
  y -= 11;

  // Achievements & Leadership
  drawSectionHeading('Achievements, Certifications & Leadership');
  for (const ach of achievements) {
    drawText(`- ${ach.title} (${ach.year}): ${ach.organization}`, marginX, y, 8.1, 'F1');
    y -= 10;
  }
  for (const lead of leadershipEntries) {
    const collab = lead.collaborations ? ` (${lead.collaborations.join(', ')})` : '';
    for (const wrapped of wrapLine(`- ${lead.role}${collab}: ${lead.summary}`, 102)) {
      drawText(wrapped, marginX, y, 8.0, 'F1');
      y -= 9.5;
    }
  }
  const certSummary = `Certifications: ${certifications
    .map((c) => `${c.name} (${c.issuer})`)
    .join('; ')}`;
  for (const wrapped of wrapLine(certSummary, 102)) {
    drawText(wrapped, marginX, y, 7.8, 'F1');
    y -= 9.5;
  }

  const streamContent = ops.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  const encoded = new TextEncoder().encode(pdf);
  const buffer = new ArrayBuffer(encoded.byteLength);
  const output = new Uint8Array(buffer);
  output.set(encoded);
  return output;
}

/**
 * Triggers download of a supplied /resume.pdf if present, otherwise generates
 * a verified Shreyas_P_Wali_Resume.pdf client-side with zero external dependencies.
 */
export async function downloadVerifiedResume(): Promise<void> {
  const staticResumeUrl = resolveAssetUrl('resume.pdf');
  try {
    const headResponse = await fetch(staticResumeUrl, { method: 'HEAD' });
    const contentType = headResponse.headers.get('content-type') || '';
    if (headResponse.ok && contentType.includes('application/pdf')) {
      const link = document.createElement('a');
      link.href = staticResumeUrl;
      link.download = 'Shreyas_P_Wali_Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }
  } catch {
    // Fall back to verified generated PDF when static /resume.pdf is not bundled.
  }

  const bytes = generateResumePdfBytes();
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Shreyas_P_Wali_Resume.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
