// Remembers whether the visitor chose the dark theme, so the loading screen and the site agree.
const KEY = "theme";

export function getStoredDark() {
  try {
    return localStorage.getItem(KEY) === "dark";
  } catch {
    return false;
  }
}

export function storeDark(isDark) {
  try {
    localStorage.setItem(KEY, isDark ? "dark" : "light");
  } catch {}
}
