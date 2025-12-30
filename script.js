const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const resultDiv = document.getElementById("result");

// Default show login
loginForm.classList.add("active");
loginBtn.classList.add("active");

// Toggle forms
loginBtn.addEventListener("click", () => {
  loginForm.classList.add("active");
  signupForm.classList.remove("active");
  loginBtn.classList.add("active");
  signupBtn.classList.remove("active");
});

signupBtn.addEventListener("click", () => {
  signupForm.classList.add("active");
  loginForm.classList.remove("active");
  signupBtn.classList.add("active");
  loginBtn.classList.remove("active");
});

// Signup function
async function signup() {
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const contact = document.getElementById("signupContact").value.trim();
  const age = document.getElementById("signupAge").value.trim();

  if (!name || !email || !contact || !age) {
    showResult("❌ Fill all fields for signup");
    return;
  }

  if (!/^\d{10}$/.test(contact)) {
    showResult("❌ Contact must be 10 digits");
    return;
  }

  const res = await fetch("/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, contact, age })
  });

  const data = await res.json();
  showResult(data.message);
}

// Login function
async function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const contact = document.getElementById("loginContact").value.trim();

  if (!email && !contact) {
    showResult("❌ Enter email or contact for login");
    return;
  }

  const res = await fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, contact })
  });

  const data = await res.json();

  if (data.success) {
    showResult(`✅ Login successful. Welcome ${data.user.name}`);
  } else {
    showResult(data.message);
  }
}

// Show result
function showResult(msg) {
  resultDiv.textContent = msg;
}
