document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // ==========================================================================
  // DOM ELEMENT SELECTIONS
  // ==========================================================================
  
  // Navigation & Panel Toggles
  const toSignupBtn = document.getElementById('toSignup');
  const toLoginBtn = document.getElementById('toLogin');
  const loginContainer = document.getElementById('loginContainer');
  const signupContainer = document.getElementById('signupContainer');
  
  // Form References
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  
  // Form Inputs - Login
  const loginEmail = document.getElementById('loginEmail');
  const loginPassword = document.getElementById('loginPassword');
  
  // Form Inputs - Signup
  const signupName = document.getElementById('signupName');
  const signupEmail = document.getElementById('signupEmail');
  const signupPassword = document.getElementById('signupPassword');
  const termsCheck = document.getElementById('termsCheck');
  
  // Password Strength Elements
  const strengthBar = document.getElementById('strengthBar');
  const strengthText = document.getElementById('strengthText');
  
  // Password Visibility Buttons
  const toggleLoginPassword = document.getElementById('toggleLoginPassword');
  const toggleSignupPassword = document.getElementById('toggleSignupPassword');
  
  // Forgot Password Elements
  const forgotPasswordContainer = document.getElementById('forgotPasswordContainer');
  const forgotPasswordForm = document.getElementById('forgotPasswordForm');
  const newPasswordForm = document.getElementById('newPasswordForm');
  const resetEmailInput = document.getElementById('resetEmail');
  const resetEmailError = document.getElementById('resetEmailError');
  const forgotPasswordLink = document.getElementById('forgotPasswordLink');
  
  const resetStepEmail = document.getElementById('resetStepEmail');
  const resetStepNewPassword = document.getElementById('resetStepNewPassword');
  
  const codeInputsContainer = document.getElementById('codeInputsContainer');
  const codeInputs = codeInputsContainer.querySelectorAll('.code-input');
  const codeValidationError = document.getElementById('codeValidationError');
  
  const newPasswordInput = document.getElementById('newPassword');
  const newPasswordError = document.getElementById('newPasswordError');
  const confirmNewPasswordInput = document.getElementById('confirmNewPassword');
  const confirmNewPasswordError = document.getElementById('confirmNewPasswordError');
  
  const newStrengthBar = document.getElementById('newStrengthBar');
  const newStrengthText = document.getElementById('newStrengthText');
  
  const toggleNewPasswordBtn = document.getElementById('toggleNewPassword');
  const toggleConfirmNewPasswordBtn = document.getElementById('toggleConfirmNewPassword');
  
  const backToLoginBtn = document.getElementById('backToLogin');
  const backToLoginBtn2 = document.getElementById('backToLogin2');
  const resendCodeBtn = document.getElementById('resendCodeBtn');
  const resetPasswordSubmitBtn = document.getElementById('resetPasswordSubmitBtn');
  const resetEmailSubmitBtn = document.getElementById('resetEmailSubmitBtn');

  // Toast Container
  const toastContainer = document.getElementById('toastContainer');

  // ==========================================================================
  // TOAST NOTIFICATIONS
  // ==========================================================================
  
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Choose icon based on type
    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';
    
    toast.innerHTML = `
      <i data-lucide="${iconName}" class="toast-icon"></i>
      <div class="toast-message">${message}</div>
    `;
    
    toastContainer.appendChild(toast);
    lucide.createIcons(); // Initialize the dynamic icon
    
    // Auto-remove toast after 4s (matching css delay)
    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => {
        toast.remove();
      });
    }, 3500);
  }

  // ==========================================================================
  // PANEL SWITCHING LOGIC
  // ==========================================================================
  
  function toggleForms(state) {
    if (state === 'signup') {
      loginContainer.classList.add('hidden');
      forgotPasswordContainer.classList.add('hidden');
      signupContainer.classList.remove('hidden');
      document.title = "Aetheria - Create Your Account";
    } else if (state === 'login') {
      signupContainer.classList.add('hidden');
      forgotPasswordContainer.classList.add('hidden');
      loginContainer.classList.remove('hidden');
      document.title = "Aetheria - Access Your Account";
    } else if (state === 'forgot') {
      loginContainer.classList.add('hidden');
      signupContainer.classList.add('hidden');
      forgotPasswordContainer.classList.remove('hidden');
      resetStepEmail.classList.remove('hidden');
      resetStepNewPassword.classList.add('hidden');
      document.title = "Aetheria - Reset Password";
    }
    // Reset forms and validation messages when switching
    resetFormErrors(loginForm);
    resetFormErrors(signupForm);
    resetFormErrors(forgotPasswordForm);
    resetFormErrors(newPasswordForm);
    // Clear code inputs
    codeInputs.forEach(input => {
      input.value = '';
      input.classList.remove('invalid');
    });
  }

  toSignupBtn.addEventListener('click', (e) => {
    e.preventDefault();
    toggleForms('signup');
  });

  toLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    toggleForms('login');
  });

  // ==========================================================================
  // PASSWORD VISIBILITY TOGGLE
  // ==========================================================================
  
  function setupPasswordToggle(toggleBtn, passwordInput) {
    toggleBtn.addEventListener('click', () => {
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      
      const icon = toggleBtn.querySelector('i');
      if (type === 'text') {
        icon.setAttribute('data-lucide', 'eye-off');
      } else {
        icon.setAttribute('data-lucide', 'eye');
      }
      lucide.createIcons();
    });
  }

  setupPasswordToggle(toggleLoginPassword, loginPassword);
  setupPasswordToggle(toggleSignupPassword, signupPassword);

  // ==========================================================================
  // VALIDATION HELPER FUNCTIONS
  // ==========================================================================
  
  function setError(input, errorElement, message) {
    input.classList.add('invalid');
    errorElement.textContent = message;
    errorElement.classList.add('visible');
  }

  function clearError(input, errorElement) {
    input.classList.remove('invalid');
    errorElement.textContent = '';
    errorElement.classList.remove('visible');
  }

  function resetFormErrors(form) {
    if (!form) return;
    form.reset();
    form.querySelectorAll('.form-input').forEach(input => {
      input.classList.remove('invalid');
    });
    form.querySelectorAll('.error-msg').forEach(msg => {
      msg.textContent = '';
      msg.classList.remove('visible');
    });
    // Specifically reset strength meter if in signup or password reset
    if (form === signupForm) {
      updateStrengthMeter('');
    }
    if (form === newPasswordForm) {
      updateStrengthMeter('', newStrengthBar, newStrengthText);
    }
  }

  function isValidEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
  }

  // Live input validation clear triggers
  const setupLiveClear = (input, errorEl) => {
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) {
        clearError(input, errorEl);
      }
    });
  };

  setupLiveClear(loginEmail, document.getElementById('loginEmailError'));
  setupLiveClear(loginPassword, document.getElementById('loginPasswordError'));
  setupLiveClear(signupName, document.getElementById('signupNameError'));
  setupLiveClear(signupEmail, document.getElementById('signupEmailError'));
  setupLiveClear(signupPassword, document.getElementById('signupPasswordError'));
  
  termsCheck.addEventListener('change', () => {
    const termsError = document.getElementById('termsError');
    if (termsCheck.checked) {
      termsError.classList.remove('visible');
    }
  });

  // ==========================================================================
  // PASSWORD STRENGTH METER LOGIC
  // ==========================================================================
  
  function calculatePasswordStrength(password) {
    if (!password) return 0;
    let score = 0;
    
    // Rule 1: Length check
    if (password.length >= 8) score++;
    // Rule 2: Upper and lower case letters
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    // Rule 3: Numbers
    if (/\d/.test(password)) score++;
    // Rule 4: Special Characters
    if (/[^a-zA-Z\d]/.test(password)) score++;
    
    return score;
  }

  function updateStrengthMeter(password, barEl = strengthBar, textEl = strengthText) {
    const score = calculatePasswordStrength(password);
    
    // Clear strength styling if empty
    if (!password) {
      barEl.style.width = '0%';
      textEl.textContent = 'Too short';
      textEl.className = 'strength-label too-short';
      return;
    }

    // Determine states based on score
    switch (score) {
      case 0:
      case 1:
        barEl.style.width = '25%';
        barEl.style.backgroundColor = 'var(--color-danger)';
        textEl.textContent = 'Weak';
        textEl.className = 'strength-label weak';
        break;
      case 2:
        barEl.style.width = '50%';
        barEl.style.backgroundColor = 'var(--color-warning)';
        textEl.textContent = 'Medium';
        textEl.className = 'strength-label medium';
        break;
      case 3:
        barEl.style.width = '75%';
        barEl.style.backgroundColor = 'var(--accent-indigo)';
        textEl.textContent = 'Good';
        textEl.className = 'strength-label medium';
        break;
      case 4:
        barEl.style.width = '100%';
        barEl.style.backgroundColor = 'var(--color-success)';
        textEl.textContent = 'Strong';
        textEl.className = 'strength-label strong';
        break;
    }
  }

  signupPassword.addEventListener('input', (e) => {
    updateStrengthMeter(e.target.value);
  });

  // ==========================================================================
  // FORM SUBMISSION HANDLERS
  // ==========================================================================
  
  // Submit Login
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let hasError = false;
    
    const emailVal = loginEmail.value.trim();
    const passwordVal = loginPassword.value;
    const emailError = document.getElementById('loginEmailError');
    const passwordError = document.getElementById('loginPasswordError');
    
    // Validate Email
    if (!emailVal) {
      setError(loginEmail, emailError, 'Email address is required');
      hasError = true;
    } else if (!isValidEmail(emailVal)) {
      setError(loginEmail, emailError, 'Please enter a valid email address');
      hasError = true;
    }
    
    // Validate Password
    if (!passwordVal) {
      setError(loginPassword, passwordError, 'Password is required');
      hasError = true;
    }

    if (!hasError) {
      showToast('Authenticating security credentials...', 'info');
      
      // Simulate successful API authentication response
      setTimeout(() => {
        showToast('Login successful! Redirecting to dashboard...', 'success');
        resetFormErrors(loginForm);
      }, 1500);
    }
  });

  // Submit Signup
  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let hasError = false;
    
    const nameVal = signupName.value.trim();
    const emailVal = signupEmail.value.trim();
    const passwordVal = signupPassword.value;
    
    const nameError = document.getElementById('signupNameError');
    const emailError = document.getElementById('signupEmailError');
    const passwordError = document.getElementById('signupPasswordError');
    const termsError = document.getElementById('termsError');
    
    // Validate Name
    if (!nameVal) {
      setError(signupName, nameError, 'Full name is required');
      hasError = true;
    }
    
    // Validate Email
    if (!emailVal) {
      setError(signupEmail, emailError, 'Email address is required');
      hasError = true;
    } else if (!isValidEmail(emailVal)) {
      setError(signupEmail, emailError, 'Please enter a valid email address');
      hasError = true;
    }
    
    // Validate Password
    const passwordScore = calculatePasswordStrength(passwordVal);
    if (!passwordVal) {
      setError(signupPassword, passwordError, 'Password is required');
      hasError = true;
    } else if (passwordVal.length < 8) {
      setError(signupPassword, passwordError, 'Password must be at least 8 characters');
      hasError = true;
    } else if (passwordScore < 2) {
      setError(signupPassword, passwordError, 'Password is too weak. Combine letters, numbers and symbols');
      hasError = true;
    }
    
    // Validate Terms checkbox
    if (!termsCheck.checked) {
      termsError.textContent = 'You must accept the terms of service';
      termsError.classList.add('visible');
      hasError = true;
    }

    if (!hasError) {
      showToast('Creating secure account profile...', 'info');
      
      // Simulate successful API signup response
      setTimeout(() => {
        showToast('Account created successfully! Welcome to Aetheria.', 'success');
        resetFormErrors(signupForm);
        // Toggle back to login form
        setTimeout(() => {
          toggleForms(false);
        }, 1000);
      }, 1800);
    }
  });

  // ==========================================================================
  // SOCIAL LOGINS & FORGOT PASSWORD (MOCK TRIGGERS)
  // ==========================================================================
  
  const setupMockAction = (elementId, message, type = 'info') => {
    const element = document.getElementById(elementId);
    if (element) {
      element.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(message, type);
      });
    }
  };

  setupMockAction('googleLogin', 'Connecting to Google Authentication Services...', 'info');
  setupMockAction('githubLogin', 'Connecting to GitHub Secure OAuth API...', 'info');
  setupMockAction('googleSignup', 'Connecting to Google Account Provisioner...', 'info');
  setupMockAction('githubSignup', 'Connecting to GitHub Developer Portal...', 'info');
  // Real Forgot Password Navigation
  forgotPasswordLink.addEventListener('click', (e) => {
    e.preventDefault();
    toggleForms('forgot');
  });

  backToLoginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    toggleForms('login');
  });

  backToLoginBtn2.addEventListener('click', (e) => {
    e.preventDefault();
    toggleForms('login');
  });

  // Verification Code Inputs: Autofocus & Paste
  codeInputs.forEach((input, index) => {
    input.addEventListener('input', (e) => {
      const val = e.target.value;
      if (val && !/^\d$/.test(val)) {
        e.target.value = '';
        return;
      }
      
      if (input.classList.contains('invalid')) {
        input.classList.remove('invalid');
      }
      
      // If code is complete or inputs are modified, clear error
      let entered = 0;
      codeInputs.forEach(i => { if (i.value) entered++; });
      if (entered === 6) {
        codeValidationError.classList.remove('visible');
      }

      if (val && index < codeInputs.length - 1) {
        codeInputs[index + 1].focus();
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !input.value && index > 0) {
        codeInputs[index - 1].focus();
        codeInputs[index - 1].value = '';
      }
    });

    input.addEventListener('paste', (e) => {
      e.preventDefault();
      const pasteData = (e.clipboardData || window.clipboardData).getData('text').trim();
      if (/^\d{6}$/.test(pasteData)) {
        pasteData.split('').forEach((char, charIndex) => {
          codeInputs[charIndex].value = char;
          codeInputs[charIndex].classList.remove('invalid');
        });
        codeValidationError.classList.remove('visible');
        codeInputs[5].focus();
      }
    });
  });

  // Password Visibility Toggle for New Passwords
  setupPasswordToggle(toggleNewPasswordBtn, newPasswordInput);
  setupPasswordToggle(toggleConfirmNewPasswordBtn, confirmNewPasswordInput);

  // New Password Strength Indicator
  newPasswordInput.addEventListener('input', (e) => {
    updateStrengthMeter(e.target.value, newStrengthBar, newStrengthText);
  });

  // Live validation clear triggers
  setupLiveClear(resetEmailInput, resetEmailError);
  setupLiveClear(newPasswordInput, newPasswordError);
  setupLiveClear(confirmNewPasswordInput, confirmNewPasswordError);

  // Submit Forgot Password (Email request)
  forgotPasswordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailVal = resetEmailInput.value.trim();
    let hasError = false;

    if (!emailVal) {
      setError(resetEmailInput, resetEmailError, 'Email address is required');
      hasError = true;
    } else if (!isValidEmail(emailVal)) {
      setError(resetEmailInput, resetEmailError, 'Please enter a valid email address');
      hasError = true;
    }

    if (!hasError) {
      showToast('Generating secure verification code...', 'info');
      resetEmailSubmitBtn.disabled = true;
      const originalText = resetEmailSubmitBtn.querySelector('span').textContent;
      resetEmailSubmitBtn.querySelector('span').textContent = 'Sending...';

      setTimeout(() => {
        showToast('6-digit verification code sent to ' + emailVal, 'success');
        resetEmailSubmitBtn.disabled = false;
        resetEmailSubmitBtn.querySelector('span').textContent = originalText;
        
        // Transition step
        resetStepEmail.classList.add('hidden');
        resetStepNewPassword.classList.remove('hidden');
        setTimeout(() => {
          codeInputs[0].focus();
        }, 100);
      }, 1500);
    }
  });

  // Resend code trigger
  resendCodeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    showToast('Generating new security code...', 'info');
    setTimeout(() => {
      showToast('New verification code sent to ' + resetEmailInput.value, 'success');
    }, 1200);
  });

  // Submit Reset Password (Code + new password validation)
  newPasswordForm.addEventListener('submit', (e) => {
    e.preventDefault();
    let hasError = false;

    const passwordVal = newPasswordInput.value;
    const confirmPasswordVal = confirmNewPasswordInput.value;
    
    // Validate Code inputs
    let code = '';
    codeInputs.forEach(input => {
      code += input.value.trim();
    });

    if (code.length < 6) {
      codeInputs.forEach(input => {
        if (!input.value) input.classList.add('invalid');
      });
      codeValidationError.textContent = 'Please enter the complete 6-digit verification code';
      codeValidationError.classList.add('visible');
      hasError = true;
    }

    // Validate Password
    const passwordScore = calculatePasswordStrength(passwordVal);
    if (!passwordVal) {
      setError(newPasswordInput, newPasswordError, 'New password is required');
      hasError = true;
    } else if (passwordVal.length < 8) {
      setError(newPasswordInput, newPasswordError, 'Password must be at least 8 characters');
      hasError = true;
    } else if (passwordScore < 2) {
      setError(newPasswordInput, newPasswordError, 'Password is too weak. Combine letters, numbers and symbols');
      hasError = true;
    }

    // Validate Confirm Password
    if (!confirmPasswordVal) {
      setError(confirmNewPasswordInput, confirmNewPasswordError, 'Please confirm your password');
      hasError = true;
    } else if (passwordVal !== confirmPasswordVal) {
      setError(confirmNewPasswordInput, confirmNewPasswordError, 'Passwords do not match');
      hasError = true;
    }

    if (!hasError) {
      showToast('Verifying code & updating security profile...', 'info');
      resetPasswordSubmitBtn.disabled = true;

      setTimeout(() => {
        showToast('Password reset successfully! Please sign in with your new credentials.', 'success');
        resetPasswordSubmitBtn.disabled = false;
        
        // Grab reset email to prepopulate login form
        const resetEmail = resetEmailInput.value;
        
        // Return to login
        toggleForms('login');
        loginEmail.value = resetEmail;
        // Trigger focus/float transition for prefilled input
        loginEmail.dispatchEvent(new Event('input'));
        loginPassword.focus();
      }, 1800);
    }
  });

});
