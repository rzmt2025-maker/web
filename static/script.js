/**
 * RZMT Website Interactive Behaviors
 * Multi-Page SPA Navigation & Left/Right Combine Transitions
 */

(function() {
  'use strict';

  // 1. Multi-Page Navigation Router
  var pages = document.querySelectorAll(".site-page");
  var desktopNavLinks = document.querySelectorAll(".header-center-nav a");
  var mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
  var footerNavLinks = document.querySelectorAll(".footer-nav a");
  var animObserver = null;

  function setActiveNav(target) {
    desktopNavLinks.forEach(function(a) {
      var navTarget = a.getAttribute("data-nav") || a.getAttribute("href").replace(/^#/, "");
      a.classList.toggle("active", navTarget === target);
    });

    mobileNavLinks.forEach(function(a) {
      var navTarget = a.getAttribute("data-nav") || a.getAttribute("href").replace(/^#/, "");
      a.classList.toggle("active", navTarget === target);
    });

    footerNavLinks.forEach(function(a) {
      var navTarget = a.getAttribute("data-nav") || a.getAttribute("href").replace(/^#/, "");
      a.classList.toggle("active", navTarget === target);
    });
  }

  function initScrollObserver() {
    var allAnimated = document.querySelectorAll(
      ".reveal-on-scroll, .reveal-from-left, .reveal-from-right, .reveal-up, .reveal-words, .cap-feature-card, .caps-closing-card, .step-card"
    );

    if ("IntersectionObserver" in window) {
      if (animObserver) {
        animObserver.disconnect();
      }
      animObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            entry.target.classList.remove("scrolled-out");
          } else {
            // Re-arm when scrolled well outside of viewport so user can re-experience the left-right integration
            var rect = entry.boundingClientRect;
            var vh = window.innerHeight || document.documentElement.clientHeight;
            if (rect.top > vh + 60 || rect.bottom < -180) {
              entry.target.classList.remove("revealed");
            }
          }
        });
      }, {
        threshold: 0.10,
        rootMargin: "0px 0px -40px 0px"
      });

      allAnimated.forEach(function(el) {
        animObserver.observe(el);
      });
    } else {
      allAnimated.forEach(function(el) {
        el.classList.add("revealed");
      });
    }
  }

  function triggerPageAnimations(activePage) {
    if (!activePage) return;
    var animElements = activePage.querySelectorAll(
      ".reveal-on-scroll, .reveal-from-left, .reveal-from-right, .reveal-up, .reveal-words, .cap-feature-card, .caps-closing-card, .step-card"
    );
    var vh = window.innerHeight || document.documentElement.clientHeight;

    animElements.forEach(function(el) {
      var rect = el.getBoundingClientRect();
      // Only reveal elements already in the top viewport area
      if (rect.top < vh * 0.85 && rect.bottom > 0) {
        setTimeout(function() {
          el.classList.add("revealed");
        }, 50);
      } else {
        // Below the fold: remove revealed so IntersectionObserver triggers on scroll down!
        el.classList.remove("revealed");
      }
    });

    // Re-bind observer to ensure new/fresh observation
    initScrollObserver();
  }

  function navigateTo(hash) {
    if (!hash || hash === "#") {
      hash = "#home";
    }
    var route = hash.replace(/^#/, "");
    var targetPage = document.getElementById("page-" + route);

    if (!targetPage) {
      route = "home";
      targetPage = document.getElementById("page-home");
    }

    // Toggle pages
    pages.forEach(function(page) {
      if (page.id === "page-" + route) {
        page.classList.add("active");
        triggerPageAnimations(page);
      } else {
        page.classList.remove("active");
      }
    });

    // Update active nav indicators (respecting open career slide panel)
    var isCareerOpen = careerPanel && careerPanel.classList.contains("open");
    setActiveNav(isCareerOpen ? "careers" : route);

    // Set body data-route
    document.body.setAttribute("data-route", route);

    // Scroll cleanly to top of newly opened page
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // 0. Premium Logo Splash Preloader
  var splash = document.getElementById("splash-loader");
  if (splash) {
    document.body.style.overflow = "hidden";
    var splashDismissed = false;

    var dismissSplash = function() {
      if (splashDismissed) return;
      splashDismissed = true;
      splash.classList.add("loaded");
      document.body.style.overflow = "";
      var curHash = window.location.hash || "#home";
      navigateTo(curHash);
      setTimeout(function() {
        if (splash && splash.parentNode) {
          splash.parentNode.removeChild(splash);
        }
      }, 900);
    };

    var pageReady = false;
    var timerDone = false;

    var tryDismiss = function() {
      if (pageReady && timerDone) dismissSplash();
    };

    setTimeout(function() {
      timerDone = true;
      tryDismiss();
    }, 3000);

    if (document.readyState === "complete") {
      pageReady = true;
      tryDismiss();
    } else {
      window.addEventListener("load", function() {
        pageReady = true;
        tryDismiss();
      }, { once: true });
    }

    setTimeout(function() {
      pageReady = true;
      timerDone = true;
      tryDismiss();
    }, 6000);

    splash.addEventListener("click", dismissSplash);
  }

  window.addEventListener("hashchange", function() {
    navigateTo(window.location.hash);
  });

  document.addEventListener("click", function(e) {
    var anchor = e.target.closest("a[href^='#']");
    if (!anchor) return;

    if (anchor.dataset && anchor.dataset.action === "open-careers") {
      e.preventDefault();
      var drawer = document.getElementById("mobile-drawer");
      var menuBtnEl = document.getElementById("menu-btn");
      if (drawer)    { drawer.classList.remove("open"); }
      if (menuBtnEl) { menuBtnEl.setAttribute("aria-expanded", "false"); }
      setActiveNav("careers");
      navigateTo("#contact");
      window.location.hash = "#contact";
      setTimeout(openCareerPanel, 350);
      return;
    }

    var hash = anchor.getAttribute("href");
    if (hash && hash !== "#") {
      if (hash === "#privacy" || hash === "#terms") return;
      if (document.getElementById("page-" + hash.replace(/^#/, ""))) {
        e.preventDefault();
        window.location.hash = hash;
        navigateTo(hash);
      }
    }
  });

  // Initial Route Load
  var bodyInitialPage = document.body.getAttribute("data-initial-page");
  var initialRoute = window.location.hash || (bodyInitialPage ? "#" + bodyInitialPage : "#home");
  navigateTo(initialRoute);

  // 2. Mobile Nav Drawer Toggle
  var menuBtn = document.getElementById("menu-btn");
  var mobileDrawer = document.getElementById("mobile-drawer");
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener("click", function() {
      var isOpen = mobileDrawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    document.querySelectorAll(".mobile-nav-link").forEach(function(link) {
      link.addEventListener("click", function() {
        mobileDrawer.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Header Shadow on Scroll
  var siteHeader = document.getElementById("site-header");
  function handleScroll() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 15);
    }
  }
  window.addEventListener("scroll", handleScroll, { passive: true });

  // 4. Initial Scroll Observer
  initScrollObserver();

  // =========================================================
  // 5. CONTACT FORM — Submit to Flask backend
  // =========================================================
  var enquiryForm  = document.getElementById("enquiry-form");
  var statusEl     = document.getElementById("enquiry-status");
  var submitBtn    = document.getElementById("btn-get-started");
  var btnText      = document.getElementById("btn-get-started-text");

  var FLASK_ENDPOINT = "/submit-contact";

  function setButtonLoading(loading) {
    if (!submitBtn) return;
    submitBtn.setAttribute("data-loading", loading ? "true" : "false");
    submitBtn.disabled = loading;
    if (btnText) btnText.textContent = loading ? "Sending…" : "Send Message";
  }

  function showStatus(msg, type) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    statusEl.className = "form-status " + (type || "");
  }

  function showSuccess() {
    var form = document.getElementById("enquiry-form");
    var successEl = document.getElementById("form-success");
    if (form) form.style.display = "none";
    if (successEl) successEl.classList.add("visible");
  }

  function getFormData() {
    var name      = ((document.getElementById("f-name")      || {}).value || "").trim();
    var email     = ((document.getElementById("f-email")     || {}).value || "").trim();
    var company   = ((document.getElementById("f-company")   || {}).value || "").trim();
    var topic     = ((document.getElementById("f-topic")     || {}).value || "").trim();
    var message   = ((document.getElementById("f-challenge") || {}).value || "").trim();
    return { name: name, email: email, company: company, topic: topic, message: message };
  }

  function validateForm(data) {
    if (!data.name || !data.email || !data.message) {
      showStatus("Please fill in your Name, Email and Message.", "error");
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(data.email)) {
      showStatus("Please enter a valid email address.", "error");
      return false;
    }
    return true;
  }

  if (enquiryForm) {
    enquiryForm.addEventListener("submit", function(e) {
      e.preventDefault();
      var data = getFormData();
      if (!validateForm(data)) return;

      setButtonLoading(true);
      showStatus("", "");

      fetch(FLASK_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      })
      .then(function(res) {
        return res.json().then(function(json) {
          return { ok: res.ok, json: json };
        });
      })
      .then(function(result) {
        setButtonLoading(false);
        if (result.ok && result.json.ok) {
          showSuccess();
        } else {
          showStatus(result.json.error || "Something went wrong. Please try again.", "error");
        }
      })
      .catch(function(err) {
        setButtonLoading(false);
        showStatus("Could not reach the server. Please ensure the app is running or contact us directly at teams@rzmt.co.in", "error");
        console.error("Submit error:", err);
      });
    });
  }

  // "Send Another Enquiry" → reset form
  document.addEventListener("click", function(e) {
    if (e.target && e.target.id === "btn-send-another") {
      var form = document.getElementById("enquiry-form");
      var successEl = document.getElementById("form-success");
      if (form) { form.reset(); form.style.display = ""; }
      if (successEl) successEl.classList.remove("visible");
      var st = document.getElementById("enquiry-status");
      if (st) { st.textContent = ""; st.className = "form-status"; }
    }
  });

  // "Job Opening" dropdown → auto-open career panel
  var topicSelect = document.getElementById("f-topic");
  if (topicSelect) {
    topicSelect.addEventListener("change", function() {
      if (this.value === "Job Opening") {
        openCareerPanel();
      }
    });
  }

    // 6. CAREER SLIDE PANEL & APPLICANT MANAGEMENT SYSTEM
  var careerPanel           = document.getElementById("careerPanel");
  var careerBackdrop        = document.getElementById("careerBackdrop");
  var careerClose           = document.getElementById("careerPanelClose");
  var careerInfoBtn         = document.getElementById("btn-career-info");

  var applicationPanel      = document.getElementById("applicationPanel");
  var applicationPanelClose = document.getElementById("applicationPanelClose");
  var btnBackToOpenings     = document.getElementById("btnBackToOpenings");

  var candidateAuthModal    = document.getElementById("candidateAuthModal");
  var btnCloseAuthModal     = document.getElementById("btnCloseAuthModal");
  var btnOpenCandidateAuth  = document.getElementById("btnOpenCandidateAuth");
  var tabAuthSignIn         = document.getElementById("tabAuthSignIn");
  var tabAuthRegister       = document.getElementById("tabAuthRegister");
  var formCandidateSignIn   = document.getElementById("formCandidateSignIn");
  var formCandidateRegister = document.getElementById("formCandidateRegister");
  var authAlertError        = document.getElementById("authAlertError");

  var candidateGuestRow     = document.getElementById("candidateGuestRow");
  var candidateActiveRow    = document.getElementById("candidateActiveRow");
  var careerSubnavTabs      = document.getElementById("careerSubnavTabs");
  var candidateNameBadge    = document.getElementById("candidateNameBadge");
  var candidateEmailBadge   = document.getElementById("candidateEmailBadge");
  var candidateAvatarInit   = document.getElementById("candidateAvatarInitials");
  var btnCandidateLogout    = document.getElementById("btnCandidateLogout");

  var tabOpeningsBtn        = document.getElementById("tabOpeningsBtn");
  var tabMyAppsBtn          = document.getElementById("tabMyAppsBtn");
  var careerViewOpenings    = document.getElementById("careerViewOpenings");
  var careerViewMyApps      = document.getElementById("careerViewMyApps");
  var openingsListCont      = document.getElementById("openingsListContainer");
  var myAppsListCont        = document.getElementById("myAppsListContainer");
  var panelOpeningsCount    = document.getElementById("panelOpeningsCount");
  var panelMyAppsCount      = document.getElementById("panelMyAppsCount");

  var candidateState = {
    isLoggedIn: false,
    user: null,
    openings: [],
    myApplications: [],
    pendingOpening: null
  };

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function openCareerPanel() {
    if (!careerPanel) return;
    careerPanel.classList.add("open");
    if (careerBackdrop) careerBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
    setActiveNav("careers");
    careerPanel.focus && careerPanel.focus();
    loadOpenings();
    checkCandidateAuth();
  }

  function closeCareerPanel() {
    if (!careerPanel) return;
    careerPanel.classList.remove("open");
    closeApplicationPanel();
    closeCandidateAuthModal();
    if (careerBackdrop) careerBackdrop.classList.remove("open");
    document.body.style.overflow = "";
    setActiveNav("contact");
  }

  function openApplicationPanel(op) {
    if (!applicationPanel) return;
    document.getElementById("appOpeningId").value = op.id;
    document.getElementById("appTargetJobTitle").textContent = op.title;
    document.getElementById("appTargetJobDept").textContent = (op.department || "") + (op.location ? " · " + op.location : "");
    
    // Automatically fill required user details (from user state or local storage cache)
    var userName = "";
    var userEmail = "";
    var userPhone = "";

    if (candidateState.user) {
      userName = candidateState.user.name || "";
      userEmail = candidateState.user.email || "";
      userPhone = candidateState.user.phone || "";
    } else {
      try {
        var cached = JSON.parse(localStorage.getItem("rzmt_applicant_details") || "{}");
        userName = cached.name || "";
        userEmail = cached.email || "";
        userPhone = cached.phone || "";
      } catch (e) {}
    }

    if (userName) document.getElementById("appCandidateName").value = userName;
    if (userEmail) document.getElementById("appCandidateEmail").value = userEmail;
    if (userPhone) document.getElementById("appCandidatePhone").value = userPhone;
    
    var errBox = document.getElementById("applicationErrorAlert");
    if (errBox) errBox.style.display = "none";

    // Close careers panel so only application panel is open from the left
    if (careerPanel) careerPanel.classList.remove("open");

    applicationPanel.classList.add("open");
    if (careerBackdrop) careerBackdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeApplicationPanel() {
    if (!applicationPanel) return;
    applicationPanel.classList.remove("open");
  }

  function openCandidateAuthModal(promptMsg) {
    if (!candidateAuthModal) return;
    // Directly go to sign in view
    if (formCandidateSignIn) formCandidateSignIn.style.display = "block";
    if (formCandidateRegister) formCandidateRegister.style.display = "none";
    var h = document.getElementById("authModalHeading");
    if (h) h.textContent = "Candidate Sign In";

    if (authAlertError) {
      if (promptMsg) {
        authAlertError.textContent = promptMsg;
        authAlertError.style.display = "block";
        authAlertError.style.background = "#EFF6FF";
        authAlertError.style.color = "#2563EB";
        authAlertError.style.borderColor = "#DBEAFE";
      } else {
        authAlertError.style.display = "none";
      }
    }
    candidateAuthModal.classList.add("open");
  }

  function closeCandidateAuthModal() {
    if (!candidateAuthModal) return;
    candidateAuthModal.classList.remove("open");
  }

  // --- API Integrations ---

  var candidateLiveTimer = null;
  function startCandidateLiveTracking() {
    stopCandidateLiveTracking();
    candidateLiveTimer = setInterval(function() {
      if (candidateState.isLoggedIn && document.visibilityState !== "hidden") {
        loadCandidateApplications();
      }
    }, 10000);
  }

  function stopCandidateLiveTracking() {
    if (candidateLiveTimer) {
      clearInterval(candidateLiveTimer);
      candidateLiveTimer = null;
    }
  }

  async function checkCandidateAuth() {
    try {
      var res = await fetch("/api/candidate/me");
      var data = await res.json();
      if (data.ok && data.logged_in) {
        candidateState.isLoggedIn = true;
        candidateState.user = data.candidate;
        renderCandidateBar();
        loadCandidateApplications();
        startCandidateLiveTracking();
      } else {
        candidateState.isLoggedIn = false;
        candidateState.user = null;
        stopCandidateLiveTracking();
        renderCandidateBar();
      }
    } catch (err) {
      console.warn("Candidate auth check error", err);
    }
  }

  function renderCandidateBar() {
    if (candidateState.isLoggedIn && candidateState.user) {
      if (candidateGuestRow) candidateGuestRow.style.display = "none";
      if (candidateActiveRow) candidateActiveRow.style.display = "flex";
      if (careerSubnavTabs) careerSubnavTabs.style.display = "flex";

      if (candidateNameBadge) candidateNameBadge.textContent = candidateState.user.name;
      if (candidateEmailBadge) candidateEmailBadge.textContent = candidateState.user.email;
      if (candidateAvatarInit) {
        var initial = (candidateState.user.name || "U").charAt(0).toUpperCase();
        candidateAvatarInit.textContent = initial;
      }
    } else {
      if (candidateGuestRow) candidateGuestRow.style.display = "flex";
      if (candidateActiveRow) candidateActiveRow.style.display = "none";
      if (careerSubnavTabs) careerSubnavTabs.style.display = "none";
    }
  }

  async function loadOpenings() {
    try {
      var res = await fetch("/api/openings");
      var data = await res.json();
      if (data.ok) {
        candidateState.openings = data.openings || [];
        renderOpenings();
      }
    } catch (err) {
      console.error("Failed to load openings", err);
      if (openingsListCont) {
        openingsListCont.innerHTML = '<p class="career-panel-empty">Failed to load openings. Please try again.</p>';
      }
    }
  }

  function renderOpenings() {
    if (!openingsListCont) return;
    var ops = candidateState.openings;
    if (panelOpeningsCount) panelOpeningsCount.textContent = ops.length;

    if (!ops.length) {
      openingsListCont.innerHTML = '<p class="career-panel-empty">No openings are currently listed. Check back soon or reach out directly.</p>';
      return;
    }

    openingsListCont.innerHTML = ops.map(function(op) {
      return (
        '<div class="career-opening-card">' +
          '<div class="career-opening-header">' +
            '<h4 class="career-opening-title">' + escapeHtml(op.title) + '</h4>' +
            '<div class="career-tags-wrap">' +
              '<span class="career-tag career-tag-highlight">' + escapeHtml(op.department) + '</span>' +
              '<span class="career-tag">' + escapeHtml(op.location) + '</span>' +
              '<span class="career-tag">' + escapeHtml(op.job_type) + '</span>' +
              (op.experience ? '<span class="career-tag">' + escapeHtml(op.experience) + '</span>' : '') +
            '</div>' +
          '</div>' +
          '<p class="career-opening-desc">' + escapeHtml(op.description) + '</p>' +
          (op.requirements ? '<div class="career-opening-reqs"><strong>Key Requirements:</strong> ' + escapeHtml(op.requirements) + '</div>' : '') +
          '<div class="career-opening-footer">' +
            '<button type="button" class="btn-apply-job" data-id="' + op.id + '">' +
              '<span>Apply Now</span>' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    // Wire up Apply buttons (directly opens application form from the left panel)
    openingsListCont.querySelectorAll(".btn-apply-job").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var opId = btn.getAttribute("data-id");
        var op = candidateState.openings.find(function(o) { return String(o.id) === String(opId); });
        if (!op) return;

        openApplicationPanel(op);
      });
    });
  }

  async function loadCandidateApplications() {
    if (!candidateState.isLoggedIn) return;
    try {
      var res = await fetch("/api/candidate/my-applications");
      var data = await res.json();
      if (data.ok) {
        candidateState.myApplications = data.applications || [];
        renderCandidateApplications();
      }
    } catch (err) {
      console.warn("Failed loading candidate applications", err);
    }
  }

  function renderCandidateApplications() {
    if (!myAppsListCont) return;
    var apps = candidateState.myApplications;
    if (panelMyAppsCount) panelMyAppsCount.textContent = apps.length;

    if (!apps.length) {
      myAppsListCont.innerHTML = '<p class="career-panel-empty">You haven\'t submitted any applications yet. View our open roles above to apply.</p>';
      return;
    }

    myAppsListCont.innerHTML = apps.map(function(app) {
      var pillClass = "status-badge-submitted";
      var step1Done = true, step2Done = false, step3Done = false, step4Done = false;
      var step2Active = false, step3Active = false, step4Active = false;

      if (app.status === "Under Review") {
        pillClass = "status-badge-review";
        step2Active = true;
      } else if (app.status === "Shortlisted") {
        pillClass = "status-badge-shortlisted";
        step2Done = true;
        step3Active = true;
      } else if (app.status === "Interview Scheduled") {
        pillClass = "status-badge-interview";
        step2Done = true;
        step3Done = true;
        step4Active = true;
      } else if (app.status === "Offer Extended") {
        pillClass = "status-badge-offer";
        step2Done = true;
        step3Done = true;
        step4Done = true;
      } else if (app.status === "Rejected") {
        pillClass = "status-badge-rejected";
      }

      var dateStr = new Date(app.created_at).toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric"
      });

      return (
        '<div class="candidate-app-item">' +
          '<div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">' +
            '<div>' +
              '<h5 class="candidate-app-title">' + escapeHtml(app.opening_title) + '</h5>' +
              '<div class="candidate-app-meta">Applied on ' + dateStr + (app.department ? ' · ' + escapeHtml(app.department) : '') + '</div>' +
              (app.resume_url ? '<div style="margin-top:6px;"><a href="' + escapeHtml(app.resume_url) + '" target="_blank" rel="noopener noreferrer" style="font-size:12px; color:#2563EB; font-weight:600; text-decoration:none; display:inline-flex; align-items:center; gap:4px;">📄 View Attached Resume ↗</a></div>' : '') +
            '</div>' +
            '<span class="candidate-status-badge ' + pillClass + '">' + escapeHtml(app.status) + '</span>' +
          '</div>' +
          '<div class="candidate-tracker-steps">' +
            '<div class="step-node ' + (step1Done ? 'done' : '') + '">' +
              '<div class="step-dot">' + (step1Done ? '✓' : '1') + '</div>' +
              '<span class="step-label">Submitted</span>' +
            '</div>' +
            '<div class="step-node ' + (step2Done ? 'done' : (step2Active ? 'active' : '')) + '">' +
              '<div class="step-dot">' + (step2Done ? '✓' : '2') + '</div>' +
              '<span class="step-label">Review</span>' +
            '</div>' +
            '<div class="step-node ' + (step3Done ? 'done' : (step3Active ? 'active' : '')) + '">' +
              '<div class="step-dot">' + (step3Done ? '✓' : '3') + '</div>' +
              '<span class="step-label">Interview</span>' +
            '</div>' +
            '<div class="step-node ' + (step4Done ? 'done' : (step4Active ? 'active' : '')) + '">' +
              '<div class="step-dot">' + (step4Done ? '✓' : '4') + '</div>' +
              '<span class="step-label">Decision</span>' +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  // Subnav tab listeners
  if (tabOpeningsBtn) {
    tabOpeningsBtn.addEventListener("click", function() {
      tabOpeningsBtn.classList.add("active");
      if (tabMyAppsBtn) tabMyAppsBtn.classList.remove("active");
      if (careerViewOpenings) careerViewOpenings.style.display = "block";
      if (careerViewMyApps) careerViewMyApps.style.display = "none";
    });
  }

  if (tabMyAppsBtn) {
    tabMyAppsBtn.addEventListener("click", function() {
      tabMyAppsBtn.classList.add("active");
      if (tabOpeningsBtn) tabOpeningsBtn.classList.remove("active");
      if (careerViewOpenings) careerViewOpenings.style.display = "none";
      if (careerViewMyApps) careerViewMyApps.style.display = "block";
      loadCandidateApplications();
    });
  }

  // Candidate logout
  if (btnCandidateLogout) {
    btnCandidateLogout.addEventListener("click", async function() {
      await fetch("/api/candidate/logout", { method: "POST" });
      stopCandidateLiveTracking();
      candidateState.isLoggedIn = false;
      candidateState.user = null;
      renderCandidateBar();
      if (tabOpeningsBtn) tabOpeningsBtn.click();
    });
  }

  // Auth Modal switch via hover links
  var linkToRegister = document.getElementById("linkToRegister");
  if (linkToRegister) {
    linkToRegister.addEventListener("click", function(e) {
      e.preventDefault();
      if (formCandidateSignIn) formCandidateSignIn.style.display = "none";
      if (formCandidateRegister) formCandidateRegister.style.display = "block";
      var h = document.getElementById("authModalHeading");
      if (h) h.textContent = "Candidate Registration";
      if (authAlertError) authAlertError.style.display = "none";
    });
  }

  var linkToSignIn = document.getElementById("linkToSignIn");
  if (linkToSignIn) {
    linkToSignIn.addEventListener("click", function(e) {
      e.preventDefault();
      if (formCandidateRegister) formCandidateRegister.style.display = "none";
      if (formCandidateSignIn) formCandidateSignIn.style.display = "block";
      var h = document.getElementById("authModalHeading");
      if (h) h.textContent = "Candidate Sign In";
      if (authAlertError) authAlertError.style.display = "none";
    });
  }

  // Open / Close Auth Modal
  if (btnOpenCandidateAuth) {
    btnOpenCandidateAuth.addEventListener("click", function() {
      openCandidateAuthModal();
    });
  }
  if (btnCloseAuthModal) {
    btnCloseAuthModal.addEventListener("click", closeCandidateAuthModal);
  }

  // Submit Sign In
  if (formCandidateSignIn) {
    formCandidateSignIn.addEventListener("submit", async function(e) {
      e.preventDefault();
      var email = document.getElementById("txtSignInEmail").value.trim();
      var password = document.getElementById("txtSignInPassword").value.trim();

      try {
        var res = await fetch("/api/candidate/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email, password: password })
        });
        var data = await res.json();
        if (data.ok) {
          candidateState.isLoggedIn = true;
          candidateState.user = data.candidate;
          renderCandidateBar();
          loadCandidateApplications();
          startCandidateLiveTracking();
          closeCandidateAuthModal();

          if (candidateState.pendingOpening) {
            var targetOp = candidateState.pendingOpening;
            candidateState.pendingOpening = null;
            openApplicationPanel(targetOp);
          } else {
            // If user has applied previously, switch directly to their status
            setTimeout(function() {
              if (candidateState.myApplications && candidateState.myApplications.length && tabMyAppsBtn) {
                tabMyAppsBtn.click();
              }
            }, 300);
          }
        } else {
          if (authAlertError) {
            authAlertError.textContent = data.error || "Login failed.";
            authAlertError.style.display = "block";
            authAlertError.style.background = "#FEF2F2";
            authAlertError.style.color = "#EF4444";
            authAlertError.style.borderColor = "#FECACA";
          }
        }
      } catch (err) {
        if (authAlertError) {
          authAlertError.textContent = "Server error. Please try again.";
          authAlertError.style.display = "block";
        }
      }
    });
  }

  // Submit Register
  if (formCandidateRegister) {
    formCandidateRegister.addEventListener("submit", async function(e) {
      e.preventDefault();
      var name = document.getElementById("txtRegName").value.trim();
      var email = document.getElementById("txtRegEmail").value.trim();
      var phone = document.getElementById("txtRegPhone").value.trim();
      var password = document.getElementById("txtRegPassword").value.trim();

      try {
        var res = await fetch("/api/candidate/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name, email: email, phone: phone, password: password })
        });
        var data = await res.json();
        if (data.ok) {
          candidateState.isLoggedIn = true;
          candidateState.user = data.candidate;
          renderCandidateBar();
          loadCandidateApplications();
          startCandidateLiveTracking();
          closeCandidateAuthModal();

          if (candidateState.pendingOpening) {
            var targetOp = candidateState.pendingOpening;
            candidateState.pendingOpening = null;
            openApplicationPanel(targetOp);
          }
        } else {
          if (authAlertError) {
            authAlertError.textContent = data.error || "Registration failed.";
            authAlertError.style.display = "block";
            authAlertError.style.background = "#FEF2F2";
            authAlertError.style.color = "#EF4444";
            authAlertError.style.borderColor = "#FECACA";
          }
        }
      } catch (err) {
        if (authAlertError) {
          authAlertError.textContent = "Server error during registration.";
          authAlertError.style.display = "block";
        }
      }
    });
  }

  // Resume File Selection Feedback
  var resumeInput = document.getElementById("appCandidateResume");
  var fileUploadName = document.getElementById("fileUploadName");
  var dropAreaResume = document.getElementById("dropAreaResume");

  if (resumeInput) {
    resumeInput.addEventListener("change", function() {
      if (resumeInput.files && resumeInput.files[0]) {
        var file = resumeInput.files[0];
        var sizeKb = Math.round(file.size / 1024);
        var sizeStr = sizeKb > 1024 ? (sizeKb / 1024).toFixed(1) + " MB" : sizeKb + " KB";
        if (fileUploadName) {
          fileUploadName.textContent = "✓ " + file.name + " (" + sizeStr + ")";
        }
        if (dropAreaResume) {
          dropAreaResume.classList.add("has-file");
        }
      } else {
        if (fileUploadName) {
          fileUploadName.textContent = "Upload Resume (PDF / DOC)";
        }
        if (dropAreaResume) {
          dropAreaResume.classList.remove("has-file");
        }
      }
    });
  }

  // Application Form Submit
  var candidateAppForm = document.getElementById("candidateApplicationForm");
  if (candidateAppForm) {
    candidateAppForm.addEventListener("submit", async function(e) {
      e.preventDefault();
      var errAlert = document.getElementById("applicationErrorAlert");
      if (errAlert) errAlert.style.display = "none";

      var openingId = document.getElementById("appOpeningId").value;
      var name = document.getElementById("appCandidateName").value.trim();
      var email = document.getElementById("appCandidateEmail").value.trim();
      var phone = document.getElementById("appCandidatePhone").value.trim();
      var exp = document.getElementById("appCandidateExp").value.trim();
      var portfolio = document.getElementById("appCandidatePortfolio").value.trim();
      var notes = document.getElementById("appCandidateNotes").value.trim();

      var resumeFile = resumeInput && resumeInput.files ? resumeInput.files[0] : null;
      if (!resumeFile) {
        if (errAlert) {
          errAlert.textContent = "Please attach your Resume / CV (PDF or DOC).";
          errAlert.style.display = "block";
        }
        return;
      }

      var submitBtn = document.getElementById("btnSubmitApplication");
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "<span>Submitting...</span>";
      }

      var formData = new FormData();
      formData.append("opening_id", openingId);
      formData.append("name", name);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("experience", exp);
      formData.append("portfolio", portfolio);
      formData.append("notes", notes);
      formData.append("resume", resumeFile);

      try {
        var res = await fetch("/api/candidate/apply", {
          method: "POST",
          body: formData
        });
        var data = await res.json();
        if (data.ok) {
          // Cache user details so they are auto-filled for future applications
          try {
            localStorage.setItem("rzmt_applicant_details", JSON.stringify({
              name: name,
              email: email,
              phone: phone
            }));
          } catch (e) {}

          if (data.candidate) {
            candidateState.isLoggedIn = true;
            candidateState.user = data.candidate;
            renderCandidateBar();
            loadCandidateApplications();
            startCandidateLiveTracking();
          }

          closeApplicationPanel();
          candidateAppForm.reset();
          if (fileUploadName) fileUploadName.textContent = "Upload Resume (PDF / DOC)";
          if (dropAreaResume) dropAreaResume.classList.remove("has-file");
          
          openCareerPanel();
          if (tabMyAppsBtn) tabMyAppsBtn.click();
          if (careerViewMyApps) {
            var existingNote = document.getElementById("careerInlineSuccess");
            if (existingNote) existingNote.remove();
            var note = document.createElement("div");
            note.id = "careerInlineSuccess";
            note.style.cssText = "background:#ECFDF5; color:#065F46; border:1px solid #A7F3D0; border-radius:8px; padding:10px 14px; font-size:13px; font-weight:600; margin-bottom:12px;";
            note.textContent = "Application submitted successfully. Confirmation email sent.";
            careerViewMyApps.insertBefore(note, careerViewMyApps.firstChild);
            setTimeout(function() { if (note && note.parentNode) note.remove(); }, 7000);
          }
        } else {
          if (errAlert) {
            errAlert.textContent = data.error || "Failed to submit application.";
            errAlert.style.display = "block";
          }
        }
      } catch (err) {
        if (errAlert) {
          errAlert.textContent = "Server error while submitting application.";
          errAlert.style.display = "block";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Submit</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
        }
      }
    });
  }

  // Panel triggers
  if (careerInfoBtn) {
    careerInfoBtn.addEventListener("click", function() {
      setActiveNav("careers");
      navigateTo("#contact");
      window.location.hash = "#contact";
      setTimeout(openCareerPanel, 300);
    });
  }

  if (careerClose) {
    careerClose.addEventListener("click", closeCareerPanel);
  }

  if (careerBackdrop) {
    careerBackdrop.addEventListener("click", function() {
      if (applicationPanel && applicationPanel.classList.contains("open")) {
        closeApplicationPanel();
      } else {
        closeCareerPanel();
      }
    });
  }

  if (applicationPanelClose) {
    applicationPanelClose.addEventListener("click", closeApplicationPanel);
  }

  if (btnBackToOpenings) {
    btnBackToOpenings.addEventListener("click", function() {
      closeApplicationPanel();
      openCareerPanel();
    });
  }

  // Check auth and openings on initial load
  checkCandidateAuth();
  loadOpenings();

  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
      if (candidateAuthModal && candidateAuthModal.classList.contains("open")) {
        closeCandidateAuthModal();
      } else if (applicationPanel && applicationPanel.classList.contains("open")) {
        closeApplicationPanel();
      } else if (careerPanel && careerPanel.classList.contains("open")) {
        closeCareerPanel();
      }
    }
  });


  // 7. ACCESSIBLE MODALS FOR PRIVACY & TERMS
  var privacyModal = document.getElementById("privacy-modal");
  var termsModal = document.getElementById("terms-modal");
  var openPrivacyBtn = document.getElementById("open-privacy-btn");
  var openTermsBtn = document.getElementById("open-terms-btn");
  var closePrivacyBtn = document.getElementById("close-privacy-btn");
  var closeTermsBtn = document.getElementById("close-terms-btn");

  function openModal(modal) {
    if (modal) {
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    }
  }

  function closeModal(modal) {
    if (modal) {
      modal.classList.remove("open");
      document.body.style.overflow = "";
    }
  }

  if (openPrivacyBtn) {
    openPrivacyBtn.addEventListener("click", function() { openModal(privacyModal); });
  }
  if (closePrivacyBtn) {
    closePrivacyBtn.addEventListener("click", function() { closeModal(privacyModal); });
  }

  if (openTermsBtn) {
    openTermsBtn.addEventListener("click", function() { openModal(termsModal); });
  }
  if (closeTermsBtn) {
    closeTermsBtn.addEventListener("click", function() { closeModal(termsModal); });
  }

  [privacyModal, termsModal].forEach(function(modal) {
    if (modal) {
      modal.addEventListener("click", function(e) {
        if (e.target === modal) {
          closeModal(modal);
        }
      });
    }
  });

  window.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
      closeModal(privacyModal);
      closeModal(termsModal);
    }
  });

  // 8. Step Cards Interactive Details Uncover
  var stepCards = document.querySelectorAll(".step-card");
  stepCards.forEach(function(card) {
    var btn = card.querySelector(".step-expand-btn");
    var hint = card.querySelector(".step-action-hint");

    function toggleDetails(e) {
      if (e) { e.stopPropagation(); }
      var isExpanded = card.classList.toggle("expanded");
      if (btn) {
        btn.setAttribute("aria-expanded", isExpanded ? "true" : "false");
      }
      if (hint) {
        hint.textContent = isExpanded ? "Hide details" : "Service details";
      }
    }

    if (btn) {
      btn.addEventListener("click", toggleDetails);
    }
    card.addEventListener("click", function(e) {
      if (e.target.closest("button") === btn) return;
      toggleDetails(e);
    });
  });

  // =========================================================
  // CAPABILITIES — SCROLL-DRIVEN PHOTO ALBUM (Our Work page)
  // =========================================================
  (function initCapsAlbum() {
    var wrapper = document.getElementById("capsAlbumWrapper");
    var stage   = document.getElementById("capsAlbumStage");
    var cards   = Array.prototype.slice.call(
      document.querySelectorAll(".caps-album-card")
    );
    var dots    = Array.prototype.slice.call(
      document.querySelectorAll(".caps-dot")
    );
    var scrollLabel = document.getElementById("capsScrollLabel");

    if (!wrapper || !cards.length) return;

    var TOTAL    = cards.length;
    var current  = -1;

    function showCard(idx) {
      idx = Math.max(0, Math.min(TOTAL - 1, idx));
      if (idx === current) return;
      current = idx;

      cards.forEach(function(card, i) {
        card.classList.remove("is-active", "is-prev");
        if (i < idx)      card.classList.add("is-prev");
        else if (i === idx) card.classList.add("is-active");
      });

      dots.forEach(function(dot, i) {
        dot.classList.toggle("is-active", i === idx);
      });

      if (scrollLabel) {
        scrollLabel.classList.toggle("hidden", idx === TOTAL - 1);
      }
    }

    function onScroll() {
      var rect       = wrapper.getBoundingClientRect();
      var wrapperH   = wrapper.offsetHeight;
      var viewH      = window.innerHeight;
      var scrolled   = -rect.top;
      var scrollable = wrapperH - viewH;
      var progress   = Math.max(0, Math.min(1, scrolled / scrollable));
      var idx = Math.min(TOTAL - 1, Math.floor(progress * TOTAL));
      showCard(idx);
    }

    dots.forEach(function(dot) {
      dot.addEventListener("click", function() {
        var idx = parseInt(this.getAttribute("data-idx"), 10);
        var wrapperH   = wrapper.offsetHeight;
        var viewH      = window.innerHeight;
        var scrollable = wrapperH - viewH;
        var targetProgress = idx / TOTAL + 0.01;
        var targetTop  = wrapper.offsetTop + targetProgress * scrollable;
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      });
    });

    var touchStartX = 0;
    var touchStartY = 0;

    if (stage) {
      stage.addEventListener("touchstart", function(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      stage.addEventListener("touchend", function(e) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
        var target = dx < 0
          ? Math.min(TOTAL - 1, current + 1)
          : Math.max(0, current - 1);
        if (target === current) return;
        var wrapperH   = wrapper.offsetHeight;
        var viewH      = window.innerHeight;
        var scrollable = wrapperH - viewH;
        var targetProgress = target / TOTAL + 0.01;
        var targetTop  = wrapper.offsetTop + targetProgress * scrollable;
        window.scrollTo({ top: targetTop, behavior: "smooth" });
      }, { passive: true });
    }

    showCard(0);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  // ── VISITOR TELEMETRY, REAL-TIME IP FETCH & ATTRACTION TRACKER ──
  (function initVisitorTracker() {
    try {
      var storageKey = "rzmt_vid";
      var vid = localStorage.getItem(storageKey);
      if (!vid) {
        vid = "vid_" + Math.random().toString(36).substring(2, 9) + "_" + Date.now().toString(36);
        localStorage.setItem(storageKey, vid);
      }

      var currentPath = window.location.pathname + (window.location.hash || "");
      var startTime = Date.now();
      var maxScrollPct = 0;
      var hasSentAttraction = false;

      // Function to post visit hit to backend
      function sendVisitHit(detectedIp, detectedLocation) {
        var payload = {
          visitor_id: vid,
          page: window.location.pathname + (window.location.hash || ""),
          referrer: document.referrer || "",
          screen_width: window.innerWidth || screen.width
        };
        if (detectedIp) payload.client_ip = detectedIp;
        if (detectedLocation) payload.location = detectedLocation;

        fetch("/api/telemetry/visit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }).catch(function() {});
      }

      // 1. Initial immediate visit hit
      sendVisitHit();

      // 2. Client-side public IP & Geolocation fetch
      (function fetchClientIp() {
        var cachedNet = sessionStorage.getItem("rzmt_client_net");
        if (cachedNet) {
          try {
            var parsed = JSON.parse(cachedNet);
            if (parsed && parsed.ip) {
              sendVisitHit(parsed.ip, parsed.location);
              return;
            }
          } catch(e) {}
        }

        // Fast IP lookup (timeout 4s to never block page performance)
        fetch("https://api64.ipify.org?format=json")
          .then(function(res) { return res.json(); })
          .then(function(data) {
            if (data && data.ip) {
              var clientIp = data.ip;
              // Secondary location lookup
              fetch("https://ipapi.co/" + clientIp + "/json/")
                .then(function(gr) { return gr.json(); })
                .then(function(gd) {
                  var parts = [];
                  if (gd.city) parts.push(gd.city);
                  if (gd.region) parts.push(gd.region);
                  if (gd.country_name || gd.country) parts.push(gd.country_name || gd.country);
                  if (gd.org) parts.push("(" + gd.org + ")");
                  var locStr = parts.join(", ");
                  sessionStorage.setItem("rzmt_client_net", JSON.stringify({ ip: clientIp, location: locStr }));
                  sendVisitHit(clientIp, locStr);
                })
                .catch(function() {
                  sessionStorage.setItem("rzmt_client_net", JSON.stringify({ ip: clientIp, location: "" }));
                  sendVisitHit(clientIp, "");
                });
            }
          })
          .catch(function() {});
      })();

      // 3. Track scroll depth
      function checkScroll() {
        var h = document.documentElement;
        var b = document.body;
        var st = h.scrollTop || b.scrollTop;
        var sh = h.scrollHeight || b.scrollHeight;
        var ch = h.clientHeight;
        if (sh > ch) {
          var pct = Math.round((st / (sh - ch)) * 100);
          if (pct > maxScrollPct) maxScrollPct = Math.min(100, pct);
          if (maxScrollPct >= 60 && !hasSentAttraction) {
            triggerAttraction("Deep page scroll (60%+)");
          }
        }
      }
      window.addEventListener("scroll", checkScroll, { passive: true });

      // 4. Track interactive attraction events
      function triggerAttraction(interactionName) {
        var elapsed = Math.round((Date.now() - startTime) / 1000);
        fetch("/api/telemetry/engage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visitor_id: vid,
            duration_seconds: elapsed,
            scroll_percent: maxScrollPct,
            interaction: interactionName
          })
        }).catch(function() {});
        hasSentAttraction = true;
      }

      // Time-based attraction (spending >= 30 seconds on site)
      setTimeout(function() {
        triggerAttraction("Spent 30s+ actively on site");
      }, 30000);

      // Heartbeat every 15 seconds to keep "Online Now" status live
      setInterval(function() {
        if (document.visibilityState === "visible") {
          var elapsed = Math.round((Date.now() - startTime) / 1000);
          fetch("/api/telemetry/engage", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              visitor_id: vid,
              duration_seconds: elapsed,
              scroll_percent: maxScrollPct,
              interaction: ""
            })
          }).catch(function() {});
        }
      }, 15000);

      // Listen for interactive engagement clicks
      document.addEventListener("click", function(e) {
        var target = e.target;
        if (!target) return;
        if (target.closest("#careerInfoBtn") || target.closest(".btn-apply-job") || target.closest("#tabOpeningsBtn") || target.closest("#btnOpenCandidateAuth")) {
          triggerAttraction("Explored Careers & Openings");
        } else if (target.closest(".step-node") || target.closest(".cap-nav-btn") || target.closest(".cap-card")) {
          triggerAttraction("Explored Hardware Container Telemetry Specs");
        } else if (target.closest('a[href*="contact"]') || target.closest("#careerContactLink")) {
          triggerAttraction("Explored Contact & Chennai Office");
        }
      });

      // Track hash changes (SPA Navigation)
      window.addEventListener("hashchange", function() {
        sendVisitHit();
      });

      // Send beacon on page exit / unload
      function onPageExit() {
        var elapsed = Math.round((Date.now() - startTime) / 1000);
        var payload = JSON.stringify({
          visitor_id: vid,
          duration_seconds: elapsed,
          scroll_percent: maxScrollPct
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon("/api/telemetry/engage", new Blob([payload], { type: "application/json" }));
        }
      }
      window.addEventListener("pagehide", onPageExit);
      document.addEventListener("visibilitychange", function() {
        if (document.visibilityState === "hidden") onPageExit();
      });
    } catch (e) {}
  })();

})();

