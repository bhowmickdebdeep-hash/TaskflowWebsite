export const PROJECT_STATUSES = ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED'];
export const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED'];
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const LABELS = {
  PLANNED: 'Planned', ACTIVE: 'Active', ON_HOLD: 'On Hold', COMPLETED: 'Completed',
  TODO: 'To Do', IN_PROGRESS: 'In Progress', BLOCKED: 'Blocked',
  LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical',
};
export const label = (v) => LABELS[v] || v;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// d = 'yyyy-MM-dd'
export function fmtDate(d, withYear = false) {
  if (!d) return '';
  const [y, m, day] = d.split('-');
  return `${parseInt(day, 10)} ${MONTHS[parseInt(m, 10) - 1]}${withYear ? ' ' + y : ''}`;
}
export function fmtRange(a, b) {
  return `${fmtDate(a)} - ${fmtDate(b)}`;
}
