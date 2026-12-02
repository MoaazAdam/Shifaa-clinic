import "dotenv/config";
import { PrismaClient, AppointmentStatus, BookingSource, Gender, VisitType, AdminRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function formatDateOffset(daysOffset: number): string {
  const now = new Date();
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysOffset));
  return target.toISOString().slice(0, 10);
}

function getDayOfWeekUTC(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function findNextWorkingDate(workingDays: number[], minOffset = 0): string {
  for (let offset = minOffset; offset < 14; offset++) {
    const candidate = formatDateOffset(offset);
    if (workingDays.includes(getDayOfWeekUTC(candidate))) {
      return candidate;
    }
  }
  return formatDateOffset(minOffset);
}

async function main() {
  console.log("Seeding Shifaa Medical Center (مركز شفاء الطبي)...");

  // 1. Seed Admin & Receptionist accounts
  const adminPasswordHash = await bcrypt.hash("ShifaaAdmin@2026", 12);
  const receptionPasswordHash = await bcrypt.hash("ShifaaReception@2026", 12);

  await prisma.adminUser.upsert({
    where: { email: "admin@shifaa-clinic.demo" },
    update: {
      nameAr: "أ. كريم عبد الرحمن (مدير المركز)",
      nameEn: "Karim Abdelrahman (Clinic Director)",
      role: AdminRole.ADMIN,
      passwordHash: adminPasswordHash,
      isActive: true,
    },
    create: {
      email: "admin@shifaa-clinic.demo",
      nameAr: "أ. كريم عبد الرحمن (مدير المركز)",
      nameEn: "Karim Abdelrahman (Clinic Director)",
      role: AdminRole.ADMIN,
      passwordHash: adminPasswordHash,
      isActive: true,
    },
  });

  await prisma.adminUser.upsert({
    where: { email: "reception@shifaa-clinic.demo" },
    update: {
      nameAr: "منى السيد (الاستقبال)",
      nameEn: "Mona El-Sayed (Reception Desk)",
      role: AdminRole.RECEPTIONIST,
      passwordHash: receptionPasswordHash,
      isActive: true,
    },
    create: {
      email: "reception@shifaa-clinic.demo",
      nameAr: "منى السيد (الاستقبال)",
      nameEn: "Mona El-Sayed (Reception Desk)",
      role: AdminRole.RECEPTIONIST,
      passwordHash: receptionPasswordHash,
      isActive: true,
    },
  });

  // 2. Seed Specialties
  const specialtiesData = [
    {
      slug: "internal-medicine",
      nameAr: "الباطنة العامة",
      nameEn: "Internal Medicine",
      descriptionAr: "تشخيص ومتابعة الأمراض المزمنة، السكري، ضغط الدم، وأمراض الجهاز الهضمي.",
      descriptionEn: "Comprehensive adult care for chronic conditions, diabetes, hypertension, and digestive health.",
      icon: "Stethoscope",
      displayOrder: 1,
    },
    {
      slug: "pediatrics",
      nameAr: "طب الأطفال",
      nameEn: "Pediatrics",
      descriptionAr: "رعاية شاملة لحديثي الولادة والأطفال، متابعة النمو، والتطعيمات الدورية.",
      descriptionEn: "Dedicated newborn and child healthcare, growth monitoring, and routine vaccinations.",
      icon: "Baby",
      displayOrder: 2,
    },
    {
      slug: "dermatology",
      nameAr: "الأمراض الجلدية",
      nameEn: "Dermatology",
      descriptionAr: "علاج الأمراض الجلدية، الحساسية، تساقط الشعر، والعناية الطبية بالبشرة.",
      descriptionEn: "Diagnosis and treatment of skin conditions, allergies, hair loss, and clinical skincare.",
      icon: "Sparkles",
      displayOrder: 3,
    },
    {
      slug: "orthopedics",
      nameAr: "العظام والمفاصل",
      nameEn: "Orthopedics",
      descriptionAr: "علاج إصابات الملاعب، آلام العمود الفقري، المفاصل، وإعادة التأهيل الحركي.",
      descriptionEn: "Sports injuries, spine and joint care, fracture follow-up, and mobility rehabilitation.",
      icon: "Bone",
      displayOrder: 4,
    },
    {
      slug: "dentistry",
      nameAr: "طب وجراحة الأسنان",
      nameEn: "Dentistry",
      descriptionAr: "علاج الجذور، الحشوات التجميلية، تنظيف الجير، وتقويم الأسنان.",
      descriptionEn: "Restorative dentistry, root canal therapy, preventive scaling, and cosmetic dental care.",
      icon: "Smile",
      displayOrder: 5,
    },
  ];

  const specialtyMap = new Map<string, string>();
  for (const spec of specialtiesData) {
    const record = await prisma.specialty.upsert({
      where: { slug: spec.slug },
      update: spec,
      create: spec,
    });
    specialtyMap.set(spec.slug, record.id);
  }

  // 3. Seed Clinic Services
  const servicesData = [
    {
      nameAr: "كشف طبي متخصص",
      nameEn: "Specialist Consultation",
      descriptionAr: "تقييم سريري دقيق مع خطة علاجية واضحة ومتابعة منظمة.",
      descriptionEn: "Thorough clinical assessment with a clear treatment plan and structured follow-up.",
      icon: "Stethoscope",
      displayOrder: 1,
    },
    {
      nameAr: "رسم قلب وفحص ضغط الدم",
      nameEn: "ECG & Blood Pressure Check",
      descriptionAr: "فحوصات قلبية فورية لمرضى الضغط والسكري داخل العيادة.",
      descriptionEn: "Immediate in-clinic electrocardiography and blood pressure screening.",
      icon: "HeartPulse",
      displayOrder: 2,
    },
    {
      nameAr: "عيادة الطفل السليم والتطعيمات",
      nameEn: "Well-Child & Vaccinations",
      descriptionAr: "متابعة تطورات النمو والتطعيمات الأساسية للأطفال.",
      descriptionEn: "Pediatric growth milestones tracking and essential immunization schedules.",
      icon: "ShieldCheck",
      displayOrder: 3,
    },
    {
      nameAr: "وحدة الجلدية والعلاج الضوئي",
      nameEn: "Clinical Dermatology Care",
      descriptionAr: "تشخيص دقيق لحالات الحساسية والأكزيما والإجراءات الجلدية البسيطة.",
      descriptionEn: "Targeted treatment for eczema, allergies, and minor dermatological procedures.",
      icon: "Sparkles",
      displayOrder: 4,
    },
    {
      nameAr: "علاج إصابات المفاصل والعمود الفقري",
      nameEn: "Joint & Spine Care",
      descriptionAr: "تقييم آلام المفاصل وحقن المفاصل الموضعي وبرامج التأهيل.",
      descriptionEn: "Musculoskeletal evaluation, joint injections, and recovery guidance.",
      icon: "Activity",
      displayOrder: 5,
    },
    {
      nameAr: "رعاية الأسنان الوقائية والعلاجية",
      nameEn: "Preventive & Restorative Dentistry",
      descriptionAr: "تنظيف وتلميع الأسنان، حشوات تجميلية، وعلاج الجذور بأحدث الأجهزة.",
      descriptionEn: "Ultrasonic scaling, aesthetic fillings, and painless endodontic care.",
      icon: "Smile",
      displayOrder: 6,
    },
  ];

  const existingServices = await prisma.clinicService.count();
  if (existingServices === 0) {
    await prisma.clinicService.createMany({ data: servicesData });
  }

  // 4. Seed 6 Realistic Doctors + Weekly Schedules
  const doctorsData = [
    {
      slug: "dr-tariq-al-mansour",
      specialtySlug: "internal-medicine",
      nameAr: "د. طارق المنصور",
      nameEn: "Dr. Tariq Al-Mansour",
      titleAr: "استشاري الباطنة العامة والقلب",
      titleEn: "Consultant of Internal Medicine",
      qualificationsAr: "دكتوراه الأمراض الباطنة - جامعة القاهرة، زميل الكلية الملكية البريطانية",
      qualificationsEn: "MD Internal Medicine - Cairo University, MRCP (UK)",
      bioAr: "خبرة تزيد عن ١٦ عاماً في تشخيص وعلاج أمراض الباطنة المزمنة، ارتفاع ضغط الدم، واضطرابات الجهاز الهضمي مع اهتمام خاص بالرعاية الوقائية.",
      bioEn: "Over 16 years of clinical experience managing chronic internal conditions, hypertension, and digestive disorders with a patient-first preventive approach.",
      languages: ["ar", "en"],
      yearsExperience: 16,
      newVisitFee: 450,
      followUpFee: 200,
      avatarUrl: "/avatars/dr-1.svg",
      schedules: [
        { dayOfWeek: 0, startTime: "10:00", endTime: "16:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 1, startTime: "10:00", endTime: "16:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 2, startTime: "10:00", endTime: "16:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 3, startTime: "10:00", endTime: "16:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 4, startTime: "10:00", endTime: "15:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 5, startTime: "10:00", endTime: "14:00", slotDurationMin: 30, isWorkingDay: false },
        { dayOfWeek: 6, startTime: "11:00", endTime: "15:00", slotDurationMin: 30, isWorkingDay: true },
      ],
    },
    {
      slug: "dr-salma-hassan",
      specialtySlug: "pediatrics",
      nameAr: "د. سلمى حسن",
      nameEn: "Dr. Salma Hassan",
      titleAr: "أخصائية طب الأطفال وحديثي الولادة",
      titleEn: "Pediatrics & Neonatology Specialist",
      qualificationsAr: "ماجستير طب الأطفال - جامعة عين شمس، عضو الجمعية المصرية لطب الأطفال",
      qualificationsEn: "MSc Pediatrics - Ain Shams University, Member of Egyptian Pediatric Association",
      bioAr: "متخصصة في رعاية حديثي الولادة، متابعة التغذية والنمو، وعلاج أمراض الجهاز التنفسي والحساسية لدى الأطفال بأسلوب هادئ ومحبب للأطفال.",
      bioEn: "Dedicated to newborn care, childhood nutrition, developmental tracking, and pediatric respiratory care in a reassuring family-friendly setting.",
      languages: ["ar", "en"],
      yearsExperience: 12,
      newVisitFee: 400,
      followUpFee: 180,
      avatarUrl: "/avatars/dr-2.svg",
      schedules: [
        { dayOfWeek: 0, startTime: "12:00", endTime: "18:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 1, startTime: "12:00", endTime: "18:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 2, startTime: "12:00", endTime: "18:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 3, startTime: "12:00", endTime: "18:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 4, startTime: "12:00", endTime: "17:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 5, startTime: "12:00", endTime: "16:00", slotDurationMin: 20, isWorkingDay: false },
        { dayOfWeek: 6, startTime: "11:00", endTime: "17:00", slotDurationMin: 20, isWorkingDay: true },
      ],
    },
    {
      slug: "dr-nadia-farouk",
      specialtySlug: "dermatology",
      nameAr: "د. نادية فاروق",
      nameEn: "Dr. Nadia Farouk",
      titleAr: "استشارية الأمراض الجلدية والتجميل الطبي",
      titleEn: "Consultant Dermatologist",
      qualificationsAr: "دكتوراه الأمراض الجلدية والتناسلية - جامعة الإسكندرية",
      qualificationsEn: "MD Dermatology - Alexandria University",
      bioAr: "خبرة ١٠ سنوات في تشخيص وعلاج الأمراض الجلدية المناعية، حب الشباب، تساقط الشعر، وبرامج العناية الطبية الآمنة بالبشرة.",
      bioEn: "10 years of expertise treating autoimmune skin disorders, acne, alopecia, and evidence-based medical skincare protocols.",
      languages: ["ar", "en"],
      yearsExperience: 10,
      newVisitFee: 500,
      followUpFee: 250,
      avatarUrl: "/avatars/dr-3.svg",
      schedules: [
        { dayOfWeek: 0, startTime: "14:00", endTime: "20:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 1, startTime: "14:00", endTime: "20:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 2, startTime: "14:00", endTime: "20:00", slotDurationMin: 20, isWorkingDay: false },
        { dayOfWeek: 3, startTime: "14:00", endTime: "20:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 4, startTime: "14:00", endTime: "20:00", slotDurationMin: 20, isWorkingDay: true },
        { dayOfWeek: 5, startTime: "14:00", endTime: "18:00", slotDurationMin: 20, isWorkingDay: false },
        { dayOfWeek: 6, startTime: "13:00", endTime: "19:00", slotDurationMin: 20, isWorkingDay: true },
      ],
    },
    {
      slug: "dr-khaled-ibrahim",
      specialtySlug: "orthopedics",
      nameAr: "د. خالد إبراهيم",
      nameEn: "Dr. Khaled Ibrahim",
      titleAr: "استشاري جراحة العظام وإصابات الملاعب",
      titleEn: "Consultant Orthopedic Surgeon",
      qualificationsAr: "دكتوراه جراحة العظام - جامعة القاهرة، زمالة جراحة المناظير بألمانيا",
      qualificationsEn: "MD Orthopedics - Cairo University, Arthroscopy Fellowship (Germany)",
      bioAr: "متخصص في علاج خشونة المفاصل، إصابات الأربطة والغضاريف، وآلام أسفل الظهر دون تدخل جراحي كلما أمكن.",
      bioEn: "Specialized in osteoarthritis, ligament and meniscus injuries, and conservative spine management with surgical expertise when indicated.",
      languages: ["ar", "en", "de"],
      yearsExperience: 18,
      newVisitFee: 550,
      followUpFee: 250,
      avatarUrl: "/avatars/dr-4.svg",
      schedules: [
        { dayOfWeek: 0, startTime: "15:00", endTime: "21:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 1, startTime: "15:00", endTime: "21:00", slotDurationMin: 30, isWorkingDay: false },
        { dayOfWeek: 2, startTime: "15:00", endTime: "21:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 3, startTime: "15:00", endTime: "21:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 4, startTime: "15:00", endTime: "21:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 5, startTime: "15:00", endTime: "19:00", slotDurationMin: 30, isWorkingDay: false },
        { dayOfWeek: 6, startTime: "14:00", endTime: "20:00", slotDurationMin: 30, isWorkingDay: true },
      ],
    },
    {
      slug: "dr-omar-youssef",
      specialtySlug: "dentistry",
      nameAr: "د. عمر يوسف",
      nameEn: "Dr. Omar Youssef",
      titleAr: "أخصائي طب وتجميل الأسنان",
      titleEn: "Restorative & Cosmetic Dentist",
      qualificationsAr: "ماجستير العلاج التحفظي وعلاج الجذور - جامعة القاهرة",
      qualificationsEn: "MSc Restorative & Endodontic Dentistry - Cairo University",
      bioAr: "يقدم رعاية أسنان متكاملة تشمل علاج الجذور بالميكروسكوب، الحشوات التجميلية، وتبييض الأسنان بأحدث التقنيات.",
      bioEn: "Provides comprehensive dental care including microscopic root canal treatment, aesthetic restorations, and gentle preventive hygiene.",
      languages: ["ar", "en"],
      yearsExperience: 11,
      newVisitFee: 350,
      followUpFee: 150,
      avatarUrl: "/avatars/dr-5.svg",
      schedules: [
        { dayOfWeek: 0, startTime: "11:00", endTime: "19:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 1, startTime: "11:00", endTime: "19:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 2, startTime: "11:00", endTime: "19:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 3, startTime: "11:00", endTime: "19:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 4, startTime: "11:00", endTime: "19:00", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 5, startTime: "11:00", endTime: "15:00", slotDurationMin: 30, isWorkingDay: false },
        { dayOfWeek: 6, startTime: "11:00", endTime: "18:00", slotDurationMin: 30, isWorkingDay: true },
      ],
    },
    {
      slug: "dr-hana-el-shafei",
      specialtySlug: "internal-medicine",
      nameAr: "د. هناء الشافعي",
      nameEn: "Dr. Hana El-Shafei",
      titleAr: "استشارية الباطنة والغدد الصماء والسكري",
      titleEn: "Consultant of Internal Medicine & Endocrinology",
      qualificationsAr: "دكتوراه الباطنة والغدد الصماء - جامعة المنصورة",
      qualificationsEn: "MD Internal Medicine & Endocrinology - Mansoura University",
      bioAr: "متخصصة في ضبط السكري، اضطرابات الغدة الدرقية، ومتابعة الحالات الباطنية المزمنة بخطط غذائية ودوائية متوازنة.",
      bioEn: "Specialized in diabetes management, thyroid disorders, and balanced metabolic care for adults.",
      languages: ["ar", "en"],
      yearsExperience: 14,
      newVisitFee: 450,
      followUpFee: 200,
      avatarUrl: "/avatars/dr-6.svg",
      schedules: [
        { dayOfWeek: 0, startTime: "16:00", endTime: "21:30", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 1, startTime: "16:00", endTime: "21:30", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 2, startTime: "16:00", endTime: "21:30", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 3, startTime: "16:00", endTime: "21:30", slotDurationMin: 30, isWorkingDay: false },
        { dayOfWeek: 4, startTime: "16:00", endTime: "21:30", slotDurationMin: 30, isWorkingDay: true },
        { dayOfWeek: 5, startTime: "16:00", endTime: "20:00", slotDurationMin: 30, isWorkingDay: false },
        { dayOfWeek: 6, startTime: "15:00", endTime: "21:00", slotDurationMin: 30, isWorkingDay: true },
      ],
    },
  ];

  const doctorMap = new Map<string, { id: string; workingDays: number[]; newVisitFee: number; followUpFee: number }>();

  for (const doc of doctorsData) {
    const specialtyId = specialtyMap.get(doc.specialtySlug)!;
    const doctorRecord = await prisma.doctor.upsert({
      where: { slug: doc.slug },
      update: {
        specialtyId,
        nameAr: doc.nameAr,
        nameEn: doc.nameEn,
        titleAr: doc.titleAr,
        titleEn: doc.titleEn,
        qualificationsAr: doc.qualificationsAr,
        qualificationsEn: doc.qualificationsEn,
        bioAr: doc.bioAr,
        bioEn: doc.bioEn,
        languages: doc.languages,
        yearsExperience: doc.yearsExperience,
        newVisitFee: doc.newVisitFee,
        followUpFee: doc.followUpFee,
        avatarUrl: doc.avatarUrl,
        isActive: true,
      },
      create: {
        slug: doc.slug,
        specialtyId,
        nameAr: doc.nameAr,
        nameEn: doc.nameEn,
        titleAr: doc.titleAr,
        titleEn: doc.titleEn,
        qualificationsAr: doc.qualificationsAr,
        qualificationsEn: doc.qualificationsEn,
        bioAr: doc.bioAr,
        bioEn: doc.bioEn,
        languages: doc.languages,
        yearsExperience: doc.yearsExperience,
        newVisitFee: doc.newVisitFee,
        followUpFee: doc.followUpFee,
        avatarUrl: doc.avatarUrl,
        isActive: true,
      },
    });

    for (const sched of doc.schedules) {
      await prisma.doctorSchedule.upsert({
        where: {
          doctorId_dayOfWeek: {
            doctorId: doctorRecord.id,
            dayOfWeek: sched.dayOfWeek,
          },
        },
        update: sched,
        create: {
          doctorId: doctorRecord.id,
          ...sched,
        },
      });
    }

    doctorMap.set(doc.slug, {
      id: doctorRecord.id,
      workingDays: doc.schedules.filter((s) => s.isWorkingDay).map((s) => s.dayOfWeek),
      newVisitFee: doc.newVisitFee,
      followUpFee: doc.followUpFee,
    });
  }

  // 5. Seed a Blocked Date (5 days ahead) for Dr. Tariq
  const tariq = doctorMap.get("dr-tariq-al-mansour")!;
  const blockedDay = findNextWorkingDate(tariq.workingDays, 5);
  await prisma.doctorBlockedDate.upsert({
    where: {
      doctorId_date: {
        doctorId: tariq.id,
        date: blockedDay,
      },
    },
    update: {},
    create: {
      doctorId: tariq.id,
      date: blockedDay,
      reasonAr: "مؤتمر الباطنة السنوي",
      reasonEn: "Annual Internal Medicine Conference",
    },
  });

  // 6. Seed Sample Appointments (Today + Upcoming)
  const salma = doctorMap.get("dr-salma-hassan")!;
  const nadia = doctorMap.get("dr-nadia-farouk")!;
  const khaled = doctorMap.get("dr-khaled-ibrahim")!;
  const omar = doctorMap.get("dr-omar-youssef")!;

  const dateTariq0 = findNextWorkingDate(tariq.workingDays, 0);
  const dateSalma0 = findNextWorkingDate(salma.workingDays, 0);
  const dateNadia1 = findNextWorkingDate(nadia.workingDays, 1);
  const dateKhaled1 = findNextWorkingDate(khaled.workingDays, 1);
  const dateOmar2 = findNextWorkingDate(omar.workingDays, 2);

  const sampleAppointments = [
    {
      bookingCode: "SHF-2026-1001",
      doctorId: tariq.id,
      patientName: "أحمد محمود علي",
      patientPhone: "01001234567",
      patientAge: 42,
      patientGender: Gender.MALE,
      visitType: VisitType.NEW_VISIT,
      appointmentDate: dateTariq0,
      startTime: "10:30",
      endTime: "11:00",
      feeAmount: tariq.newVisitFee,
      notes: "متابعة ضغط الدم المرتفع",
      status: AppointmentStatus.CONFIRMED,
      source: BookingSource.ONLINE,
      activeSlotKey: `${tariq.id}|${dateTariq0}|10:30`,
    },
    {
      bookingCode: "SHF-2026-1002",
      doctorId: tariq.id,
      patientName: "سارة إبراهيم حسن",
      patientPhone: "01112345678",
      patientAge: 34,
      patientGender: Gender.FEMALE,
      visitType: VisitType.FOLLOW_UP,
      appointmentDate: dateTariq0,
      startTime: "11:30",
      endTime: "12:00",
      feeAmount: tariq.followUpFee,
      notes: "مراجعة تحاليل السكر",
      status: AppointmentStatus.CHECKED_IN,
      source: BookingSource.PHONE,
      activeSlotKey: `${tariq.id}|${dateTariq0}|11:30`,
    },
    {
      bookingCode: "SHF-2026-1003",
      doctorId: salma.id,
      patientName: "يوسف محمد طارق",
      patientPhone: "01223456789",
      patientAge: 6,
      patientGender: Gender.MALE,
      visitType: VisitType.NEW_VISIT,
      appointmentDate: dateSalma0,
      startTime: "13:00",
      endTime: "13:20",
      feeAmount: salma.newVisitFee,
      notes: "كشف حساسية صدرية",
      status: AppointmentStatus.PENDING,
      source: BookingSource.ONLINE,
      activeSlotKey: `${salma.id}|${dateSalma0}|13:00`,
    },
    {
      bookingCode: "SHF-2026-1004",
      doctorId: nadia.id,
      patientName: "مريم عادل فوزي",
      patientPhone: "01098765432",
      patientAge: 28,
      patientGender: Gender.FEMALE,
      visitType: VisitType.NEW_VISIT,
      appointmentDate: dateNadia1,
      startTime: "15:00",
      endTime: "15:20",
      feeAmount: nadia.newVisitFee,
      notes: "استشارة جلدية",
      status: AppointmentStatus.CONFIRMED,
      source: BookingSource.ONLINE,
      activeSlotKey: `${nadia.id}|${dateNadia1}|15:00`,
    },
    {
      bookingCode: "SHF-2026-1005",
      doctorId: khaled.id,
      patientName: "مصطفى عبد الله",
      patientPhone: "01554321098",
      patientAge: 51,
      patientGender: Gender.MALE,
      visitType: VisitType.NEW_VISIT,
      appointmentDate: dateKhaled1,
      startTime: "16:00",
      endTime: "16:30",
      feeAmount: khaled.newVisitFee,
      notes: "ألم في الركبة اليمنى",
      status: AppointmentStatus.PENDING,
      source: BookingSource.WALK_IN,
      activeSlotKey: `${khaled.id}|${dateKhaled1}|16:00`,
    },
    {
      bookingCode: "SHF-2026-1006",
      doctorId: omar.id,
      patientName: "ليلى حسام الدين",
      patientPhone: "01011223344",
      patientAge: 25,
      patientGender: Gender.FEMALE,
      visitType: VisitType.FOLLOW_UP,
      appointmentDate: dateOmar2,
      startTime: "12:00",
      endTime: "12:30",
      feeAmount: omar.followUpFee,
      notes: "متابعة حشو تجميلي",
      status: AppointmentStatus.CANCELLED,
      source: BookingSource.ONLINE,
      activeSlotKey: null,
    },
  ];

  for (const appt of sampleAppointments) {
    await prisma.appointment.upsert({
      where: { bookingCode: appt.bookingCode },
      update: {},
      create: appt,
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
