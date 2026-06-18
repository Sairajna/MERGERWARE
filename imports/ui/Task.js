import { Template } from 'meteor/templating';
import { Meteor } from 'meteor/meteor';
import { CATEGORIES } from '/imports/api/categories';

Template.Task.helpers({
  checkedClass() {
    return this.isChecked ? 'task--checked' : '';
  },
  lowerCategory() {
    return String(this.category || 'general').toLowerCase();
  },
  categories() {
    return CATEGORIES;
  },
  isCurrentCategory(category) {
    return this.category === category;
  },
});

Template.Task.events({
  'click .task-checkbox'(event) {
    Meteor.call('tasks.setChecked', this._id, event.target.checked);
  },

  'change .task-category-select'(event) {
    Meteor.call('tasks.setCategory', this._id, event.target.value);
  },

  'click .task-delete'() {
    Meteor.call('tasks.remove', this._id);
  },
});
