/**
 * Clean, responsive, self-contained SVG diagram generators for Grade 6-8 Math.
 * Uses CSS variables / safe neutral stroke colors so diagrams look crisp in both Light and Dark themes.
 */

export function svgNumberLine({ min = -10, max = 10, highlightPoints = [], inequality = null, jumpArrow = null }) {
  const w = 440;
  const h = 95;
  const pad = 28;
  const lineY = 54;
  const span = max - min;
  const toX = (val) => pad + ((val - min) / span) * (w - 2 * pad);

  const ticks = [];
  const step = span <= 12 ? 1 : span <= 24 ? 2 : 5;
  for (let v = min; v <= max; v += step) {
    const x = toX(v);
    ticks.push(`
      <line x1="${x}" y1="${lineY - 6}" x2="${x}" y2="${lineY + 6}" class="svg-axis" stroke-width="1.5"/>
      <text x="${x}" y="${lineY + 22}" text-anchor="middle" class="svg-label" font-size="11">${v}</text>
    `);
  }

  let extra = '';

  if (jumpArrow) {
    const x1 = toX(jumpArrow.from);
    const x2 = toX(jumpArrow.to);
    const mid = (x1 + x2) / 2;
    const ctrlY = lineY - 34;
    extra += `
      <path d="M ${x1} ${lineY - 6} Q ${mid} ${ctrlY} ${x2} ${lineY - 8}" fill="none" class="svg-accent" stroke-width="2.2" marker-end="url(#arrow-accent)"/>
      ${jumpArrow.label ? `<text x="${mid}" y="${ctrlY + 12}" text-anchor="middle" class="svg-accent-text" font-size="11" font-weight="600">${jumpArrow.label}</text>` : ''}
    `;
  }

  if (inequality) {
    const bx = toX(inequality.boundary);
    const endX = inequality.dir === 'right' ? w - pad + 10 : pad - 10;
    const fillAttr = inequality.inclusive ? 'class="svg-accent-fill"' : 'fill="var(--surface, #ffffff)"';
    extra += `
      <line x1="${bx}" y1="${lineY}" x2="${endX}" y2="${lineY}" class="svg-accent" stroke-width="4.5" />
      <circle cx="${bx}" cy="${lineY}" r="6" ${fillAttr} class="svg-accent" stroke-width="2.5" />
    `;
  }

  for (const pt of highlightPoints) {
    const px = toX(pt.value);
    extra += `
      <circle cx="${px}" cy="${lineY}" r="5.5" class="svg-accent-fill" />
      ${pt.label ? `<text x="${px}" y="${lineY - 13}" text-anchor="middle" class="svg-accent-text" font-size="12" font-weight="700">${pt.label}</text>` : ''}
    `;
  }

  return `
    <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Number line diagram">
      <defs>
        <marker id="arrow-accent" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" class="svg-accent-fill" />
        </marker>
      </defs>
      <line x1="${pad - 12}" y1="${lineY}" x2="${w - pad + 12}" y2="${lineY}" class="svg-axis" stroke-width="2" />
      <polygon points="${pad - 16},${lineY} ${pad - 8},${lineY - 4} ${pad - 8},${lineY + 4}" class="svg-axis-fill" />
      <polygon points="${w - pad + 16},${lineY} ${w - pad + 8},${lineY - 4} ${w - pad + 8},${lineY + 4}" class="svg-axis-fill" />
      ${ticks.join('')}
      ${extra}
    </svg>
  `;
}

