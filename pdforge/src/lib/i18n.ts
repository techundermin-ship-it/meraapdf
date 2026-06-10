export type Locale = 'en' | 'es' | 'fr' | 'de' | 'pt' | 'zh' | 'ja' | 'ko' | 'ar';

export const locales: { code: Locale; name: string; nativeName: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Espanol', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Francais', dir: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Portugues', dir: 'ltr' },
  { code: 'zh', name: 'Chinese', nativeName: 'Chinese', dir: 'ltr' },
  { code: 'ja', name: 'Japanese', nativeName: 'Japanese', dir: 'ltr' },
  { code: 'ko', name: 'Korean', nativeName: 'Korean', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'Arabic', dir: 'rtl' },
];

type TranslationKeys = {
  'home.title': string;
  'home.subtitle': string;
  'home.searchPlaceholder': string;
  'home.privacy.title': string;
  'home.privacy.description': string;
  'home.cta.merge': string;
  'home.cta.compress': string;
  'home.feature.fastSetup.title': string;
  'home.feature.fastSetup.description': string;
  'home.feature.zeroUploads.title': string;
  'home.feature.zeroUploads.description': string;
  'home.feature.modernWorkflows.title': string;
  'home.feature.modernWorkflows.description': string;
  'tool.upload': string;
  'tool.process': string;
  'tool.download': string;
  'tool.downloadAll': string;
  'tool.processMore': string;
  'tool.done': string;
  'tool.error': string;
  'common.cancel': string;
  'common.save': string;
  'common.delete': string;
  'common.clear': string;
  'footer.privacy': string;
  'footer.free': string;
  'footer.openSource': string;
  'footer.builtWith': string;
  'footer.byPDForge': string;
};

