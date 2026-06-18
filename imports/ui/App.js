import { Template } from 'meteor/templating';
import { ReactiveVar } from 'meteor/reactive-var';
import { Tracker } from 'meteor/tracker';
import { Meteor } from 'meteor/meteor';
import Sortable from 'sortablejs';

import { TasksCollection } from '/imports/api/tasks';
import { CATEGORIES, DEFAULT_CATEGORY } from '/imports/api/categories';
import './Task.js';
import './App.css';

const FILTER_ALL = 'all';

// Build the Mongo selector from the current filter UI state.
const buildQuery = (instance) => {
  const query = {};
  const category = instance.categoryFilter.get();
  if (category !== FILTER_ALL) {
    query.category = category;
  }
  if (instance.hideCompleted.get()) {
    query.isChecked = { $ne: true };
  }
  return query;
};

// Drag-to-reorder only makes sense across the whole, unfiltered list —
// reordering a filtered subset would clash with hidden tasks' positions.
const isDragDisabled = (instance) =>
  instance.categoryFilter.get() !== FILTER_ALL || instance.hideCompleted.get();

Template.App.onCreated(function appOnCreated() {
  this.categoryFilter = new ReactiveVar(FILTER_ALL);
  this.hideCompleted = new ReactiveVar(false);
  this.subscribe('tasks');
});

Template.App.helpers({
  tasks() {
    const instance = Template.instance();
    return TasksCollection.find(buildQuery(instance), { sort: { order: 1 } });
  },
  hasTasks() {
    const instance = Template.instance();
    return TasksCollection.find(buildQuery(instance)).count() > 0;
  },
  incompleteCount() {
    return TasksCollection.find({ isChecked: { $ne: true } }).count();
  },
  categories() {
    return CATEGORIES;
  },
  hideCompleted() {
    return Template.instance().hideCompleted.get();
  },
  isDefaultCategory(category) {
    return category === DEFAULT_CATEGORY;
  },
  isDragDisabled() {
    return isDragDisabled(Template.instance());
  },
  activeFilterClass(category) {
    return Template.instance().categoryFilter.get() === category
      ? 'is-active'
      : '';
  },
  lower(text) {
    return String(text).toLowerCase();
  },
});

Template.App.events({
  'submit .task-form'(event) {
    event.preventDefault();
    const form = event.target;
    const text = form.text.value.trim();
    const category = form.category.value;
    if (!text) return;

    Meteor.call('tasks.insert', text, category, (error) => {
      if (error) {
        // eslint-disable-next-line no-alert
        alert(error.reason || error.message);
      }
    });

    form.text.value = '';
    form.text.focus();
  },

  'click .filter-chip'(event, instance) {
    instance.categoryFilter.set(event.currentTarget.dataset.category);
  },

  'change input[name="hideCompleted"]'(event, instance) {
    instance.hideCompleted.set(event.target.checked);
  },
});

Template.App.onRendered(function appOnRendered() {
  const instance = this;

  const initSortable = () => {
    const listEl = instance.find('.tasks');
    if (!listEl || instance.sortable) return;

    instance.sortable = Sortable.create(listEl, {
      handle: '.drag-handle',
      animation: 150,
      ghostClass: 'task--ghost',
      chosenClass: 'task--chosen',
      onEnd() {
        const orderedIds = Array.from(listEl.querySelectorAll('.task')).map(
          (el) => el.dataset.id
        );
        Meteor.call('tasks.reorder', orderedIds);
      },
    });
  };

  // The .tasks <ul> only exists when there are tasks, and Blaze may
  // create/destroy it reactively. Keep the Sortable instance in sync.
  this.autorun(() => {
    const hasTasks = TasksCollection.find(buildQuery(instance)).count() > 0;
    const disabled = isDragDisabled(instance);

    Tracker.afterFlush(() => {
      if (!hasTasks) {
        if (instance.sortable) {
          instance.sortable.destroy();
          instance.sortable = null;
        }
        return;
      }
      initSortable();
      if (instance.sortable) {
        instance.sortable.option('disabled', disabled);
      }
    });
  });
});

Template.App.onDestroyed(function appOnDestroyed() {
  if (this.sortable) {
    this.sortable.destroy();
    this.sortable = null;
  }
});
