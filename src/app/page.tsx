import { TodoList } from '@/components/todo-list';

export default function Home() {
  return (
    <div className="flex justify-center items-start min-h-screen p-4 sm:p-6 md:p-8">
      <main className="w-full max-w-4xl">
        <TodoList />
      </main>
    </div>
  );
}
