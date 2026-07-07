import { Input, Label } from "lms";

const field: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
  maxWidth: 280,
};

export function Default() {
  return <Input placeholder="you@company.com" style={{ maxWidth: 280 }} />;
}

export function WithLabel() {
  return (
    <div style={field}>
      <Label htmlFor="email">Work email</Label>
      <Input id="email" type="email" placeholder="you@company.com" />
    </div>
  );
}

export function Disabled() {
  return (
    <Input placeholder="Not editable" disabled style={{ maxWidth: 280 }} />
  );
}

export function Invalid() {
  return (
    <div style={field}>
      <Label htmlFor="seats">Seats</Label>
      <Input id="seats" aria-invalid defaultValue="0" />
    </div>
  );
}
