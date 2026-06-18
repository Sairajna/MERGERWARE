// The fixed set of categories a task can belong to.
// Shared between client (forms, badges, filters) and server (validation).
export const CATEGORIES = ['Work', 'Personal', 'Urgent', 'General'];

export const DEFAULT_CATEGORY = 'General';

export const isValidCategory = (category) => CATEGORIES.includes(category);
