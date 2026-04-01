let siteInput = document.getElementById("siteInput");
let siteList = document.getElementById("siteList");
let timeInput = document.getElementById("timeInput");
let countdownEl = document.getElementById("countdown");

function refreshList() {
  chrome.storage.local.get(["blockedSites"], (result) => {
    const sites = result.blockedSites || [];
    siteList.innerHTML = "";
    sites.forEach(site => {
      const li = document.createElement("li");
      li.innerText = site;
      siteList.appendChild(li);
    });
  });
}

document.getElementById("addBtn").addEventListener("click", () => {
  const site = siteInput.value.trim();
  if (!site) return;
  chrome.storage.local.get(["blockedSites"], (result) => {
    const sites = result.blockedSites || [];
    if (!sites.includes(site)) {
      sites.push(site);
      chrome.storage.local.set({ blockedSites: sites }, refreshList);
    }
  });
  siteInput.value = "";
});

document.getElementById("startTimer").addEventListener("click", () => {
  const duration = parseInt(timeInput.value);
  if (!duration || duration <= 0) {
    alert("Enter a valid focus time (in minutes)");
    return;
  }

  const endTime = Date.now() + duration * 60 * 1000;
  chrome.storage.local.set({ focusEndTime: endTime });

  chrome.runtime.sendMessage({ command: "startTimer", duration });

  updateCountdown();
  const interval = setInterval(updateCountdown, 1000);

  function updateCountdown() {
    chrome.storage.local.get(["focusEndTime"], (result) => {
      const now = Date.now();
      const remaining = result.focusEndTime - now;
      if (remaining > 0) {
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        countdownEl.innerText = `${mins}m ${secs}s remaining`;
      } else {
        countdownEl.innerText = "Focus session ended.";
        clearInterval(interval);
      }
    });
  }
});

refreshList();