export function svgCoordinatePlane({
  min = -5,
  max = 5,
  points = [],
  lines = [],
  segments = [],
  firstQuadrantOnly = false
}) {
  const size = 280;
  const pad = 30;
  const minX = firstQuadrantOnly ? 0 : min;
  const minY = firstQuadrantOnly ? 0 : min;
  const spanX = max - minX;
  const spanY = max - minY;
  const toX = (x) => pad + ((x - minX) / spanX) * (size - 2 * pad);
  const toY = (y) => size - pad - ((y - minY) / spanY) * (size - 2 * pad);

  const grid = [];
  const step = spanX > 12 ? 2 : 1;
  for (let x = minX; x <= max; x += step) {
    const px = toX(x);
    const isAxis = x === 0;
    grid.push(`<line x1="${px}" y1="${pad}" x2="${px}" y2="${size - pad}" class="${isAxis ? 'svg-axis' : 'svg-grid'}" stroke-width="${isAxis ? 2 : 1}" />`);
    if (x !== 0 || firstQuadrantOnly) {
      grid.push(`<text x="${px}" y="${toY(0) + 14}" text-anchor="middle" class="svg-label" font-size="10">${x}</text>`);
    }
  }
  for (let y = minY; y <= max; y += step) {
    const py = toY(y);
    const isAxis = y === 0;
    grid.push(`<line x1="${pad}" y1="${py}" x2="${size - pad}" y2="${py}" class="${isAxis ? 'svg-axis' : 'svg-grid'}" stroke-width="${isAxis ? 2 : 1}" />`);
    if (y !== 0) {
      grid.push(`<text x="${toX(0) - 8}" y="${py + 3}" text-anchor="end" class="svg-label" font-size="10">${y}</text>`);
    }
  }

  let drawnLines = '';
  for (const ln of lines) {
    const x1 = minX;
    const x2 = max;
    const y1 = ln.m * x1 + ln.b;
    const y2 = ln.m * x2 + ln.b;
    drawnLines += `<line x1="${toX(x1)}" y1="${toY(y1)}" x2="${toX(x2)}" y2="${toY(y2)}" class="svg-accent" stroke-width="2.5" clip-path="url(#plane-clip)" />`;
  }

  let drawnSegs = '';
  for (const seg of segments) {
    drawnSegs += `<line x1="${toX(seg.x1)}" y1="${toY(seg.y1)}" x2="${toX(seg.x2)}" y2="${toY(seg.y2)}" class="${seg.dashed ? 'svg-muted-dash' : 'svg-secondary'}" stroke-width="2.2" ${seg.dashed ? 'stroke-dasharray="5,4"' : ''} />`;
  }

  let drawnPts = '';
  for (const pt of points) {
    const px = toX(pt.x);
    const py = toY(pt.y);
    drawnPts += `
      <circle cx="${px}" cy="${py}" r="4.8" class="svg-accent-fill" />
      ${pt.label ? `<text x="${px + 7}" y="${py - 7}" class="svg-accent-text" font-size="11" font-weight="700">${pt.label}</text>` : ''}
    `;
  }

  return `
    <svg viewBox="0 0 ${size} ${size}" class="math-svg math-svg-square" role="img" aria-label="Coordinate plane">
      <defs>
        <clipPath id="plane-clip">
          <rect x="${pad}" y="${pad}" width="${size - 2 * pad}" height="${size - 2 * pad}" />
        </clipPath>
      </defs>
      ${grid.join('')}
      <text x="${size - pad + 10}" y="${toY(0) + 4}" class="svg-label" font-size="11" font-weight="700">x</text>
      <text x="${toX(0)}" y="${pad - 8}" text-anchor="middle" class="svg-label" font-size="11" font-weight="700">y</text>
      ${drawnLines}
      ${drawnSegs}
      ${drawnPts}
    </svg>
  `;
}

export function svgCircle({ radiusLabel = '', diameterLabel = '', showRadius = true }) {
  const w = 230;
  const h = 210;
  const cx = 115;
  const cy = 105;
  const r = 72;

  const line = showRadius
    ? `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" class="svg-accent" stroke-width="2.5" />
       <text x="${cx + r / 2}" y="${cy - 9}" text-anchor="middle" class="svg-accent-text" font-size="13" font-weight="700">${radiusLabel}</text>`
    : `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" class="svg-accent" stroke-width="2.5" />
       <text x="${cx}" y="${cy - 9}" text-anchor="middle" class="svg-accent-text" font-size="13" font-weight="700">${diameterLabel}</text>`;

  return `
    <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Circle diagram">
      <circle cx="${cx}" cy="${cy}" r="${r}" class="svg-shape" stroke-width="2.4" />
      <circle cx="${cx}" cy="${cy}" r="3.5" class="svg-axis-fill" />
      ${line}
    </svg>
  `;
}

export function svgRightTriangle({ aLabel, bLabel, cLabel }) {
  const w = 260;
  const h = 200;
  return `
    <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Right triangle diagram">
      <polygon points="55,155 205,155 55,40" class="svg-shape" stroke-width="2.4" />
      <polyline points="55,139 71,139 71,155" fill="none" class="svg-axis" stroke-width="1.8" />
      <text x="42" y="102" text-anchor="end" class="svg-label" font-size="13" font-weight="700">${aLabel}</text>
      <text x="130" y="176" text-anchor="middle" class="svg-label" font-size="13" font-weight="700">${bLabel}</text>
      <text x="144" y="88" text-anchor="start" class="svg-accent-text" font-size="13" font-weight="700">${cLabel}</text>
    </svg>
  `;
}