const translations: Record<Locale, TranslationKeys> = {
  en: {
    'home.title': 'Every PDF tool you need.',
    'home.subtitle': 'Nothing ever leaves your browser.',
    'home.searchPlaceholder': 'Search tools... (press /)',
    'home.privacy.title': 'Your privacy is not a feature. It\'s the foundation.',
    'home.privacy.description': 'Every tool runs entirely in your browser. Your files are never uploaded to any server.',
    'tool.upload': 'Drop files here or click to browse',
    'tool.process': 'Process',
    'tool.download': 'Download',
    'tool.downloadAll': 'Download All',
    'tool.processMore': 'Process more files',
    'tool.done': 'All done!',
    'tool.error': 'Processing failed',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.clear': 'Clear all',
    'footer.privacy': 'Zero server uploads',
    'footer.free': 'Free & unlimited',
    'footer.openSource': 'Open source',
    'footer.builtWith': 'Built with',
    'footer.byPDForge': 'by PDForge',
  },
  es: {
    'home.title': 'Todas las herramientas PDF que necesitas.',
    'home.subtitle': 'Nunca sale de tu navegador.',
    'home.searchPlaceholder': 'Buscar herramientas...',
    'home.privacy.title': 'Tu privacidad no es una funcion. Es la base.',
    'home.privacy.description': 'Cada herramienta funciona en tu navegador. Tus archivos nunca se suben a ningun servidor.',
    'home.cta.merge': 'Combinar PDFs',
    'home.cta.compress': 'Comprimir PDF',
    'home.feature.fastSetup.title': 'Configuracion rapida',
    'home.feature.fastSetup.description': 'Abre y administra PDFs al instante sin claves de servicio ni cuentas.',
    'home.feature.zeroUploads.title': 'Sin cargas',
    'home.feature.zeroUploads.description': 'Mantenga cada documento y vista previa completamente en su dispositivo.',
    'home.feature.modernWorkflows.title': 'Flujos modernos',
    'home.feature.modernWorkflows.description': 'De dividir a convertir, todas las acciones PDF esenciales estan en un solo centro del navegador.',
    'tool.upload': 'Arrastra archivos aqui o haz clic para buscar',
    'tool.process': 'Procesar',
    'tool.download': 'Descargar',
    'tool.downloadAll': 'Descargar todo',
    'tool.processMore': 'Procesar mas archivos',
    'tool.done': 'Listo!',
    'tool.error': 'Error de procesamiento',
    'common.cancel': 'Cancelar',
    'common.save': 'Guardar',
    'common.delete': 'Eliminar',
    'common.clear': 'Limpiar todo',
    'footer.privacy': 'Cero subidas al servidor',
    'footer.free': 'Gratis e ilimitado',
    'footer.openSource': 'Codigo abierto',
    'footer.builtWith': 'Construido con',
    'footer.byPDForge': 'por PDForge',
  },
  fr: {
    'home.title': 'Tous les outils PDF dont vous avez besoin.',
    'home.subtitle': 'Rien ne quitte jamais votre navigateur.',
    'home.searchPlaceholder': 'Rechercher des outils...',
    'home.privacy.title': 'Votre vie privee n\'est pas une fonctionnalite. C\'est le fondement.',
    'home.privacy.description': 'Chaque outil fonctionne entierement dans votre navigateur. Vos fichiers ne sont jamais telecharges.',
    'home.cta.merge': 'Fusionner des PDFs',
    'home.cta.compress': 'Compresser PDF',
    'home.feature.fastSetup.title': 'Installation rapide',
    'home.feature.fastSetup.description': 'Ouvrez et gerez des PDF instantanement sans cles de service ni comptes.',
    'home.feature.zeroUploads.title': 'Aucune televersement',
    'home.feature.zeroUploads.description': 'Conservez chaque document et apercu entiers sur votre appareil.',
    'home.feature.modernWorkflows.title': 'Flux de travail modernes',
    'home.feature.modernWorkflows.description': 'De la division a la conversion, toutes les actions PDF essentielles sont dans un seul hub sur navigateur.',
    'tool.upload': 'Deposez des fichiers ici ou cliquez pour parcourir',
    'tool.process': 'Traiter',
    'tool.download': 'Telecharger',
    'tool.downloadAll': 'Tout telecharger',
    'tool.processMore': 'Traiter plus de fichiers',
    'tool.done': 'Termine !',
    'tool.error': 'Echec du traitement',
    'common.cancel': 'Annuler',
    'common.save': 'Enregistrer',
    'common.delete': 'Supprimer',
    'common.clear': 'Tout effacer',
    'footer.privacy': 'Zero telechargement serveur',
    'footer.free': 'Gratuit et illimite',
    'footer.openSource': 'Open source',
    'footer.builtWith': 'Construit avec',
    'footer.byPDForge': 'par PDForge',
  },
  de: {
    'home.title': 'Alle PDF-Tools, die Sie brauchen.',
    'home.subtitle': 'Nichts verlasst jemals Ihren Browser.',
    'home.searchPlaceholder': 'Tools suchen...',
    'home.privacy.title': 'Ihre Privatsphaere ist kein Feature. Es ist das Fundament.',
    'home.privacy.description': 'Jedes Tool laeuft vollstaendig in Ihrem Browser. Ihre Dateien werden nie hochgeladen.',
    'home.cta.merge': 'PDFs zusammenfuehren',
    'home.cta.compress': 'PDF komprimieren',
    'home.feature.fastSetup.title': 'Schnelle Einrichtung',
    'home.feature.fastSetup.description': 'Oeffnen und verwalten Sie PDFs sofort ohne Service-Schluessel oder Konten.',
    'home.feature.zeroUploads.title': 'Keine Uploads',
    'home.feature.zeroUploads.description': 'Behalten Sie jedes Dokument und jede Vorschau vollstaendig auf Ihrem Geraet.',
    'home.feature.modernWorkflows.title': 'Moderne Workflows',
    'home.feature.modernWorkflows.description': 'Von Teilen bis Konvertieren sind alle wichtigen PDF-Aktionen in einem einzigen Browser-Hub.',
    'tool.upload': 'Dateien hier ablegen oder klicken zum Durchsuchen',
    'tool.process': 'Verarbeiten',
    'tool.download': 'Herunterladen',
    'tool.downloadAll': 'Alle herunterladen',
    'tool.processMore': 'Weitere Dateien verarbeiten',
    'tool.done': 'Fertig!',
    'tool.error': 'Verarbeitung fehlgeschlagen',
    'common.cancel': 'Abbrechen',
    'common.save': 'Speichern',
    'common.delete': 'Loeschen',
    'common.clear': 'Alles loeschen',
    'footer.privacy': 'Null Server-Uploads',
    'footer.free': 'Kostenlos & unbegrenzt',
    'footer.openSource': 'Open Source',
    'footer.builtWith': 'Erstellt mit',
    'footer.byPDForge': 'von PDForge',
  },
  pt: {
    'home.title': 'Todas as ferramentas PDF que voce precisa.',
    'home.subtitle': 'Nada sai do seu navegador.',
    'home.searchPlaceholder': 'Pesquisar ferramentas...',
    'home.privacy.title': 'Sua privacidade nao e um recurso. E a fundacao.',
    'home.privacy.description': 'Cada ferramenta funciona no seu navegador. Seus arquivos nunca sao enviados.',
    'home.cta.merge': 'Mesclar PDFs',
    'home.cta.compress': 'Comprimir PDF',
    'home.feature.fastSetup.title': 'Configuracao rapida',
    'home.feature.fastSetup.description': 'Abra e gerencie PDFs instantaneamente sem chaves de servico ou contas.',
    'home.feature.zeroUploads.title': 'Sem uploads',
    'home.feature.zeroUploads.description': 'Mantenha cada documento e visualizacao totalmente no seu dispositivo.',
    'home.feature.modernWorkflows.title': 'Fluxos modernos',
    'home.feature.modernWorkflows.description': 'De dividir a converter, todas as acoes PDF essenciais estao em um unico hub no navegador.',
    'tool.upload': 'Solte arquivos aqui ou clique para navegar',
    'tool.process': 'Processar',
    'tool.download': 'Baixar',
    'tool.downloadAll': 'Baixar tudo',
    'tool.processMore': 'Processar mais arquivos',
    'tool.done': 'Concluido!',
    'tool.error': 'Falha no processamento',
    'common.cancel': 'Cancelar',
    'common.save': 'Salvar',
    'common.delete': 'Excluir',
    'common.clear': 'Limpar tudo',
    'footer.privacy': 'Zero uploads para servidor',
    'footer.free': 'Gratuito e ilimitado',
    'footer.openSource': 'Codigo aberto',
    'footer.builtWith': 'Construido com',
    'footer.byPDForge': 'por PDForge',
  },
  zh: {
    'home.title': 'All PDF tools you need.',
    'home.subtitle': 'Nothing ever leaves your browser.',
    'home.searchPlaceholder': 'Search tools...',
    'home.privacy.title': 'Privacy is not a feature. It is the foundation.',
    'home.privacy.description': 'Every tool runs entirely in your browser. Your files are never uploaded to any server.',
    'home.cta.merge': 'Merge PDFs',
    'home.cta.compress': 'Compress PDF',
    'home.feature.fastSetup.title': 'Fast setup',
    'home.feature.fastSetup.description': 'Open and manage PDFs instantly with no service keys or accounts.',
    'home.feature.zeroUploads.title': 'Zero uploads',
    'home.feature.zeroUploads.description': 'Keep every document and preview wholly on your device.',
    'home.feature.modernWorkflows.title': 'Modern workflows',
    'home.feature.modernWorkflows.description': 'From split to convert, all essential PDF actions are in one browser-native hub.',
    'tool.upload': 'Drop files here or click to browse',
    'tool.process': 'Process',
    'tool.download': 'Download',
    'tool.downloadAll': 'Download All',
    'tool.processMore': 'Process more files',
    'tool.done': 'All done!',
    'tool.error': 'Processing failed',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.clear': 'Clear all',
    'footer.privacy': 'Zero server uploads',
    'footer.free': 'Free & unlimited',
    'footer.openSource': 'Open source',
    'footer.builtWith': 'Built with',
    'footer.byPDForge': 'by PDForge',
  },
  ja: {
    'home.title': 'All PDF tools you need.',
    'home.subtitle': 'Nothing ever leaves your browser.',
    'home.searchPlaceholder': 'Search tools...',
    'home.privacy.title': 'Privacy is not a feature. It is the foundation.',
    'home.privacy.description': 'Every tool runs entirely in your browser. Your files are never uploaded to any server.',
    'home.cta.merge': 'Merge PDFs',
    'home.cta.compress': 'Compress PDF',
    'home.feature.fastSetup.title': 'Fast setup',
    'home.feature.fastSetup.description': 'Open and manage PDFs instantly with no service keys or accounts.',
    'home.feature.zeroUploads.title': 'Zero uploads',
    'home.feature.zeroUploads.description': 'Keep every document and preview wholly on your device.',
    'home.feature.modernWorkflows.title': 'Modern workflows',
    'home.feature.modernWorkflows.description': 'From split to convert, all essential PDF actions are in one browser-native hub.',
    'tool.upload': 'Drop files here or click to browse',
    'tool.process': 'Process',
    'tool.download': 'Download',
    'tool.downloadAll': 'Download All',
    'tool.processMore': 'Process more files',
    'tool.done': 'All done!',
    'tool.error': 'Processing failed',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.clear': 'Clear all',
    'footer.privacy': 'Zero server uploads',
    'footer.free': 'Free & unlimited',
    'footer.openSource': 'Open source',
    'footer.builtWith': 'Built with',
    'footer.byPDForge': 'by PDForge',
  },
  ko: {
    'home.title': 'All PDF tools you need.',
    'home.subtitle': 'Nothing ever leaves your browser.',
    'home.searchPlaceholder': 'Search tools...',
    'home.privacy.title': 'Privacy is not a feature. It is the foundation.',
    'home.privacy.description': 'Every tool runs entirely in your browser. Your files are never uploaded to any server.',
    'home.cta.merge': 'Merge PDFs',
    'home.cta.compress': 'Compress PDF',
    'home.feature.fastSetup.title': 'Fast setup',
    'home.feature.fastSetup.description': 'Open and manage PDFs instantly with no service keys or accounts.',
    'home.feature.zeroUploads.title': 'Zero uploads',
    'home.feature.zeroUploads.description': 'Keep every document and preview wholly on your device.',
    'home.feature.modernWorkflows.title': 'Modern workflows',
    'home.feature.modernWorkflows.description': 'From split to convert, all essential PDF actions are in one browser-native hub.',
    'tool.upload': 'Drop files here or click to browse',
    'tool.process': 'Process',
    'tool.download': 'Download',
    'tool.downloadAll': 'Download All',
    'tool.processMore': 'Process more files',
    'tool.done': 'All done!',
    'tool.error': 'Processing failed',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.clear': 'Clear all',
    'footer.privacy': 'Zero server uploads',
    'footer.free': 'Free & unlimited',
    'footer.openSource': 'Open source',
    'footer.builtWith': 'Built with',
    'footer.byPDForge': 'by PDForge',
  },
  ar: {
    'home.title': 'All PDF tools you need.',
    'home.subtitle': 'Nothing ever leaves your browser.',
    'home.searchPlaceholder': 'Search tools...',
    'home.privacy.title': 'Privacy is not a feature. It is the foundation.',
    'home.privacy.description': 'Every tool runs entirely in your browser. Your files are never uploaded to any server.',
    'home.cta.merge': 'Merge PDFs',
    'home.cta.compress': 'Compress PDF',
    'home.feature.fastSetup.title': 'Fast setup',
    'home.feature.fastSetup.description': 'Open and manage PDFs instantly with no service keys or accounts.',
    'home.feature.zeroUploads.title': 'Zero uploads',
    'home.feature.zeroUploads.description': 'Keep every document and preview wholly on your device.',
    'home.feature.modernWorkflows.title': 'Modern workflows',
    'home.feature.modernWorkflows.description': 'From split to convert, all essential PDF actions are in one browser-native hub.',
    'tool.upload': 'Drop files here or click to browse',
    'tool.process': 'Process',
    'tool.download': 'Download',
    'tool.downloadAll': 'Download All',
    'tool.processMore': 'Process more files',
    'tool.done': 'All done!',
    'tool.error': 'Processing failed',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.clear': 'Clear all',
    'footer.privacy': 'Zero server uploads',
    'footer.free': 'Free & unlimited',
    'footer.openSource': 'Open source',
    'footer.builtWith': 'Built with',
    'footer.byPDForge': 'by PDForge',
  },
};

export function getTranslation(locale: Locale, key: keyof TranslationKeys): string {
  return translations[locale]?.[key] || translations.en[key] || key;
}

export function getLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('pdforge-locale') as Locale;
  if (stored && translations[stored]) return stored;
  const browserLang = (navigator.language.split('-')[0] as Locale) || 'en';
  if (translations[browserLang]) return browserLang;
  return 'en';
}

export function setLocale(locale: Locale): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('pdforge-locale', locale);
    const dir = locales.find((l) => l.code === locale)?.dir || 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', locale);
  }
}
