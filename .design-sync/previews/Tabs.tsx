import { Tabs, TabsList, TabsTrigger, TabsContent } from "lms";

export function Default() {
  return (
    <Tabs defaultValue="overview" style={{ width: 380 }}>
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="lessons">Lessons</TabsTrigger>
        <TabsTrigger value="quiz">Quiz</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <p style={{ margin: 0, fontSize: 14 }}>
          A 6-hour course covering the fundamentals, with hands-on exercises
          after every module.
        </p>
      </TabsContent>
      <TabsContent value="lessons">Twelve lessons across four modules.</TabsContent>
      <TabsContent value="quiz">A final quiz unlocks the certificate.</TabsContent>
    </Tabs>
  );
}

export function LineVariant() {
  return (
    <Tabs defaultValue="all" style={{ width: 380 }}>
      <TabsList variant="line">
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="active">Active</TabsTrigger>
        <TabsTrigger value="done">Completed</TabsTrigger>
      </TabsList>
      <TabsContent value="all">Showing all assigned courses.</TabsContent>
    </Tabs>
  );
}
