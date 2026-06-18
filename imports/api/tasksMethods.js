import { Meteor } from 'meteor/meteor';
import { check, Match } from 'meteor/check';
import { TasksCollection } from './tasks';
import { CATEGORIES, DEFAULT_CATEGORY } from './categories';

// A Match pattern that only accepts one of our known categories.
const CategoryMatch = Match.Where((value) => {
  check(value, String);
  return CATEGORIES.includes(value);
});

Meteor.methods({
  // Create a new task. New tasks go to the end of the list (highest order).
  async 'tasks.insert'(text, category = DEFAULT_CATEGORY) {
    check(text, String);
    check(category, CategoryMatch);

    const trimmed = text.trim();
    if (!trimmed) {
      throw new Meteor.Error('tasks.insert.empty', 'Task text cannot be empty.');
    }

    const lastTask = await TasksCollection.findOneAsync(
      {},
      { sort: { order: -1 } }
    );
    const order = lastTask ? lastTask.order + 1 : 0;

    return TasksCollection.insertAsync({
      text: trimmed,
      category,
      isChecked: false,
      order,
      createdAt: new Date(),
    });
  },

  // Permanently remove a task.
  async 'tasks.remove'(taskId) {
    check(taskId, String);
    return TasksCollection.removeAsync(taskId);
  },

  // Toggle a task's done state.
  async 'tasks.setChecked'(taskId, isChecked) {
    check(taskId, String);
    check(isChecked, Boolean);
    return TasksCollection.updateAsync(taskId, { $set: { isChecked } });
  },

  // Move a task to a different category.
  async 'tasks.setCategory'(taskId, category) {
    check(taskId, String);
    check(category, CategoryMatch);
    return TasksCollection.updateAsync(taskId, { $set: { category } });
  },

  // Persist a new ordering produced by drag-and-drop.
  // `orderedIds` is the full list of task ids in their new visual order.
  async 'tasks.reorder'(orderedIds) {
    check(orderedIds, [String]);

    // Write the new positions. Running these in parallel keeps the
    // optimistic UI snappy and avoids a slow sequential round-trip.
    await Promise.all(
      orderedIds.map((taskId, index) =>
        TasksCollection.updateAsync(taskId, { $set: { order: index } })
      )
    );
  },
});
