import { Todo } from '../src/models/Todo.js';
import { connectDB, disconnectDB } from '../src/config/db.js';

const sample = [
  { title: 'Read the 2026 MERN stack notes', priority: 'high' as const },
  { title: 'Create MongoDB Atlas cluster', priority: 'high' as const },
  { title: 'Ship the todo MVP', priority: 'medium' as const, dueDate: new Date(Date.now() + 3 * 864e5) },
  { title: 'Water the plants', priority: 'low' as const },
];

async function seed() {
  await connectDB();
  const deleted = await Todo.deleteMany({});
  const created = await Todo.insertMany(sample);
  console.log(`🧹 Cleared ${deleted.deletedCount} todos`);
  console.log(`🌱 Seeded ${created.length} todos`);
  await disconnectDB();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
