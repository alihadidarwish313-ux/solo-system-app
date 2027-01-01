import { Language } from './types';

export const translations = {
  ar: {
    appName: 'شاندو مونوليث',
    tagline: 'نظام الارتقاء الفردي',
    quests: 'المهام اليومية',
    aiCounter: 'عداد التمارين بالذكاء الاصطناعي',
    hunterCard: 'بطاقة الصياد',
    settings: 'الإعدادات',
    level: 'المستوى',
    rank: 'الرتبة',
    xp: 'خبرة',
    streak: 'أيام متتالية',
    completed: 'مكتملة',
    pending: 'قيد الانتظار',
    addQuest: 'إضافة مهمة جديدة',
    editQuest: 'تعديل المهمة',
    deleteQuest: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    title: 'اللقب',
    name: 'اسم الصياد',
    category: 'التصنيف',
    reward: 'مكافأة الخبرة',
    reminder: 'التذكير',
    linkAi: 'ربط بعداد الضغط (AI)',
    aiTarget: 'الهدف المطلوب',
    aiTargetCount: 'الهدف المطلوب للعد',
    categories: {
      fitness: 'لياقة بدنية',
      study: 'دراسة وتطوير',
      productivity: 'إنتاجية',
      habit: 'عادات يومية',
      custom: 'مخصص'
    },
    ranks: {
      E: 'رتبة E (مبتدئ)',
      D: 'رتبة D (مقاتل)',
      C: 'رتبة C (محترف)',
      B: 'رتبة B (نخبة)',
      A: 'رتبة A (قائد)',
      S: 'رتبة S (سيادة الظلال)'
    },
    onboarding: {
      welcome: 'مرحباً بك أيها الصياد في نظام الارتقاء',
      subtitle: 'قم بتهيئة هويتك للبدء في رحلة الصعود من رتبة E إلى رتبة S',
      namePlaceholder: 'أدخل اسمك...',
      titlePlaceholder: 'مثال: الصياد الأضعف / بطل الظلال',
      templateLabel: 'اختر القالب الأولي',
      templates: {
        empty: 'فارغ (مخصص بالكامل)',
        student: 'قالب الطالب (دراسة وتركيز)',
        fitness: 'قالب اللياقة والرياضة',
        productivity: 'قالب الإنتاجية والعمل'
      },
      startBtn: 'ابدأ المهمة اليومية'
    },
    camera: {
      title: 'عداد الضغط بالذكاء الاصطناعي (MediaPipe)',
      privacyNote: 'جميع البيانات تُعالج محلياً على جهازك ولن يتم رفع أي فيديو.',
      startCamera: 'تشغيل الكاميرا',
      stopCamera: 'إيقاف الكاميرا',
      flipCamera: 'قلب الكاميرا',
      mirrorToggle: 'مرآة العرض',
      manualPlus: 'إضافة (+1)',
      targetReached: 'تهانينا! تم تحقيق الهدف وإتمام المهمة المرتبطة بنجاح!',
      elbowAngle: 'زاوية المرفق',
      reps: 'التكرارات',
      status: {
        ready: 'جاهز... ابدأ التمرين',
        descending: 'انزل لأسفل...',
        ascending: 'اصعد لأعلى...',
        counted: 'تم احتساب العدة!'
      },
      error: 'تعذر تشغيل الكاميرا. يرجى التحقق من الأذونات أو استخدام الزر اليدوي.'
    },
    settingsPage: {
      language: 'لغة الواجهة',
      resetHour: 'ساعة إعادة التعيين اليومية',
      sound: 'الأصوات المؤثرة',
      vibration: 'الاهتزاز',
      exportJson: 'تصدير البيانات (JSON)',
      importJson: 'استيراد البيانات',
      resetData: 'إعادة ضبط المصنع',
      confirmReset: 'هل أنت متأكد من حذف جميع البيانات؟',
      stats: 'إحصائيات الأداء لآخر 7 أيام'
    }
  },
  en: {
    appName: 'Shadow Monolith',
    tagline: 'Solo Leveling System',
    quests: 'Daily Quests',
    aiCounter: 'AI Push-Up Counter',
    hunterCard: 'Hunter Card',
    settings: 'Settings',
    level: 'Level',
    rank: 'Rank',
    xp: 'XP',
    streak: 'Streak',
    completed: 'Completed',
    pending: 'Pending',
    addQuest: 'Add New Quest',
    editQuest: 'Edit Quest',
    deleteQuest: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    title: 'Title',
    name: 'Hunter Name',
    category: 'Category',
    reward: 'XP Reward',
    reminder: 'Reminder',
    linkAi: 'Link to AI Push-Up Counter',
    aiTarget: 'Target Count',
    aiTargetCount: 'Target Count',
    categories: {
      fitness: 'Fitness',
      study: 'Study & Skills',
      productivity: 'Productivity',
      habit: 'Daily Habits',
      custom: 'Custom'
    },
    ranks: {
      E: 'Rank E (Novice)',
      D: 'Rank D (Fighter)',
      C: 'Rank C (Veteran)',
      B: 'Rank B (Elite)',
      A: 'Rank A (Commander)',
      S: 'Rank S (Shadow Monarch)'
    },
    onboarding: {
      welcome: 'Welcome Hunter to the Monolith System',
      subtitle: 'Configure your hunter identity to begin ascending from Rank E to S.',
      namePlaceholder: 'Enter your hunter name...',
      titlePlaceholder: 'e.g., Weakest Hunter / Shadow Monarch',
      templateLabel: 'Select Initial Template',
      templates: {
        empty: 'Custom Empty',
        student: 'Student & Focus',
        fitness: 'Fitness & Workout',
        productivity: 'Productivity & Work'
      },
      startBtn: 'Begin Daily Quest'
    },
    camera: {
      title: 'AI Pose Push-Up Counter (MediaPipe)',
      privacyNote: 'All frames are processed locally on-device. No video is ever uploaded.',
      startCamera: 'Start Camera',
      stopCamera: 'Stop Camera',
      flipCamera: 'Flip Camera',
      mirrorToggle: 'Mirror View',
      manualPlus: 'Manual (+1)',
      targetReached: 'Target reached! Linked quest successfully completed!',
      elbowAngle: 'Elbow Angle',
      reps: 'Reps',
      status: {
        ready: 'Ready... Begin push-ups',
        descending: 'Descend down...',
        ascending: 'Push up...',
        counted: 'Rep Counted!'
      },
      error: 'Camera access denied or unavailable. Please check permissions or use manual button.'
    },
    settingsPage: {
      language: 'Language',
      resetHour: 'Daily Reset Hour',
      sound: 'Sound Effects',
      vibration: 'Vibration',
      exportJson: 'Export Data (JSON)',
      importJson: 'Import Data',
      resetData: 'Factory Reset',
      confirmReset: 'Are you sure you want to clear all data?',
      stats: '7-Day Performance Stats'
    }
  }
};
