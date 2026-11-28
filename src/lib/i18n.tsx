/**
 * Multi-Language Localization Engine (i18n)
 * Supports English, Telugu (తెలుగు), and Hindi (हिन्दी)
 * Tailored for civil engineering site operations in Telangana & Andhra Pradesh.
 */

import React, { createContext, useContext, useState } from 'react';

export type SupportedLocale = 'en' | 'te' | 'hi';

export interface LocaleStrings {
  // Navigation Tabs
  navOverview: string;
  navOverviewSub: string;
  navLabour: string;
  navLabourSub: string;
  navMaterials: string;
  navMaterialsSub: string;
  navExpenses: string;
  navExpensesSub: string;
  navDPR: string;
  navDPRSub: string;
  navProjects: string;
  navProjectsSub: string;

  // Header & Global
  liveSite: string;
  offlineMode: string;
  cloudLive: string;
  syncing: string;
  search: string;
  newSite: string;
  selectLanguage: string;
  notifications: string;
  shiftCloseReminder: string;

  // Labour Actions & Stats
  checkIn: string;
  checkOut: string;
  shiftDone: string;
  correctShift: string;
  addWorker: string;
  advance: string;
  wageSlip: string;
  workersPresent: string;
  labourHours: string;
  wageLiability: string;
  activeWorkers: string;

  // Materials Actions & Stats
  stockIn: string;
  stockOut: string;
  recordReceipt: string;
  issueConsumption: string;
  totalValuation: string;
  lowStockItems: string;
  inventoryHealth: string;

  // Finance Actions & Stats
  recordExpense: string;
  recordPayment: string;
  incurredExpenses: string;
  disbursedPayments: string;
  pendingLiabilities: string;
  cashInHand: string;

  // DPR & Reports
  siteProgressDiary: string;
  weatherCondition: string;
  safetyStatus: string;
  shareWhatsApp: string;
  exportPdf: string;
  downloadCsv: string;
  activitiesExecuted: string;
}

