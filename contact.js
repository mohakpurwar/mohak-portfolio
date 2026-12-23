/*
 * Contact form: 2 quick questions + email, sent to Mohak's inbox through Web3Forms
 * (https://web3forms.com). Free (250 messages a month), no backend.
 *
 * Setup: get an access key at https://web3forms.com (enter your email, the key
 * arrives by mail) and paste it into WEB3FORMS_KEY below. Until it's set, the
 * form offers a pre-filled email link instead of sending.
 */
(function () {
  "use strict";

  var CONTACT_EMAIL = "er.mohakpurwar@gmail.com";

  var WEB3FORMS_KEY = "4e347bb7-1c21-4013-91b3-17c57833a02f";
  var CONTACT_ENDPOINT = "https://api.web3forms.com/submit";

  var REQUEST_TIMEOUT_MS = 30000;
  var SLOW_NOTICE_MS = 6000;

  var form = document.getElementById("contact-form");
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll(".contact-step"));
  var bars = Array.prototype.slice.call(form.querySelectorAll(".contact-progress span"));
  var countEl = document.getElementById("contact-step-count");
  var live = document.getElementById("contact-live");
  var summaryEl = document.getElementById("contact-summary");
  var emailInput = document.getElementById("contact-email");
  var sendBtn = document.getElementById("contact-send");
  var errorEl = document.getElementById("contact-error");
  var honeypot = document.getElementById("contact-company");
  var doneEl = document.getElementById("contact-done");
  var doneIcon = document.getElementById("contact-done-icon");
  var doneTitle = document.getElementById("contact-done-title");
  var doneText = document.getElementById("contact-done-text");
  var resumeLink = document.getElementById("contact-resume");

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var ICONS = { Recruiter: "\uD83E\uDDD1\u200D\uD83D\uDCBC", Stalker: "\uD83D\uDD75\uFE0F", Hire: "\uD83D\uDCBC", "Just connect": "\uD83E\uDD1D" };
  var REPLIES = {
    "Recruiter|Hire": "Thanks! I'll get back to you at {email}. My resume is right here if you want it now.",
    "Recruiter|Just connect": "Thanks for reaching out. I'll connect with you at {email}.",
    "Stalker|Hire": "A stalker who's hiring? Respect. I'll reply at {email}.",
    "Stalker|Just connect": "Stalking, officially upgraded to networking. I'll say hi at {email}."
  };

  var answers = { who: "", intent: "" };
  var current = 1;
  var sending = false;
  var advanceTimer = null;

  function questionText(step) {
    var q = step.querySelector(".contact-question");
    return q ? q.textContent.replace(/^\s*>\s*/, "").trim() : "";
  }

  function setProgress(n, complete) {
    bars.forEach(function (bar, i) {
      bar.classList.toggle("is-on", complete || i < n);
      bar.classList.toggle("is-done", !!complete);
    });
  }

  function renderSummary() {
    summaryEl.textContent = "";
    [answers.who, answers.intent].forEach(function (value) {
      if (!value) return;
      var chip = document.createElement("span");
      chip.textContent = (ICONS[value] ? ICONS[value] + " " : "") + value;
      summaryEl.appendChild(chip);
    });
  }

  function showStep(n, moveFocus) {
    current = n;
    steps.forEach(function (step) {
      step.hidden = Number(step.getAttribute("data-step")) !== n;
    });
    doneEl.hidden = true;
    countEl.hidden = false;
    countEl.textContent = "Step " + n + " of 3";
    setProgress(n, false);
    form.classList.remove("is-complete");

    var step = steps[n - 1];
    if (n === 3) {
      renderSummary();
      emailInput.placeholder = answers.who === "Recruiter" ? "you@company.com" : "you@example.com";
    }
    live.textContent = "Step " + n + " of 3. " + questionText(step);

    if (moveFocus) {
      var target = n === 3
        ? emailInput
        : step.querySelector('.choice[aria-pressed="true"]') || step.querySelector(".choice");
      if (target) target.focus();
    }
  }

  function clearError() {
    errorEl.textContent = "";
    emailInput.removeAttribute("aria-invalid");
  }

  function showError(text, mailtoHref, linkText) {
    errorEl.textContent = text;
    if (mailtoHref) {
      errorEl.appendChild(document.createTextNode(" "));
      var a = document.createElement("a");
      a.href = mailtoHref;
      a.textContent = linkText || "Email me directly";
      errorEl.appendChild(a);
      errorEl.appendChild(document.createTextNode(" (your answers are pre-filled)."));
    }
  }

  function setSending(on) {
    sending = on;
    sendBtn.disabled = on;
    sendBtn.classList.toggle("is-sending", on);
    sendBtn.querySelector(".send-label").textContent = on ? "Sending" : "Send";
    form.setAttribute("aria-busy", on ? "true" : "false");
  }

  function subjectLine() {
    return (ICONS[answers.who] || "") + " " + answers.who +
      (answers.intent === "Hire" ? " wants to hire you" : " wants to connect") + " (portfolio)";
  }

  function mailtoFallback(email) {
    var body = "Who are you? " + answers.who + "\nHire or just connect? " + answers.intent + "\nMy email: " + email + "\n";
    return "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subjectLine()) + "&body=" + encodeURIComponent(body);
  }

  function showDone(kind, email) {
    steps.forEach(function (step) { step.hidden = true; });
    countEl.hidden = true;
    form.classList.add("is-complete");
    doneText.textContent = "";

    {
      setProgress(3, true);
      doneIcon.textContent = "\u2713";
      doneIcon.classList.remove("is-warn");
      doneTitle.textContent = "Sent successfully!";
      var template = REPLIES[answers.who + "|" + answers.intent] || "Thanks! I'll reply at {email}.";
      var parts = template.split("{email}");
      doneText.appendChild(document.createTextNode(parts[0]));
      var strong = document.createElement("strong");
      strong.textContent = email;
      doneText.appendChild(strong);
      doneText.appendChild(document.createTextNode(parts[1] || ""));
      resumeLink.hidden = !(answers.who === "Recruiter" && answers.intent === "Hire");
    }

    doneEl.hidden = false;
    live.textContent = doneTitle.textContent + " " + doneText.textContent;
    doneEl.focus({ preventScroll: true });
    var card = form.closest(".contact-card") || form;
    if (window.lenis) window.lenis.scrollTo(card, { offset: -120, duration: 0.8 });
    else card.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast("Message sent successfully");
  }

  // Small confirmation pill at the bottom of the screen, gone after 4 s.
  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById("contact-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "contact-toast";
      toast.className = "contact-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.innerHTML = '<span class="contact-toast-icon" aria-hidden="true">\u2713</span>';
    toast.appendChild(document.createTextNode(message));
    toast.classList.remove("is-visible");
    void toast.offsetWidth; // restart the animation
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-visible"); }, 4000);
  }

  function reset() {
    answers = { who: "", intent: "" };
    form.querySelectorAll(".choice").forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
    emailInput.value = "";
    clearError();
    showStep(1, true);
  }

  function sendViaWeb3Forms(email) {
    if (!WEB3FORMS_KEY) return Promise.reject(new Error("Web3Forms access key not set"));
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, REQUEST_TIMEOUT_MS);
    return fetch(CONTACT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: subjectLine(),
        from_name: "Portfolio contact form",
        replyto: email,
        "Who are you?": answers.who,
        "Hire or just connect?": answers.intent,
        "Their email": email,
        "Sent from": window.location.href,
        botcheck: ""
      }),
      signal: controller ? controller.signal : undefined
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          clearTimeout(timer);
          if (res.ok && data.success === true) return "sent";
          throw new Error((data.body && data.body.message) || data.message || "Request failed");
        });
      }, function (err) {
        clearTimeout(timer);
        throw err;
      });
  }

  function send(email) {
    setSending(true);
    var slowTimer = setTimeout(function () {
      if (sending) errorEl.textContent = "Still sending, hang on\u2026";
    }, SLOW_NOTICE_MS);

    sendViaWeb3Forms(email)
      .then(function (kind) {
        clearError();
        showDone(kind, email);
      })
      .catch(function (err) {
        showError("Couldn't send that right now.", mailtoFallback(email));
      })
      .then(function () {
        clearTimeout(slowTimer);
        setSending(false);
      });
  }

  form.addEventListener("click", function (e) {
    var choice = e.target.closest(".choice");
    if (choice) {
      var field = choice.getAttribute("data-field");
      answers[field] = choice.getAttribute("data-value");
      choice.parentNode.querySelectorAll(".choice").forEach(function (c) {
        c.setAttribute("aria-pressed", String(c === choice));
      });
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(function () {
        showStep(field === "who" ? 2 : 3, true);
      }, 260);
      return;
    }
    if (e.target.closest("[data-back]")) {
      clearTimeout(advanceTimer);
      showStep(Math.max(1, current - 1), true);
      return;
    }
    if (e.target.closest("#contact-again")) {
      reset();
    }
  });

  emailInput.addEventListener("input", function () {
    if (errorEl.textContent) clearError();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending || current !== 3) return;

    if (!answers.who || !answers.intent) {
      showStep(answers.who ? 2 : 1, true);
      return;
    }

    var email = emailInput.value.trim();
    if (!EMAIL_RE.test(email)) {
      showError("That email looks off. Mind checking it?");
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.focus();
      return;
    }
    clearError();

    // Bots fill hidden fields; people never see this one. Pretend it worked.
    if (honeypot && honeypot.value) {
      showDone("sent", email);
      return;
    }

    send(email);
  });
})();
