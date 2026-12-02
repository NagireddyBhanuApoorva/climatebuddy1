import type { LanguageCode } from '../types/climate.ts';

interface TranslationBundle {
  nav: {
    dashboard: string;
    calculator: string;
    tips: string;
    history: string;
    about: string;
    settings: string;
    logout: string;
    home: string;
    features: string;
    login: string;
    signup: string;
  };
  dashboard: {
    welcomePrefix: string;
    todayLabel: string;
    weekLabel: string;
    monthLabel: string;
    totalLabel: string;
    ecoScoreLabel: string;
    dailyProgressLabel: string;
    calcButton: string;
    tipsButton: string;
    historyButton: string;
    emptyTitle: string;
    emptyDesc: string;
  };
  calculator: {
    title: string;
    subtitle: string;
    saveResult: string;
    transportation: string;
    electricity: string;
    lifestyle: string;
  };
  settings: {
    title: string;
    profile: string;
    preferences: string;
    account: string;
    saveChanges: string;
  };
}

const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    nav: {
      dashboard: 'Dashboard',
      calculator: 'Calculator',
      tips: 'Eco Tips',
      history: 'History',
      about: 'About',
      settings: 'Settings',
      logout: 'Log Out',
      home: 'Home',
      features: 'Features',
      login: 'Login',
      signup: 'Sign Up',
    },
    dashboard: {
      welcomePrefix: 'Welcome back',
      todayLabel: "Today's Footprint",
      weekLabel: 'Weekly Footprint',
      monthLabel: 'Monthly Footprint',
      totalLabel: 'Total CO₂e Logged',
      ecoScoreLabel: 'Eco Score',
      dailyProgressLabel: 'Daily Target Progress',
      calcButton: 'Calculate Footprint',
      tipsButton: 'Eco Tips',
      historyButton: 'View History',
      emptyTitle: 'Start tracking your carbon footprint',
      emptyDesc:
        'You have not saved any calculations yet. Run your first daily estimate to unlock personalized trends, category breakdowns, and recommendations.',
    },
    calculator: {
      title: 'Carbon Footprint Calculator',
      subtitle:
        'Estimate your daily CO₂e impact across transportation, home electricity, and lifestyle choices.',
      saveResult: 'Save Result',
      transportation: 'Transportation',
      electricity: 'Electricity Usage',
      lifestyle: 'Lifestyle',
    },
    settings: {
      title: 'Settings',
      profile: 'Profile Settings',
      preferences: 'Preferences',
      account: 'Account & Security',
      saveChanges: 'Save Changes',
    },
  },
  es: {
    nav: {
      dashboard: 'Panel',
      calculator: 'Calculadora',
      tips: 'Eco Consejos',
      history: 'Historial',
      about: 'Acerca de',
      settings: 'Ajustes',
      logout: 'Cerrar sesión',
      home: 'Inicio',
      features: 'Funciones',
      login: 'Iniciar sesión',
      signup: 'Registrarse',
    },
    dashboard: {
      welcomePrefix: 'Bienvenido de nuevo',
      todayLabel: 'Huella de Hoy',
      weekLabel: 'Huella Semanal',
      monthLabel: 'Huella Mensual',
      totalLabel: 'Total CO₂e Registrado',
      ecoScoreLabel: 'Puntuación Eco',
      dailyProgressLabel: 'Progreso Diario',
      calcButton: 'Calcular Huella',
      tipsButton: 'Eco Consejos',
      historyButton: 'Ver Historial',
      emptyTitle: 'Comienza a medir tu huella de carbono',
      emptyDesc:
        'Aún no has guardado ningún cálculo. Realiza tu primera estimación diaria para ver tendencias reales y consejos personalizados.',
    },
    calculator: {
      title: 'Calculadora de Huella de Carbono',
      subtitle:
        'Estima tu impacto diario de CO₂e en transporte, electricidad y hábitos de consumo.',
      saveResult: 'Guardar Resultado',
      transportation: 'Transporte',
      electricity: 'Uso Eléctrico',
      lifestyle: 'Estilo de Vida',
    },
    settings: {
      title: 'Ajustes',
      profile: 'Perfil',
      preferences: 'Preferencias',
      account: 'Cuenta y Seguridad',
      saveChanges: 'Guardar Cambios',
    },
  },
  fr: {
    nav: {
      dashboard: 'Tableau de bord',
      calculator: 'Calculateur',
      tips: 'Éco-conseils',
      history: 'Historique',
      about: 'À propos',
      settings: 'Paramètres',
      logout: 'Déconnexion',
      home: 'Accueil',
      features: 'Fonctionnalités',
      login: 'Connexion',
      signup: 'Inscription',
    },
    dashboard: {
      welcomePrefix: 'Bon retour',
      todayLabel: "Empreinte d'aujourd'hui",
      weekLabel: 'Empreinte Hebdomadaire',
      monthLabel: 'Empreinte Mensuelle',
      totalLabel: 'Total CO₂e Enregistré',
      ecoScoreLabel: 'Score Éco',
      dailyProgressLabel: 'Progrès Quotidien',
      calcButton: "Calculer l'empreinte",
      tipsButton: 'Éco-conseils',
      historyButton: "Voir l'historique",
      emptyTitle: 'Commencez à suivre votre empreinte carbone',
      emptyDesc:
        "Vous n'avez encore enregistré aucun calcul. Lancez votre première estimation pour afficher vos tendances et recommandations.",
    },
    calculator: {
      title: 'Calculateur d’Empreinte Carbone',
      subtitle:
        'Estimez vos émissions quotidiennes de CO₂e liées aux transports, à l’électricité et au mode de vie.',
      saveResult: 'Enregistrer',
      transportation: 'Transports',
      electricity: 'Électricité',
      lifestyle: 'Mode de vie',
    },
    settings: {
      title: 'Paramètres',
      profile: 'Profil',
      preferences: 'Préférences',
      account: 'Compte et Sécurité',
      saveChanges: 'Enregistrer',
    },
  },
  de: {
    nav: {
      dashboard: 'Übersicht',
      calculator: 'Rechner',
      tips: 'Öko-Tipps',
      history: 'Verlauf',
      about: 'Über uns',
      settings: 'Einstellungen',
      logout: 'Abmelden',
      home: 'Start',
      features: 'Funktionen',
      login: 'Anmelden',
      signup: 'Registrieren',
    },
    dashboard: {
      welcomePrefix: 'Willkommen zurück',
      todayLabel: 'Heutiger Fußabdruck',
      weekLabel: 'Wöchentlicher Fußabdruck',
      monthLabel: 'Monatlicher Fußabdruck',
      totalLabel: 'Gesamtes CO₂e',
      ecoScoreLabel: 'Öko-Score',
      dailyProgressLabel: 'Tagesfortschritt',
      calcButton: 'Fußabdruck berechnen',
      tipsButton: 'Öko-Tipps',
      historyButton: 'Verlauf ansehen',
      emptyTitle: 'Starte deine CO₂-Bilanz',
      emptyDesc:
        'Du hast noch keine Berechnungen gespeichert. Erstelle deine erste Schätzung für echte Auswertungen und persönliche Tipps.',
    },
    calculator: {
      title: 'CO₂-Fußabdruck-Rechner',
      subtitle:
        'Schätze deine täglichen CO₂e-Emissionen aus Mobilität, Stromverbrauch und Lebensstil.',
      saveResult: 'Ergebnis speichern',
      transportation: 'Mobilität',
      electricity: 'Stromverbrauch',
      lifestyle: 'Lebensstil',
    },
    settings: {
      title: 'Einstellungen',
      profile: 'Profil',
      preferences: 'Präferenzen',
      account: 'Konto & Sicherheit',
      saveChanges: 'Änderungen speichern',
    },
  },
};

export function getCopy(lang: LanguageCode = 'en'): TranslationBundle {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}
