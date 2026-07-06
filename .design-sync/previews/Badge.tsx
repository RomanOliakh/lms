import { Badge } from "lms";

const row: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  alignItems: "center",
};

export function Variants() {
  return (
    <div style={row}>
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="ghost">Ghost</Badge>
      <Badge variant="link">Link</Badge>
    </div>
  );
}

export function StatusBadges() {
  return (
    <div style={row}>
      <Badge variant="secondary">Assigned</Badge>
      <Badge>In progress</Badge>
      <Badge variant="outline">Completed</Badge>
      <Badge variant="destructive">Overdue</Badge>
    </div>
  );
}
