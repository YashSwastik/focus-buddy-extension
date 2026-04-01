let blockActive = false;
let focusEndTime = 0;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.command === "startTimer") {
    blockActive = true;
    focusEndTime = Date.now() + message.duration * 60 * 1000;
    console.log("Focus timer started for", message.duration, "minutes");

    setTimeout(() => {
      blockActive = false;
      console.log("Focus timer ended.");
    }, message.duration * 60 * 1000);
  }
});

chrome.webNavigation.onBeforeNavigate.addListener(
  (details) => {
    if (!blockActive || Date.now() > focusEndTime) {
      blockActive = false;
      return;
    }

    chrome.storage.local.get(["blockedSites"], (result) => {
      const blockedSites = result.blockedSites || [];
      const url = new URL(details.url);
      const fullURL = details.url;
      const domain = url.hostname.replace(/^www\./, "");

      const isBlocked = blockedSites.some(site =>
        domain.includes(site) || fullURL.includes(site)
      );

      if (isBlocked) {
        chrome.tabs.update(details.tabId, {
          url: chrome.runtime.getURL("blocked.html")
        });
      }
    });
  },
  { url: [{ urlMatches: ".*" }] }
);
