// One home for every page: send thekrynt.me (no www) to https://www.thekrynt.me with a permanent redirect,
// so Google indexes a single copy of each page.
export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === "thekrynt.me") {
    url.hostname = "www.thekrynt.me";
    url.protocol = "https:";
    if (url.pathname.endsWith(".html")) url.pathname = url.pathname.replace(/(index)?\.html$/, "");
    return Response.redirect(url.toString(), 301);
  }
  return context.next();
}
