import("./main").catch(() => {
  const root = document.getElementById("root");
  if (!root) return;
  const message = document.createElement("p");
  message.textContent = "The rule atlas could not load.";
  const retry = document.createElement("button");
  retry.textContent = "Reload atlas";
  retry.onclick = () => location.reload();
  root.replaceChildren(message, retry);
});
