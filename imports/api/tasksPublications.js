import { Meteor } from 'meteor/meteor';
import { TasksCollection } from './tasks';

// Publish every task, already sorted by its drag-and-drop order so the
// client receives them in the right sequence.
Meteor.publish('tasks', function () {
  return TasksCollection.find({}, { sort: { order: 1 } });
});