export function svgAnglesDiagram({ type = 'supplementary', label1, label2 }) {
  const w = 290;
  const h = 165;
  if (type === 'vertical') {
    return `
      <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Intersecting lines forming vertical angles">
        <line x1="40" y1="130" x2="250" y2="35" class="svg-axis" stroke-width="2.4" />
        <line x1="55" y1="35" x2="235" y2="130" class="svg-axis" stroke-width="2.4" />
        <text x="86" y="87" text-anchor="end" class="svg-accent-text" font-size="13" font-weight="700">${label1}</text>
        <text x="204" y="87" text-anchor="start" class="svg-accent-text" font-size="13" font-weight="700">${label2}</text>
      </svg>
    `;
  }
  if (type === 'complementary') {
    return `
      <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Complementary right angle split by ray">
        <line x1="80" y1="135" x2="80" y2="25" class="svg-axis" stroke-width="2.5" />
        <line x1="80" y1="135" x2="225" y2="135" class="svg-axis" stroke-width="2.5" />
        <line x1="80" y1="135" x2="185" y2="45" class="svg-accent" stroke-width="2.2" />
        <polyline points="80,119 96,119 96,135" fill="none" class="svg-axis" stroke-width="1.7" />
        <text x="122" y="70" class="svg-accent-text" font-size="13" font-weight="700">${label1}</text>
        <text x="155" y="116" class="svg-label" font-size="13" font-weight="700">${label2}</text>
      </svg>
    `;
  }
  // supplementary straight angle
  return `
    <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Supplementary angles on a straight line">
      <line x1="30" y1="125" x2="260" y2="125" class="svg-axis" stroke-width="2.5" />
      <line x1="145" y1="125" x2="195" y2="35" class="svg-accent" stroke-width="2.4" />
      <text x="102" y="100" text-anchor="middle" class="svg-accent-text" font-size="13" font-weight="700">${label1}</text>
      <text x="204" y="100" text-anchor="middle" class="svg-label" font-size="13" font-weight="700">${label2}</text>
    </svg>
  `;
}

export function svgRectangularPrism({ lLabel, wLabel, hLabel }) {
  const w = 260;
  const h = 195;
  return `
    <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Rectangular prism">
      <!-- Back edges -->
      <line x1="85" y1="40" x2="85" y2="120" class="svg-muted-dash" stroke-width="1.5" stroke-dasharray="4,4" />
      <line x1="85" y1="120" x2="205" y2="120" class="svg-muted-dash" stroke-width="1.5" stroke-dasharray="4,4" />
      <line x1="85" y1="120" x2="45" y2="150" class="svg-muted-dash" stroke-width="1.5" stroke-dasharray="4,4" />
      <!-- Front & visible faces -->
      <polygon points="45,70 165,70 165,150 45,150" class="svg-shape" stroke-width="2.2" />
      <polygon points="45,70 85,40 205,40 165,70" class="svg-shape" stroke-width="2.2" />
      <polygon points="165,70 205,40 205,120 165,150" class="svg-shape" stroke-width="2.2" />
      <text x="105" y="170" text-anchor="middle" class="svg-label" font-size="12.5" font-weight="700">${lLabel}</text>
      <text x="195" y="146" text-anchor="start" class="svg-label" font-size="12.5" font-weight="700">${wLabel}</text>
      <text x="220" y="86" text-anchor="start" class="svg-accent-text" font-size="12.5" font-weight="700">${hLabel}</text>
    </svg>
  `;
}

export function svgCylinder({ rLabel, hLabel }) {
  const w = 220;
  const h = 195;
  return `
    <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Cylinder">
      <path d="M 60 52 L 60 145 A 50 16 0 0 0 160 145 L 160 52" class="svg-shape" stroke-width="2.2" />
      <ellipse cx="110" cy="52" rx="50" ry="16" class="svg-shape" stroke-width="2.2" />
      <path d="M 60 145 A 50 16 0 0 1 160 145" fill="none" class="svg-muted-dash" stroke-width="1.5" stroke-dasharray="4,4" />
      <line x1="110" y1="52" x2="160" y2="52" class="svg-accent" stroke-width="2.2" />
      <text x="135" y="45" text-anchor="middle" class="svg-accent-text" font-size="12.5" font-weight="700">${rLabel}</text>
      <text x="174" y="104" text-anchor="start" class="svg-label" font-size="12.5" font-weight="700">${hLabel}</text>
    </svg>
  `;
}

