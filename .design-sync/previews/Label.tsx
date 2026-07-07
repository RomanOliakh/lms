import { Label, Input } from "lms";

export function WithInput() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        maxWidth: 280,
      }}
    >
      <Label htmlFor="name">Full name</Label>
      <Input id="name" placeholder="Ada Lovelace" />
    </div>
  );
}

export function WithCheckbox() {
  return (
    <Label>
      <input type="checkbox" defaultChecked />
      Email me course reminders
    </Label>
  );
}
