import { Meteor } from 'meteor/meteor';
import { TasksCollection } from '/imports/api/tasks';
import '/imports/api/tasksMethods';
import '/imports/api/tasksPublications';

// A few sample tasks so the app isn't empty on first launch.
const SEED_TASKS = [
  { text: 'Finish the MergerWare assessment', category: 'Urgent' },
  { text: 'Read the Meteor Blaze tutorial', category: 'Work' },
  { text: 'Buy groceries', category: 'Personal' },
  { text: 'Plan the weekend', category: 'General' },
];

Meteor.startup(async () => {
  const count = await TasksCollection.find().countAsync();
  if (count === 0) {
    for (let i = 0; i < SEED_TASKS.length; i++) {
      const { text, category } = SEED_TASKS[i];
      await TasksCollection.insertAsync({
        text,
        category,
        isChecked: false,
        order: i,
        createdAt: new Date(),
      });
    }
  }
});
