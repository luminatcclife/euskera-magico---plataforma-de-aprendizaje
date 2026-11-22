/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Generador de Medallas Digitales Personalizadas por Hitos de Aprendizaje:
 * Calcula hitos alcanzados a partir de `profile.completedLessons` y genera
 * imágenes PNG personalizadas mediante Canvas 2D (con respaldo SVG determinista).
 */

import { LessonMilestone, StudentProfile } from '../types';

export const LESSON_MILESTONES: LessonMilestone[] = [
  {
    id: 'milestone-5',
    thresholdLessons: 5,
    titleEu: 'Lehen Urratsa',
    titleEs: 'Primeros 5 pasos',
    description: 'Constancia inicial en fonética y saludos en Euskera Batua.',
    palette: {
      primaryHex: '#B45309',
      secondaryHex: '#D9822B',
      bgHex: '#FFFBEB',
      accentHex: '#1C1B1A',
    },
  },
  {
    id: 'milestone-10',
    thresholdLessons: 10,
    titleEu: 'Haritz Hazia',
    titleEs: 'Semilla de Roble · 10 lecciones',
    description: 'Dominio base de estructuras NOR / NORK y hábito consolidado.',
    palette: {
      primaryHex: '#2D5D46',
      secondaryHex: '#4E8D6F',
      bgHex: '#F0FDF4',
      accentHex: '#1C1B1A',
    },
  },
  {
    id: 'milestone-20',
    thresholdLessons: 20,
    titleEu: 'Iparrorratz Bikoitza',
    titleEs: 'Brújula Activa · 20 lecciones',
    description: 'Mitad del nivel A1.1 superada con producción oral y escrita.',
    palette: {
      primaryHex: '#2B6CB0',
      secondaryHex: '#5A9BD5',
      bgHex: '#EBF4FF',
      accentHex: '#1C1B1A',
    },
  },
  {
    id: 'milestone-30',
    thresholdLessons: 30,
    titleEu: 'Jario Bizkorra',
    titleEs: 'Fluidez en Marcha · 30 lecciones',
    description: 'Uso ágil de casos espaciales y sistema numérico vigesimal.',
    palette: {
      primaryHex: '#C04A38',
      secondaryHex: '#D97262',
      bgHex: '#FEF2F2',
      accentHex: '#1C1B1A',
    },
  },
  {
    id: 'milestone-40',
    thresholdLessons: 40,
    titleEu: 'Batua Oinarria',
    titleEs: 'Ciclo Completo · 40 lecciones',
    description: 'Cierre integral del itinerario A1.1 de Euskera mágico.',
    palette: {
      primaryHex: '#1C1B1A',
      secondaryHex: '#D9822B',
      bgHex: '#FBF9F4',
      accentHex: '#2D5D46',
    },
  },
];

export interface MilestoneProgressStatus {
  completedLessons: number;
  unlockedMilestones: LessonMilestone[];
  latestUnlocked: LessonMilestone | null;
  nextMilestone: LessonMilestone | null;
  lessonsToNext: number;
  progressPercentToNext: number;
}

export function getMilestoneStatus(completedLessons: number): MilestoneProgressStatus {
  const safeCompleted = Math.max(0, Math.floor(completedLessons));
  const unlockedMilestones = LESSON_MILESTONES.filter(
    (m) => safeCompleted >= m.thresholdLessons
  );
  const lockedMilestones = LESSON_MILESTONES.filter(
    (m) => safeCompleted < m.thresholdLessons
  );

  const latestUnlocked =
    unlockedMilestones.length > 0
      ? unlockedMilestones[unlockedMilestones.length - 1]
      : null;
  const nextMilestone = lockedMilestones.length > 0 ? lockedMilestones[0] : null;

  if (!nextMilestone) {
    return {
      completedLessons: safeCompleted,
      unlockedMilestones,
      latestUnlocked,
      nextMilestone: null,
      lessonsToNext: 0,
      progressPercentToNext: 100,
    };
  }

  const prevThreshold = latestUnlocked ? latestUnlocked.thresholdLessons : 0;
  const span = Math.max(1, nextMilestone.thresholdLessons - prevThreshold);
  const progress = Math.min(
    100,
    Math.max(0, Math.round(((safeCompleted - prevThreshold) / span) * 100))
  );

  return {
    completedLessons: safeCompleted,
    unlockedMilestones,
    latestUnlocked,
    nextMilestone,
    lessonsToNext: Math.max(0, nextMilestone.thresholdLessons - safeCompleted),
    progressPercentToNext: progress,
  };
}

