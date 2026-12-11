export type Locale = "en" | "ar";

export const LOCALE_DIRECTION: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr",
  ar: "rtl",
};

export const UI_STRINGS: Record<Locale, Record<string, string>> = {
  en: {
    brandName: "Byto Academy",
    heroHeadline: "Big ideas start with understanding.",
    heroSubcopy:
      "Learn to code, design for people, and build things that help, with Byto by your side.",
    primaryAction: "Explore lessons",
    secondaryAction: "Start Learning",
    navHome: "Home",
    navExplore: "Explore",
    navCourses: "Paths",
    navPaths: "Paths",
    navLogicLab: "Loop Lab",
    navDashboard: "Dashboard",
    navCertificates: "Certificates",
    navResources: "Guides & Tips",
    navProfile: "My Profile & Awards",
    navAccount: "Account",
    navAdmin: "Admin",
    continueLearning: "Continue learning",
    coreLoopTitle: "How Thoughtful Creators Work",
    loopNotice: "1. Notice a problem",
    loopUnderstand: "2. Understand the people",
    loopDesign: "3. Design an idea",
    loopBuild: "4. Build something small",
    loopTest: "5. Test and improve",
    stopComfortably:
      "Nice work! You reached a natural pause point. Feel free to take a break or step away from the screen.",
  },
  ar: {
    brandName: "أكاديمية بايتو (Byto Academy)",
    heroHeadline: "الأفكار الكبيرة تبدأ بالفهم.",
    heroSubcopy:
      "تعلّم البرمجة، وصمّم من أجل الناس، وابنِ أشياء مفيدة، مع بايتو إلى جانبك.",
    primaryAction: "استكشف الدروس",
    secondaryAction: "جرّب درساً تجريبياً",
    navHome: "الرئيسية",
    navExplore: "استكشف",
    navCourses: "المسارات",
    navPaths: "المسارات",
    navLogicLab: "مختبر الحلقات",
    navDashboard: "لوحة المتعلّم",
    navCertificates: "الشهادات",
    navResources: "الموارد والفيديو",
    navProfile: "ملفي وجوائزي",
    navAccount: "الحساب",
    navAdmin: "الإدارة",
    continueLearning: "تابع التعلّم",
    coreLoopTitle: "كيف يعمل المبتكرون المفكّرون",
    loopNotice: "١. لاحظ مشكلة",
    loopUnderstand: "٢. افهم الناس",
    loopDesign: "٣. صمّم فكرة",
    loopBuild: "٤. ابنِ شيئاً صغيراً",
    loopTest: "٥. اختبر وحسّن",
    stopComfortably:
      "عمل رائع! لقد وصلت إلى نقطة توقف مريحة. يمكنك أخذ استراحة الآن أو المتابعة لاحقاً.",
  },
};

export function t(locale: Locale, key: string): string {
  return UI_STRINGS[locale]?.[key] ?? UI_STRINGS.en[key] ?? key;
}
