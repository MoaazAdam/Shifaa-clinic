export const clinicConfig = {
  nameAr: "مركز شفاء الطبي",
  nameEn: "Shifaa Medical Center",
  taglineAr: "رعاية طبية متعددة التخصصات بمعايير موثوقة",
  taglineEn: "Trusted Multi-Specialty Outpatient Care",
  timezone: process.env.CLINIC_TIMEZONE || "Africa/Cairo",
  hotline: process.env.NEXT_PUBLIC_CLINIC_HOTLINE || "19xxx",
  whatsappUrl: process.env.NEXT_PUBLIC_CLINIC_WHATSAPP_URL || "https://wa.me/",
  email: process.env.NEXT_PUBLIC_CLINIC_EMAIL || "care@shifaa-clinic.demo",
  addressAr: process.env.NEXT_PUBLIC_CLINIC_ADDRESS_AR || "الدقي، الجيزة، مصر",
  addressEn: process.env.NEXT_PUBLIC_CLINIC_ADDRESS_EN || "Dokki, Giza, Egypt",
  hoursAr:
    process.env.NEXT_PUBLIC_CLINIC_HOURS_AR ||
    "السبت – الخميس: ١٠:٠٠ صباحاً – ١٠:٠٠ مساءً (الجمعة إجازة)",
  hoursEn:
    process.env.NEXT_PUBLIC_CLINIC_HOURS_EN ||
    "Saturday – Thursday: 10:00 AM – 10:00 PM (Friday Closed)",
  mapsUrl:
    process.env.NEXT_PUBLIC_CLINIC_MAPS_URL ||
    "https://www.google.com/maps/place/Cairo,+Egypt",
  facebookUrl: process.env.NEXT_PUBLIC_CLINIC_FACEBOOK || "https://facebook.com",
  instagramUrl: process.env.NEXT_PUBLIC_CLINIC_INSTAGRAM || "https://instagram.com",
} as const;
