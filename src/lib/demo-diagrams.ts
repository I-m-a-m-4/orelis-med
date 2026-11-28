"use client";

import type { DemoDiagramMeta } from "@/types/visioncast";

export const DEMO_DIAGRAMS: DemoDiagramMeta[] = [
  {
    id: "heart",
    label: "Human Heart Diagram",
    subject: "Biology",
    shortDescription: "Four-chambered mammalian heart showing blood circulation",
    defaultPrompt:
      "Explain this Biology diagram of the human heart, its four chambers, and how blood flows through it.",
  },
  {
    id: "circuit",
    label: "Simple Electrical Circuit",
    subject: "Physics",
    shortDescription: "Series-parallel DC circuit with 12V battery, ammeter, resistor, and voltmeter",
    defaultPrompt:
      "Explain this Physics electrical circuit diagram, its components, and how to calculate the current using Ohm's Law.",
  },
  {
    id: "quadratic",
    label: "Quadratic Graph",
    subject: "Mathematics",
    shortDescription: "Parabola y = x² − 2x − 3 with intercepts, vertex, and axis of symmetry",
    defaultPrompt:
      "Explain this Mathematics quadratic graph of y = x squared minus 2x minus 3, including its intercepts and turning point.",
  },
];

function drawArrow(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: string,
  lineWidth = 3
) {
  const headLength = 12;
  const angle = Math.atan2(toY - fromY, toX - fromX);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headLength * Math.cos(angle - Math.PI / 6),
    toY - headLength * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    toX - headLength * Math.cos(angle + Math.PI / 6),
    toY - headLength * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeartDiagram(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // Title
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("BIOLOGY: Structure of the Human Heart (Anterior View)", w / 2, 36);

  // Vessels at top
  // Vena Cava (blue, left side of diagram = patient's right)
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(250, 75, 42, 95);
  // Pulmonary Artery (blue, arches up-center)
  ctx.fillRect(340, 68, 38, 110);
  // Aorta (red, arches over)
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(422, 68, 42, 110);
  // Pulmonary Vein (red, right side of diagram = patient's left)
  ctx.fillRect(525, 130, 75, 34);

  // Heart main chambers container
  // Right Atrium (top-left of diagram, deoxygenated = light blue)
  ctx.fillStyle = "#dbeafe";
  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 3;
  ctx.fillRect(230, 170, 160, 110);
  ctx.strokeRect(230, 170, 160, 110);

  // Right Ventricle (bottom-left of diagram, deoxygenated = blue)
  ctx.fillStyle = "#bfdbfe";
  ctx.fillRect(230, 280, 160, 140);
  ctx.strokeRect(230, 280, 160, 140);

  // Septum (central muscular wall)
  ctx.fillStyle = "#7c2d12";
  ctx.fillRect(390, 170, 20, 250);

  // Left Atrium (top-right of diagram, oxygenated = light red)
  ctx.fillStyle = "#fee2e2";
  ctx.strokeStyle = "#991b1b";
  ctx.fillRect(410, 170, 160, 110);
  ctx.strokeRect(410, 170, 160, 110);

  // Left Ventricle (bottom-right of diagram, thicker muscular wall)
  ctx.fillStyle = "#fecaca";
  ctx.lineWidth = 5;
  ctx.fillRect(410, 280, 160, 140);
  ctx.strokeRect(410, 280, 160, 140);

  // Valves
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 13px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Tricuspid Valve", 310, 276);
  ctx.fillText("Bicuspid (Mitral) Valve", 490, 276);

  // Chamber Labels
  ctx.fillStyle = "#1e3a8a";
  ctx.font = "bold 17px sans-serif";
  ctx.fillText("Right Atrium", 310, 222);
  ctx.fillText("Right Ventricle", 310, 355);

  ctx.fillStyle = "#991b1b";
  ctx.fillText("Left Atrium", 490, 222);
  ctx.fillText("Left Ventricle", 490, 355);
  ctx.font = "13px sans-serif";
  ctx.fillText("(Thick muscular wall)", 490, 378);

  // Flow Arrows
  drawArrow(ctx, 271, 80, 271, 162, "#1d4ed8", 4); // Vena cava -> RA
  drawArrow(ctx, 310, 240, 310, 315, "#1d4ed8", 4); // RA -> RV
  drawArrow(ctx, 359, 175, 359, 82, "#1d4ed8", 4); // RV -> Pulmonary artery
  drawArrow(ctx, 595, 147, 520, 147, "#b91c1c", 4); // Pulmonary vein -> LA
  drawArrow(ctx, 490, 240, 490, 315, "#b91c1c", 4); // LA -> LV
  drawArrow(ctx, 443, 175, 443, 82, "#b91c1c", 4); // LV -> Aorta

  // External Labels
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("Vena Cava", 240, 112);
  ctx.font = "13px sans-serif";
  ctx.fillText("(From body)", 240, 130);

  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Pulmonary Artery", 330, 58);
  ctx.fillText("Aorta (To body)", 475, 58);

  ctx.textAlign = "left";
  ctx.fillText("Pulmonary Vein", 608, 145);
  ctx.font = "13px sans-serif";
  ctx.fillText("(From lungs)", 608, 163);

  // Septum callout
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Septum (Separates oxygenated & deoxygenated blood)", w / 2, 452);

  // Legend
  ctx.fillStyle = "#2563eb";
  ctx.fillRect(150, 474, 22, 16);
  ctx.fillStyle = "#0f172a";
  ctx.font = "14px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Blue = Deoxygenated Blood", 180, 487);

  ctx.fillStyle = "#dc2626";
  ctx.fillRect(430, 474, 22, 16);
  ctx.fillStyle = "#0f172a";
  ctx.fillText("Red = Oxygenated Blood", 460, 487);
}