export interface MilestoneMedalSpec {
  studentName: string;
  level: string;
  completedLessons: number;
  milestoneId: string;
  thresholdLessons: number;
  titleEu: string;
  titleEs: string;
  subtitle: string;
  serialCode: string;
  editionLabel: string;
  palette: LessonMilestone['palette'];
}

const EDITION_LABELS = [
  'Edición Roble · Haritz',
  'Edición Brújula · Iparrorratz',
  'Edición Eguzkilore',
];

export function buildMilestoneMedalSpec(
  profile: StudentProfile,
  milestone: LessonMilestone,
  variantIndex: number = 0
): MilestoneMedalSpec {
  const safeVariant = Math.abs(variantIndex) % EDITION_LABELS.length;
  const cleanName = profile.name.trim() || 'Ikaslea';
  const nameTag = cleanName.slice(0, 3).toUpperCase();

  return {
    studentName: cleanName,
    level: profile.level,
    completedLessons: profile.completedLessons,
    milestoneId: milestone.id,
    thresholdLessons: milestone.thresholdLessons,
    titleEu: milestone.titleEu,
    titleEs: milestone.titleEs,
    subtitle: `${profile.completedLessons} lecciones completadas · Nivel ${profile.level}`,
    serialCode: `EM-${milestone.thresholdLessons}-${nameTag}-V${safeVariant + 1}`,
    editionLabel: EDITION_LABELS[safeVariant],
    palette: milestone.palette,
  };
}

