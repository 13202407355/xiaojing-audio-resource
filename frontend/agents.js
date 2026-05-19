const agentForm = document.querySelector("#agentForm");
const agentMessage = document.querySelector("#agentMessage");

agentForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  agentMessage.textContent = "正在提交...";
  const payload = Object.fromEntries(new FormData(agentForm).entries());

  try {
    const response = await fetch("/api/public/agent-applications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("submit_failed");
    agentForm.reset();
    agentMessage.textContent = "申请已提交，站长会尽快联系你。";
  } catch {
    agentMessage.textContent = "提交失败，请稍后重试或直接联系站长。";
  }
});