function drawCircuitDiagram(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // Title
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("PHYSICS: Simple DC Electrical Circuit (Ohm's Law)", w / 2, 38);

  // Main wire loop
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 4;
  ctx.strokeRect(140, 110, 520, 290);

  // Clear space for Battery on left side
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(118, 210, 44, 90);
  // Battery long positive line
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(116, 232);
  ctx.lineTo(164, 232);
  ctx.stroke();
  // Battery short negative line
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(126, 268);
  ctx.lineTo(154, 268);
  ctx.stroke();
  // Reconnect wire ends
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(140, 210);
  ctx.lineTo(140, 232);
  ctx.moveTo(140, 268);
  ctx.lineTo(140, 300);
  ctx.stroke();

  ctx.fillStyle = "#dc2626";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("+", 110, 236);
  ctx.fillStyle = "#0f172a";
  ctx.fillText("−", 110, 274);
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("12V Battery", 104, 256);

  // Switch (closed) on top-left
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(220, 95, 70, 30);
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(225, 110, 6, 0, Math.PI * 2);
  ctx.arc(285, 110, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#16a34a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(225, 110);
  ctx.lineTo(285, 110);
  ctx.stroke();
  ctx.fillStyle = "#166534";
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Switch (Closed)", 255, 86);

  // Ammeter (in series on top-right)
  ctx.fillStyle = "#eff6ff";
  ctx.strokeStyle = "#1d4ed8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(460, 110, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#1e3a8a";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("A", 460, 118);
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("Ammeter (I = 2A)", 460, 72);

  // Resistor (R = 6 ohms) on bottom wire
  ctx.fillStyle = "#fef3c7";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 4;
  ctx.fillRect(340, 382, 130, 36);
  ctx.strokeRect(340, 382, 130, 36);
  ctx.fillStyle = "#78350f";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("Resistor R = 6 Ω", 405, 406);

  // Voltmeter in parallel across Resistor
  ctx.strokeStyle = "#7c3aed";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(310, 400);
  ctx.lineTo(310, 290);
  ctx.lineTo(500, 290);
  ctx.lineTo(500, 400);
  ctx.stroke();

  ctx.fillStyle = "#f5f3ff";
  ctx.beginPath();
  ctx.arc(405, 290, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#5b21b6";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("V", 405, 298);
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("Voltmeter (12V, Parallel)", 405, 250);

  // Lamp on right wire
  ctx.fillStyle = "#fef9c3";
  ctx.strokeStyle = "#ca8a04";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(660, 250, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(642, 232);
  ctx.lineTo(678, 268);
  ctx.moveTo(678, 232);
  ctx.lineTo(642, 268);
  ctx.stroke();
  ctx.fillStyle = "#854d0e";
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Bulb / Lamp", 698, 255);

  // Current arrows (clockwise)
  drawArrow(ctx, 320, 110, 390, 110, "#dc2626", 4);
  drawArrow(ctx, 660, 145, 660, 200, "#dc2626", 4);
  drawArrow(ctx, 595, 400, 525, 400, "#dc2626", 4);

  // Formula footer
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "Current Flow: Clockwise (+ to −)  |  Ohm's Law: V = I × R  →  I = 12V ÷ 6Ω = 2A",
    w / 2,
    476
  );
}

function drawQuadraticGraph(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);

  // Title
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("MATHEMATICS: Graph of Quadratic Function y = x² − 2x − 3", w / 2, 36);

  // Coordinate mapping: x in [-4, 6], y in [-5, 6]
  const left = 110;
  const right = 710;
  const top = 70;
  const bottom = 455;
  const xMin = -4;
  const xMax = 6;
  const yMin = -5;
  const yMax = 6;

  const mapX = (x: number) => left + ((x - xMin) / (xMax - xMin)) * (right - left);
  const mapY = (y: number) => bottom - ((y - yMin) / (yMax - yMin)) * (bottom - top);

  // Grid lines
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  for (let x = xMin; x <= xMax; x++) {
    ctx.beginPath();
    ctx.moveTo(mapX(x), top);
    ctx.lineTo(mapX(x), bottom);
    ctx.stroke();
  }
  for (let y = yMin; y <= yMax; y++) {
    ctx.beginPath();
    ctx.moveTo(left, mapY(y));
    ctx.lineTo(right, mapY(y));
    ctx.stroke();
  }

  // Axes
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 3;
  // x-axis (y = 0)
  ctx.beginPath();
  ctx.moveTo(left, mapY(0));
  ctx.lineTo(right, mapY(0));
  ctx.stroke();
  // y-axis (x = 0)
  ctx.beginPath();
  ctx.moveTo(mapX(0), top);
  ctx.lineTo(mapX(0), bottom);
  ctx.stroke();

  // Axis numbers
  ctx.fillStyle = "#334155";
  ctx.font = "13px sans-serif";
  ctx.textAlign = "center";
  for (let x = xMin; x <= xMax; x++) {
    if (x === 0) continue;
    ctx.fillText(String(x), mapX(x), mapY(0) + 18);
  }
  ctx.textAlign = "right";
  for (let y = yMin; y <= yMax; y++) {
    if (y === 0) continue;
    ctx.fillText(String(y), mapX(0) - 8, mapY(y) + 5);
  }

  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("x-axis", right + 8, mapY(0) + 5);
  ctx.textAlign = "center";
  ctx.fillText("y-axis", mapX(0), top - 10);

  // Axis of symmetry x = 1 (dashed green)
  ctx.save();
  ctx.strokeStyle = "#16a34a";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(mapX(1), top);
  ctx.lineTo(mapX(1), bottom);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#15803d";
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("Axis of symmetry: x = 1", mapX(1) + 8, top + 20);

  // Parabola y = x^2 - 2x - 3
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 4;
  ctx.beginPath();
  let started = false;
  for (let x = -2.2; x <= 4.2; x += 0.05) {
    const y = x * x - 2 * x - 3;
    if (y < yMin || y > yMax) continue;
    const px = mapX(x);
    const py = mapY(y);
    if (!started) {
      ctx.moveTo(px, py);
      started = true;
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.stroke();

  // Highlight key points
  const points = [
    { x: -1, y: 0, label: "x-intercept (-1, 0)", dx: -115, dy: -14, color: "#dc2626" },
    { x: 3, y: 0, label: "x-intercept (3, 0)", dx: 12, dy: -14, color: "#dc2626" },
    { x: 0, y: -3, label: "y-intercept (0, -3)", dx: -135, dy: 6, color: "#7c3aed" },
    { x: 1, y: -4, label: "Minimum Vertex (1, -4)", dx: 14, dy: 16, color: "#ea580c" },
  ];

  for (const pt of points) {
    const px = mapX(pt.x);
    const py = mapY(pt.y);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(pt.label, px + pt.dx, py + pt.dy);
  }

  // Footer note
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 15px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "Opens upward (a = +1 > 0)  |  Factored form: y = (x − 3)(x + 1)  |  Roots: x = -1 and x = 3",
    w / 2,
    494
  );
}

/**
 * Generates a crisp PNG base64 data URL of a built-in STEM demo diagram
 * so judges and students can test the full Vision + Tutor pipeline in one click.
 */
export function generateDemoDiagramDataUrl(
  id: DemoDiagramMeta["id"]
): string {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 520;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas for demo diagram.");
  }

  if (id === "heart") {
    drawHeartDiagram(ctx, canvas.width, canvas.height);
  } else if (id === "circuit") {
    drawCircuitDiagram(ctx, canvas.width, canvas.height);
  } else {
    drawQuadraticGraph(ctx, canvas.width, canvas.height);
  }

  return canvas.toDataURL("image/png");
}

