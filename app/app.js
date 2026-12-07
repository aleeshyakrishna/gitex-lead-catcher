const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

(() => {
  const API_KEY_STORAGE_KEY = "apiKey";
  const LEADS_STORAGE_KEY = "leads";
  const ABOUT_ME_STORAGE_KEY = "aboutMe";
  const CONTEST_SUBMISSIONS_URL = "https://gitex-lead-catcher-2026-default-rtdb.firebaseio.com/submissions.json";
  const VALID_SCREENS = ["scan", "leads", "settings", "review", "detail", "followup", "blitz"];
  const MAX_SCAN_DIMENSION = 1024;
  const THUMBNAIL_DIMENSION = 180;
  const JPEG_QUALITY = 0.85;

  const PRIORITY_META = {
    hot: { label: "🔥 Hot", className: "priority-badge--hot" },
    warm: { label: "☀️ Warm", className: "priority-badge--warm" },
    cold: { label: "❄️ Cold", className: "priority-badge--cold" },
  };

  const CARD_EXTRACTION_PROMPT = [
    "Extract contact details from this business card image.",
    "The card may be in English, Arabic, or bilingual (Arabic and English).",
    "Rules:",
    "- Put the Latin-script person name in \"name\" and the Arabic-script person name in \"nameArabic\" if present.",
    "- Format phone numbers in international format (for example +971...).",
    "- Return an empty string \"\" for any missing or unreadable field.",
    "- NEVER invent, guess, or fabricate any information that is not clearly visible on the card.",
  ].join("\n");

  const CARD_RESPONSE_SCHEMA = {
    type: "OBJECT",
    properties: {
      name: { type: "STRING" },
      nameArabic: { type: "STRING" },
      jobTitle: { type: "STRING" },
      company: { type: "STRING" },
      email: { type: "STRING" },
      phone: { type: "STRING" },
      website: { type: "STRING" },
      linkedin: { type: "STRING" },
      address: { type: "STRING" },
      language: { type: "STRING" },
    },
    required: [
      "name",
      "nameArabic",
      "jobTitle",
      "company",
      "email",
      "phone",
      "website",
      "linkedin",
      "address",
      "language",
    ],
  };

  const FOLLOWUP_RESPONSE_SCHEMA = {
    type: "OBJECT",
    properties: {
      subject: { type: "STRING" },
      message: { type: "STRING" },
    },
    required: ["subject", "message"],
  };

  const screens = {
    scan: document.getElementById("screen-scan"),
    leads: document.getElementById("screen-leads"),
    settings: document.getElementById("screen-settings"),
    review: document.getElementById("screen-review"),
    detail: document.getElementById("screen-detail"),
    followup: document.getElementById("screen-followup"),
    blitz: document.getElementById("screen-blitz"),
  };

  const navTabs = Array.from(document.querySelectorAll(".nav-tab"));
  const navLeadsBadge = document.getElementById("nav-leads-badge");
  const headerSettingsBtn = document.getElementById("header-settings-btn");
  const bannerSettingsBtn = document.getElementById("banner-settings-btn");
  const emptyScanCta = document.getElementById("empty-scan-cta");

  const apiStatusDot = document.getElementById("api-status-dot");
  const warningBanner = document.getElementById("api-key-warning-banner");
  const toastEl = document.getElementById("toast");

  const scanTotalLeadsEl = document.getElementById("scan-total-leads");
  const scanHotLeadsEl = document.getElementById("scan-hot-leads");
  const scanStatTotalBtn = document.getElementById("scan-stat-total-btn");
  const scanStatHotBtn = document.getElementById("scan-stat-hot-btn");

  const settingsForm = document.getElementById("settings-form");
  const apiKeyInput = document.getElementById("api-key-input");
  const toggleApiKeyBtn = document.getElementById("toggle-api-key-btn");
  const clearApiKeyBtn = document.getElementById("clear-api-key-btn");
  const settingsFeedback = document.getElementById("settings-feedback");

  const aboutForm = document.getElementById("about-form");
  const aboutNameInput = document.getElementById("about-name");
  const aboutCompanyRoleInput = document.getElementById("about-company-role");
  const aboutPitchInput = document.getElementById("about-pitch");
  const aboutFeedback = document.getElementById("about-feedback");

  const exportCsvBtn = document.getElementById("export-csv-btn");
  const exportVcfAllBtn = document.getElementById("export-vcf-all-btn");
  const deleteAllDataBtn = document.getElementById("delete-all-data-btn");
  const deleteAllConfirm = document.getElementById("delete-all-confirm");
  const deleteAllCancelBtn = document.getElementById("delete-all-cancel-btn");
  const deleteAllConfirmBtn = document.getElementById("delete-all-confirm-btn");

  const cameraInput = document.getElementById("camera-input");
  const uploadInput = document.getElementById("upload-input");
  const scanErrorBanner = document.getElementById("scan-error-banner");
  const scanErrorText = document.getElementById("scan-error-text");
  const dismissScanErrorBtn = document.getElementById("dismiss-scan-error-btn");

  const previewCard = document.getElementById("scan-preview-card");
  const previewImg = document.getElementById("scan-preview-img");
  const previewMeta = document.getElementById("scan-preview-meta");
  const clearPreviewBtn = document.getElementById("clear-preview-btn");
  const scanLoadingOverlay = document.getElementById("scan-loading-overlay");

  const leadsCountPill = document.getElementById("leads-count-pill");
  const leadsControls = document.getElementById("leads-controls");
  const leadsSearchInput = document.getElementById("leads-search-input");
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const leadsEmptyState = document.getElementById("leads-empty-state");
  const leadsNoMatches = document.getElementById("leads-no-matches");
  const leadsResetFiltersBtn = document.getElementById("leads-reset-filters-btn");
  const leadsList = document.getElementById("leads-list");

  const reviewHeading = document.getElementById("review-heading");
  const reviewBackBtn = document.getElementById("review-back-btn");
  const reviewScanAnotherBtn = document.getElementById("review-scan-another-btn");
  const reviewForm = document.getElementById("review-form");
  const reviewThumbImg = document.getElementById("review-thumb-img");
  const reviewLanguagePill = document.getElementById("review-language-pill");
  const priorityButtons = Array.from(document.querySelectorAll(".priority-btn"));
  const leadNotesInput = document.getElementById("lead-notes");

  const leadFieldInputs = {
    name: document.getElementById("lead-name"),
    nameArabic: document.getElementById("lead-name-arabic"),
    jobTitle: document.getElementById("lead-job-title"),
    company: document.getElementById("lead-company"),
    email: document.getElementById("lead-email"),
    phone: document.getElementById("lead-phone"),
    website: document.getElementById("lead-website"),
    linkedin: document.getElementById("lead-linkedin"),
    address: document.getElementById("lead-address"),
    language: document.getElementById("lead-language"),
  };

  const detailBackBtn = document.getElementById("detail-back-btn");
  const detailPriorityBadge = document.getElementById("detail-priority-badge");
  const detailThumbImg = document.getElementById("detail-thumb-img");
  const detailHeading = document.getElementById("detail-heading");
  const detailNameArabic = document.getElementById("detail-name-arabic");
  const detailRoleCompany = document.getElementById("detail-role-company");
  const detailDates = document.getElementById("detail-dates");
  const detailNotesCard = document.getElementById("detail-notes-card");
  const detailNotesText = document.getElementById("detail-notes-text");
  const detailContactList = document.getElementById("detail-contact-list");
  const detailFollowupBtn = document.getElementById("detail-followup-btn");
  const detailVcardBtn = document.getElementById("detail-vcard-btn");
  const detailEditBtn = document.getElementById("detail-edit-btn");
  const detailDeleteBtn = document.getElementById("detail-delete-btn");
  const detailDeleteConfirm = document.getElementById("detail-delete-confirm");
  const detailDeleteCancelBtn = document.getElementById("detail-delete-cancel-btn");
  const detailDeleteConfirmBtn = document.getElementById("detail-delete-confirm-btn");

  const followupBackBtn = document.getElementById("followup-back-btn");
  const followupLeadBadge = document.getElementById("followup-lead-badge");
  const followupLeadName = document.getElementById("followup-lead-name");
  const followupLeadSubtitle = document.getElementById("followup-lead-subtitle");
  const channelButtons = Array.from(document.querySelectorAll("[data-channel]"));
  const toneButtons = Array.from(document.querySelectorAll("[data-tone]"));
  const langButtons = Array.from(document.querySelectorAll("[data-lang]"));
  const followupErrorBanner = document.getElementById("followup-error-banner");
  const followupErrorText = document.getElementById("followup-error-text");
  const dismissFollowupErrorBtn = document.getElementById("dismiss-followup-error-btn");
  const followupLoadingOverlay = document.getElementById("followup-loading-overlay");
  const followupSubjectGroup = document.getElementById("followup-subject-group");
  const followupSubjectInput = document.getElementById("followup-subject");
  const followupMessageInput = document.getElementById("followup-message");
  const followupCounter = document.getElementById("followup-counter");
  const followupRegenerateBtn = document.getElementById("followup-regenerate-btn");
  const followupCopyBtn = document.getElementById("followup-copy-btn");
  const followupWhatsappBtn = document.getElementById("followup-whatsapp-btn");
  const followupEmailBtn = document.getElementById("followup-email-btn");
  const followupSubmitContestBtn = document.getElementById("followup-submit-contest-btn");

  const contestModal = document.getElementById("contest-modal");
  const contestCloseBtn = document.getElementById("contest-close-btn");
  const contestCancelBtn = document.getElementById("contest-cancel-btn");
  const contestForm = document.getElementById("contest-form");
  const contestNameGroup = document.getElementById("contest-name-group");
  const contestBuilderNameInput = document.getElementById("contest-builder-name");
  const contestCustomFeatureInput = document.getElementById("contest-custom-feature");
  const contestErrorText = document.getElementById("contest-error-text");
  const contestSubmitBtn = document.getElementById("contest-submit-btn");

  let feedbackTimer = null;
  let aboutFeedbackTimer = null;
  let toastTimer = null;
  let activeScanId = 0;
  let activeFollowupRequestId = 0;

  let selectedPriority = "warm";
  let activeReviewThumbnail = "";
  let editingLeadId = null;
  let activeDetailLeadId = null;
  let activeFollowupLeadId = null;
  let followupChannel = "whatsapp";
  let followupTone = "friendly";
  let followupLang = "en";
  let leadsFilter = "all";
  let leadsSearchQuery = "";

  function getApiKey() {
    try {
      return (window.localStorage.getItem(API_KEY_STORAGE_KEY) || "").trim();
    } catch {
      return "";
    }
  }

  function setApiKey(value) {
    const trimmed = value.trim();
    if (trimmed) {
      window.localStorage.setItem(API_KEY_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(API_KEY_STORAGE_KEY);
    }
    return trimmed;
  }

  function getLeads() {
    try {
      const raw = window.localStorage.getItem(LEADS_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLeads(leads) {
    window.localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads));
  }

  function getAboutMe() {
    try {
      const raw = window.localStorage.getItem(ABOUT_ME_STORAGE_KEY);
      if (!raw) {
        return { name: "", companyRole: "", pitch: "" };
      }
      const parsed = JSON.parse(raw);
      return {
        name: typeof parsed.name === "string" ? parsed.name : "",
        companyRole: typeof parsed.companyRole === "string" ? parsed.companyRole : "",
        pitch: typeof parsed.pitch === "string" ? parsed.pitch : "",
      };
    } catch {
      return { name: "", companyRole: "", pitch: "" };
    }
  }

  function saveAboutMe(profile) {
    window.localStorage.setItem(ABOUT_ME_STORAGE_KEY, JSON.stringify(profile));
  }

  function getSortedLeads() {
    return getLeads().slice().sort((a, b) => {
      const timeA = Date.parse(a.createdAt || "") || 0;
      const timeB = Date.parse(b.createdAt || "") || 0;
      return timeB - timeA;
    });
  }

  function generateLeadId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function sanitizeThumbnail(value) {
    if (typeof value === "string" && value.startsWith("data:image/")) {
      return value;
    }
    return "";
  }

  function getPriorityMeta(tag) {
    return PRIORITY_META[tag] || PRIORITY_META.warm;
  }

  function applyPriorityBadge(el, tag) {
    const meta = getPriorityMeta(tag);
    el.textContent = meta.label;
    el.className = `priority-badge ${meta.className}`;
  }

  function formatLeadDate(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return "";
    }
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  function formatRoleAndCompany(lead) {
    return [lead.jobTitle, lead.company]
      .map((part) => (part || "").trim())
      .filter(Boolean)
      .join(" · ");
  }

  function getInitials(lead) {
    const source = (lead.name || lead.nameArabic || lead.company || "?").trim();
    const parts = source.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return source.slice(0, 2).toUpperCase() || "?";
  }

  function buildSafeHttpUrl(rawUrl, isLinkedIn = false) {
    const trimmed = (rawUrl || "").trim();
    if (!trimmed) {
      return null;
    }

    let candidate = trimmed;
    if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(candidate)) {
      if (isLinkedIn && !candidate.toLowerCase().includes("linkedin.com")) {
        const cleanSlug = candidate.replace(/^@/, "").replace(/^\/+/, "");
        candidate = cleanSlug.startsWith("in/")
          ? `https://www.linkedin.com/${cleanSlug}`
          : `https://www.linkedin.com/in/${cleanSlug}`;
      } else {
        candidate = `https://${candidate}`;
      }
    }

    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.href;
      }
    } catch {
      return null;
    }
    return null;
  }

  function formatPhoneHref(phone) {
    const cleaned = (phone || "").replace(/[^+\d]/g, "");
    return cleaned ? `tel:${cleaned}` : null;
  }

  function syncApiKeyUI() {
    const hasKey = Boolean(getApiKey());

    apiStatusDot.classList.toggle("status-dot--ok", hasKey);
    apiStatusDot.classList.toggle("status-dot--missing", !hasKey);
    const statusLabel = hasKey ? "API key saved" : "API key not set";
    apiStatusDot.setAttribute("aria-label", statusLabel);
    apiStatusDot.setAttribute("title", statusLabel);

    warningBanner.hidden = hasKey;

    const hudAi = document.getElementById("hud-ai");
    const hudAiText = document.getElementById("hud-ai-text");
    if (hudAi && hudAiText) {
      hudAi.classList.toggle("hud-chip--on", hasKey);
      hudAi.classList.toggle("hud-chip--off", !hasKey);
      hudAiText.textContent = hasKey ? "GEMINI ONLINE" : "AI OFFLINE";
      hudAi.title = hasKey ? `AI engine: ${GEMINI_MODEL}` : "Add your Gemini API key in Settings";
    }
  }

  function startDubaiClock() {
    const clockEl = document.getElementById("hud-clock");
    if (!clockEl) return;
    let formatter;
    try {
      formatter = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dubai", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    } catch {
      return;
    }
    const tick = () => {
      clockEl.textContent = formatter.format(new Date());
    };
    tick();
    setInterval(tick, 1000);
  }

  function syncLeadCountersUI() {
    const leads = getLeads();
    const total = leads.length;
    const hotCount = leads.filter((lead) => lead.tag === "hot").length;

    scanTotalLeadsEl.textContent = String(total);
    scanHotLeadsEl.textContent = String(hotCount);
    const aiEl = document.getElementById("scan-ai-leads");
    if (aiEl) {
      aiEl.textContent = String(leads.filter((lead) => lead.intel && Number.isFinite(lead.intel.fitScore)).length);
    }
    leadsCountPill.textContent = `${total} saved`;

    navLeadsBadge.textContent = total > 99 ? "99+" : String(total);
    navLeadsBadge.hidden = total === 0;
  }

  function navigateTo(screenName) {
    const target = VALID_SCREENS.includes(screenName) ? screenName : "scan";
    let activeTab = target;
    if (target === "review") {
      activeTab = editingLeadId ? "leads" : "scan";
    } else if (target === "detail" || target === "followup") {
      activeTab = "leads";
    } else if (target === "blitz") {
      activeTab = "scan";
    }

    Object.entries(screens).forEach(([name, section]) => {
      const isMatch = name === target;
      section.hidden = !isMatch;
      section.classList.toggle("is-active", isMatch);
    });

    navTabs.forEach((tab) => {
      const isActive = tab.dataset.tab === activeTab;
      tab.classList.toggle("is-active", isActive);
      if (isActive) {
        tab.setAttribute("aria-current", "page");
      } else {
        tab.removeAttribute("aria-current");
      }
    });

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showToast(message) {
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastEl.textContent = message;
    toastEl.hidden = false;

    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3500);
  }

  function showSettingsFeedback(message, tone) {
    if (feedbackTimer) {
      clearTimeout(feedbackTimer);
    }
    settingsFeedback.textContent = message;
    settingsFeedback.className = `settings-feedback settings-feedback--${tone}`;
    settingsFeedback.hidden = false;

    feedbackTimer = setTimeout(() => {
      settingsFeedback.hidden = true;
    }, 3000);
  }

  function showAboutFeedback(message, tone) {
    if (aboutFeedbackTimer) {
      clearTimeout(aboutFeedbackTimer);
    }
    aboutFeedback.textContent = message;
    aboutFeedback.className = `settings-feedback settings-feedback--${tone}`;
    aboutFeedback.hidden = false;

    aboutFeedbackTimer = setTimeout(() => {
      aboutFeedback.hidden = true;
    }, 3000);
  }

  function showScanError(message) {
    scanErrorText.textContent = message;
    scanErrorBanner.hidden = false;
  }

  function hideScanError() {
    scanErrorText.textContent = "";
    scanErrorBanner.hidden = true;
  }

  function setScanLoading(isLoading) {
    scanLoadingOverlay.hidden = !isLoading;
    clearPreviewBtn.disabled = isLoading;
  }

  function clearSelectedPreview() {
    activeScanId += 1;
    setScanLoading(false);
    previewImg.removeAttribute("src");
    previewMeta.textContent = "";
    previewCard.hidden = true;
  }

  function setLeadsFilter(filter) {
    leadsFilter = filter;
    filterPills.forEach((pill) => {
      const isActive = pill.dataset.filter === filter;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-pressed", String(isActive));
    });
    renderLeadsList();
  }

  function renderLeadsList() {
    const allLeads = getSortedLeads();
    const hasLeads = allLeads.length > 0;

    leadsControls.hidden = !hasLeads;
    leadsEmptyState.hidden = hasLeads;

    if (!hasLeads) {
      leadsNoMatches.hidden = true;
      leadsList.hidden = true;
      leadsList.replaceChildren();
      return;
    }

    const query = leadsSearchQuery.trim().toLowerCase();
    const filtered = allLeads.filter((lead) => {
      if (leadsFilter !== "all" && lead.tag !== leadsFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = [
        lead.name,
        lead.nameArabic,
        lead.company,
        lead.jobTitle,
        lead.email,
        lead.phone,
        lead.notes,
      ]
        .map((field) => (field || "").toLowerCase())
        .join(" ");
      return haystack.includes(query);
    });

    leadsNoMatches.hidden = filtered.length > 0;
    leadsList.hidden = filtered.length === 0;

    const fragment = document.createDocumentFragment();
    filtered.forEach((lead) => {
      const cardBtn = document.createElement("button");
      cardBtn.type = "button";
      cardBtn.className = "card lead-card";
      cardBtn.addEventListener("click", () => openDetailScreen(lead.id));

      const safeThumb = sanitizeThumbnail(lead.thumbnail);
      if (safeThumb) {
        const img = document.createElement("img");
        img.className = "lead-card__thumb";
        img.src = safeThumb;
        img.alt = "";
        cardBtn.appendChild(img);
      } else {
        const avatar = document.createElement("span");
        avatar.className = "lead-card__avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = getInitials(lead);
        cardBtn.appendChild(avatar);
      }

      const body = document.createElement("div");
      body.className = "lead-card__body";

      const topRow = document.createElement("div");
      topRow.className = "lead-card__top";

      const namesWrap = document.createElement("div");
      namesWrap.className = "lead-card__names";

      const primaryName = (lead.name || "").trim() || (lead.nameArabic || "").trim() || (lead.company || "").trim() || "Unnamed Lead";
      const nameEl = document.createElement("p");
      nameEl.className = "lead-card__name";
      nameEl.textContent = primaryName;
      namesWrap.appendChild(nameEl);

      const arabicName = (lead.nameArabic || "").trim();
      if (arabicName && arabicName !== primaryName) {
        const arEl = document.createElement("p");
        arEl.className = "lead-card__name-ar";
        arEl.setAttribute("dir", "auto");
        arEl.textContent = arabicName;
        namesWrap.appendChild(arEl);
      }

      const badge = document.createElement("span");
      applyPriorityBadge(badge, lead.tag);

      topRow.appendChild(namesWrap);
      if (lead.intel && Number.isFinite(lead.intel.fitScore)) {
        const fitEl = document.createElement("span");
        fitEl.className = "lead-card__fit";
        fitEl.title = "AI fit score";
        fitEl.textContent = `⚡${lead.intel.fitScore}`;
        topRow.appendChild(fitEl);
      }
      topRow.appendChild(badge);
      body.appendChild(topRow);

      const subtitleText = formatRoleAndCompany(lead);
      if (subtitleText) {
        const subEl = document.createElement("p");
        subEl.className = "lead-card__subtitle";
        subEl.textContent = subtitleText;
        body.appendChild(subEl);
      }

      const notesText = (lead.notes || "").trim();
      if (notesText) {
        const noteEl = document.createElement("p");
        noteEl.className = "lead-card__note";
        noteEl.textContent = notesText;
        body.appendChild(noteEl);
      }

      const dateText = formatLeadDate(lead.createdAt);
      if (dateText) {
        const dateEl = document.createElement("p");
        dateEl.className = "lead-card__date";
        dateEl.textContent = dateText;
        body.appendChild(dateEl);
      }

      cardBtn.appendChild(body);
      fragment.appendChild(cardBtn);
    });

    leadsList.replaceChildren(fragment);
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Could not read the selected image file."));
      };
      img.src = objectUrl;
    });
  }

  function renderResizedJpeg(img, maxDimension, quality) {
    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;
    const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable.");
    }
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    const base64 = dataUrl.split(",")[1] || "";
    return { dataUrl, base64, width, height };
  }

  async function callGeminiJson(apiKey, parts, responseSchema, emptyErrorMessage) {
    const endpoint = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const apiMessage = payload && payload.error && payload.error.message;
      throw new Error(apiMessage || `Gemini request failed (HTTP ${response.status}).`);
    }

    const responseParts = payload?.candidates?.[0]?.content?.parts || [];
    const jsonText = responseParts.map((part) => part.text || "").join("").trim();
    if (!jsonText) {
      throw new Error(emptyErrorMessage);
    }

    try {
      return JSON.parse(jsonText);
    } catch {
      throw new Error("Could not parse structured JSON response from Gemini.");
    }
  }

  async function extractCardWithGemini(apiKey, imageBase64) {
    return callGeminiJson(
      apiKey,
      [
        { text: CARD_EXTRACTION_PROMPT },
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: imageBase64,
          },
        },
      ],
      CARD_RESPONSE_SCHEMA,
      "Gemini returned an empty response. Please try another photo."
    );
  }

  const LANGUAGE_RULES = {
    en: "Language: English.",
    ar: [
      "Language: Arabic (Modern Standard Arabic suited to UAE / Gulf business etiquette).",
      "Open with a respectful Gulf-style greeting (for example \"السلام عليكم\" or \"تحية طيبة\") and address the lead by their Arabic name if available, otherwise their name.",
      "Write the whole message (and the email subject, if any) in Arabic. Keep company names, product names, emails, phone numbers and URLs in their original form.",
    ].join("\n"),
    both: [
      "Language: Bilingual. Write the Arabic version FIRST (Modern Standard Arabic, respectful UAE / Gulf business etiquette, address the lead by their Arabic name if available),",
      "then a blank line, then the same message in English. Each version must respect the channel length rule on its own (LinkedIn: both versions together under 300 characters).",
      "For email, write the subject as \"<Arabic subject> | <English subject>\".",
    ].join("\n"),
  };

  function buildFollowupPrompt(lead, aboutMe, channel, tone) {
    const channelRules = {
      whatsapp: "Channel: WhatsApp. Write a short, conversational message strictly under 60 words. Set \"subject\" to an empty string \"\".",
      email: "Channel: Email. Write a specific, relevant \"subject\" line and a concise email body referencing where we met at GITEX.",
      linkedin: "Channel: LinkedIn connection note. Write a message strictly under 300 characters total (including spaces and punctuation). Set \"subject\" to an empty string \"\".",
    };

    const toneDescriptions = {
      friendly: "Tone: Friendly, warm, and approachable.",
      professional: "Tone: Polished, clear, and business-professional.",
      short: "Tone: Ultra-concise, direct, and respectful of their time.",
    };

    return [
      "Write a personalized post-GITEX follow-up message from me to this lead.",
      channelRules[channel] || channelRules.whatsapp,
      toneDescriptions[tone] || toneDescriptions.friendly,
      LANGUAGE_RULES[followupLang] || LANGUAGE_RULES.en,
      "",
      "Lead details:",
      `- Name: ${lead.name || "(not provided)"}`,
      `- Arabic Name: ${lead.nameArabic || "(none)"}`,
      `- Job Title: ${lead.jobTitle || "(not provided)"}`,
      `- Company: ${lead.company || "(not provided)"}`,
      `- Priority: ${lead.tag || "warm"}`,
      `- Card Language: ${lead.language || "English"}`,
      `- Where we met / Meeting Notes: ${lead.notes || "Met at GITEX Dubai"}`,
      ...(lead.intel
        ? [
            `- What their company does (researched): ${lead.intel.companySummary || "(unknown)"}`,
            `- Recent company news (researched): ${lead.intel.recentNews || "(none found)"}`,
            `- Suggested icebreaker: ${lead.intel.icebreaker || "(none)"}`,
          ]
        : []),
      "",
      "About Me (sender):",
      `- My Name: ${aboutMe.name || "(not provided)"}`,
      `- My Company & Role: ${aboutMe.companyRole || "(not provided)"}`,
      `- What I do / Looking for at GITEX: ${aboutMe.pitch || "(not provided)"}`,
      "",
      "Rules:",
      "- Reference relevant context from the meeting notes and lead role naturally.",
      "- Do not invent specific conversation details that are not in the notes.",
      "- Include a clear, low-friction next step.",
      "- If researched company news or an icebreaker is provided, weave it in naturally in one short clause (never sound like you were stalking them).",
    ].join("\n");
  }

  function setFollowupChannel(channel) {
    followupChannel = ["whatsapp", "email", "linkedin"].includes(channel) ? channel : "whatsapp";
    channelButtons.forEach((btn) => {
      const isSelected = btn.dataset.channel === followupChannel;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
    followupSubjectGroup.hidden = followupChannel !== "email";
    updateFollowupCounter();
  }

  function setFollowupLang(lang) {
    followupLang = ["en", "ar", "both"].includes(lang) ? lang : "en";
    langButtons.forEach((btn) => {
      const isSelected = btn.dataset.lang === followupLang;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
    updateFollowupCounter();
  }

  function setFollowupTone(tone) {
    followupTone = ["friendly", "professional", "short"].includes(tone) ? tone : "friendly";
    toneButtons.forEach((btn) => {
      const isSelected = btn.dataset.tone === followupTone;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function updateFollowupCounter() {
    const text = followupMessageInput.value;
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    if (followupChannel === "linkedin") {
      followupCounter.textContent = `${words} words · ${chars} / 300 chars`;
      followupCounter.classList.toggle("is-over-limit", chars > 300);
    } else if (followupChannel === "whatsapp") {
      const wordLimit = followupLang === "both" ? 120 : 60;
      followupCounter.textContent = `${words} / ${wordLimit} words · ${chars} chars`;
      followupCounter.classList.toggle("is-over-limit", words > wordLimit);
    } else {
      followupCounter.textContent = `${words} words · ${chars} chars`;
      followupCounter.classList.remove("is-over-limit");
    }
  }

  function showFollowupError(message) {
    followupErrorText.textContent = message;
    followupErrorBanner.hidden = false;
  }

  function hideFollowupError() {
    followupErrorText.textContent = "";
    followupErrorBanner.hidden = true;
  }

  function setFollowupLoading(isLoading) {
    followupLoadingOverlay.hidden = !isLoading;
    followupRegenerateBtn.disabled = isLoading;
  }

  async function generateFollowup() {
    const apiKey = getApiKey();
    if (!apiKey) {
      navigateTo("settings");
      apiKeyInput.focus();
      showToast("Please save your Gemini API key before generating follow-ups.");
      return;
    }

    const lead = getLeads().find((item) => item.id === activeFollowupLeadId);
    if (!lead) {
      navigateTo("leads");
      return;
    }

    hideFollowupError();
    const requestId = ++activeFollowupRequestId;
    setFollowupLoading(true);

    try {
      const prompt = buildFollowupPrompt(lead, getAboutMe(), followupChannel, followupTone);
      const result = await callGeminiJson(
        apiKey,
        [{ text: prompt }],
        FOLLOWUP_RESPONSE_SCHEMA,
        "Gemini returned an empty follow-up draft. Please try regenerating."
      );
      if (requestId !== activeFollowupRequestId) {
        return;
      }

      followupSubjectInput.value =
        followupChannel === "email" && typeof result.subject === "string"
          ? result.subject.trim()
          : "";
      followupMessageInput.value = typeof result.message === "string" ? result.message.trim() : "";
      updateFollowupCounter();
    } catch (error) {
      if (requestId !== activeFollowupRequestId) {
        return;
      }
      showFollowupError(error.message || "Failed to draft follow-up message.");
    } finally {
      if (requestId === activeFollowupRequestId) {
        setFollowupLoading(false);
      }
    }
  }

  function openFollowupScreen(leadId) {
    const apiKey = getApiKey();
    if (!apiKey) {
      navigateTo("settings");
      apiKeyInput.focus();
      showToast("Please save your Gemini API key to write AI follow-ups.");
      return;
    }

    const lead = getLeads().find((item) => item.id === leadId);
    if (!lead) {
      navigateTo("leads");
      return;
    }

    activeFollowupLeadId = lead.id;
    applyPriorityBadge(followupLeadBadge, lead.tag);

    const primaryName = (lead.name || "").trim() || (lead.nameArabic || "").trim() || (lead.company || "").trim() || "Unnamed Lead";
    followupLeadName.textContent = primaryName;
    const roleCompany = formatRoleAndCompany(lead);
    if (roleCompany) {
      followupLeadSubtitle.textContent = roleCompany;
      followupLeadSubtitle.hidden = false;
    } else {
      followupLeadSubtitle.textContent = "";
      followupLeadSubtitle.hidden = true;
    }

    followupSubjectInput.value = "";
    followupMessageInput.value = "";
    hideFollowupError();
    setFollowupChannel("whatsapp");
    setFollowupTone("friendly");
    // Arabic or bilingual card → default to a bilingual follow-up (UAE etiquette).
    const isArabicCard = Boolean((lead.nameArabic || "").trim()) || /arab|عرب/i.test(lead.language || "");
    setFollowupLang(isArabicCard ? "both" : "en");
    updateFollowupCounter();
    navigateTo("followup");
    generateFollowup();
  }

  async function copyFollowupToClipboard() {
    const message = followupMessageInput.value.trim();
    const subject = followupSubjectInput.value.trim();
    const textToCopy =
      followupChannel === "email" && subject
        ? `Subject: ${subject}\n\n${message}`
        : message;

    if (!textToCopy) {
      showToast("Nothing to copy yet.");
      return;
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const temp = document.createElement("textarea");
        temp.value = textToCopy;
        temp.setAttribute("readonly", "");
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      showToast("Copied to clipboard!");
    } catch {
      showToast("Could not copy automatically. Please select and copy the text.");
    }
  }

  function setPriority(priority) {
    const valid = PRIORITY_META[priority] ? priority : "warm";
    selectedPriority = valid;
    priorityButtons.forEach((btn) => {
      const isSelected = btn.dataset.priority === valid;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
  }

  function openReviewScreen(leadData, thumbnailDataUrl, existingLeadId = null) {
    editingLeadId = existingLeadId;
    activeReviewThumbnail = sanitizeThumbnail(thumbnailDataUrl);

    reviewHeading.textContent = existingLeadId ? "Edit Lead" : "Review Lead";
    reviewBackBtn.textContent = existingLeadId ? "← Detail" : "← Scan";

    Object.entries(leadFieldInputs).forEach(([key, input]) => {
      input.value = typeof leadData[key] === "string" ? leadData[key] : "";
    });

    const detectedLang = leadFieldInputs.language.value.trim();
    if (detectedLang) {
      reviewLanguagePill.textContent = detectedLang;
      reviewLanguagePill.hidden = false;
    } else {
      reviewLanguagePill.hidden = true;
    }

    if (activeReviewThumbnail) {
      reviewThumbImg.src = activeReviewThumbnail;
      reviewThumbImg.hidden = false;
    } else {
      reviewThumbImg.removeAttribute("src");
      reviewThumbImg.hidden = true;
    }

    leadNotesInput.value = typeof leadData.notes === "string" ? leadData.notes : "";
    setPriority(leadData.tag || "warm");
    navigateTo("review");
  }

  function handleSaveLead(event) {
    event.preventDefault();

    const nowIso = new Date().toISOString();
    const fields = {};
    Object.entries(leadFieldInputs).forEach(([key, input]) => {
      fields[key] = input.value.trim();
    });

    const notes = leadNotesInput.value.trim();
    const leads = getLeads();
    const isEditing = Boolean(editingLeadId);

    if (isEditing) {
      const index = leads.findIndex((item) => item.id === editingLeadId);
      if (index !== -1) {
        leads[index] = {
          ...leads[index],
          ...fields,
          notes,
          tag: selectedPriority,
          thumbnail: activeReviewThumbnail || sanitizeThumbnail(leads[index].thumbnail),
          updatedAt: nowIso,
        };
      } else {
        leads.unshift({
          id: editingLeadId,
          createdAt: nowIso,
          updatedAt: nowIso,
          ...fields,
          notes,
          tag: selectedPriority,
          thumbnail: activeReviewThumbnail,
        });
      }
    } else {
      leads.unshift({
        id: generateLeadId(),
        createdAt: nowIso,
        updatedAt: nowIso,
        ...fields,
        notes,
        tag: selectedPriority,
        thumbnail: activeReviewThumbnail,
      });
    }

    try {
      saveLeads(leads);
    } catch {
      showToast("Could not save lead to local storage.");
      return;
    }

    editingLeadId = null;
    activeReviewThumbnail = "";
    clearSelectedPreview();
    syncLeadCountersUI();
    renderLeadsList();
    navigateTo("leads");
    showToast(isEditing ? "Lead updated!" : "Lead saved!");
  }

  function createDetailContactRow(label, value, href, isExternal = false) {
    const row = document.createElement("div");
    row.className = "detail-contact-row";

    const labelEl = document.createElement("span");
    labelEl.className = "detail-contact-label";
    labelEl.textContent = label;
    row.appendChild(labelEl);

    if (href) {
      const link = document.createElement("a");
      link.className = "detail-contact-link";
      link.href = href;
      link.textContent = value;
      if (isExternal) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      row.appendChild(link);
    } else {
      const valEl = document.createElement("span");
      valEl.className = "detail-contact-value";
      valEl.textContent = value;
      row.appendChild(valEl);
    }

    return row;
  }

  function openDetailScreen(leadId) {
    const lead = getLeads().find((item) => item.id === leadId);
    if (!lead) {
      navigateTo("leads");
      return;
    }

    activeDetailLeadId = lead.id;
    detailDeleteConfirm.hidden = true;
    applyPriorityBadge(detailPriorityBadge, lead.tag);

    const safeThumb = sanitizeThumbnail(lead.thumbnail);
    if (safeThumb) {
      detailThumbImg.src = safeThumb;
      detailThumbImg.hidden = false;
    } else {
      detailThumbImg.removeAttribute("src");
      detailThumbImg.hidden = true;
    }

    const primaryName = (lead.name || "").trim() || (lead.nameArabic || "").trim() || (lead.company || "").trim() || "Unnamed Lead";
    detailHeading.textContent = primaryName;

    const arabicName = (lead.nameArabic || "").trim();
    if (arabicName && arabicName !== primaryName) {
      detailNameArabic.textContent = arabicName;
      detailNameArabic.hidden = false;
    } else {
      detailNameArabic.textContent = "";
      detailNameArabic.hidden = true;
    }

    const roleCompany = formatRoleAndCompany(lead);
    if (roleCompany) {
      detailRoleCompany.textContent = roleCompany;
      detailRoleCompany.hidden = false;
    } else {
      detailRoleCompany.textContent = "";
      detailRoleCompany.hidden = true;
    }

    const createdText = formatLeadDate(lead.createdAt);
    const updatedText = formatLeadDate(lead.updatedAt);
    if (updatedText && lead.updatedAt !== lead.createdAt) {
      detailDates.textContent = `Saved ${createdText} · Updated ${updatedText}`;
    } else {
      detailDates.textContent = createdText ? `Saved ${createdText}` : "";
    }

    const notes = (lead.notes || "").trim();
    if (notes) {
      detailNotesText.textContent = notes;
      detailNotesCard.hidden = false;
    } else {
      detailNotesText.textContent = "";
      detailNotesCard.hidden = true;
    }

    renderDetailIntel(lead);

    const rows = [];
    if (lead.phone) {
      rows.push(createDetailContactRow("Phone", lead.phone, formatPhoneHref(lead.phone)));
    }
    if (lead.email) {
      rows.push(createDetailContactRow("Email", lead.email, `mailto:${lead.email.trim()}`));
    }
    if (lead.website) {
      rows.push(createDetailContactRow("Website", lead.website, buildSafeHttpUrl(lead.website), true));
    }
    if (lead.linkedin) {
      rows.push(createDetailContactRow("LinkedIn", lead.linkedin, buildSafeHttpUrl(lead.linkedin, true), true));
    }
    if (lead.address) {
      rows.push(createDetailContactRow("Address", lead.address, null));
    }
    if (lead.language) {
      rows.push(createDetailContactRow("Card Language", lead.language, null));
    }

    if (rows.length === 0) {
      const emptyRow = document.createElement("p");
      emptyRow.className = "screen-subtitle";
      emptyRow.textContent = "No contact details recorded.";
      detailContactList.replaceChildren(emptyRow);
    } else {
      detailContactList.replaceChildren(...rows);
    }

    navigateTo("detail");
  }

  async function handleFileSelection(input) {
    const file = input.files && input.files[0];
    input.value = "";
    if (!file) {
      return;
    }

    const apiKey = getApiKey();
    if (!apiKey) {
      navigateTo("settings");
      apiKeyInput.focus();
      showToast("Please save your Gemini API key before scanning a card.");
      return;
    }

    hideScanError();
    const scanId = ++activeScanId;

    try {
      const img = await loadImageFromFile(file);
      if (scanId !== activeScanId) {
        return;
      }

      const full = renderResizedJpeg(img, MAX_SCAN_DIMENSION, JPEG_QUALITY);
      const thumb = renderResizedJpeg(img, THUMBNAIL_DIMENSION, JPEG_QUALITY);

      previewImg.src = full.dataUrl;
      previewMeta.textContent = `${file.name} (${full.width}×${full.height} JPEG)`;
      previewCard.hidden = false;
      setScanLoading(true);
      window.scrollTo({ top: 0, behavior: "smooth" });

      const extracted = await extractCardWithGemini(apiKey, full.base64);
      if (scanId !== activeScanId) {
        return;
      }

      setScanLoading(false);
      openReviewScreen(extracted, thumb.dataUrl, null);
    } catch (error) {
      if (scanId !== activeScanId) {
        return;
      }
      setScanLoading(false);
      showScanError(error.message || "Failed to read business card. Please try again.");
    }
  }

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      navigateTo(tab.dataset.tab);
    });
  });

  headerSettingsBtn.addEventListener("click", () => {
    navigateTo("settings");
  });

  bannerSettingsBtn.addEventListener("click", () => {
    navigateTo("settings");
    apiKeyInput.focus();
  });

  emptyScanCta.addEventListener("click", () => {
    navigateTo("scan");
  });

  scanStatTotalBtn.addEventListener("click", () => {
    setLeadsFilter("all");
    navigateTo("leads");
  });

  scanStatHotBtn.addEventListener("click", () => {
    setLeadsFilter("hot");
    navigateTo("leads");
  });

  leadsSearchInput.addEventListener("input", () => {
    leadsSearchQuery = leadsSearchInput.value;
    renderLeadsList();
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      setLeadsFilter(pill.dataset.filter);
    });
  });

  leadsResetFiltersBtn.addEventListener("click", () => {
    leadsSearchQuery = "";
    leadsSearchInput.value = "";
    setLeadsFilter("all");
  });

  reviewBackBtn.addEventListener("click", () => {
    if (editingLeadId) {
      const returnId = editingLeadId;
      editingLeadId = null;
      openDetailScreen(returnId);
    } else {
      navigateTo("scan");
    }
  });

  reviewScanAnotherBtn.addEventListener("click", () => {
    editingLeadId = null;
    activeReviewThumbnail = "";
    clearSelectedPreview();
    hideScanError();
    navigateTo("scan");
  });

  reviewForm.addEventListener("submit", handleSaveLead);

  priorityButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setPriority(btn.dataset.priority);
    });
  });

  detailBackBtn.addEventListener("click", () => {
    navigateTo("leads");
  });

  detailFollowupBtn.addEventListener("click", () => {
    if (activeDetailLeadId) {
      openFollowupScreen(activeDetailLeadId);
    }
  });

  followupBackBtn.addEventListener("click", () => {
    activeFollowupRequestId += 1;
    setFollowupLoading(false);
    if (activeFollowupLeadId) {
      openDetailScreen(activeFollowupLeadId);
    } else {
      navigateTo("leads");
    }
  });

  channelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.channel === followupChannel) {
        return;
      }
      setFollowupChannel(btn.dataset.channel);
      generateFollowup();
    });
  });

  toneButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tone === followupTone) {
        return;
      }
      setFollowupTone(btn.dataset.tone);
      generateFollowup();
    });
  });

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.lang === followupLang) {
        return;
      }
      setFollowupLang(btn.dataset.lang);
      generateFollowup();
    });
  });

  followupMessageInput.addEventListener("input", updateFollowupCounter);
  dismissFollowupErrorBtn.addEventListener("click", hideFollowupError);
  followupRegenerateBtn.addEventListener("click", generateFollowup);
  followupCopyBtn.addEventListener("click", copyFollowupToClipboard);

  followupWhatsappBtn.addEventListener("click", () => {
    const lead = getLeads().find((item) => item.id === activeFollowupLeadId);
    const sanitizedPhone = lead && lead.phone ? lead.phone.replace(/\D/g, "") : "";
    const message = followupMessageInput.value.trim();
    const url = sanitizedPhone
      ? `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  followupEmailBtn.addEventListener("click", () => {
    const lead = getLeads().find((item) => item.id === activeFollowupLeadId);
    const recipient = lead && lead.email ? lead.email.trim() : "";
    const subject = followupSubjectInput.value.trim();
    const body = followupMessageInput.value.trim();
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  });

  function downloadBlobFile(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getDateStamp() {
    return new Date().toISOString().slice(0, 10);
  }

  function escapeCsvCell(value) {
    const str = String(value == null ? "" : value);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, "\"\"")}"`;
    }
    return str;
  }

  function exportLeadsCsv() {
    const leads = getSortedLeads();
    if (leads.length === 0) {
      showToast("No leads to export yet.");
      return;
    }

    const headers = [
      "Name",
      "Arabic Name",
      "Job Title",
      "Company",
      "Phone",
      "Email",
      "Website",
      "LinkedIn",
      "Address",
      "Language",
      "Priority",
      "Notes",
      "Created At",
      "Updated At",
    ];

    const rows = leads.map((lead) => [
      lead.name,
      lead.nameArabic,
      lead.jobTitle,
      lead.company,
      lead.phone,
      lead.email,
      lead.website,
      lead.linkedin,
      lead.address,
      lead.language,
      lead.tag,
      lead.notes,
      lead.createdAt,
      lead.updatedAt,
    ]);

    const csvBody = [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(","))
      .join("\r\n");

    downloadBlobFile(`\uFEFF${csvBody}`, "text/csv;charset=utf-8;", `gitex-leads-${getDateStamp()}.csv`);
    showToast(`Exported ${leads.length} lead${leads.length === 1 ? "" : "s"} to CSV.`);
  }

  function escapeVCardValue(value) {
    return String(value == null ? "" : value)
      .replace(/\\/g, "\\\\")
      .replace(/\r\n|\r|\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  }

  function buildVCardEntry(lead) {
    const displayName = (lead.name || "").trim() || (lead.nameArabic || "").trim() || (lead.company || "").trim() || "GITEX Lead";
    const nameParts = displayName.split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";

    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${escapeVCardValue(displayName)}`,
      `N:${escapeVCardValue(lastName)};${escapeVCardValue(firstName)};;;`,
    ];

    if (lead.company) {
      lines.push(`ORG:${escapeVCardValue(lead.company.trim())}`);
    }
    if (lead.jobTitle) {
      lines.push(`TITLE:${escapeVCardValue(lead.jobTitle.trim())}`);
    }
    if (lead.phone) {
      lines.push(`TEL;TYPE=CELL:${lead.phone.trim()}`);
    }
    if (lead.email) {
      lines.push(`EMAIL;TYPE=INTERNET:${lead.email.trim()}`);
    }
    if (lead.website) {
      const safeSite = buildSafeHttpUrl(lead.website);
      lines.push(`URL:${safeSite || lead.website.trim()}`);
    }
    if (lead.linkedin) {
      const safeLinkedIn = buildSafeHttpUrl(lead.linkedin, true);
      lines.push(`URL:${safeLinkedIn || lead.linkedin.trim()}`);
    }
    if (lead.address) {
      lines.push(`ADR;TYPE=WORK:;;${escapeVCardValue(lead.address.trim())};;;;`);
    }

    const noteSegments = [];
    if (lead.nameArabic) {
      noteSegments.push(`Arabic Name: ${lead.nameArabic.trim()}`);
    }
    if (lead.tag) {
      noteSegments.push(`Priority: ${lead.tag.toUpperCase()}`);
    }
    if (lead.notes) {
      noteSegments.push(lead.notes.trim());
    }
    if (noteSegments.length > 0) {
      lines.push(`NOTE:${escapeVCardValue(noteSegments.join(" | "))}`);
    }

    lines.push("END:VCARD");
    return lines.join("\r\n");
  }

  function exportLeadsVcf(leads, filename) {
    if (!leads || leads.length === 0) {
      showToast("No leads to export yet.");
      return;
    }
    const vcfContent = leads.map(buildVCardEntry).join("\r\n");
    downloadBlobFile(vcfContent, "text/vcard;charset=utf-8;", filename);
    showToast(`Downloaded ${leads.length === 1 ? "contact" : `${leads.length} contacts`} (.vcf).`);
  }

  function openContestModal() {
    const aboutMe = getAboutMe();
    const hasName = Boolean(aboutMe.name.trim());
    contestNameGroup.hidden = hasName;
    contestBuilderNameInput.value = aboutMe.name.trim();
    contestCustomFeatureInput.value = "";
    contestErrorText.textContent = "";
    contestErrorText.hidden = true;
    contestSubmitBtn.disabled = false;
    contestSubmitBtn.textContent = "Submit Entry";
    contestModal.hidden = false;

    if (hasName) {
      contestCustomFeatureInput.focus();
    } else {
      contestBuilderNameInput.focus();
    }
  }

  function closeContestModal() {
    contestModal.hidden = true;
  }

  async function handleContestSubmit(event) {
    event.preventDefault();

    const aboutMe = getAboutMe();
    const builderName = (aboutMe.name || contestBuilderNameInput.value).trim();
    const customFeature = contestCustomFeatureInput.value.trim();

    if (!builderName) {
      contestErrorText.textContent = "Please enter your name.";
      contestErrorText.hidden = false;
      contestBuilderNameInput.focus();
      return;
    }

    if (!customFeature) {
      contestErrorText.textContent = "Please add a 1-line description of your custom feature or branding.";
      contestErrorText.hidden = false;
      contestCustomFeatureInput.focus();
      return;
    }

    const lead = getLeads().find((item) => item.id === activeFollowupLeadId) || {};
    const payload = {
      builderName,
      builderCompany: aboutMe.companyRole || "",
      liveAppUrl: window.location.origin + window.location.pathname,
      hostname: window.location.hostname,
      customFeature,
      scannedLeadName: lead.name || "",
      scannedLeadCompany: lead.company || "",
      followupChannel,
      aiFollowup: followupMessageInput.value.trim(),
      submittedAt: new Date().toISOString(),
    };

    contestErrorText.hidden = true;
    contestSubmitBtn.disabled = true;
    contestSubmitBtn.textContent = "Submitting…";

    try {
      const response = await fetch(CONTEST_SUBMISSIONS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Submission failed (HTTP ${response.status}).`);
      }

      if (!aboutMe.name.trim()) {
        saveAboutMe({ ...aboutMe, name: builderName });
        aboutNameInput.value = builderName;
      }

      closeContestModal();
      showToast("🏆 Submitted! Look at the Live Projector Wall!");
    } catch (error) {
      contestErrorText.textContent = error.message || "Could not submit entry. Please try again.";
      contestErrorText.hidden = false;
    } finally {
      contestSubmitBtn.disabled = false;
      contestSubmitBtn.textContent = "Submit Entry";
    }
  }

  detailVcardBtn.addEventListener("click", () => {
    const lead = getLeads().find((item) => item.id === activeDetailLeadId);
    if (!lead) {
      return;
    }
    const baseName = ((lead.name || lead.nameArabic || lead.company || "contact")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")) || "contact";
    exportLeadsVcf([lead], `${baseName}.vcf`);
  });

  exportCsvBtn.addEventListener("click", exportLeadsCsv);

  exportVcfAllBtn.addEventListener("click", () => {
    exportLeadsVcf(getSortedLeads(), `gitex-leads-${getDateStamp()}.vcf`);
  });

  deleteAllDataBtn.addEventListener("click", () => {
    deleteAllConfirm.hidden = false;
    deleteAllConfirm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  deleteAllCancelBtn.addEventListener("click", () => {
    deleteAllConfirm.hidden = true;
  });

  deleteAllConfirmBtn.addEventListener("click", () => {
    window.localStorage.clear();
    apiKeyInput.value = "";
    aboutNameInput.value = "";
    aboutCompanyRoleInput.value = "";
    aboutPitchInput.value = "";
    leadsSearchQuery = "";
    leadsSearchInput.value = "";
    editingLeadId = null;
    activeDetailLeadId = null;
    activeFollowupLeadId = null;
    activeReviewThumbnail = "";
    clearSelectedPreview();
    deleteAllConfirm.hidden = true;
    syncApiKeyUI();
    syncLeadCountersUI();
    setLeadsFilter("all");
    showToast("All local data cleared.");
  });

  followupSubmitContestBtn.addEventListener("click", openContestModal);
  contestCloseBtn.addEventListener("click", closeContestModal);
  contestCancelBtn.addEventListener("click", closeContestModal);
  contestModal.addEventListener("click", (event) => {
    if (event.target === contestModal) {
      closeContestModal();
    }
  });
  contestForm.addEventListener("submit", handleContestSubmit);

  detailEditBtn.addEventListener("click", () => {
    const lead = getLeads().find((item) => item.id === activeDetailLeadId);
    if (!lead) {
      navigateTo("leads");
      return;
    }
    openReviewScreen(lead, lead.thumbnail, lead.id);
  });

  detailDeleteBtn.addEventListener("click", () => {
    detailDeleteConfirm.hidden = false;
    detailDeleteConfirm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  detailDeleteCancelBtn.addEventListener("click", () => {
    detailDeleteConfirm.hidden = true;
  });

  detailDeleteConfirmBtn.addEventListener("click", () => {
    if (!activeDetailLeadId) {
      return;
    }
    const remaining = getLeads().filter((item) => item.id !== activeDetailLeadId);
    saveLeads(remaining);
    activeDetailLeadId = null;
    detailDeleteConfirm.hidden = true;
    syncLeadCountersUI();
    renderLeadsList();
    navigateTo("leads");
    showToast("Lead deleted.");
  });

  toggleApiKeyBtn.addEventListener("click", () => {
    const isHidden = apiKeyInput.type === "password";
    apiKeyInput.type = isHidden ? "text" : "password";
    toggleApiKeyBtn.textContent = isHidden ? "Hide" : "Show";
    toggleApiKeyBtn.setAttribute("aria-pressed", String(isHidden));
    toggleApiKeyBtn.setAttribute("aria-label", isHidden ? "Hide API key" : "Show API key");
  });

  settingsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const saved = setApiKey(apiKeyInput.value);
    apiKeyInput.value = saved;
    syncApiKeyUI();

    if (saved) {
      showSettingsFeedback("API key saved to local storage.", "success");
    } else {
      showSettingsFeedback("API key cleared.", "neutral");
    }
  });

  clearApiKeyBtn.addEventListener("click", () => {
    setApiKey("");
    apiKeyInput.value = "";
    syncApiKeyUI();
    showSettingsFeedback("API key removed.", "neutral");
  });

  aboutForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const profile = {
      name: aboutNameInput.value.trim(),
      companyRole: aboutCompanyRoleInput.value.trim(),
      pitch: aboutPitchInput.value.trim(),
    };
    saveAboutMe(profile);
    showAboutFeedback("Profile saved for AI follow-ups.", "success");
  });

  cameraInput.addEventListener("change", () => handleFileSelection(cameraInput));
  uploadInput.addEventListener("change", () => handleFileSelection(uploadInput));
  clearPreviewBtn.addEventListener("click", clearSelectedPreview);
  dismissScanErrorBtn.addEventListener("click", hideScanError);

  /* ======================================================================
   * ⚡ PILE BLITZ
   * One photo of a pile of business cards → Gemini detects every card
   * (with bounding boxes), extracts each one, then researches every company
   * in parallel with Google Search grounding, scores fit and writes an
   * icebreaker. Results are ranked hot → cold and saved in one tap.
   * ====================================================================== */
  const BLITZ_MAX_DIMENSION = 2048;
  const BLITZ_RESEARCH_CONCURRENCY = 4;
  const BLITZ_MAX_CARDS = 20;
  const BLITZ_THUMB_DIMENSION = 240;
  const CARD_FIELD_KEYS = Object.keys(CARD_RESPONSE_SCHEMA.properties);

  const BLITZ_DETECT_PROMPT = [
    "This photo may contain ONE or MANY business cards (for example a pile or a spread of cards on a table).",
    `Detect EVERY distinct business card that is visible (up to ${BLITZ_MAX_CARDS}).`,
    "For each card return \"box_2d\" as [ymin, xmin, ymax, xmax] normalized to 0-1000 relative to the image, tightly around that card.",
    "Then extract the contact details printed on that card.",
    "Cards may be in English, Arabic, or bilingual (Arabic and English).",
    "Rules:",
    "- Put the Latin-script person name in \"name\" and the Arabic-script person name in \"nameArabic\" if present.",
    "- Format phone numbers in international format (for example +971...).",
    "- Return an empty string \"\" for any missing or unreadable field.",
    "- NEVER invent, guess, or fabricate any information that is not clearly visible on that card.",
    "- Do not mix details between cards. Skip cards whose text is completely unreadable.",
    "- Order cards from top-left to bottom-right.",
  ].join("\n");

  const BLITZ_DETECT_SCHEMA = {
    type: "OBJECT",
    properties: {
      cards: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            box_2d: { type: "ARRAY", items: { type: "INTEGER" } },
            ...CARD_RESPONSE_SCHEMA.properties,
          },
          required: ["box_2d", ...CARD_RESPONSE_SCHEMA.required],
        },
      },
    },
    required: ["cards"],
  };

  const GENERIC_EMAIL_DOMAINS = new Set([
    "gmail.com", "googlemail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com",
    "icloud.com", "me.com", "aol.com", "proton.me", "protonmail.com", "msn.com",
  ]);

  const blitzInput = document.getElementById("blitz-input");
  const blitzAgainInput = document.getElementById("blitz-again-input");
  const blitzBackBtn = document.getElementById("blitz-back-btn");
  const blitzCountPill = document.getElementById("blitz-count-pill");
  const blitzStage = document.getElementById("blitz-stage");
  const blitzPhoto = document.getElementById("blitz-photo");
  const blitzBoxes = document.getElementById("blitz-boxes");
  const blitzStatusText = document.getElementById("blitz-status-text");
  const blitzTimer = document.getElementById("blitz-timer");
  const blitzProgressBar = document.getElementById("blitz-progress-bar");
  const blitzErrorBanner = document.getElementById("blitz-error-banner");
  const blitzErrorText = document.getElementById("blitz-error-text");
  const blitzResultsEl = document.getElementById("blitz-results");
  const blitzActions = document.getElementById("blitz-actions");
  const blitzSaveBtn = document.getElementById("blitz-save-btn");
  const detailIntelCard = document.getElementById("detail-intel-card");
  const detailIntelScore = document.getElementById("detail-intel-score");
  const detailIntelBody = document.getElementById("detail-intel-body");

  let activeBlitzId = 0;
  let blitzResults = [];
  let blitzTimerHandle = null;

  function getEmailDomain(email) {
    const domain = ((email || "").split("@")[1] || "").trim().toLowerCase();
    return domain && !GENERIC_EMAIL_DOMAINS.has(domain) ? domain : "";
  }

  function fitScoreToTag(score) {
    if (score >= 75) return "hot";
    if (score >= 45) return "warm";
    return "cold";
  }

  function scoreColor(score) {
    if (score >= 75) return "#ff3d00";
    if (score >= 45) return "#ffb300";
    return "#90a4ae";
  }

  function applyScoreRing(el, score) {
    el.style.setProperty("--score", String(score));
    el.style.setProperty("--score-color", scoreColor(score));
    el.firstElementChild.textContent = String(score);
    el.title = `AI fit score ${score}/100`;
  }

  function normalizeBox(raw) {
    if (!Array.isArray(raw) || raw.length !== 4) return null;
    const [a, b, c, d] = raw.map((v) => Math.max(0, Math.min(1000, Number(v) || 0)));
    const box = { ymin: Math.min(a, c), xmin: Math.min(b, d), ymax: Math.max(a, c), xmax: Math.max(b, d) };
    if (box.ymax - box.ymin < 10 || box.xmax - box.xmin < 10) return null;
    return box;
  }

  function cropCardThumbnail(img, box) {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    const pad = 8;
    const sx = Math.max(0, ((box.xmin - pad) / 1000) * srcW);
    const sy = Math.max(0, ((box.ymin - pad) / 1000) * srcH);
    const ex = Math.min(srcW, ((box.xmax + pad) / 1000) * srcW);
    const ey = Math.min(srcH, ((box.ymax + pad) / 1000) * srcH);
    const sw = ex - sx;
    const sh = ey - sy;
    if (sw < 4 || sh < 4) return "";
    const scale = Math.min(1, BLITZ_THUMB_DIMENSION / Math.max(sw, sh));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(sw * scale));
    canvas.height = Math.max(1, Math.round(sh * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.8);
  }

  async function callGeminiGrounded(apiKey, prompt) {
    const endpoint = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const send = async (useSearch) => {
      const body = { contents: [{ parts: [{ text: prompt }] }] };
      if (useSearch) {
        body.tools = [{ google_search: {} }];
      }
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const err = new Error((payload && payload.error && payload.error.message) || `Gemini request failed (HTTP ${response.status}).`);
        err.status = response.status;
        throw err;
      }
      return payload;
    };

    let payload;
    let grounded = true;
    try {
      payload = await send(true);
    } catch (error) {
      // Model/key without Search grounding → still give an answer, just ungrounded.
      if (error.status !== 400 && error.status !== 403) throw error;
      grounded = false;
      payload = await send(false);
    }

    const candidate = payload?.candidates?.[0];
    const text = (candidate?.content?.parts || []).map((part) => part.text || "").join("").trim();
    const seen = new Set();
    const sources = [];
    (candidate?.groundingMetadata?.groundingChunks || []).forEach((chunk) => {
      const web = chunk && chunk.web;
      const href = web && buildSafeHttpUrl(web.uri);
      const title = ((web && web.title) || "").trim();
      const key = title || href;
      if (href && !seen.has(key) && sources.length < 3) {
        seen.add(key);
        sources.push({ title: title || "source", url: href });
      }
    });
    return { text, sources, grounded: grounded && sources.length > 0 };
  }

  function parseLooseJson(text) {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const body = fenced ? fenced[1] : text;
    const start = body.indexOf("{");
    const end = body.lastIndexOf("}");
    if (start === -1 || end <= start) {
      throw new Error("Research came back without structured data.");
    }
    return JSON.parse(body.slice(start, end + 1));
  }

  function buildResearchPrompt(card, aboutMe) {
    return [
      "You are a sharp B2B sales-intelligence analyst at GITEX Global in Dubai.",
      "Use Google Search to research the company (and the person if notable) from this business card.",
      "",
      "Business card:",
      `- Name: ${card.name || card.nameArabic || "(unknown)"}`,
      `- Job Title: ${card.jobTitle || "(unknown)"}`,
      `- Company: ${card.company || "(unknown)"}`,
      `- Website: ${card.website || "(none)"}`,
      `- Email domain: ${getEmailDomain(card.email) || "(none)"}`,
      `- Location: ${card.address || "(unknown)"}`,
      "",
      "Me (the person who collected this card):",
      `- Company & Role: ${aboutMe.companyRole || "(not provided)"}`,
      `- What I do / looking for at GITEX: ${aboutMe.pitch || "(not provided)"}`,
      "",
      "Reply with ONLY a JSON object, no other text:",
      "{",
      "  \"companySummary\": \"one short sentence on what the company does\",",
      "  \"recentNews\": \"the single most recent notable news item about the company with month/year, or \\\"\\\" if none found\",",
      "  \"fitScore\": 0-100 integer: how valuable this lead is for ME (decision power of their role x relevance to what I do x company momentum),",
      "  \"fitReason\": \"max 12 words explaining the score\",",
      "  \"icebreaker\": \"one natural, friendly opening sentence for my follow-up that references their company or recent news (not creepy)\"",
      "}",
      "Rules: NEVER invent news, funding or facts. If search finds nothing, say so in companySummary and keep recentNews empty.",
      "If my profile is not provided, score mainly on seniority and company momentum.",
    ].join("\n");
  }

  function cleanText(value, max = 400) {
    return typeof value === "string" ? value.trim().slice(0, max) : "";
  }

  async function researchLead(apiKey, card, aboutMe) {
    if (!card.company && !card.website && !getEmailDomain(card.email)) {
      return {
        fitScore: 30,
        companySummary: "",
        recentNews: "",
        fitReason: "No company on the card to research.",
        icebreaker: "",
        sources: [],
        grounded: false,
        researchedAt: new Date().toISOString(),
      };
    }
    const { text, sources, grounded } = await callGeminiGrounded(apiKey, buildResearchPrompt(card, aboutMe));
    const data = parseLooseJson(text);
    return {
      fitScore: Math.max(0, Math.min(100, Math.round(Number(data.fitScore) || 0))),
      companySummary: cleanText(data.companySummary),
      recentNews: cleanText(data.recentNews),
      fitReason: cleanText(data.fitReason, 160),
      icebreaker: cleanText(data.icebreaker),
      sources,
      grounded,
      researchedAt: new Date().toISOString(),
    };
  }

  async function runPool(items, limit, worker) {
    let next = 0;
    const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        await worker(items[index], index);
      }
    });
    await Promise.all(runners);
  }

  function renderIntelInto(container, intel, errorMessage) {
    const parts = [];
    const addP = (text, className) => {
      if (!text) return;
      const p = document.createElement("p");
      if (className) p.className = className;
      p.textContent = text;
      parts.push(p);
    };

    if (errorMessage) {
      addP(`⚠️ Live research failed (${errorMessage}). Card details are still saved.`, "blitz-intel__muted");
    }
    addP(intel.companySummary ? `🏢 ${intel.companySummary}` : "");
    addP(intel.recentNews ? `📰 ${intel.recentNews}` : "");
    if (intel.icebreaker) {
      const quote = document.createElement("blockquote");
      quote.className = "blitz-intel__icebreaker";
      quote.textContent = `💬 “${intel.icebreaker}”`;
      parts.push(quote);
    }
    addP(intel.fitReason ? `🎯 ${intel.fitReason}` : "", "blitz-intel__muted");

    if (Array.isArray(intel.sources) && intel.sources.length) {
      const wrap = document.createElement("div");
      wrap.className = "blitz-intel__sources";
      intel.sources.forEach((source) => {
        const href = buildSafeHttpUrl(source.url);
        if (!href) return;
        const a = document.createElement("a");
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = `🔗 ${source.title}`;
        wrap.appendChild(a);
      });
      parts.push(wrap);
    } else if (!errorMessage && intel.companySummary) {
      addP("Not grounded in live search results — double-check before quoting.", "blitz-intel__muted");
    }

    container.replaceChildren(...parts);
  }

  function renderDetailIntel(lead) {
    const intel = lead.intel;
    if (!intel || !Number.isFinite(intel.fitScore)) {
      detailIntelCard.hidden = true;
      detailIntelBody.replaceChildren();
      return;
    }
    applyScoreRing(detailIntelScore, intel.fitScore);
    renderIntelInto(detailIntelBody, intel, "");
    detailIntelCard.hidden = false;
  }

  function setBlitzStatus(text) {
    blitzStatusText.textContent = text;
  }

  function setBlitzProgress(fraction) {
    blitzProgressBar.style.width = `${Math.round(Math.max(0, Math.min(1, fraction)) * 100)}%`;
  }

  function stopBlitzTimer() {
    if (blitzTimerHandle) {
      clearInterval(blitzTimerHandle);
      blitzTimerHandle = null;
    }
  }

  function startBlitzTimer(startedAt) {
    stopBlitzTimer();
    blitzTimer.textContent = "0.0s";
    blitzTimerHandle = setInterval(() => {
      blitzTimer.textContent = `${((performance.now() - startedAt) / 1000).toFixed(1)}s`;
    }, 100);
  }

  function resetBlitzScreen() {
    blitzResults = [];
    blitzBoxes.replaceChildren();
    blitzResultsEl.replaceChildren();
    blitzPhoto.removeAttribute("src");
    blitzActions.hidden = true;
    blitzErrorBanner.hidden = true;
    blitzCountPill.hidden = true;
    blitzSaveBtn.disabled = true;
    blitzSaveBtn.hidden = false;
    blitzStage.classList.remove("is-scanning");
    setBlitzProgress(0);
    setBlitzStatus("📸 Loading photo…");
  }

  function getResultDisplayName(fields) {
    return fields.name || fields.nameArabic || fields.company || "Unnamed Lead";
  }

  function renderBlitzBoxes() {
    const nodes = [];
    blitzResults.forEach((result, index) => {
      if (!result.box) return;
      const el = document.createElement("div");
      el.className = "blitz-box";
      el.style.top = `${result.box.ymin / 10}%`;
      el.style.left = `${result.box.xmin / 10}%`;
      el.style.height = `${(result.box.ymax - result.box.ymin) / 10}%`;
      el.style.width = `${(result.box.xmax - result.box.xmin) / 10}%`;
      el.style.animationDelay = `${index * 110}ms`;
      const num = document.createElement("span");
      num.className = "blitz-box__num";
      num.textContent = String(index + 1);
      el.appendChild(num);
      result.boxEl = el;
      nodes.push(el);
    });
    blitzBoxes.replaceChildren(...nodes);
  }

  function updateBlitzSaveButton() {
    const count = blitzResults.filter((r) => r.selected).length;
    blitzSaveBtn.textContent = count ? `💾 Save ${count} lead${count === 1 ? "" : "s"}` : "Select leads to save";
    blitzSaveBtn.disabled = count === 0;
  }

  function createBlitzResultCard(result, index) {
    const card = document.createElement("article");
    card.className = "card blitz-lead is-researching";
    card.style.animationDelay = `${index * 70}ms`;

    const head = document.createElement("div");
    head.className = "blitz-lead__head";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "blitz-lead__check";
    check.checked = result.selected;
    check.setAttribute("aria-label", `Save ${getResultDisplayName(result.fields)}`);
    check.addEventListener("change", () => {
      result.selected = check.checked;
      card.classList.toggle("is-excluded", !check.checked);
      updateBlitzSaveButton();
    });

    const rank = document.createElement("span");
    rank.className = "blitz-lead__rank";
    rank.textContent = String(index + 1);

    let visual;
    if (result.thumbnail) {
      visual = document.createElement("img");
      visual.className = "blitz-lead__thumb";
      visual.src = result.thumbnail;
      visual.alt = "";
    } else {
      visual = document.createElement("span");
      visual.className = "lead-card__avatar";
      visual.textContent = getInitials(result.fields);
    }

    const names = document.createElement("div");
    names.className = "blitz-lead__names";
    const nameEl = document.createElement("p");
    nameEl.className = "blitz-lead__name";
    nameEl.textContent = getResultDisplayName(result.fields);
    names.appendChild(nameEl);
    const sub = formatRoleAndCompany(result.fields);
    if (sub) {
      const subEl = document.createElement("p");
      subEl.className = "blitz-lead__sub";
      subEl.textContent = sub;
      names.appendChild(subEl);
    }

    const score = document.createElement("span");
    score.className = "blitz-score";
    score.appendChild(document.createElement("span"));
    score.firstElementChild.textContent = "…";

    head.append(check, rank, visual, names, score);

    const intel = document.createElement("div");
    intel.className = "blitz-intel";
    if (result.duplicate) {
      const dup = document.createElement("p");
      dup.className = "blitz-intel__muted";
      dup.textContent = "♻️ Already in your leads — unticked so you don't save it twice.";
      intel.appendChild(dup);
    }
    for (let i = 0; i < 3; i += 1) {
      const line = document.createElement("div");
      line.className = "blitz-shimmer";
      intel.appendChild(line);
    }

    card.append(head, intel);
    if (!result.selected) card.classList.add("is-excluded");
    result.el = card;
    result.rankEl = rank;
    result.scoreEl = score;
    result.intelEl = intel;
    return card;
  }

  function updateBlitzResultCard(result) {
    const scoreValue = result.intel.fitScore;
    const tag = fitScoreToTag(scoreValue);
    result.el.classList.remove("is-researching", "blitz-lead--hot", "blitz-lead--warm", "blitz-lead--cold");
    result.el.classList.add(`blitz-lead--${tag}`);
    applyScoreRing(result.scoreEl, scoreValue);
    renderIntelInto(result.intelEl, result.intel, result.error);
    if (result.duplicate) {
      const dup = document.createElement("p");
      dup.className = "blitz-intel__muted";
      dup.textContent = "♻️ Already in your leads — unticked so you don't save it twice.";
      result.intelEl.prepend(dup);
    }
    if (result.boxEl) {
      result.boxEl.classList.remove("blitz-box--hot", "blitz-box--warm", "blitz-box--cold");
      result.boxEl.classList.add(`blitz-box--${tag}`);
    }
  }

  function rankBlitzResults() {
    const medals = ["🥇", "🥈", "🥉"];
    const ranked = blitzResults
      .slice()
      .sort((a, b) => (b.intel?.fitScore ?? -1) - (a.intel?.fitScore ?? -1));
    ranked.forEach((result, index) => {
      result.rankEl.textContent = medals[index] || String(index + 1);
      result.el.style.animation = "none";
      void result.el.offsetWidth; // restart entrance animation for the re-ranked list
      result.el.style.animation = "";
      result.el.style.animationDelay = `${index * 60}ms`;
    });
    blitzResultsEl.replaceChildren(...ranked.map((r) => r.el));
    blitzResults = ranked;
  }

  function showBlitzError(message) {
    blitzErrorText.textContent = message;
    blitzErrorBanner.hidden = false;
  }

  async function handleBlitzSelection(input) {
    const file = input.files && input.files[0];
    input.value = "";
    if (!file) return;

    const apiKey = getApiKey();
    if (!apiKey) {
      navigateTo("settings");
      apiKeyInput.focus();
      showToast("Please save your Gemini API key before running a Pile Blitz.");
      return;
    }

    const blitzId = ++activeBlitzId;
    const isStale = () => blitzId !== activeBlitzId;
    resetBlitzScreen();
    navigateTo("blitz");
    const startedAt = performance.now();
    startBlitzTimer(startedAt);

    try {
      const img = await loadImageFromFile(file);
      if (isStale()) return;

      const full = renderResizedJpeg(img, BLITZ_MAX_DIMENSION, JPEG_QUALITY);
      blitzPhoto.src = full.dataUrl;
      blitzStage.classList.add("is-scanning");
      setBlitzStatus("🔍 Gemini is hunting for every card in the pile…");
      setBlitzProgress(0.08);

      const detection = await callGeminiJson(
        apiKey,
        [
          { text: BLITZ_DETECT_PROMPT },
          { inlineData: { mimeType: "image/jpeg", data: full.base64 } },
        ],
        BLITZ_DETECT_SCHEMA,
        "Gemini returned an empty response. Try a sharper, top-down photo."
      );
      if (isStale()) return;

      const rawCards = Array.isArray(detection && detection.cards) ? detection.cards : [];
      const existing = getLeads();
      const knownEmails = new Set(existing.map((l) => (l.email || "").trim().toLowerCase()).filter(Boolean));
      const knownPhones = new Set(existing.map((l) => (l.phone || "").replace(/[^\d]/g, "")).filter((p) => p.length >= 7));

      blitzResults = rawCards
        .map((card) => {
          const fields = {};
          CARD_FIELD_KEYS.forEach((key) => {
            fields[key] = typeof card[key] === "string" ? card[key].trim() : "";
          });
          return { fields, box: normalizeBox(card.box_2d) };
        })
        .filter(({ fields }) => fields.name || fields.nameArabic || fields.company || fields.email || fields.phone)
        .slice(0, BLITZ_MAX_CARDS)
        .map(({ fields, box }) => {
          const email = fields.email.toLowerCase();
          const phone = fields.phone.replace(/[^\d]/g, "");
          const duplicate = (email && knownEmails.has(email)) || (phone.length >= 7 && knownPhones.has(phone));
          return {
            fields,
            box,
            thumbnail: box ? cropCardThumbnail(img, box) : "",
            intel: null,
            error: "",
            duplicate,
            selected: !duplicate,
          };
        });

      blitzStage.classList.remove("is-scanning");

      if (!blitzResults.length) {
        throw new Error("No readable business cards found. Try a sharper, top-down photo in good light.");
      }

      const total = blitzResults.length;
      renderBlitzBoxes();
      blitzResultsEl.replaceChildren(...blitzResults.map((r, i) => createBlitzResultCard(r, i)));
      blitzCountPill.textContent = `${total} card${total === 1 ? "" : "s"}`;
      blitzCountPill.hidden = false;
      setBlitzStatus(`🃏 ${total} card${total === 1 ? "" : "s"} found — researching each company live…`);
      setBlitzProgress(0.25);

      const aboutMe = getAboutMe();
      let done = 0;
      await runPool(blitzResults, BLITZ_RESEARCH_CONCURRENCY, async (result) => {
        try {
          result.intel = await researchLead(apiKey, result.fields, aboutMe);
        } catch (error) {
          result.error = (error && error.message) || "unknown error";
          result.intel = { fitScore: 40, companySummary: "", recentNews: "", fitReason: "", icebreaker: "", sources: [], grounded: false };
        }
        if (isStale()) return;
        done += 1;
        setBlitzProgress(0.25 + (0.75 * done) / total);
        setBlitzStatus(`🧠 Researched ${done}/${total}…`);
        updateBlitzResultCard(result);
      });
      if (isStale()) return;

      rankBlitzResults();
      stopBlitzTimer();
      const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
      blitzTimer.textContent = `${seconds}s`;
      const hot = blitzResults.filter((r) => fitScoreToTag(r.intel.fitScore) === "hot").length;
      setBlitzStatus(`⚡ ${total} lead${total === 1 ? "" : "s"} found, researched & ranked · ${hot} 🔥 hot`);
      setBlitzProgress(1);
      updateBlitzSaveButton();
      blitzActions.hidden = false;
      showToast(`⚡ ${total} leads researched in ${seconds}s`);
    } catch (error) {
      if (isStale()) return;
      stopBlitzTimer();
      blitzStage.classList.remove("is-scanning");
      setBlitzStatus("Blitz stopped.");
      showBlitzError((error && error.message) || "Pile Blitz failed. Please try again.");
      blitzSaveBtn.hidden = true;
      blitzActions.hidden = false;
    }
  }

  function saveBlitzLeads() {
    const chosen = blitzResults.filter((r) => r.selected && r.intel);
    if (!chosen.length) return;

    const nowMs = Date.now();
    const newLeads = chosen.map((result, index) => {
      // Offset timestamps by rank so the leads list keeps the ranked order.
      const stamp = new Date(nowMs - index).toISOString();
      const { fitScore, companySummary, recentNews, fitReason, icebreaker, sources, researchedAt } = result.intel;
      return {
        id: generateLeadId(),
        createdAt: stamp,
        updatedAt: stamp,
        ...result.fields,
        notes: `⚡ Pile Blitz at GITEX${fitReason ? ` — ${fitReason}` : ""}`,
        tag: fitScoreToTag(fitScore),
        thumbnail: sanitizeThumbnail(result.thumbnail),
        intel: { fitScore, companySummary, recentNews, fitReason, icebreaker, sources, researchedAt: researchedAt || stamp },
      };
    });

    try {
      saveLeads([...newLeads, ...getLeads()]);
    } catch {
      showToast("Storage is full — could not save these leads.");
      return;
    }

    activeBlitzId += 1;
    syncLeadCountersUI();
    setLeadsFilter("all");
    navigateTo("leads");
    showToast(`💾 ${newLeads.length} lead${newLeads.length === 1 ? "" : "s"} saved from the pile!`);
  }

  blitzInput.addEventListener("change", () => handleBlitzSelection(blitzInput));
  blitzAgainInput.addEventListener("change", () => handleBlitzSelection(blitzAgainInput));
  blitzSaveBtn.addEventListener("click", saveBlitzLeads);
  blitzBackBtn.addEventListener("click", () => {
    activeBlitzId += 1;
    stopBlitzTimer();
    navigateTo("scan");
  });

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }
  }

  function init() {
    const aboutMe = getAboutMe();
    aboutNameInput.value = aboutMe.name;
    aboutCompanyRoleInput.value = aboutMe.companyRole;
    aboutPitchInput.value = aboutMe.pitch;

    apiKeyInput.value = getApiKey();
    syncApiKeyUI();
    syncLeadCountersUI();
    renderLeadsList();
    navigateTo("scan");
    startDubaiClock();
    const scanStatAiBtn = document.getElementById("scan-stat-ai-btn");
    if (scanStatAiBtn) {
      scanStatAiBtn.addEventListener("click", () => {
        setLeadsFilter("all");
        navigateTo("leads");
      });
    }
    registerServiceWorker();
  }

  init();
})();
