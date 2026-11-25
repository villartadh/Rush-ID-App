const WORKFLOW_STEPS = [
  { id: 'photo', number: 1, label: 'Photo', prerequisite: null },
  { id: 'review', number: 2, label: 'Review', prerequisite: 'photo' },
  { id: 'package-preview', number: 3, label: 'Package', prerequisite: 'review' },
  { id: 'print', number: 4, label: 'Print', prerequisite: 'package-preview' }
];

function createWorkflowState() {
  return { currentStep: 1, completed: new Set(), mode: 'rush' };
}
function isStepUnlocked(state, stepNumber) {
  if (stepNumber <= 1) return true;
  return state.completed.has(stepNumber - 1);
}
function canEnterStep(state, stepNumber) {
  return stepNumber >= 1 && stepNumber <= WORKFLOW_STEPS.length && (stepNumber === state.currentStep || isStepUnlocked(state, stepNumber) || state.completed.has(stepNumber));
}
function completeStep(state, stepNumber) {
  if (!isStepUnlocked(state, stepNumber) && stepNumber !== 1) return false;
  state.completed.add(stepNumber);
  if (stepNumber < WORKFLOW_STEPS.length) state.currentStep = stepNumber + 1;
  return true;
}
function resetFrom(state, stepNumber) {
  for (const n of [...state.completed]) if (n >= stepNumber) state.completed.delete(n);
  state.currentStep = Math.min(state.currentStep, stepNumber);
}
function stepStatus(state, stepNumber) {
  if (state.completed.has(stepNumber)) return 'complete';
  if (state.currentStep === stepNumber) return 'current';
  if (isStepUnlocked(state, stepNumber)) return 'available';
  return 'locked';
}
module.exports = { WORKFLOW_STEPS, createWorkflowState, isStepUnlocked, canEnterStep, completeStep, resetFrom, stepStatus };