export function buildMilestoneMedalSvgMarkup(
  spec: MilestoneMedalSpec,
  variantIndex: number = 0
): string {
  const petals = 8 + (Math.abs(variantIndex) % 2) * 4;
  const petalPaths: string[] = [];
  for (let i = 0; i < petals; i++) {
    const angle = (i * 360) / petals;
    petalPaths.push(
      `<g transform="translate(256 218) rotate(${angle})">` +
        `<path d="M0,-96 C14,-74 14,-44 0,-26 C-14,-44 -14,-74 0,-96 Z" fill="${spec.palette.secondaryHex}" fill-opacity="0.22" stroke="${spec.palette.primaryHex}" stroke-width="1.5"/>` +
        `</g>`
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="32" fill="#FBF9F4"/>
  <rect x="18" y="18" width="476" height="476" rx="24" fill="${spec.palette.bgHex}" stroke="${spec.palette.primaryHex}" stroke-width="3"/>
  <rect x="28" y="28" width="456" height="456" rx="18" fill="none" stroke="#E4DFD5" stroke-width="1.5"/>
  ${petalPaths.join('')}
  <circle cx="256" cy="218" r="118" fill="#FFFFFF" stroke="${spec.palette.primaryHex}" stroke-width="4"/>
  <circle cx="256" cy="218" r="106" fill="none" stroke="${spec.palette.secondaryHex}" stroke-width="1.5" stroke-dasharray="6 4"/>
  <text x="256" y="160" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="700" fill="${spec.palette.primaryHex}" letter-spacing="2">EUSKERA MÁGICO</text>
  <text x="256" y="226" text-anchor="middle" font-family="Georgia, serif" font-size="68" font-weight="700" fill="${spec.palette.accentHex}">${spec.thresholdLessons}</text>
  <text x="256" y="256" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="${spec.palette.primaryHex}" letter-spacing="1.5">ESKOLA BURUTUAK</text>
  <rect x="96" y="346" width="320" height="38" rx="10" fill="${spec.palette.primaryHex}"/>
  <text x="256" y="371" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="700" fill="#FFFFFF">${escapeXml(spec.titleEu)} · ${escapeXml(spec.studentName)}</text>
  <text x="256" y="414" text-anchor="middle" font-family="sans-serif" font-size="15" font-weight="600" fill="${spec.palette.accentHex}">${escapeXml(spec.subtitle)}</text>
  <text x="256" y="444" text-anchor="middle" font-family="monospace" font-size="12" fill="#66625C">${escapeXml(spec.editionLabel)} · ${escapeXml(spec.serialCode)}</text>
</svg>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateMilestoneMedalDataUrl(
  spec: MilestoneMedalSpec,
  variantIndex: number = 0
): string {
  if (typeof document !== 'undefined') {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        // Fondo papel crema y tarjeta interior
        ctx.fillStyle = '#FBF9F4';
        ctx.fillRect(0, 0, 512, 512);

        roundRect(ctx, 18, 18, 476, 476, 24);
        ctx.fillStyle = spec.palette.bgHex;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = spec.palette.primaryHex;
        ctx.stroke();

        roundRect(ctx, 28, 28, 456, 456, 18);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#E4DFD5';
        ctx.stroke();

        // Roseta geométrica Eguzkilore / Roble alrededor del sello central
        const cx = 256;
        const cy = 214;
        const petalCount = 8 + (Math.abs(variantIndex) % 2) * 4;
        for (let i = 0; i < petalCount; i++) {
          const angle = (i * Math.PI * 2) / petalCount;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(0, -138);
          ctx.quadraticCurveTo(16, -108, 0, -76);
          ctx.quadraticCurveTo(-16, -108, 0, -138);
          ctx.closePath();
          ctx.fillStyle = `${spec.palette.secondaryHex}33`;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = spec.palette.primaryHex;
          ctx.stroke();
          ctx.restore();
        }

        // Sello central circular
        ctx.beginPath();
        ctx.arc(cx, cy, 114, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = spec.palette.primaryHex;
        ctx.stroke();

        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, 102, 0, Math.PI * 2);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = spec.palette.secondaryHex;
        ctx.stroke();
        ctx.restore();

        // Textos grabados dentro del sello
        ctx.textAlign = 'center';
        ctx.fillStyle = spec.palette.primaryHex;
        ctx.font = 'bold 13px Georgia, serif';
        ctx.fillText('EUSKERA MÁGICO', cx, 158);

        ctx.fillStyle = spec.palette.accentHex;
        ctx.font = 'bold 68px Georgia, serif';
        ctx.fillText(String(spec.thresholdLessons), cx, 224);

        ctx.fillStyle = spec.palette.primaryHex;
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('ESKOLA BURUTUAK', cx, 256);

        ctx.fillStyle = '#66625C';
        ctx.font = '600 12px sans-serif';
        ctx.fillText(spec.titleEs.toUpperCase(), cx, 282);

        // Banda nominal personalizada
        roundRect(ctx, 76, 344, 360, 40, 10);
        ctx.fillStyle = spec.palette.primaryHex;
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px Georgia, serif';
        ctx.fillText(`${spec.titleEu} · ${spec.studentName}`, cx, 370);

        // Subtítulo de progreso y código de serie
        ctx.fillStyle = spec.palette.accentHex;
        ctx.font = '600 14px sans-serif';
        ctx.fillText(spec.subtitle, cx, 415);

        ctx.fillStyle = '#66625C';
        ctx.font = '12px monospace';
        ctx.fillText(`${spec.editionLabel} · ${spec.serialCode}`, cx, 444);

        return canvas.toDataURL('image/png');
      }
    } catch {
      // Continuar al respaldo SVG determinista
    }
  }

  const svg = buildMilestoneMedalSvgMarkup(spec, variantIndex);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
