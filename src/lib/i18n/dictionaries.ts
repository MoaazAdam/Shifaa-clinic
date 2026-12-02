export type Lang = "ar" | "en";

export const LANG_COOKIE = "shifaa_lang";

export interface Dictionary {
  common: {
    clinicName: string;
    clinicTagline: string;
    currency: string;
    yearsExp: string;
    bookNow: string;
    viewProfile: string;
    search: string;
    all: string;
    save: string;
    cancel: string;
    close: string;
    loading: string;
    noResults: string;
    backHome: string;
    printSummary: string;
    hotline: string;
    whatsapp: string;
    email: string;
    address: string;
    workingHours: string;
    openMaps: string;
    required: string;
    optional: string;
    minutes: string;
  };
  nav: {
    home: string;
    doctors: string;
    manageBooking: string;
    contact: string;
    switchLang: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    emergencyLabel: string;
    emergencyTitle: string;
    statSpecialties: string;
    statDoctors: string;
    statWait: string;
    statSatisfaction: string;
  };
  home: {
    specialtiesTitle: string;
    specialtiesSubtitle: string;
    viewAllDoctors: string;
    doctorsTitle: string;
    doctorsSubtitle: string;
    servicesTitle: string;
    servicesSubtitle: string;
    contactTitle: string;
    contactSubtitle: string;
    howItWorksTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    followUs: string;
  };
  doctors: {
    directoryTitle: string;
    directorySubtitle: string;
    searchPlaceholder: string;
    allSpecialties: string;
    newVisit: string;
    followUp: string;
    nextAvailable: string;
    noSlotsSoon: string;
    workingDaysLabel: string;
    languagesLabel: string;
    bioLabel: string;
    qualificationsLabel: string;
    scheduleLabel: string;
    offDay: string;
  };
  booking: {
    sectionTitle: string;
    selectDate: string;
    selectSlot: string;
    patientDetails: string;
    fullName: string;
    fullNamePlaceholder: string;
    mobile: string;
    mobilePlaceholder: string;
    visitType: string;
    newVisitOption: string;
    followUpOption: string;
    age: string;
    gender: string;
    male: string;
    female: string;
    notes: string;
    notesPlaceholder: string;
    confirmBooking: string;
    submitting: string;
    available: string;
    booked: string;
    past: string;
    noSlotsForDay: string;
    blockedDayNote: string;
    offDayNote: string;
    confirmedTitle: string;
    confirmedSubtitle: string;
    bookingCodeLabel: string;
    keepCodeNote: string;
    bookAnother: string;
    manageMyBooking: string;
    slotTakenError: string;
  };
  lookup: {
    title: string;
    subtitle: string;
    bookingCode: string;
    bookingCodePlaceholder: string;
    mobile: string;
    findButton: string;
    searching: string;
    notFound: string;
    detailsTitle: string;
    doctor: string;
    dateAndTime: string;
    fee: string;
    status: string;
    rescheduleBtn: string;
    cancelBtn: string;
    confirmCancelTitle: string;
    confirmCancelBody: string;
    confirmCancelYes: string;
    rescheduleTitle: string;
    confirmReschedule: string;
    rescheduledSuccess: string;
    cancelledSuccess: string;
    cannotModifyHint: string;
  };
  statuses: Record<"PENDING" | "CONFIRMED" | "CHECKED_IN" | "COMPLETED" | "CANCELLED" | "NO_SHOW", string>;
  weekdays: string[];
  admin: {
    portalTitle: string;
    portalSubtitle: string;
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    continueBtn: string;
    fillDemoBtn: string;
    demoModeBanner: string;
    otpTitle: string;
    otpSubtitle: string;
    otpLabel: string;
    verifyOtpBtn: string;
    backToLogin: string;
    demoOtpToastTitle: string;
    demoOtpAutoFill: string;
    logout: string;
    navOverview: string;
    navAppointments: string;
    navDoctors: string;
    navSpecialties: string;
    viewPatientSite: string;
    kpiToday: string;
    kpiPending: string;
    kpiCheckedIn: string;
    kpiCompleted: string;
    kpiActiveDoctors: string;
    todaysSchedule: string;
    filterByDoctor: string;
    allDoctors: string;
    dateFilter: string;
    today: string;
    upcoming: string;
    customDate: string;
    statusFilter: string;
    allStatuses: string;
    searchBookingsPlaceholder: string;
    addWalkIn: string;
    patient: string;
    scheduleSlot: string;
    source: string;
    actions: string;
    confirmAction: string;
    checkInAction: string;
    completeAction: string;
    noShowAction: string;
    cancelAction: string;
    addDoctor: string;
    editDoctor: string;
    editSchedule: string;
    blockedDates: string;
    addBlockedDate: string;
    activeStatus: string;
    inactiveStatus: string;
    addSpecialty: string;
    editSpecialty: string;
    addService: string;
    servicesSection: string;
    specialtiesSection: string;
  };
}

