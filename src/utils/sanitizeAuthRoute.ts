/**
 * Sanitizes auth routes by removing email parameters from URL
 * This prevents cross-page email prefill and ensures clean auth flows
 */
export function sanitizeAuthRoute() {
  const url = new URL(window.location.href);
  if (url.searchParams.has('email')) {
    url.searchParams.delete('email');
    window.history.replaceState({}, '', url.toString());
  }
}