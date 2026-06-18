// Import the method definitions on the client too, so they run as
// optimistic stubs (latency compensation) against Minimongo — this is
// what makes the UI, including drag-to-reorder, update instantly.
import '/imports/api/tasksMethods';

import '/imports/ui/App.js';
