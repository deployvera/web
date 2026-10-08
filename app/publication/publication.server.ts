export const MAIN_ORIGIN = "https://deployvera.com";
export const NOINDEX = "noindex, nofollow, noarchive, noimageindex";

  const pathname = url.pathname.replace(/\.data$/, "") || "/";
  const query = new URLSearchParams(url.search);
  query.delete("_routes");
}
