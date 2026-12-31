/**
 * مؤسسة أعمال الساندوتش بانل بالرياض - المحرك البرمجي الموحد
 * تتبع معتمد وفوري لإعلانات Google Ads بدون تكرار أو أخطاء على الجوال
 */

const CONFIG = {
  CLIENT_PHONE: "0573620872",
  CLIENT_WHATSAPP: "966573620872",
  DEV_PHONES_EXCLUDED: ["966550955223", "0550955223"],
  // ملاحظة: استبدل المعرّفات التالية بمعرّفات حساب Google Ads الخاص بهذه الحملة إن تغيّر الحساب
  GOOGLE_ADS_ID: "AW-18377045392",
  CONVERSION_LABEL_CALL: "QE90CIrp3OMcEJDr7bpE",
  CONVERSION_LABEL_WHATSAPP: "pyaYCI3p3OMcEJDr7bpE",
  CONVERSION_LABEL_FORM: "Upn_CI3e2eMcEJDr7bpE"
};

// =========================================================================
// 1. التهيئة التلقائية لـ Google Tag في النطاق العام (Global Scope)
// =========================================================================
(function initGoogleAdsTag() {
  const id = (CONFIG.GOOGLE_ADS_ID || "").trim();
  if (!/^AW-[A-Za-z0-9_-]+$/.test(id)) return;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", id);
  }

  const existing = document.querySelector('script[src*="googletagmanager.com/gtag/js"]');
  if (!existing && !document.getElementById("google-ads-tag")) {
    const scriptTag = document.createElement("script");
    scriptTag.id = "google-ads-tag";
    scriptTag.async = true;
    scriptTag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    (document.head || document.documentElement).appendChild(scriptTag);
  }
})();

// دالة إرسال الإحالة الرسمية مع منع التكرار السريع (Debounce 2000ms)
const lastConversionMap = {};
function trackConversion(type) {
  const id = (CONFIG.GOOGLE_ADS_ID || "").trim();
  if (!/^AW-[A-Za-z0-9_-]+$/.test(id)) return;
  if (typeof window.gtag !== "function") return;

  let label = "";
  if (type === "call") label = CONFIG.CONVERSION_LABEL_CALL;
  else if (type === "whatsapp") label = CONFIG.CONVERSION_LABEL_WHATSAPP;
  else if (type === "form") label = CONFIG.CONVERSION_LABEL_FORM || CONFIG.CONVERSION_LABEL_WHATSAPP;

  if (!label) return;

  const now = Date.now();
  if (lastConversionMap[type] && now - lastConversionMap[type] < 2000) {
    return;
  }
  lastConversionMap[type] = now;

  window.gtag("event", "conversion", {
    send_to: id + "/" + label,
    transport_type: "beacon"
  });
}
window.trackConversion = trackConversion;

// =========================================================================
// 2. مستمع النقر المركزي للاتصال والواتساب مع استثناء المطور بصرامة
// =========================================================================
document.addEventListener(
  "click",
  function (e) {
    if (!e.target || typeof e.target.closest !== "function") return;
    const target = e.target.closest("a");
    if (!target) return;

    // استثناء روابط المطور أو الروابط المعفاة من التتبع
    if (
      target.getAttribute("data-no-track") === "true" ||
      target.hasAttribute("data-no-track") ||
      target.closest('[data-no-track="true"]')
    ) {
      return;
    }

    const rawHref = (target.getAttribute("href") || target.href || "").trim();
    if (!rawHref) return;

    const lowerHref = rawHref.toLowerCase();
    const cleanNumbers = rawHref.replace(/\D/g, "");

    const isDev = CONFIG.DEV_PHONES_EXCLUDED.some(function (num) {
      return num && cleanNumbers.includes(String(num).replace(/\D/g, ""));
    });
    if (isDev) return;

    // رصد نقرات الاتصال فقط
    if (lowerHref.startsWith("tel:")) {
      trackConversion("call");
      return;
    }

    // رصد نقرات الواتساب فقط
    if (
      lowerHref.includes("wa.me") ||
      lowerHref.includes("api.whatsapp.com") ||
      lowerHref.includes("whatsapp.com/send") ||
      lowerHref.startsWith("whatsapp://")
    ) {
      trackConversion("whatsapp");
      return;
    }
  },
  { capture: true, passive: true }
);

