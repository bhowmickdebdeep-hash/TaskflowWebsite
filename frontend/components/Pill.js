import { label } from '@/lib/format';

export default function Pill({ value }) {
  if (!value) return null;
  return <span className={`pill p-${value}`}>{label(value)}</span>;
}