/* =========================================================
   HOME HEADER — FLOWING DOT WAVE
   A calm, perspective dot-wave behind the navbar + hero.
   - Rows of dots roll in smooth, layered swells
   - Depth: dots grow and strengthen towards the bottom
   - Colour flows navy -> coral across the section (logo colours)
   - The cursor gently lifts the wave beneath it and brightens it
   - Dots softly clear away from text, buttons and nav links
========================================================= */
(function () {
  'use strict';

  var hero = document.querySelector('#page-home .home-screen-wrap');
  var header = document.getElementById('site-header');
  if (!hero || !window.HTMLCanvasElement) return;

  // Rich, lighter tints of the logo colours (#0D4A8B navy, #FF5757 coral)
  var BLUE = [48, 118, 214];    // luminous logo blue
  var LILAC = [150, 120, 222];  // soft violet bridge (avoids a muddy mid-tone)
  var CORAL = [255, 112, 112];  // light logo coral
  function palette(t) {
    if (t < 0.5) {
      var a = t * 2;
      return [lerp(BLUE[0], LILAC[0], a) | 0, lerp(BLUE[1], LILAC[1], a) | 0, lerp(BLUE[2], LILAC[2], a) | 0];
    }
    var b = (t - 0.5) * 2;
    return [lerp(LILAC[0], CORAL[0], b) | 0, lerp(LILAC[1], CORAL[1], b) | 0, lerp(LILAC[2], CORAL[2], b) | 0];
  }

  var HERO_TEXT = '.home-eyebrow span, .home-main-headline, .home-subtext, .home-bottom-bar span';
  var HERO_BOXES = '.home-center-content .btn, .home-scroll-hint';
  var HEADER_BOXES = '.brand-logo-wrap, .header-center-nav a, .nav-talk-link, .menu-toggle';
  var PAD = 8, FEATHER = 28;

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var canvas = document.createElement('canvas');
  canvas.className = 'hero-dot-field';
  canvas.setAttribute('aria-hidden', 'true');
  hero.insertBefore(canvas, hero.firstChild);
  hero.classList.add('has-dot-field');

  var ctx = canvas.getContext('2d');
  var dpr = 1, W = 0, H = 0, hdrH = 0;
  var GAP = 22, AMP = 14, RADIUS = 240;
  var dots = [], heroRects = [], headerRects = [];
  var mouse = { x: 0, y: 0, tx: 0, ty: 0, active: false, energy: 0 };
  var bubbles = [];
  var BUBBLE_MS = 3400;
  // Wake: slow waves the cursor leaves behind as it moves
  var wakes = [];
  var WAKE_MS = 2800, WAKE_R = 320;
  var lastWake = { x: -9999, y: -9999, t: 0 };
  var vel = { x: 0, y: 0 };
  var running = false, visible = true, rafId = 0, t0 = performance.now(), lastNow = 0, clock = 0;

  // Frame-rate independent easing: same feel at 60Hz, 120Hz or 144Hz
  function damp(a, b, rate, dt) { return a + (b - a) * (1 - Math.exp(-rate * dt)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  /* ---------- text clearing ---------- */

  function lineRects(el) {
    var out = [];
    try {
      var range = document.createRange();
      range.selectNodeContents(el);
      var list = range.getClientRects();
      for (var i = 0; i < list.length; i++) {
        if (list[i].width > 1 && list[i].height > 1) out.push(list[i]);
      }
    } catch (e) {}
    if (!out.length) out.push(el.getBoundingClientRect());
    return out;
  }

  function collect(root, textSel, boxSel, ox, oy) {
    var rects = [];
    function add(r) {
      if (r.width > 1 && r.height > 1) rects.push({ l: r.left - ox, t: r.top - oy, r: r.right - ox, b: r.bottom - oy });
    }
    if (textSel) root.querySelectorAll(textSel).forEach(function (el) { lineRects(el).forEach(add); });
    if (boxSel) root.querySelectorAll(boxSel).forEach(function (el) { add(el.getBoundingClientRect()); });
    return rects;
  }

  function maskAt(x, y, rects, offY) {
    var m = 1;
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      var dx = Math.max(r.l - x, 0, x - r.r);
      var dy = Math.max(r.t + offY - y, 0, y - (r.b + offY));
      var d = Math.sqrt(dx * dx + dy * dy) - PAD;
      if (d < FEATHER) {
        var v = d <= 0 ? 0 : smooth(d / FEATHER);
        if (v < m) m = v;
        if (m === 0) break;
      }
    }
    return m;
  }

  function measureText() {
    var c = canvas.getBoundingClientRect();
    heroRects = collect(hero, HERO_TEXT, HERO_BOXES, c.left, c.top);
    headerRects = header ? collect(header, null, HEADER_BOXES, c.left, 0) : [];
    for (var i = 0; i < dots.length; i++) dots[i].hm = maskAt(dots[i].ox, dots[i].oy, heroRects, 0);
  }

  /* ---------- layout ---------- */

  function build() {
    var heroRect = hero.getBoundingClientRect();
    if (!heroRect.width || !heroRect.height) {
      if (header) header.classList.remove('over-dots');
      return false;
    }
    if (header) header.classList.add('over-dots');

    hdrH = header ? header.offsetHeight : 0;
    canvas.style.top = (-hdrH) + 'px';
    canvas.style.height = (heroRect.height + hdrH) + 'px';

    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = heroRect.height + hdrH;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var small = W < 600;
    GAP = small ? 18 : 22;
    AMP = small ? 12 : 19;
    RADIUS = small ? 160 : 240;

    dots = [];
    var cols = Math.ceil(W / GAP) + 2;
    var rows = Math.ceil(H / GAP) + 2;
    var offX = (W - (cols - 1) * GAP) / 2;
    var offY = (H - (rows - 1) * GAP) / 2;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = offX + c * GAP, y = offY + r * GAP;
        var depth = smooth(y / H);                        // 0 top -> 1 bottom
        dots.push({
          ox: x, oy: y, hm: 1, depth: depth, lift: 0, vl: 0, px: 0, vx: 0, glow: 0,
          k1: x * 0.0048 + depth * 2.2,                   // main swell (long, calm)
          k2: x * 0.0098 + depth * 3.6 + 1.3,             // secondary swell
          tone: x / W                                     // navy -> coral position
        });
      }
    }
    measureText();
    return true;
  }

  /* ---------- render ---------- */

  function draw(now) {
    // Delta time (clamped so a background tab doesn't cause a jump)
    var dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0.016;
    lastNow = now;
    if (!reduceMotion) clock += dt;
    var time = clock;
    ctx.clearRect(0, 0, W, H);

    // Silky cursor follow + smoothed velocity (for the drag effect)
    var pmx = mouse.x, pmy = mouse.y;
    mouse.x = damp(mouse.x, mouse.tx, 3.2, dt);
    mouse.y = damp(mouse.y, mouse.ty, 3.2, dt);
    mouse.energy = damp(mouse.energy, mouse.active ? 1 : 0, 1.6, dt);
    if (dt > 0) {
      vel.x = damp(vel.x, (mouse.x - pmx) / dt, 6, dt);
      vel.y = damp(vel.y, (mouse.y - pmy) / dt, 6, dt);
    }
    var vMax = 900;
    var vx = Math.max(-vMax, Math.min(vMax, vel.x)) / vMax;   // -1..1
    var vy = Math.max(-vMax, Math.min(vMax, vel.y)) / vMax;

    // Age wakes
    for (var q = wakes.length - 1; q >= 0; q--) {
      var wk = wakes[q];
      var wp = (now - wk.start) / WAKE_MS;
      if (wp >= 1) { wakes.splice(q, 1); continue; }
      var wep = easeOutCubic(wp);
      wk.r = wep * WAKE_R;
      wk.w = 34 + wep * 60;
      wk.s = Math.pow(1 - wp, 1.8) * wk.power;
    }

    // Age bubbles
    for (var k = bubbles.length - 1; k >= 0; k--) {
      var bb = bubbles[k];
      bb.p = (now - bb.start) / BUBBLE_MS;
      if (bb.p >= 1) { bubbles.splice(k, 1); continue; }
      var ep = easeOutCubic(bb.p);
      bb.r = ep * bb.maxR;                       // front of the bubble
      bb.w = 70 + ep * 150;                      // the band widens as it travels
      bb.s = Math.pow(1 - bb.p, 1.6);            // and fades out
    }

    var canvasTop = canvas.getBoundingClientRect().top;
    var hdrLimit = hdrH - canvasTop + FEATHER + PAD;
    var hdrOff = -canvasTop;
    var e = mouse.energy, R2 = RADIUS * RADIUS;
    // Softer spring: dots rise and settle slowly, like a gentle swell
    var springK = 1 - Math.exp(-4.5 * dt), springD = Math.exp(-4.2 * dt);

    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];

      // Cursor influence: a broad, gentle lift
      var f = 0;
      if (e > 0.01) {
        var dx = d.ox - mouse.x, dy = d.oy - mouse.y;
        var dist2 = dx * dx + dy * dy;
        if (dist2 < R2) f = smooth(1 - Math.sqrt(dist2) / RADIUS) * e;
      }

      // Click bubbles: a soft dome that expands across the whole section
      var bLift = 0, bPush = 0, bGlow = 0;
      for (var j = 0; j < bubbles.length; j++) {
        var b = bubbles[j];
        var bx = d.ox - b.x, by = d.oy - b.y;
        var bd = Math.sqrt(bx * bx + by * by) || 1;
        var off = (bd - b.r) / b.w;              // -1..1 inside the band
        if (off > -1.6 && off < 1) {
          // Smooth bell shape around the travelling front
          var bell = Math.exp(-off * off * 3) * b.s;
          bLift += bell * AMP * 2.2;
          bPush += bell * 14 * (bx / bd);         // dots drift outward with the bubble
          if (bell > bGlow) bGlow = bell;
        }
      }

      // Wake: rings with crest + trough, like water behind a moving hand
      for (var wi = 0; wi < wakes.length; wi++) {
        var wk2 = wakes[wi];
        var wx = d.ox - wk2.x, wy = d.oy - wk2.y;
        var wdist = Math.sqrt(wx * wx + wy * wy);
        if (wdist > wk2.r + wk2.w * 2) continue;
        var wo = (wdist - wk2.r) / wk2.w;
        if (wo < -2.2) continue;
        var env = Math.exp(-wo * wo * 1.2) * wk2.s;
        bLift += Math.cos(wo * 2.6) * env * AMP * 1.25;
        bPush += (wx / (wdist || 1)) * env * 6;
        if (env * 0.8 > bGlow) bGlow = env * 0.8;
      }

      // Drag: dots near the cursor are swept along its direction of travel
      if (f > 0) {
        bPush += vx * f * 26;
        bLift -= vy * f * AMP * 0.9;
        bGlow = Math.max(bGlow, f * Math.min(1, Math.abs(vx) + Math.abs(vy)) * 0.6);
      }

      var act = Math.max(f, bGlow);
      d.glow = damp(d.glow, act, 7, dt);

      // Text clearing; under the cursor / bubble the wave shows softly behind letters
      var m = d.hm;
      if (m > 0 && d.oy < hdrLimit && headerRects.length) m = Math.min(m, maskAt(d.ox, d.oy, headerRects, hdrOff));
      m = m + (1 - m) * d.glow * 0.45;

      // Spring physics for the lift and sideways drift -> organic, never snappy
      var targetLift = f * AMP * 1.6 + bLift;
      d.vl = (d.vl + (targetLift - d.lift) * springK) * springD;
      d.lift += d.vl;
      d.vx = (d.vx + (bPush - d.px) * springK) * springD;
      d.px += d.vx;

      if (m <= 0.01) continue;

      // Layered swells + a slight horizontal sway for fluidity
      // Slow, calm swells
      var w = Math.sin(d.k1 + time * 0.42) * 0.65 + Math.sin(d.k2 - time * 0.28) * 0.35;  // -1..1
      var amp = AMP * (0.6 + d.depth * 0.9);
      var x = d.ox + Math.cos(d.k1 + time * 0.42) * 2.2 + d.px;
      var y = d.oy + w * amp - d.lift;

      // Depth: bigger and stronger towards the bottom; crest slightly brighter
      var g = d.glow;
      var crest = (w + 1) * 0.5;
      var radius = 1.1 + d.depth * 1.1 + crest * 0.55 + g * 1.1;
      var alpha = Math.min(0.7, (0.15 + d.depth * 0.22 + crest * 0.12 + g * 0.26)) * m;

      // Colour flows navy -> coral across, warming towards coral where active
      var t = smooth(d.tone * 1.1 - 0.05 + w * 0.08 + g * 0.4);
      var col = palette(t);
      var cr = col[0], cg = col[1], cb = col[2];

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 6.2832);
      ctx.fillStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + alpha.toFixed(3) + ')';
      ctx.fill();
    }
  }

  function loop(now) {
    if (!running) return;
    draw(now);
    rafId = requestAnimationFrame(loop);
  }
  function start() {
    if (running || !visible || document.hidden) return;
    if (!W && !build()) return;
    running = true;
    lastNow = 0;
    rafId = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  /* ---------- input ---------- */

  window.addEventListener('pointermove', function (ev) {
    var rect = canvas.getBoundingClientRect();
    var x = ev.clientX - rect.left, y = ev.clientY - rect.top;
    var inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
    if (inside) {
      if (!mouse.active && mouse.energy < 0.05) { mouse.x = x; mouse.y = y; }
      mouse.tx = x; mouse.ty = y;

      // Leave a wake every ~28px of travel (rate-limited)
      var now = performance.now();
      var moved = Math.hypot(x - lastWake.x, y - lastWake.y);
      if (!reduceMotion && running && moved > 40 && now - lastWake.t > 110) {
        var speed = moved / Math.max(16, now - lastWake.t);   // px per ms
        wakes.push({ x: x, y: y, start: now, power: Math.min(1, 0.45 + speed * 0.5), r: 0, w: 34, s: 0 });
        if (wakes.length > 16) wakes.shift();
        lastWake.x = x; lastWake.y = y; lastWake.t = now;
      }
    }
    mouse.active = inside;
  }, { passive: true });

  document.addEventListener('pointerleave', function () { mouse.active = false; });
  window.addEventListener('blur', function () { mouse.active = false; });
  window.addEventListener('pointerup', function (ev) {
    if (ev.pointerType !== 'mouse') mouse.active = false;
  }, { passive: true });

  // Click / tap anywhere in the header section -> a bubble swells across all of it
  window.addEventListener('pointerdown', function (ev) {
    if (reduceMotion || !W || !running || ev.button > 0) return;
    var rect = canvas.getBoundingClientRect();
    var x = ev.clientX - rect.left, y = ev.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    // Far enough to sweep past the most distant corner
    var maxR = Math.max(
      Math.hypot(x, y), Math.hypot(W - x, y),
      Math.hypot(x, H - y), Math.hypot(W - x, H - y)
    ) + 200;
    bubbles.push({ x: x, y: y, start: performance.now(), maxR: maxR, p: 0, r: 0, w: 70, s: 1 });
    if (bubbles.length > 3) bubbles.shift();
  }, { passive: true });

  /* ---------- lifecycle ---------- */

  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (build()) start(); else stop();
    }, 100);
  }
  if (window.ResizeObserver) new ResizeObserver(onResize).observe(hero);
  window.addEventListener('resize', onResize);

  function remeasureSoon() {
    [400, 1200, 2500].forEach(function (ms) {
      setTimeout(function () { if (W) measureText(); }, ms);
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (W) measureText(); });
  window.addEventListener('load', remeasureSoon);
  window.addEventListener('hashchange', remeasureSoon);

  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  start();
  remeasureSoon();
})();
