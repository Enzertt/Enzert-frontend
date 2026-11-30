const COOKIE = "enzert_logged_in=1; path=/; max-age=604800; samesite=lax";

export function markLoggedIn() {
  document.cookie = COOKIE;
}

export function markLoggedOut() {
  document.cookie = "enzert_logged_in=; path=/; max-age=0; samesite=lax";
}