export const translations: Record<SupportedLocale, LocaleStrings> = {
  en: {
    navOverview: 'Overview',
    navOverviewSub: 'Site Pulse & DPR',
    navLabour: 'Labour',
    navLabourSub: 'Attendance & Wages',
    navMaterials: 'Materials',
    navMaterialsSub: 'Stock & Deliveries',
    navExpenses: 'Expenses',
    navExpensesSub: 'Petty Cash Ledger',
    navDPR: 'DPR',
    navDPRSub: 'WhatsApp & Exports',
    navProjects: 'Projects',
    navProjectsSub: 'Work Packages & Plan',

    liveSite: 'Live Site',
    offlineMode: 'Offline Mode',
    cloudLive: 'Cloud Live',
    syncing: 'Syncing Cloud',
    search: 'Search',
    newSite: 'New Site',
    selectLanguage: 'Language',
    notifications: 'Notifications',
    shiftCloseReminder: 'Daily 5:00 PM Shift Reminder',

    checkIn: 'Check In',
    checkOut: 'Check Out',
    shiftDone: 'Shift Done',
    correctShift: 'Correct',
    addWorker: 'Add Worker',
    advance: 'Advance',
    wageSlip: 'Wage Slip',
    workersPresent: 'Workers Present',
    labourHours: 'Labour Hours',
    wageLiability: 'Wage Liability Today',
    activeWorkers: 'Active Workers',

    stockIn: 'Stock In',
    stockOut: 'Issue / Consume',
    recordReceipt: 'Record Receipt',
    issueConsumption: 'Log Consumption',
    totalValuation: 'Total Valuation',
    lowStockItems: 'Low Stock Alerts',
    inventoryHealth: 'Inventory Health',

    recordExpense: 'Record Expense',
    recordPayment: 'Record Payment',
    incurredExpenses: 'Incurred Expenses',
    disbursedPayments: 'Disbursed Payments',
    pendingLiabilities: 'Pending Liabilities',
    cashInHand: 'Site Cash-in-Hand',

    siteProgressDiary: 'Site Progress Diary',
    weatherCondition: 'Weather Condition',
    safetyStatus: 'Safety & Incident Status',
    shareWhatsApp: 'Send WhatsApp DPR',
    exportPdf: 'Export Official PDF',
    downloadCsv: 'Download CSV',
    activitiesExecuted: 'Activities Executed Today',
  },
  te: {
    navOverview: 'ముఖ్యాంశాలు',
    navOverviewSub: 'సైట్ స్థితి & DPR',
    navLabour: 'కార్మికులు',
    navLabourSub: 'హాజరు & కూలి లెక్కలు',
    navMaterials: 'మెటీరియల్స్',
    navMaterialsSub: 'నిల్వ & డెలివరీలు',
    navExpenses: 'ఖర్చులు',
    navExpensesSub: 'రోజువారీ ఖర్చుల చిట్టా',
    navDPR: 'డి.పి.ఆర్',
    navDPRSub: 'వాట్సాప్ & రిపోర్టులు',
    navProjects: 'ప్రాజెక్టులు',
    navProjectsSub: 'పనుల ప్యాకేజీలు & ప్లాన్',

    liveSite: 'లైవ్ సైట్',
    offlineMode: 'ఆఫ్‌లైన్ మోడ్',
    cloudLive: 'క్లౌడ్ కనెక్ట్',
    syncing: 'సింక్ అవుతోంది',
    search: 'వెతకండి',
    newSite: 'కొత్త సైట్',
    selectLanguage: 'భాష',
    notifications: 'నోటిఫికేషన్లు',
    shiftCloseReminder: 'సాయంత్రం 5 గంటల షిఫ్ట్ ముగింపు అలర్ట్',

    checkIn: 'హాజరు (ఇన్)',
    checkOut: 'అవుట్',
    shiftDone: 'షిఫ్ట్ పూర్తయింది',
    correctShift: 'సవరించు',
    addWorker: 'కార్మికుడిని చేర్చు',
    advance: 'అడ్వాన్స్',
    wageSlip: 'వేతన స్లిప్',
    workersPresent: 'హాజరైన కార్మికులు',
    labourHours: 'మొత్తం పని గంటలు',
    wageLiability: 'నేటి కూలి ఖర్చు',
    activeWorkers: 'యాక్టివ్ కార్మికులు',

    stockIn: 'మెటీరియల్ రసీదు (ఇన్)',
    stockOut: 'వాడుక (కన్సంప్షన్)',
    recordReceipt: 'రసీదు నమోదు',
    issueConsumption: 'వాడుక నమోదు',
    totalValuation: 'మొత్తం నిల్వ విలువ',
    lowStockItems: 'తక్కువ నిల్వ హెచ్చరికలు',
    inventoryHealth: 'స్టాక్ స్థితి',

    recordExpense: 'ఖర్చు నమోదు',
    recordPayment: 'చెల్లింపు నమోదు',
    incurredExpenses: 'మొత్తం ఖర్చులు',
    disbursedPayments: 'చెల్లించిన మొత్తం',
    pendingLiabilities: 'చెల్లించాల్సిన బకాయిలు',
    cashInHand: 'సైట్ వద్ద ఉన్న నగదు',

    siteProgressDiary: 'సైట్ పురోగతి డైరీ',
    weatherCondition: 'వాతావరణం',
    safetyStatus: 'భద్రతా స్థితి',
    shareWhatsApp: 'వాట్సాప్ రిపోర్ట్ పంపు',
    exportPdf: 'పీడీఎఫ్ ఎగుమతి',
    downloadCsv: 'సీఎస్వీ డౌన్‌లోడ్',
    activitiesExecuted: 'ఈరోజు జరిగిన పనులు',
  },
  hi: {
    navOverview: 'अवलोकन',
    navOverviewSub: 'साइट पल्स और डीपीआर',
    navLabour: 'श्रमिक / लेबर',
    navLabourSub: 'उपस्थिति एवं मजदूरी',
    navMaterials: 'सामग्री',
    navMaterialsSub: 'स्टॉक और आवक',
    navExpenses: 'खर्चे',
    navExpensesSub: 'पेटी कैश और भुगतान',
    navDPR: 'डीपीआर',
    navDPRSub: 'व्हाट्सएप और रिपोर्ट',
    navProjects: 'परियोजनाएं',
    navProjectsSub: 'कार्य पैकेज और योजना',

    liveSite: 'लाइव साइट',
    offlineMode: 'ऑफलाइन मोड',
    cloudLive: 'क्लाउड लाइव',
    syncing: 'सिंक हो रहा है',
    search: 'खोजें',
    newSite: 'नई साइट',
    selectLanguage: 'भाषा',
    notifications: 'सूचनाएं',
    shiftCloseReminder: 'दैनिक 5:00 बजे शिफ्ट क्लोज रिमाइंडर',

    checkIn: 'उपस्थिति दर्ज (इन)',
    checkOut: 'प्रस्थान (आउट)',
    shiftDone: 'शिफ्ट पूर्ण',
    correctShift: 'संशोधन',
    addWorker: 'श्रमिक जोड़ें',
    advance: 'अग्रिम (एडवांस)',
    wageSlip: 'वेतन पर्ची',
    workersPresent: 'उपस्थित श्रमिक',
    labourHours: 'कुल कार्य घंटे',
    wageLiability: 'आज की मजदूरी देनदारी',
    activeWorkers: 'सक्रिय श्रमिक',

    stockIn: 'सामग्री आवक (स्टॉक इन)',
    stockOut: 'सामग्री निकासी (खपत)',
    recordReceipt: 'आवक दर्ज करें',
    issueConsumption: 'खपत दर्ज करें',
    totalValuation: 'कुल स्टॉक मूल्यांकन',
    lowStockItems: 'कम स्टॉक अलर्ट',
    inventoryHealth: 'इन्वेंट्री स्थिति',

    recordExpense: 'खर्च दर्ज करें',
    recordPayment: 'भुगतान दर्ज करें',
    incurredExpenses: 'कुल व्यय',
    disbursedPayments: 'चुकाया गया भुगतान',
    pendingLiabilities: 'बकाया देनदारियां',
    cashInHand: 'साइट पर नकद राशि',

    siteProgressDiary: 'साइट प्रगति डायरी',
    weatherCondition: 'मौसम की स्थिति',
    safetyStatus: 'सुरक्षा एवं घटना स्थिति',
    shareWhatsApp: 'व्हाट्सएप डीपीआर भेजें',
    exportPdf: 'पीडीएफ निर्यात करें',
    downloadCsv: 'सीएसवी डाउनलोड करें',
    activitiesExecuted: 'आज निष्पादित कार्य',
  },
};

interface I18nContextType {
  locale: SupportedLocale;
  setLocale: (loc: SupportedLocale) => void;
  t: LocaleStrings;
}

const I18nContext = createContext<I18nContextType>({
  locale: 'en',
  setLocale: () => {},
  t: translations.en,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    try {
      const saved = localStorage.getItem('civilos_locale') as SupportedLocale;
      if (saved && (saved === 'en' || saved === 'te' || saved === 'hi')) {
        return saved;
      }
    } catch {
      // Ignore localStorage errors
    }
    return 'en';
  });

  const setLocale = (newLocale: SupportedLocale) => {
    setLocaleState(newLocale);
    try {
      localStorage.setItem('civilos_locale', newLocale);
    } catch {
      // Ignore
    }
  };

  const t = translations[locale] || translations.en;

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n() {
  return useContext(I18nContext);
}
