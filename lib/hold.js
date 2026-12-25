const HOLD_PATTERNS = [
  { id: "fall", pattern: /\b(fall|fell|fallen)\b/i, reason: "Fall reported" },
  { id: "missed-med", pattern: /\b(missed|skipped).{0,40}\b(insulin|med|medication|dose|pill)s?\b/i, reason: "Missed critical medication" },
  { id: "missed-med-reverse", pattern: /\b(insulin|med|medication|dose).{0,40}\b(missed|skipped)\b/i, reason: "Missed critical medication" },
  { id: "unresponsive", pattern: /\b(unresponsive|unconscious|not breathing|chest pain)\b/i, reason: "Urgent symptom reported" },
  { id: "bleeding", pattern: /\b(bleeding|blood)\b/i, reason: "Bleeding reported" }
];

export function evaluateHold(text) {
  const source = String(text || "");
  for (const rule of HOLD_PATTERNS) {
    if (rule.pattern.test(source)) {
      return { held: true, holdReason: rule.reason, ruleId: rule.id };
    }
  }
  return { held: false, holdReason: "", ruleId: "" };
}

export function applyHoldRule(handoff, spokenText) {
  const combined = [
    spokenText,
    handoff?.visitChange,
    handoff?.meds,
    handoff?.risks,
    handoff?.nextAction
  ].filter(Boolean).join(" ");
  const result = evaluateHold(combined);
  if (!result.held) {
    return {
      ...handoff,
      status: handoff?.status === "held" ? "held" : (handoff?.status || "draft")
    };
  }
  return {
    ...handoff,
    status: "held",
    holdReason: result.holdReason
  };
}
