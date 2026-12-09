import { BundleTextField, validateBundleAnswer } from "@/lib/bundleText";
import { isYesNoValid, normalizeFollowupType } from "@/lib/yesNoFollowup";
import { AgentRegistrationQuestion } from "@/lib/agentRegistrationApi";

const hasAnswer = (value: unknown) => {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some((entry) => hasAnswer(entry));
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((entry) => hasAnswer(entry));
  }
  return true;
};

export function getAgentRegistrationQuestionError(
  question: AgentRegistrationQuestion,
  answer: unknown,
): string | null {
  const options = question.options && typeof question.options === "object"
    ? question.options as Record<string, unknown>
    : {};

  if (question.question_type === "bundle_text") {
    const fields = Array.isArray(options.fields) ? options.fields as BundleTextField[] : [];
    return validateBundleAnswer(answer, fields, question.is_required)
      ? null
      : `Complete the required details in: ${question.question_text}`;
  }

  if (question.question_type === "yes_no") {
    const followupOptions = Array.isArray(options.followup_options)
      ? options.followup_options.map(String)
      : [];
    const valid = isYesNoValid(answer as { value?: string; followup?: unknown[] } | null, {
      type: normalizeFollowupType(options.followup_type),
      required: options.followup_required === true,
      options: followupOptions,
    }, question.is_required);
    return valid ? null : `Please complete the answer for: ${question.question_text}`;
  }

  if (question.is_required && !hasAnswer(answer)) {
    return `Please fill in: ${question.question_text}`;
  }

  if (question.question_type === "email" && hasAnswer(answer)) {
    const email = String(answer).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return `Enter a valid email address for: ${question.question_text}`;
    }
  }

  return null;
}

export function validateAgentRegistrationAnswers(
  questions: AgentRegistrationQuestion[],
  answers: Record<string, unknown>,
): string | null {
  for (const question of [...questions].sort((a, b) => a.sort_order - b.sort_order)) {
    const error = getAgentRegistrationQuestionError(question, answers[question.id]);
    if (error) return error;
  }
  return null;
}