export const dictionaries: Record<Lang, Dictionary> = {
  ar: {
    common: {
      clinicName: "مركز شفاء الطبي",
      clinicTagline: "رعاية طبية متعددة التخصصات بمعايير موثوقة",
      currency: "ج.م",
      yearsExp: "سنة خبرة",
      bookNow: "احجز موعداً",
      viewProfile: "عرض الملف والحجز",
      search: "بحث",
      all: "الكل",
      save: "حفظ التغييرات",
      cancel: "إلغاء",
      close: "إغلاق",
      loading: "جاري التحميل...",
      noResults: "لا توجد نتائج مطابقة",
      backHome: "العودة للرئيسية",
      printSummary: "طباعة تفاصيل الحجز",
      hotline: "الخط الساخن",
      whatsapp: "تواصل واتساب",
      email: "البريد الإلكتروني",
      address: "العنوان",
      workingHours: "ساعات العمل",
      openMaps: "فتح في خرائط جوجل",
      required: "مطلوب",
      optional: "اختياري",
      minutes: "دقيقة",
    },
    nav: {
      home: "الرئيسية",
      doctors: "الأطباء والتخصصات",
      manageBooking: "مواعيدي",
      contact: "تواصل معنا",
      switchLang: "English",
    },
    hero: {
      badge: "عيادات خارجية متكاملة • حجز فوري وإدارة عبر حساب جوجل",
      title: "صحتك في أيدٍ أمينة مع نخبة من الأطباء والاستشاريين",
      subtitle:
        "احجز موعدك الطبي في ثوانٍ معدودة، اختر التخصص والطبيب المناسب، واطّلع على المواعيد المتاحة لحظياً مع حفظ وإدارة حجوزاتك عبر حسابك في جوجل.",
      primaryCta: "احجز موعدك الآن",
      secondaryCta: "الاستعلام عن حجز سابق",
      emergencyLabel: "للحجز الهاتفي والاستفسار السريع",
      emergencyTitle: "استقبال العيادة متاح يومياً من ١٠ صباحاً حتى ١٠ مساءً",
      statSpecialties: "تخصصات طبية",
      statDoctors: "أطباء واستشاريون",
      statWait: "متوسط مدة الانتظار",
      statSatisfaction: "تقييم رضا المرضى",
    },
    home: {
      specialtiesTitle: "التخصصات الطبية",
      specialtiesSubtitle: "اختر التخصص الطبي للوصول إلى الأطباء المتاحين والحجز المباشر",
      viewAllDoctors: "عرض جميع الأطباء",
      doctorsTitle: "نخبة أطباء المركز",
      doctorsSubtitle: "استشاريون وأخصائيون بخبرات سريرية معتمدة وجداول مواعيد مرنة",
      servicesTitle: "خدمات العيادة المتكاملة",
      servicesSubtitle: "نقدم باقة متكاملة من الخدمات التشخيصية والعلاجية في مكان واحد",
      contactTitle: "الموقع وساعات العمل والتواصل",
      contactSubtitle: "يسعد فريق الاستقبال بخدمتكم وتلقي استفساراتكم طوال أيام العمل",
      howItWorksTitle: "خطوات الحجز السريع",
      step1Title: "اختر الطبيب والتخصص",
      step1Desc: "تصفح التخصصات الطبية واطلع على خبرات الطبيب ورسوم الكشف والمواعيد المتاحة.",
      step2Title: "حدد اليوم والساعة",
      step2Desc: "اختر اليوم المناسب من جدول الطبيب الفعلي وشاهد الفترات الزمنية المتاحة لحظياً.",
      step3Title: "احفظ موعدك بحساب جوجل",
      step3Desc: "سجّل الدخول بحساب جوجل لتأكيد الموعد وإدارته أو تغييره في أي وقت من صفحة مواعيدي.",
      followUs: "تابعنا على",
    },
    doctors: {
      directoryTitle: "دليل الأطباء والتخصصات",
      directorySubtitle: "ابحث باسم الطبيب أو اختر التخصص للاطلاع على أقرب موعد متاح",
      searchPlaceholder: "ابحث باسم الطبيب أو التخصص...",
      allSpecialties: "جميع التخصصات",
      newVisit: "كشف جديد",
      followUp: "استشارة متابعة",
      nextAvailable: "أقرب موعد متاح",
      noSlotsSoon: "لا توجد مواعيد قريبة",
      workingDaysLabel: "أيام العمل",
      languagesLabel: "اللغات",
      bioLabel: "نبذة عن الطبيب",
      qualificationsLabel: "المؤهلات العلمية",
      scheduleLabel: "جدول العيادة الأسبوعي",
      offDay: "إجازة",
    },
    booking: {
      sectionTitle: "حجز موعد مع الطبيب",
      selectDate: "١. اختر التاريخ المتاح",
      selectSlot: "٢. اختر الساعة المناسبة",
      patientDetails: "٣. بيانات المريض",
      fullName: "الاسم بالكامل",
      fullNamePlaceholder: "مثال: محمد أحمد علي",
      mobile: "رقم الجوال",
      mobilePlaceholder: "010XXXXXXXX",
      visitType: "نوع الزيارة",
      newVisitOption: "كشف جديد",
      followUpOption: "استشارة متابعة",
      age: "العمر",
      gender: "النوع",
      male: "ذكر",
      female: "أنثى",
      notes: "شكوى أو ملاحظات طبية",
      notesPlaceholder: "اكتب بإيجاز سبب الزيارة أو أي ملاحظات للطبيب...",
      confirmBooking: "تأكيد الحجز الآن",
      submitting: "جاري تأكيد الموعد...",
      available: "متاح",
      booked: "محجوز",
      past: "منتهي",
      noSlotsForDay: "لا توجد فترات متاحة في هذا اليوم.",
      blockedDayNote: "الطبيب في إجازة في هذا التاريخ.",
      offDayNote: "هذا اليوم خارج جدول عمل الطبيب.",
      confirmedTitle: "تم تأكيد حجزك بنجاح!",
      confirmedSubtitle: "تم حفظ الموعد في حسابك على جوجل ويمكنك إدارته في أي وقت",
      bookingCodeLabel: "رقم الموعد",
      keepCodeNote: "يمكنك متابعة أو تعديل أو إلغاء موعدك مباشرة من صفحة (مواعيدي) عبر حسابك في جوجل.",
      bookAnother: "حجز موعد آخر",
      manageMyBooking: "عرض مواعيدي",
      slotTakenError: "عذراً، تم حجز هذا الموعد للتو. يرجى اختيار وقت آخر متاح.",
    },
    lookup: {
      title: "مواعيدي",
      subtitle: "جميع مواعيدك الطبية مرتبطة بحسابك في جوجل لمتابعتها أو تعديلها أو إلغائها بسهولة",
      bookingCode: "رمز الحجز",
      bookingCodePlaceholder: "SHF-2026-1001",
      mobile: "رقم الجوال",
      findButton: "بحث عن الحجز",
      searching: "جاري البحث...",
      notFound: "لم يتم العثور على حجز مطابق لرمز الحجز ورقم الجوال.",
      detailsTitle: "تفاصيل الموعد",
      doctor: "الطبيب",
      dateAndTime: "التاريخ والوقت",
      fee: "رسوم الكشف",
      status: "حالة الحجز",
      rescheduleBtn: "تغيير الموعد",
      cancelBtn: "إلغاء الحجز",
      confirmCancelTitle: "تأكيد إلغاء الموعد",
      confirmCancelBody: "هل أنت متأكد من إلغاء هذا الحجز؟ سيصبح الموعد متاحاً لمرضى آخرين.",
      confirmCancelYes: "نعم، إلغاء الموعد",
      rescheduleTitle: "اختر الموعد الجديد",
      confirmReschedule: "تأكيد تغيير الموعد",
      rescheduledSuccess: "تم تحديث موعدك بنجاح.",
      cancelledSuccess: "تم إلغاء الموعد بنجاح.",
      cannotModifyHint: "لا يمكن تعديل أو إلغاء المواعيد المكتملة أو الملغاة.",
    },
    statuses: {
      PENDING: "بانتظار التأكيد",
      CONFIRMED: "مؤكد",
      CHECKED_IN: "وصل للعيادة",
      COMPLETED: "مكتمل",
      CANCELLED: "ملغي",
      NO_SHOW: "لم يحضر",
    },
    weekdays: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    admin: {
      portalTitle: "لوحة تحكم مركز شفاء الطبي",
      portalSubtitle: "إدارة المواعيد، قائمة الانتظار، الأطباء، وجداول العيادات",
      loginTitle: "تسجيل دخول فريق العمل",
      loginSubtitle: "بوابة الاستقبال والإدارة — محمية بالتحقق الثنائي (2FA)",
      emailLabel: "البريد الإلكتروني الوظيفي",
      passwordLabel: "كلمة المرور",
      continueBtn: "متابعة وإرسال رمز التحقق",
      fillDemoBtn: "تعبئة بيانات المدير التجريبية",
      demoModeBanner: "وضع العرض التجريبي (DEMO_MODE) مفعّل: يمكنك الدخول بضغطة واحدة مع إظهار رمز التحقق على الشاشة دون الحاجة لإعداد SMTP.",
      otpTitle: "التحقق الثنائي (OTP)",
      otpSubtitle: "أدخل رمز التحقق المكون من ٦ أرقام (صالح لمدة ٥ دقائق)",
      otpLabel: "رمز التحقق (6 أرقام)",
      verifyOtpBtn: "تحقق ودخول اللوحة",
      backToLogin: "تغيير الحساب",
      demoOtpToastTitle: "رمز التحقق التجريبي (Demo OTP):",
      demoOtpAutoFill: "إدخال الرمز تلقائياً",
      logout: "تسجيل الخروج",
      navOverview: "نظرة عامة",
      navAppointments: "المواعيد والانتظار",
      navDoctors: "الأطباء والجداول",
      navSpecialties: "التخصصات والخدمات",
      viewPatientSite: "موقع المرضى",
      kpiToday: "مواعيد اليوم",
      kpiPending: "بانتظار التأكيد",
      kpiCheckedIn: "في الانتظار بالعيادة",
      kpiCompleted: "كشوفات مكتملة",
      kpiActiveDoctors: "الأطباء النشطون",
      todaysSchedule: "جدول مواعيد اليوم",
      filterByDoctor: "تصفية حسب الطبيب",
      allDoctors: "كل الأطباء",
      dateFilter: "الفترة",
      today: "اليوم",
      upcoming: "القادمة",
      customDate: "تاريخ محدد",
      statusFilter: "الحالة",
      allStatuses: "كل الحالات",
      searchBookingsPlaceholder: "بحث بالاسم، الهاتف، أو رمز الحجز...",
      addWalkIn: "تسجيل حجز حضوري / هاتفي",
      patient: "المريض",
      scheduleSlot: "الموعد",
      source: "المصدر",
      actions: "الإجراءات",
      confirmAction: "تأكيد",
      checkInAction: "تسجيل حضور",
      completeAction: "إتمام الكشف",
      noShowAction: "عدم حضور",
      cancelAction: "إلغاء",
      addDoctor: "إضافة طبيب جديد",
      editDoctor: "تعديل البيانات",
      editSchedule: "الجدول الأسبوعي",
      blockedDates: "أيام الإجازات",
      addBlockedDate: "إضافة يوم إجازة",
      activeStatus: "نشط",
      inactiveStatus: "متوقف",
      addSpecialty: "إضافة تخصص",
      editSpecialty: "تعديل التخصص",
      addService: "إضافة خدمة",
      servicesSection: "خدمات العيادة",
      specialtiesSection: "التخصصات الطبية",
    },
  },
  en: {
    common: {
      clinicName: "Shifaa Medical Center",
      clinicTagline: "Trusted Multi-Specialty Outpatient Care",
      currency: "EGP",
      yearsExp: "yrs exp.",
      bookNow: "Book Appointment",
      viewProfile: "Profile & Book",
      search: "Search",
      all: "All",
      save: "Save Changes",
      cancel: "Cancel",
      close: "Close",
      loading: "Loading...",
      noResults: "No matching results found",
      backHome: "Back to Home",
      printSummary: "Print Summary",
      hotline: "Clinic Hotline",
      whatsapp: "WhatsApp Chat",
      email: "Email",
      address: "Address",
      workingHours: "Working Hours",
      openMaps: "Open in Google Maps",
      required: "Required",
      optional: "Optional",
      minutes: "min",
    },
    nav: {
      home: "Home",
      doctors: "Doctors & Specialties",
      manageBooking: "My Appointments",
      contact: "Contact & Location",
      switchLang: "العربية",
    },
    hero: {
      badge: "Multi-Specialty Outpatient Clinic • Instant Booking with Google",
      title: "Compassionate, Specialist Healthcare Without the Wait",
      subtitle:
        "Browse board-certified consultants, view real-time available time slots, and save appointments directly to your Google account for easy management.",
      primaryCta: "Book an Appointment",
      secondaryCta: "Manage Existing Booking",
      emergencyLabel: "Direct Reception & Hotline",
      emergencyTitle: "Reception desk open Saturday – Thursday, 10:00 AM – 10:00 PM",
      statSpecialties: "Medical Specialties",
      statDoctors: "Senior Specialists",
      statWait: "Avg. Check-in Wait",
      statSatisfaction: "Patient Satisfaction",
    },
    home: {
      specialtiesTitle: "Medical Specialties",
      specialtiesSubtitle: "Choose a department to filter our specialists and view open slots",
      viewAllDoctors: "View All Doctors",
      doctorsTitle: "Our Medical Team",
      doctorsSubtitle: "Experienced consultants with transparent fees and real-time schedules",
      servicesTitle: "Outpatient Clinic Services",
      servicesSubtitle: "Integrated diagnostic and clinical services under one roof",
      contactTitle: "Location, Hours & Direct Contact",
      contactSubtitle: "Reach our reception team directly by phone, WhatsApp, or visit us in Dokki",
      howItWorksTitle: "How Instant Booking Works",
      step1Title: "Pick Doctor & Specialty",
      step1Desc: "Compare qualifications, languages spoken, and transparent New Visit / Follow-up fees.",
      step2Title: "Select Date & Real-Time Slot",
      step2Desc: "Only active working days and unbooked time slots are selectable to prevent conflicts.",
      step3Title: "Manage with Google Account",
      step3Desc: "Sign in with Google to save your booking and reschedule or cancel anytime in My Appointments.",
      followUs: "Follow us",
    },
    doctors: {
      directoryTitle: "Doctors & Specialties Directory",
      directorySubtitle: "Search by doctor name or filter by medical specialty",
      searchPlaceholder: "Search doctor or specialty...",
      allSpecialties: "All Specialties",
      newVisit: "New Visit",
      followUp: "Follow-up",
      nextAvailable: "Next Available",
      noSlotsSoon: "No near slots",
      workingDaysLabel: "Working Days",
      languagesLabel: "Languages",
      bioLabel: "About the Doctor",
      qualificationsLabel: "Qualifications",
      scheduleLabel: "Weekly Clinic Schedule",
      offDay: "Off",
    },
    booking: {
      sectionTitle: "Book Your Clinic Visit",
      selectDate: "1. Choose an Available Date",
      selectSlot: "2. Pick a Time Slot",
      patientDetails: "3. Patient Information",
      fullName: "Full Name",
      fullNamePlaceholder: "e.g., Omar Hassan Ali",
      mobile: "Mobile Number",
      mobilePlaceholder: "010XXXXXXXX",
      visitType: "Visit Type",
      newVisitOption: "New Visit",
      followUpOption: "Follow-up Consultation",
      age: "Age",
      gender: "Gender",
      male: "Male",
      female: "Female",
      notes: "Chief Complaint / Notes",
      notesPlaceholder: "Briefly describe symptoms or any notes for the doctor...",
      confirmBooking: "Confirm Appointment",
      submitting: "Confirming slot...",
      available: "Available",
      booked: "Booked",
      past: "Past",
      noSlotsForDay: "No available slots remaining for this date.",
      blockedDayNote: "Doctor is unavailable on this date (Day Off).",
      offDayNote: "Doctor does not hold clinic hours on this weekday.",
      confirmedTitle: "Appointment Confirmed!",
      confirmedSubtitle: "Your visit is saved to your Google account for easy management anytime",
      bookingCodeLabel: "Appointment ID",
      keepCodeNote: "View, reschedule, or cancel your visit anytime from the My Appointments page using your Google account.",
      bookAnother: "Book Another Visit",
      manageMyBooking: "View My Appointments",
      slotTakenError: "Sorry, this slot was just booked by another patient. Please pick another time.",
    },
    lookup: {
      title: "My Appointments",
      subtitle: "All your clinic appointments are linked directly to your Google account for easy viewing, rescheduling, or cancellation",
      bookingCode: "Booking Reference Code",
      bookingCodePlaceholder: "SHF-2026-1001",
      mobile: "Mobile Number",
      findButton: "Find Appointment",
      searching: "Searching...",
      notFound: "No appointment matched that booking code and mobile number.",
      detailsTitle: "Appointment Summary",
      doctor: "Doctor",
      dateAndTime: "Date & Time",
      fee: "Consultation Fee",
      status: "Current Status",
      rescheduleBtn: "Reschedule",
      cancelBtn: "Cancel Appointment",
      confirmCancelTitle: "Confirm Cancellation",
      confirmCancelBody: "Are you sure you want to cancel? This time slot will immediately open for other patients.",
      confirmCancelYes: "Yes, Cancel Booking",
      rescheduleTitle: "Select New Date & Time",
      confirmReschedule: "Confirm Reschedule",
      rescheduledSuccess: "Your appointment has been rescheduled.",
      cancelledSuccess: "Your appointment has been cancelled.",
      cannotModifyHint: "Completed, cancelled, or no-show visits cannot be modified.",
    },
    statuses: {
      PENDING: "Pending",
      CONFIRMED: "Confirmed",
      CHECKED_IN: "Checked In",
      COMPLETED: "Completed",
      CANCELLED: "Cancelled",
      NO_SHOW: "No-Show",
    },
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    admin: {
      portalTitle: "Shifaa Clinic Admin Portal",
      portalSubtitle: "Manage appointments, live queue, doctors, and clinic schedules",
      loginTitle: "Staff Sign In",
      loginSubtitle: "Clinic Reception & Administration — Protected by 2FA Email OTP",
      emailLabel: "Staff Email",
      passwordLabel: "Password",
      continueBtn: "Continue & Send 2FA Code",
      fillDemoBtn: "Fill Demo Admin Credentials",
      demoModeBanner: "DEMO_MODE is enabled: Use 1-click credentials and view the 6-digit OTP directly on screen without configuring SMTP.",
      otpTitle: "Two-Factor Verification",
      otpSubtitle: "Enter the 6-digit verification code (valid for 5 minutes)",
      otpLabel: "6-Digit OTP Code",
      verifyOtpBtn: "Verify & Enter Dashboard",
      backToLogin: "Use different account",
      demoOtpToastTitle: "Demo Mode OTP Code:",
      demoOtpAutoFill: "Auto-fill OTP",
      logout: "Sign Out",
      navOverview: "Overview",
      navAppointments: "Appointments & Queue",
      navDoctors: "Doctors & Schedules",
      navSpecialties: "Specialties & Services",
      viewPatientSite: "Patient Site",
      kpiToday: "Today's Appointments",
      kpiPending: "Pending Confirmation",
      kpiCheckedIn: "Checked-In / Waiting",
      kpiCompleted: "Completed Visits",
      kpiActiveDoctors: "Active Doctors",
      todaysSchedule: "Today's Clinic Schedule",
      filterByDoctor: "Filter by Doctor",
      allDoctors: "All Doctors",
      dateFilter: "Date Range",
      today: "Today",
      upcoming: "Upcoming",
      customDate: "Custom Date",
      statusFilter: "Status",
      allStatuses: "All Statuses",
      searchBookingsPlaceholder: "Search patient, phone, or SHF code...",
      addWalkIn: "New Walk-In / Phone Booking",
      patient: "Patient",
      scheduleSlot: "Date & Slot",
      source: "Source",
      actions: "Actions",
      confirmAction: "Confirm",
      checkInAction: "Check In",
      completeAction: "Complete",
      noShowAction: "No-Show",
      cancelAction: "Cancel",
      addDoctor: "Add Doctor",
      editDoctor: "Edit Doctor",
      editSchedule: "Weekly Schedule",
      blockedDates: "Days Off",
      addBlockedDate: "Add Blocked Date",
      activeStatus: "Active",
      inactiveStatus: "Inactive",
      addSpecialty: "Add Specialty",
      editSpecialty: "Edit Specialty",
      addService: "Add Service",
      servicesSection: "Clinic Services",
      specialtiesSection: "Medical Specialties",
    },
  },
};
