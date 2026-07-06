import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
  CardContent,
  CardFooter,
  Button,
  Badge,
  Progress,
} from "lms";

export function CourseCard() {
  return (
    <Card style={{ width: 340 }}>
      <CardHeader>
        <CardTitle>Introduction to TypeScript</CardTitle>
        <CardDescription>
          Master types, generics, and tooling to write safer JavaScript at scale.
        </CardDescription>
        <CardAction>
          <Badge variant="outline">Assigned</Badge>
        </CardAction>
      </CardHeader>
      <CardContent style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 13,
          }}
        >
          <span>Progress</span>
          <span>8 of 12 lessons</span>
        </div>
        <Progress value={66} />
      </CardContent>
      <CardFooter>
        <Button size="sm">Continue</Button>
      </CardFooter>
    </Card>
  );
}

export function Simple() {
  return (
    <Card style={{ width: 320 }}>
      <CardHeader>
        <CardTitle>Weekly summary</CardTitle>
        <CardDescription>Your team's learning activity this week.</CardDescription>
      </CardHeader>
      <CardContent>
        <p style={{ margin: 0 }}>14 lessons completed across 6 learners.</p>
      </CardContent>
    </Card>
  );
}

export function SmallDensity() {
  return (
    <Card size="sm" style={{ width: 300 }}>
      <CardHeader>
        <CardTitle>Compact card</CardTitle>
        <CardDescription>size="sm" tightens padding and gaps.</CardDescription>
      </CardHeader>
      <CardContent>Denser spacing for dashboards and list rows.</CardContent>
    </Card>
  );
}
