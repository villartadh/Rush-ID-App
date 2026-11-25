const { pathToFileURL } = require("url");
const path = require("path");

function normalizeRendererUrl(value) {
  try {
    const url = new URL(String(value || ""));
    url.hash = "";
    url.search = "";
    return url.href;
  } catch {
    return "";
  }
}

function expectedRendererUrl(indexFile) {
  return normalizeRendererUrl(pathToFileURL(path.resolve(indexFile)).href);
}

function getIpcCallerUrl(event) {
  return normalizeRendererUrl(event?.senderFrame?.url || event?.sender?.getURL?.() || "");
}

function isTrustedIpcEvent(event, expectedUrl) {
  const callerUrl = getIpcCallerUrl(event);
  return !!callerUrl && callerUrl === normalizeRendererUrl(expectedUrl);
}

module.exports = { normalizeRendererUrl, expectedRendererUrl, getIpcCallerUrl, isTrustedIpcEvent };
