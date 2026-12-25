export function showLoadError(container, message, retry) {
  const status = document.createElement("p");
  status.setAttribute("role", "alert");
  status.textContent = message;
  if (retry) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Retry";
    button.addEventListener("click", () => {
      status.remove();
      retry();
    });
    status.append(" ", button);
  }
  container.append(status);
  return status;
}
