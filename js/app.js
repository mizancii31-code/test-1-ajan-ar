/**
 * Vektör Kurumsal Çözümler A.Ş.
 * Tema Yönetimi, Mobil Menü, Çerez Tercihi ve Canlı İletişim Formu Doğrulama
 */
(function () {
  'use strict';

  const THEME_STORAGE_KEY = 'vektor_theme_preference';
  const COOKIE_STORAGE_KEY = 'vektor_cookie_consent';
  const INQUIRY_STORAGE_KEY = 'vektor_contact_inquiries';

  const DEPARTMENT_DETAILS = {
    genel: {
      label: 'Genel Kurumsal Bilgi',
      sla: 'Ortalama dönüş süresi: 1 iş günü (09:00 - 18:00)'
    },
    satis: {
      label: 'Satış ve Kurumsal Teklif',
      sla: 'Ortalama dönüş süresi: 4 iş saati içinde uzman ataması yapılır.'
    },
    destek: {
      label: 'Teknik Destek ve Altyapı',
      sla: 'Ortalama dönüş süresi: Kritik taleplerde 2 iş saati.'
    },
    ik: {
      label: 'İnsan Kaynakları ve Kariyer',
      sla: 'Ortalama dönüş süresi: 3 iş günü içinde değerlendirme dönüşü.'
    },
    kvkk: {
      label: 'KVKK İlgili Kişi Başvurusu',
      sla: 'Yasal süre: 6698 sayılı Kanun Madde 13 uyarınca en geç 30 gün içinde ücretsiz yanıtlanır.'
    }
  };

  /* ------------------------------------------------------------------------
     Tema (Aydınlık / Karanlık) Yönetimi
     ------------------------------------------------------------------------ */
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch (_) {
      // Depolama erişimi kısıtlıysa sistem tercihine geç
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const toggleBtn = document.getElementById('themeToggle');
    if (toggleBtn) {
      const isDark = theme === 'dark';
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Aydınlık temaya geç' : 'Karanlık temaya geç');
      toggleBtn.innerHTML = isDark
        ? '<span aria-hidden="true">☀️</span><span>Aydınlık</span>'
        : '<span aria-hidden="true">🌙</span><span>Karanlık</span>';
    }
  }

  function initThemeToggle() {
    applyTheme(getPreferredTheme());
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;

    toggleBtn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (_) {
        // Yoksay
      }
    });
  }

  /* ------------------------------------------------------------------------
     Mobil Navigasyon Menüsü
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mainNav');
    if (!menuBtn || !nav) return;

    menuBtn.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     Çerez (Cookie) Aydınlatma Bildirimi
     ------------------------------------------------------------------------ */
  function saveCookieChoice(level) {
    try {
      localStorage.setItem(
        COOKIE_STORAGE_KEY,
        JSON.stringify({ level: level, updatedAt: new Date().toISOString() })
      );
    } catch (_) {
      // Yoksay
    }
    const banner = document.getElementById('cookieBanner');
    if (banner) {
      banner.hidden = true;
    }
  }

  function initCookieBanner() {
    const banner = document.getElementById('cookieBanner');
    if (!banner) return;

    let hasConsent = false;
    try {
      hasConsent = Boolean(localStorage.getItem(COOKIE_STORAGE_KEY));
    } catch (_) {
      hasConsent = false;
    }

    if (!hasConsent) {
      banner.hidden = false;
    }

    const acceptAllBtn = document.getElementById('cookieAcceptAll');
    const essentialOnlyBtn = document.getElementById('cookieEssentialOnly');
    const reopenBtn = document.getElementById('reopenCookieSettings');

    if (acceptAllBtn) {
      acceptAllBtn.addEventListener('click', function () {
        saveCookieChoice('all');
      });
    }

    if (essentialOnlyBtn) {
      essentialOnlyBtn.addEventListener('click', function () {
        saveCookieChoice('essential');
      });
    }

    if (reopenBtn) {
      reopenBtn.addEventListener('click', function () {
        banner.hidden = false;
      });
    }
  }

  /* ------------------------------------------------------------------------
     İletişim Formu Canlı Doğrulama ve Gönderim
     ------------------------------------------------------------------------ */
  function validateField(field) {
    const id = field.id;
    const rawValue = field.type === 'checkbox' ? field.checked : field.value.trim();
    let errorMsg = '';

    if (id === 'fullName') {
      if (!rawValue) {
        errorMsg = 'Ad ve soyad alanı zorunludur.';
      } else if (rawValue.length < 3 || rawValue.split(/\s+/).length < 2) {
        errorMsg = 'Lütfen adınızı ve soyadınızı eksiksiz giriniz.';
      }
    } else if (id === 'email') {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!rawValue) {
        errorMsg = 'E-posta adresi zorunludur.';
      } else if (!emailPattern.test(rawValue)) {
        errorMsg = 'Geçerli bir kurumsal veya kişisel e-posta adresi giriniz.';
      }
    } else if (id === 'phone') {
      if (rawValue) {
        const digits = rawValue.replace(/\D/g, '');
        if (digits.length < 10 || digits.length > 13) {
          errorMsg = 'Telefon numarası 10-13 rakam arasında olmalıdır (ör. 0532 123 45 67).';
        }
      }
    } else if (id === 'department') {
      if (!rawValue || !DEPARTMENT_DETAILS[rawValue]) {
        errorMsg = 'Lütfen ilgili departmanı seçiniz.';
      }
    } else if (id === 'subject') {
      if (!rawValue) {
        errorMsg = 'Konu başlığı zorunludur.';
      } else if (rawValue.length < 5) {
        errorMsg = 'Konu başlığı en az 5 karakter olmalıdır.';
      }
    } else if (id === 'message') {
      if (!rawValue) {
        errorMsg = 'Mesaj alanı zorunludur.';
      } else if (rawValue.length < 15) {
        errorMsg = 'Mesajınız en az 15 karakter uzunluğunda olmalıdır.';
      } else if (rawValue.length > 1000) {
        errorMsg = 'Mesajınız en fazla 1000 karakter olabilir.';
      }
    } else if (id === 'kvkkConsent') {
      if (!rawValue) {
        errorMsg = 'Devam edebilmek için KVKK Aydınlatma Metni onay kutusunu işaretlemeniz zorunludur.';
      }
    }

    const feedbackEl = document.getElementById(id + 'Error');
    if (id === 'kvkkConsent') {
      const wrapper = document.getElementById('kvkkConsentGroup');
      if (wrapper) {
        wrapper.classList.toggle('is-invalid', Boolean(errorMsg));
      }
    } else {
      field.classList.toggle('is-invalid', Boolean(errorMsg));
      const isOptionalEmpty = id === 'phone' && !rawValue;
      field.classList.toggle('is-valid', !errorMsg && !isOptionalEmpty);
    }

    if (feedbackEl) {
      feedbackEl.textContent = errorMsg;
    }

    return !errorMsg;
  }

  function updateDepartmentSla(selectEl) {
    const slaBox = document.getElementById('departmentSlaBox');
    if (!slaBox) return;
    const info = DEPARTMENT_DETAILS[selectEl.value];
    if (info) {
      slaBox.innerHTML = '<strong>' + info.label + ':</strong> ' + info.sla;
      slaBox.hidden = false;
    } else {
      slaBox.hidden = true;
    }
  }

  function renderSubmissionHistory() {
    const container = document.getElementById('submissionHistoryList');
    const section = document.getElementById('submissionHistorySection');
    if (!container || !section) return;

    let items = [];
    try {
      items = JSON.parse(localStorage.getItem(INQUIRY_STORAGE_KEY) || '[]');
    } catch (_) {
      items = [];
    }

    if (!Array.isArray(items) || items.length === 0) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    container.innerHTML = items
      .slice(0, 5)
      .map(function (item) {
        return (
          '<div class="submission-item">' +
          '<strong>' + item.reference + '</strong> — ' +
          item.departmentLabel + ' | <span>' + item.subject + '</span> ' +
          '<div class="char-counter">Tarih: ' + item.submittedAt + '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const fieldIds = ['fullName', 'email', 'phone', 'department', 'subject', 'message', 'kvkkConsent'];
    const fields = fieldIds
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    // URL parametresiyle departman seçimi (?departman=kvkk)
    const deptSelect = document.getElementById('department');
    if (deptSelect) {
      const params = new URLSearchParams(window.location.search);
      const presetDept = params.get('departman');
      if (presetDept && DEPARTMENT_DETAILS[presetDept]) {
        deptSelect.value = presetDept;
      }
      updateDepartmentSla(deptSelect);
      deptSelect.addEventListener('change', function () {
        updateDepartmentSla(deptSelect);
      });
    }

    // Canlı karakter sayacı
    const messageEl = document.getElementById('message');
    const counterEl = document.getElementById('messageCounter');
    if (messageEl && counterEl) {
      const updateCount = function () {
        counterEl.textContent = messageEl.value.length + ' / 1000';
      };
      messageEl.addEventListener('input', updateCount);
      updateCount();
    }

    // Alan bazlı canlı validasyon
    fields.forEach(function (field) {
      const eventName = field.tagName === 'SELECT' || field.type === 'checkbox' ? 'change' : 'input';
      field.addEventListener(eventName, function () {
        validateField(field);
      });
      field.addEventListener('blur', function () {
        validateField(field);
      });
    });

    // Form gönderimi
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      let allValid = true;
      let firstInvalid = null;

      fields.forEach(function (field) {
        const valid = validateField(field);
        if (!valid && allValid) {
          allValid = false;
          firstInvalid = field;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const deptKey = deptSelect ? deptSelect.value : 'genel';
      const deptInfo = DEPARTMENT_DETAILS[deptKey] || DEPARTMENT_DETAILS.genel;
      const refCode = 'VKT-2026-' + Math.floor(100000 + Math.random() * 900000);
      const nowStr = new Date().toLocaleString('tr-TR');

      const record = {
        reference: refCode,
        fullName: escapeHtml(document.getElementById('fullName').value.trim()),
        email: escapeHtml(document.getElementById('email').value.trim()),
        departmentLabel: deptInfo.label,
        subject: escapeHtml(document.getElementById('subject').value.trim()),
        submittedAt: nowStr
      };

      try {
        const existing = JSON.parse(localStorage.getItem(INQUIRY_STORAGE_KEY) || '[]');
        const updated = [record].concat(Array.isArray(existing) ? existing : []).slice(0, 10);
        localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(updated));
      } catch (_) {
        // Yoksay
      }

      const resultBox = document.getElementById('formResult');
      if (resultBox) {
        resultBox.hidden = false;
        resultBox.innerHTML =
          '<h3>Talebiniz Başarıyla Kaydedildi</h3>' +
          '<p>Sayın <strong>' + record.fullName + '</strong>, <strong>' + record.departmentLabel +
          '</strong> birimine iletilen mesajınız alınmıştır.</p>' +
          '<p><strong>Takip Kodu:</strong> ' + refCode + ' &bull; <strong>Kayıt Zamanı:</strong> ' + nowStr + '</p>';
      }

      form.reset();
      fields.forEach(function (field) {
        field.classList.remove('is-valid', 'is-invalid');
        const fb = document.getElementById(field.id + 'Error');
        if (fb) fb.textContent = '';
      });
      if (counterEl) counterEl.textContent = '0 / 1000';
      if (deptSelect) updateDepartmentSla(deptSelect);

      renderSubmissionHistory();
    });

    const resetBtn = document.getElementById('resetFormBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        fields.forEach(function (field) {
          field.classList.remove('is-valid', 'is-invalid');
          const fb = document.getElementById(field.id + 'Error');
          if (fb) fb.textContent = '';
        });
        const wrapper = document.getElementById('kvkkConsentGroup');
        if (wrapper) wrapper.classList.remove('is-invalid');
        if (counterEl) counterEl.textContent = '0 / 1000';
        if (deptSelect) updateDepartmentSla(deptSelect);
        const resultBox = document.getElementById('formResult');
        if (resultBox) resultBox.hidden = true;
      });
    }

    renderSubmissionHistory();
  }

  /* ------------------------------------------------------------------------
     KVKK Sayfası Yardımcıları
     ------------------------------------------------------------------------ */
  function initKvkkHelpers() {
    const printBtn = document.getElementById('printKvkkBtn');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Başlatma
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initMobileMenu();
    initCookieBanner();
    initContactForm();
    initKvkkHelpers();
  });
})();