// =========================================================================
// 3. حقن الأزرار العائمة وإدارة التفاعل للجوال
// =========================================================================
document.addEventListener("DOMContentLoaded", function () {
  // حقن أزرار الاتصال والواتساب العائمة
  const waFloatMsg = encodeURIComponent(
    "السلام عليكم، أود الاستفسار عن تفاصيل وأسعار تركيب الساندوتش بانل بالرياض"
  );

  const contactButtonsHtml = `
    <div class="floating-contact-container" aria-label="أزرار التواصل السريع">
      <a href="https://wa.me/${CONFIG.CLIENT_WHATSAPP}?text=${waFloatMsg}"
         class="floating-btn floating-whatsapp"
         id="btnFloatWhatsapp"
         target="_blank"
         rel="noopener noreferrer"
         aria-label="تواصل عبر الواتساب">
        <svg width="30" height="30" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-5.705 1.498zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
      </a>
      <a href="tel:${CONFIG.CLIENT_PHONE}"
         class="floating-btn floating-call"
         id="btnFloatCall"
         aria-label="اتصال هاتفي مباشر">
        <svg width="26" height="26" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1.02 1.02 0 00-1.02.24l-2.2 2.2a15.045 15.045 0 01-6.59-6.59l2.2-2.21a.96.96 0 00.25-1A11.36 11.36 0 018.5 4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.5c0-.55-.45-1-1-1zM19 12h2a9 9 0 00-9-9v2c3.87 0 7 3.13 7 7zm-4 0h2c0-2.76-2.24-5-5-5v2c1.66 0 3 1.34 3 3z"/></svg>
      </a>
    </div>
  `;

  // حقن زر الصعود للأعلى
  const scrollTopHtml = `
    <div class="floating-scrolltop-container" aria-label="الرجوع للأعلى">
      <button type="button" class="floating-btn floating-scrolltop" id="btnScrollTop" aria-label="العودة لأعلى الصفحة">
        <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>
      </button>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", contactButtonsHtml);
  document.body.insertAdjacentHTML("beforeend", scrollTopHtml);

  // زر الصعود للأعلى
  const btnScrollTop = document.getElementById("btnScrollTop");
  if (btnScrollTop) {
    const toggleScrollBtn = function () {
      if (window.scrollY > 350) {
        btnScrollTop.classList.add("visible");
      } else {
        btnScrollTop.classList.remove("visible");
      }
    };
    window.addEventListener("scroll", toggleScrollBtn, { passive: true });
    toggleScrollBtn();

    btnScrollTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // القائمة الجانبية للجوال
  const menuBtn = document.querySelector(".mobile-menu-btn");
  const sidebar = document.querySelector(".mobile-sidebar");
  const closeSidebarBtn = document.querySelector(".close-sidebar-btn");
  const submenuToggle = document.querySelector(".mobile-nav-toggle");
  const submenu = document.querySelector(".mobile-submenu");

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove("open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
  }

  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", openSidebar);
  }

  if (closeSidebarBtn && sidebar) {
    closeSidebarBtn.addEventListener("click", closeSidebar);
  }

  if (sidebar) {
    sidebar.addEventListener("click", function (e) {
      if (e.target && e.target.closest("a")) {
        closeSidebar();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeSidebar();
    }
  });

  if (submenuToggle && submenu) {
    submenuToggle.addEventListener("click", function (e) {
      e.preventDefault();
      submenu.classList.toggle("active");
    });
  }

  // معالجة نموذج المعاينة الذكي
  const quoteForm = document.getElementById("leadQuoteForm");
  if (quoteForm) {
    quoteForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const nameEl = document.getElementById("formName");
      const phoneEl = document.getElementById("formPhone");
      const districtEl = document.getElementById("formDistrict");
      const serviceEl = document.getElementById("formService");
      const detailsEl = document.getElementById("formDetails");

      const name = nameEl ? nameEl.value.trim() : "";
      const phone = phoneEl ? phoneEl.value.trim() : "";
      const district = districtEl ? districtEl.value.trim() : "";
      const service = serviceEl ? serviceEl.value.trim() : "طلب عام";
      const details = detailsEl && detailsEl.value.trim() ? detailsEl.value.trim() : "لا توجد ملاحظات إضافية";

      if (!name || name.length < 2) {
        if (nameEl) nameEl.focus();
        return;
      }

      if (phone.replace(/\D/g, "").length < 9) {
        if (phoneEl) phoneEl.focus();
        return;
      }

      // إرسال إحالة النموذج إلى Google Ads أولاً
      trackConversion("form");

      const msg =
        `*طلب معاينة وتسعير جديد (ساندوتش بانل)*\n\n` +
        `👤 *الاسم:* ${name}\n` +
        `📞 *الجوال:* ${phone}\n` +
        `📍 *الحي/المنطقة:* ${district || "الرياض"}\n` +
        `🏗️ *نوع الخدمة:* ${service}\n` +
        `📝 *التفاصيل:* ${details}\n\n` +
        `_تم الإرسال من موقع مؤسسة الساندوتش بانل بالرياض_`;

      const targetUrl = `https://wa.me/${CONFIG.CLIENT_WHATSAPP}?text=${encodeURIComponent(msg)}`;

      // فتح الواتساب مباشرة داخل حدث الإرسال لتجنب حظر النوافذ على الجوال
      const win = window.open(targetUrl, "_blank");
      if (win) {
        try {
          win.opener = null;
        } catch (err) {}
      } else {
        setTimeout(function () {
          window.location.href = targetUrl;
        }, 250);
      }
    });
  }
});
