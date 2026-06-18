let userEmail = '';

// Step 1 — Find account by email
async function findAccount() {
  const email = document.getElementById('email').value.trim();
  const msgEl = document.getElementById('step1Message');

  if (!email) {
    msgEl.textContent = 'Please enter your email.';
    msgEl.className = 'error-msg';
    return;
  }

  try {
    const data = await apiRequest('/auth/forgot-password/find', 'POST', { email });
    userEmail = email;
    document.getElementById('questionLabel').textContent = data.security_question;
    document.getElementById('step1').style.display = 'none';
    document.getElementById('step2').style.display = 'block';
  } catch (err) {
    msgEl.textContent = err.message;
    msgEl.className = 'error-msg';
  }
}

// Step 2 — Verify security answer
async function verifyAnswer() {
  const answer = document.getElementById('securityAnswer').value.trim();
  const msgEl = document.getElementById('step2Message');

  if (!answer) {
    msgEl.textContent = 'Please enter your answer.';
    msgEl.className = 'error-msg';
    return;
  }

  try {
    await apiRequest('/auth/forgot-password/verify', 'POST', { email: userEmail, security_answer: answer });
    document.getElementById('step2').style.display = 'none';
    document.getElementById('step3').style.display = 'block';
  } catch (err) {
    msgEl.textContent = err.message;
    msgEl.className = 'error-msg';
  }
}

// Step 3 — Reset password
async function resetPassword() {
  const newPassword = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;
  const msgEl = document.getElementById('step3Message');

  if (!newPassword || newPassword.length < 6) {
    msgEl.textContent = 'Password must be at least 6 characters.';
    msgEl.className = 'error-msg';
    return;
  }

  if (newPassword !== confirmPassword) {
    msgEl.textContent = 'Passwords do not match.';
    msgEl.className = 'error-msg';
    return;
  }

  try {
    const data = await apiRequest('/auth/forgot-password/reset', 'POST', { email: userEmail, new_password: newPassword });
    msgEl.textContent = data.message + ' Redirecting to login...';
    msgEl.className = 'success-msg';
    setTimeout(() => window.location.href = 'login.html', 2000);
  } catch (err) {
    msgEl.textContent = err.message;
    msgEl.className = 'error-msg';
  }
}
