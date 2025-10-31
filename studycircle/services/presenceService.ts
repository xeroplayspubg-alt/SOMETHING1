// Mock realtime presence service using localStorage + BroadcastChannel
import type { CirclePresence } from '../types';

type PresenceCallback = (presence: CirclePresence[]) => void;
type PresenceData = Record<string, CirclePresence>;

const STORAGE_KEY = "studycircle_presence";
const bc = new BroadcastChannel("studycircle_presence_channel");

let listeners: PresenceCallback[] = [];
let isInitialized = false;

// Load from localStorage
function getPresenceData(): PresenceData {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function savePresenceData(data: PresenceData) {
  const dataString = JSON.stringify(data);
  localStorage.setItem(STORAGE_KEY, dataString);
  bc.postMessage(data); // Notify other tabs
  // Also notify listeners in the current tab
  listeners.forEach((cb) => cb(Object.values(data)));
}

// Auto-cleanup inactive users (inactive for 10 minutes)
setInterval(() => {
  const data = getPresenceData();
  const now = Date.now();
  let changed = false;
  for (const id in data) {
    if (now - data[id].lastUpdated > 10 * 60 * 1000) {
      delete data[id];
      changed = true;
    }
  }
  if (changed) {
    savePresenceData(data);
  }
}, 60 * 1000);


function initialize() {
    if (isInitialized) return;

    bc.onmessage = (event: MessageEvent<PresenceData>) => {
        const data = event.data;
        listeners.forEach((cb) => cb(Object.values(data)));
    };

    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEY) {
        const data = getPresenceData();
        listeners.forEach((cb) => cb(Object.values(data)));
      }
    });

    isInitialized = true;
}


// Subscribe to presence updates
const subscribeToPresence = (callback: PresenceCallback): (() => void) => {
  initialize();
  listeners.push(callback);
  // Immediately send the current state
  callback(Object.values(getPresenceData()));

  // Return an unsubscribe function
  return () => {
    listeners = listeners.filter((l) => l !== callback);
  };
};

// Update current user's presence
const updatePresence = (userId: string, updates: Partial<Omit<CirclePresence, 'userId'>>) => {
  const data = getPresenceData();
  const currentUserData = data[userId] || { userId, name: 'Unknown', isOnline: false };
  
  data[userId] = {
    ...currentUserData,
    ...updates,
    isOnline: true,
    lastUpdated: Date.now(),
  };
  savePresenceData(data);
};

// Clear presence when user leaves
const removePresence = (userId: string) => {
  const data = getPresenceData();
  if (data[userId]) {
    delete data[userId];
    savePresenceData(data);
  }
};

export const presenceService = {
  subscribeToPresence,
  updatePresence,
  removePresence,
};