export function svgSpinner({ sections }) {
  const size = 210;
  const cx = 105;
  const cy = 105;
  const r = 78;
  const n = sections.length;
  const palette = ['#dbeafe', '#dcfce7', '#fef3c7', '#fce7f3', '#ede9fe', '#ffedd5'];
  let wedges = '';

  for (let i = 0; i < n; i++) {
    const a1 = (i / n) * 2 * Math.PI - Math.PI / 2;
    const a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2);
    const y2 = cy + r * Math.sin(a2);
    const largeArc = (a2 - a1) > Math.PI ? 1 : 0;
    const midA = (a1 + a2) / 2;
    const lx = cx + (r * 0.62) * Math.cos(midA);
    const ly = cy + (r * 0.62) * Math.sin(midA);
    const fill = palette[i % palette.length];
    wedges += `
      <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${fill}" stroke="#334155" stroke-width="1.8" />
      <text x="${lx}" y="${ly + 4}" text-anchor="middle" fill="#0f172a" font-size="13" font-weight="700">${sections[i]}</text>
    `;
  }

  return `
    <svg viewBox="0 0 ${size} ${size}" class="math-svg" role="img" aria-label="Probability spinner">
      ${wedges}
      <line x1="${cx}" y1="${cy}" x2="${cx + 42}" y2="${cy - 22}" stroke="#1e293b" stroke-width="3" stroke-linecap="round" />
      <circle cx="${cx}" cy="${cy}" r="5.5" fill="#1e293b" />
    </svg>
  `;
}

export function svgBoxPlot({ min, max, plots }) {
  // plots: [{ label, minVal, q1, med, q3, maxVal }]
  const w = 440;
  const h = 55 + plots.length * 56;
  const padL = 75;
  const padR = 25;
  const span = max - min;
  const toX = (v) => padL + ((v - min) / span) * (w - padL - padR);

  const axisY = h - 26;
  const step = span <= 16 ? 2 : span <= 40 ? 5 : 10;
  let ticks = '';
  for (let v = min; v <= max; v += step) {
    const x = toX(v);
    ticks += `
      <line x1="${x}" y1="${axisY - 4}" x2="${x}" y2="${axisY + 4}" class="svg-axis" stroke-width="1.4" />
      <text x="${x}" y="${axisY + 16}" text-anchor="middle" class="svg-label" font-size="10.5">${v}</text>
    `;
  }

  let boxes = '';
  plots.forEach((p, idx) => {
    const y = 32 + idx * 52;
    const xMin = toX(p.minVal);
    const xQ1 = toX(p.q1);
    const xMed = toX(p.med);
    const xQ3 = toX(p.q3);
    const xMax = toX(p.maxVal);

    boxes += `
      <text x="${padL - 10}" y="${y + 4}" text-anchor="end" class="svg-label" font-size="12" font-weight="700">${p.label}</text>
      <line x1="${xMin}" y1="${y}" x2="${xQ1}" y2="${y}" class="svg-axis" stroke-width="2" />
      <line x1="${xQ3}" y1="${y}" x2="${xMax}" y2="${y}" class="svg-axis" stroke-width="2" />
      <line x1="${xMin}" y1="${y - 8}" x2="${xMin}" y2="${y + 8}" class="svg-axis" stroke-width="2" />
      <line x1="${xMax}" y1="${y - 8}" x2="${xMax}" y2="${y + 8}" class="svg-axis" stroke-width="2" />
      <rect x="${xQ1}" y="${y - 14}" width="${Math.max(2, xQ3 - xQ1)}" height="28" class="svg-shape" stroke-width="2.2" />
      <line x1="${xMed}" y1="${y - 14}" x2="${xMed}" y2="${y + 14}" class="svg-accent" stroke-width="3" />
    `;
  });

  return `
    <svg viewBox="0 0 ${w} ${h}" class="math-svg" role="img" aria-label="Box plot comparison">
      ${boxes}
      <line x1="${padL}" y1="${axisY}" x2="${w - padR}" y2="${axisY}" class="svg-axis" stroke-width="1.8" />
      ${ticks}
    </svg>
  `;
}

export function svgTable(headers, rows) {
  return `
    <div class="svg-table-wrap">
      <table class="q-data-table">
        <thead>
          <tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
}
