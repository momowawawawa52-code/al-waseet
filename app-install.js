(() => {
  "use strict";
  const topActions = document.querySelector(".top-actions");
  if (!topActions) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn primary install-app-btn";
  button.textContent = "تنزيل التطبيق";
  button.hidden = true;
  button.setAttribute("aria-label", "تنزيل منصة كوم على الهاتف");
  topActions.prepend(button);

  let installPrompt = null;
  const isStandalone = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isStandalone()) button.hidden = true;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    if (!isStandalone()) button.hidden = false;
  });

  button.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    button.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    button.hidden = true;
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch((error) => {
        console.error("تعذر تفعيل وضع التطبيق:", error);
      });
    });
  }
})();