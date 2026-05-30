import { PageHeader } from "@/components/layout/page-header";
import { listTasksAction } from "./actions";
import { TasksClient } from "./tasks-client";

export const metadata = { title: "Tasks" };

export default async function TasksPage() {
  const tasks = await listTasksAction();
  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Capture what needs doing. Let the AI planner schedule it."
      />
      <TasksClient initialTasks={tasks} />
    </div>
  );
}
