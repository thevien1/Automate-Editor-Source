import {ProjectData, ActionNode} from '../types/gscript';
import {indexWorkflow} from './workflowLocation';
function fields(node: ActionNode): Record<string, unknown> {
  try {
    const raw = typeof node.raw_input === 'string' ? JSON.parse(node.raw_input) : node.raw_input;
    return Array.isArray(raw) ? Object.fromEntries(raw.map(item => [item.Key, item.Value])) : {};
  } catch { return {}; }
}
export function applicationInput(node: ActionNode) {
  const raw = fields(node);
  if (node.type !== 1 || String(raw.ALLOW_USER_INPUT).toLowerCase() !== 'true') return null;
  const name = String(node.output_variable_name || '').trim().replace(/^\$/, '');
  return name ? { name, defaultValue: String(raw.VALUE ?? ''), note: String(node.comment || '').trim() } : null;
}
export function collectApplicationInputs(project: ProjectData | null) {
  if (!project) return [];
  const entries = [...indexWorkflow(project.script), ...Object.entries(project.subWorkflows || {}).flatMap(([name, script]) => indexWorkflow(script, name))];
  const inputs = new Map<string, {name:string;defaultValue:string;note:string}>();
  for (const entry of entries) {
    const input = applicationInput(entry.node as ActionNode);
    if (input && !inputs.has(input.name)) inputs.set(input.name, input);
    else if (input?.note && !inputs.get(input.name)?.note) inputs.get(input.name)!.note = input.note;
  }
  return [...inputs.values()];
}
export function applicationInputValue(node: ActionNode, values: Record<string,string>): string | undefined {
  const input = applicationInput(node);
  return input && Object.prototype.hasOwnProperty.call(values, input.name) ? values[input.name] : undefined;
}
