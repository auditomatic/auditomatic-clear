/**
 * lite.auditomatic.org/clear
 *
 * Factory-reset endpoint for Auditomatic Lite. The app navigates the browser
 * here on reset; this Worker answers with a 302 back to the site root carrying
 * `Clear-Site-Data`, which makes the browser atomically wipe the origin's
 * storage (IndexedDB, localStorage, sessionStorage, service workers, cookies,
 * cache) before following the redirect to a fresh first-run state.
 *
 * The header is honored on the 302 response itself (the UA clears data for the
 * origin of the response that carries the header, before following the
 * redirect). `"cache","cookies","storage"` covers everything the app writes;
 * `"executionContexts"` is intentionally omitted so other open tabs are not
 * reloaded.
 */
export default {
  async fetch(request) {
    const url = new URL(request.url)

    if (url.pathname === "/clear") {
      // Response.redirect(url, 302, { headers }) IGNORES the headers init in the
      // Workers runtime — the third argument is not part of that signature — so
      // Clear-Site-Data would be silently dropped. Build the 302 explicitly.
      return new Response(null, {
        status: 302,
        headers: {
          Location: "/",
          "Clear-Site-Data": '"cache", "cookies", "storage"',
          "Cache-Control": "no-store"
        }
      })
    }

    // Defense in depth: if the route is ever widened beyond /clear, pass
    // everything else through to the proxied GitHub Pages origin untouched.
    return fetch(request)
  }
}
