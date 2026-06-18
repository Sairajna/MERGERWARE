import assert from 'assert';
import { Meteor } from 'meteor/meteor';
import { TasksCollection } from '/imports/api/tasks';
import { isValidCategory, CATEGORIES } from '/imports/api/categories';

// Run with:  meteor test --once --driver-package meteortesting:mocha
// (add the package first:  meteor add meteortesting:mocha)
describe('simple-todos-blaze', function () {
  it('exposes the expected categories', function () {
    assert.deepEqual(CATEGORIES, ['Work', 'Personal', 'Urgent', 'General']);
    assert.ok(isValidCategory('Work'));
    assert.ok(!isValidCategory('Nope'));
  });

  if (Meteor.isServer) {
    describe('tasks methods', function () {
      const userText = 'test-task';

      beforeEach(async function () {
        await TasksCollection.removeAsync({});
      });

      it('inserts a task with a category and order', async function () {
        await Meteor.callAsync('tasks.insert', userText, 'Work');
        const task = await TasksCollection.findOneAsync({ text: userText });
        assert.equal(task.category, 'Work');
        assert.equal(task.order, 0);
        assert.equal(task.isChecked, false);
      });

      it('rejects an unknown category', async function () {
        let threw = false;
        try {
          await Meteor.callAsync('tasks.insert', userText, 'Bogus');
        } catch (e) {
          threw = true;
        }
        assert.ok(threw, 'expected insert with bad category to throw');
      });

      it('reorders tasks', async function () {
        const a = await Meteor.callAsync('tasks.insert', 'a', 'Work');
        const b = await Meteor.callAsync('tasks.insert', 'b', 'Work');
        await Meteor.callAsync('tasks.reorder', [b, a]);
        const first = await TasksCollection.findOneAsync({ order: 0 });
        assert.equal(first._id, b);
      });
    });
  }
});
