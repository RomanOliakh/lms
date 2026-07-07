import { Progress, ProgressLabel, ProgressValue } from "lms";

export function Values() {
  return (
    <div
      style={{ display: "flex", flexDirection: "column", gap: 16, width: 280 }}
    >
      <Progress value={25} />
      <Progress value={60} />
      <Progress value={100} />
    </div>
  );
}

export function WithLabel() {
  return (
    <div style={{ width: 280 }}>
      <Progress value={66}>
        <ProgressLabel>Course progress</ProgressLabel>
        <ProgressValue />
      </Progress>
    </div>
  );
}
