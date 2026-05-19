const loginForm = document.querySelector("#loginForm");
const loginMessage = document.querySelector("#loginMessage");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "正在登录...";

  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ password: loginForm.elements.password.value }),
  });

  if (!response.ok) {
    loginMessage.textContent = "密码不正确，请重新输入。";
    return;
  }

  window.location.href = "/admin.html";
});
