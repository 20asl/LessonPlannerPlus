import { getObjective } from "./curriculum";
import type { LessonPlanDraft } from "./schemas";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
const list = (items: string[]) => `<ul>${items.filter((i) => i.trim()).map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

/** Build a simple HTML document that Microsoft Word opens as an editable .doc. */
export function lessonToWordHtml(plan: LessonPlanDraft, heading: string): string {
  const objectives = plan.objectiveCodes.map((c) => `${c}: ${getObjective(c)?.text ?? ""}`);
  const phases = plan.phases
    .map(
      (p) =>
        `<tr><td><b>${esc(p.name)}</b><br>${p.minutes} min</td><td>${esc(p.teacher)}</td><td>${esc(p.pupils)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(plan.title)}</title>
<style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px;vertical-align:top}h1{font-size:16pt}h2{font-size:13pt}</style>
</head><body>
<p>${esc(heading)}</p>
<h1>${esc(plan.title)}</h1>
<p><b>LO:</b> ${esc(plan.learningObjective)}</p>
<h2>National Curriculum objectives</h2>${list(objectives)}
<h2>Success criteria</h2>${list(plan.successCriteria)}
<h2>Key vocabulary</h2>${list(plan.keyVocabulary.map((k) => `${k.term}: ${k.meaning}`))}
<h2>Teacher subject knowledge</h2><p>${esc(plan.subjectKnowledge)}</p>
<h2>Lesson sequence</h2><table><tr><th>Phase</th><th>Teacher</th><th>Pupils</th></tr>${phases}</table>
${plan.modelText ? `<h2>Model text</h2><p>${esc(plan.modelText)}</p>` : ""}
<h2>Adaptive teaching</h2>
<p><b>Support:</b> ${esc(plan.differentiation.support)}</p>
<p><b>Core:</b> ${esc(plan.differentiation.core)}</p>
<p><b>Greater depth:</b> ${esc(plan.differentiation.greaterDepth)}</p>
<p><b>SEND:</b> ${esc(plan.adaptations.send)}</p>
<p><b>EAL:</b> ${esc(plan.adaptations.eal)}</p>
<h2>Assessment</h2>
<p><b>Hinge question:</b> ${esc(plan.assessment.hingeQuestion)}</p>
<p><b>Exit ticket:</b> ${esc(plan.assessment.exitTicket)}</p>
${list(plan.assessment.lookFors)}
<h2>Resources</h2>${list(plan.resources)}
</body></html>`;
}

export function downloadWord(plan: LessonPlanDraft, heading: string, filename: string) {
  const blob = new Blob(["﻿", lessonToWordHtml(plan, heading)], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".doc") ? filename : `${filename}.doc`;
  a.click();
  URL.revokeObjectURL(url);
}
