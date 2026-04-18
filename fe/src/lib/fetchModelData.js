/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The URL to issue the GET request.
 *
 */
function fetchModel(url) {
  const normalizedPath = url.startsWith("/") ? url : `/${url}`;

  // Prefer explicit config (useful for deployed/CodeSandbox setups)
  const envBase = process.env.REACT_APP_API_BASE_URL;

  // Auto-detect CodeSandbox port-based hostnames:
  // FE: https://<id>-3000.csb.app  =>  BE: https://<id>-3001.csb.app
  let autoBase = "";
  if (typeof window !== "undefined" && window.location?.hostname) {
    const host = window.location.hostname;

    // Support both:
    // - <id>-3000.csb.app
    // - <id>-3000.preview.csb.app
    const csbMatch = host.match(/^(.*)-3000(\.preview)?\.csb\.app$/);
    if (csbMatch) {
      const idPart = csbMatch[1];
      const previewPart = csbMatch[2] || "";
      autoBase = `https://${idPart}-3001${previewPart}.csb.app`;
    }
  }

  const baseUrl = envBase || autoBase;
  const requestUrl = baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;

  return fetch(requestUrl, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  }).then((response) => {
    if (!response.ok) {
      throw new Error(
        `fetchModel(${requestUrl}) failed: ${response.status} ${response.statusText}`
      );
    }
    return response.json();
  });
}

export default fetchModel;
