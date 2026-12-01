// The browser features behind data.gleam.

import { Result$Ok, Result$Error } from "./gleam.mjs";

function storage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

// localStorage can throw: when the browser blocks it for this site, or (on a
// write) when the site is out of space. Values are stored as plain strings so
// Gradescope can find the exact text the user typed.
export function storageGet(key) {
  const store = storage();
  if (!store) return Result$Error(undefined);
  try {
    const value = store.getItem(key);
    return value === null ? Result$Error(undefined) : Result$Ok(value);
  } catch {
    return Result$Error(undefined);
  }
}

export function storageSet(key, value) {
  const store = storage();
  if (!store) return;
  try {
    // `value` is the drawing source verbatim (quotes, escapes, newlines, unicode).
    store.setItem(key, value);
  } catch (error) {
    console.error(`Couldn't save: ${error.message}`);
  }
}

// Ask the user to name a new drawing; "" (empty string) means they cancelled.
export function promptDrawingName(current) {
  // The empty option opens the prompt. Keep the actual drawing selected until
  // the app has a new drawing to show.
  const menu = document.getElementById("drawing-select");
  if (menu) menu.value = current;
  const name = window.prompt("Name for the new drawing:");
  return name === null ? "" : name;
}
