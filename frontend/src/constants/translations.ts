import type { AppLanguage, DetectionLabel, MarketGoal, SceneSummary } from '../types/detection';

interface LabelCopy {
  displayLabel: string;
  actionText: string;
  nhbHint: string | null;
  voiceCue: string;
}

export interface TranslationBundle {
  languageNames: Record<AppLanguage, string>;
  portal: {
    govRibbon: string;
    title: string;
    subtitle: string;
    apiOnline: string;
    apiOffline: string;
    skipToContent: string;
  };
  nav: {
    scan: string;
    dashboard: string;
  };
  scanner: {
    unitBadge: string;
    sectionTitle: string;
    sectionSubtitle: string;
    openCamera: string;
    cameraSublabel: string;
    stopCamera: string;
    capturePhoto: string;
    captureSublabel: string;
    retakePhoto: string;
    uploadPhoto: string;
    uploadSublabel: string;
    demoButton: string;
    demoSublabel: string;
    sampleFloorBatch: string;
    sampleMixed: string;
    sampleLeaf: string;
    sampleLowLight: string;
    idleHint: string;
    cameraActiveHint: string;
    analyzingLabel: string;
    backendOfflineNotice: string;
    cameraErrorNotice: string;
    insecureNotice: string;
    speakResult: string;
    openDashboard: string;
    visionLabel: string;
    normalMode: string;
    deuteranopiaMode: string;
    protanopiaMode: string;
    grayscaleMode: string;
    marketLabel: string;
    localMandi: string;
    longDistance: string;
    patternLegendTitle: string;
    patternRipeName: string;
    patternNearName: string;
    patternUnripeName: string;
    resultsHeading: string;
    noScanYet: string;
  };
  batch: {
    title: string;
    ripeLabel: string;
    nearRipeLabel: string;
    unripeLabel: string;
    totalLabel: string;
    categoryCol: string;
    patternCol: string;
    countCol: string;
    formulaCol: string;
    percentCol: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    goToScanner: string;
    runFloorDemo: string;
    pieChartTitle: string;
    barChartTitle: string;
    historyTitle: string;
    clearHistory: string;
    sourceCamera: string;
    sourceUpload: string;
    sourceDemo: string;
    batchCol: string;
    sourceCol: string;
    totalCol: string;
    ripeCol: string;
    nearCol: string;
    unripeCol: string;
    actionCol: string;
    viewBatch: string;
    waffleTitle: string;
    waffleSubtitle: string;
    exportCsv: string;
  };
  farmerGuide: {
    title: string;
    filterHint: string;
    showAll: string;
    crateRipeTitle: string;
    crateRipeAction: string;
    crateNearTitle: string;
    crateNearAction: string;
    crateUnripeTitle: string;
    crateUnripeAction: string;
    verdictImmediate: string;
    verdictSplit: string;
    verdictHold: string;
  };
  labels: Record<DetectionLabel, LabelCopy>;
  nearRipeLongDistance: LabelCopy;
  noDetectionsCue: string;
}

const NATIVE_LANGUAGE_NAMES: Record<AppLanguage, string> = {
  'en-IN': 'Eng',
  'hi-IN': 'हिंदी',
  'or-IN': 'ଓଡ଼ିଆ',
};

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  'en-IN': {
    languageNames: NATIVE_LANGUAGE_NAMES,
    portal: {
      govRibbon: 'Department of Agriculture & Horticulture | Crop Grading Division',
      title: 'IshiLens — Tomato Ripeness & Harvest Inspection Portal',
      subtitle: 'Pattern-Coded Crop Grading for Color-Accessible Farmer Use',
      apiOnline: 'Server Connected',
      apiOffline: 'Offline (Demo Ready)',
      skipToContent: 'Skip to main content',
    },
    nav: {
      scan: 'Scan & Grade',
      dashboard: 'Harvest Dashboard',
    },
    scanner: {
      unitBadge: 'Crop Grading Unit · Pattern & Batch Analysis',
      sectionTitle: 'Tomato Ripeness Scanner',
      sectionSubtitle:
        'Activate your laptop camera to capture vine or floor-laid tomatoes, upload an existing image, or inspect a sample floor harvest.',
      openCamera: 'Open Camera',
      cameraSublabel: 'Webcam Capture',
      stopCamera: 'Stop Camera',
      capturePhoto: 'Click Photo & Scan',
      captureSublabel: 'Snap & Grade',
      retakePhoto: 'Retake Photo',
      uploadPhoto: 'Upload Photo',
      uploadSublabel: 'JPG / PNG File',
      demoButton: 'Demo Picture',
      demoSublabel: '12-Tomato Batch',
      sampleFloorBatch: 'Floor Harvest Batch (12)',
      sampleMixed: 'Vine Cluster',
      sampleLeaf: 'Leaf Inspection',
      sampleLowLight: 'Low Light Sample',
      idleHint: 'Click "Open Camera" to activate your webcam, or click "Demo Picture" to inspect a sample floor harvest.',
      cameraActiveHint: 'Camera is active. Position all tomatoes clearly in frame and click "Click Photo & Scan".',
      analyzingLabel: 'Analyzing tomato ripeness...',
      backendOfflineNotice:
        'Detection server is offline. Start your backend server or click "Demo Picture" to test the full pattern & chart pipeline.',
      cameraErrorNotice:
        'Could not open webcam permission. Allow camera access in your browser, upload a photo, or use "Demo Picture".',
      insecureNotice:
        'Camera preview requires HTTPS or localhost. Use Upload Photo or Demo Picture below.',
      speakResult: 'Speak Result',
      openDashboard: 'View Chart Dashboard',
      visionLabel: 'Vision Check',
      normalMode: 'Normal',
      deuteranopiaMode: 'Deuteranopia',
      protanopiaMode: 'Protanopia',
      grayscaleMode: 'Grayscale',
      marketLabel: 'Market Goal',
      localMandi: 'Local Mandi',
      longDistance: 'Long-Distance Ship',
      patternLegendTitle: 'Pattern Identification Key',
      patternRipeName: 'Criss-Cross Grid',
      patternNearName: 'Slanting Lines',
      patternUnripeName: 'Polka Dots',
      resultsHeading: 'Floor-Laid Harvest Count & Percentage Breakdown',
      noScanYet: 'No scan captured yet. Click "Open Camera" or "Demo Picture" above.',
    },
    batch: {
      title: 'Harvest Calculation Summary',
      ripeLabel: 'Ripe Tomatoes',
      nearRipeLabel: 'Nearly Ripe Tomatoes',
      unripeLabel: 'Unripe Tomatoes',
      totalLabel: 'Total Counted',
      categoryCol: 'Maturity Category',
      patternCol: 'Pattern Overlay',
      countCol: 'Count',
      formulaCol: 'Percentage Formula (Count / Total × 100)',
      percentCol: 'Share (%)',
    },
    dashboard: {
      title: 'Harvest Grading Analytics Dashboard',
      subtitle: 'Visual breakdown of tomato maturity counts, percentage distribution, and scanned batches.',
      emptyTitle: 'No Harvest Batch Scanned Yet',
      emptyBody: 'Scan a floor-laid batch using the camera or run the Floor Harvest Demo to view charts.',
      goToScanner: 'Go to Scanner',
      runFloorDemo: 'Load Floor Batch Demo',
      pieChartTitle: 'Ripeness Share Distribution (%)',
      barChartTitle: 'Tomato Count by Ripeness Stage',
      historyTitle: 'Scanned Batch Records',
      clearHistory: 'Clear History',
      sourceCamera: 'Camera',
      sourceUpload: 'Upload',
      sourceDemo: 'Demo',
      batchCol: 'Batch',
      sourceCol: 'Source',
      totalCol: 'Total',
      ripeCol: 'Ripe (%)',
      nearCol: 'Near Ripe (%)',
      unripeCol: 'Unripe (%)',
      actionCol: 'Inspect',
      viewBatch: 'Load',
      waffleTitle: '100-Unit Harvest Field Grid (1 Square = 1%)',
      waffleSubtitle: 'Tactile 10×10 crop composition grid showing batch share without color reliance.',
      exportCsv: 'Export CSV Report',
    },
    farmerGuide: {
      title: 'Farmer Crate Sorting & Dispatch Plan',
      filterHint: 'Tap a pattern card to highlight only that group on the photo',
      showAll: 'Show All',
      crateRipeTitle: 'Crate A · Immediate Mandi Sale',
      crateRipeAction: 'Sell today — peak maturity',
      crateNearTitle: 'Crate B · Transit / 2-Day Hold',
      crateNearAction: 'Pack for transport or ripen in shade',
      crateUnripeTitle: 'Crate C · Keep Maturing',
      crateUnripeAction: 'Hold 4–5 days before sale',
      verdictImmediate: 'High Harvest Readiness — Dispatch primary crates to mandi today.',
      verdictSplit: 'Split Harvest Recommended — Sell Crate A locally and pack Crate B for transit.',
      verdictHold: 'Early Maturity Batch — Keep bulk harvest shaded or allow extra vine days.',
    },
    labels: {
      ripe: {
        displayLabel: 'RIPE',
        actionText: 'Pick Now',
        nhbHint: null,
        voiceCue: 'Criss-cross grid. Ripe tomato, pick now.',
      },
      near_ripe: {
        displayLabel: 'NEAR RIPE',
        actionText: 'Check Soon',
        nhbHint: null,
        voiceCue: 'Slanting lines. Near ripe, check soon.',
      },
      unripe: {
        displayLabel: 'UNRIPE',
        actionText: 'Leave to grow',
        nhbHint: null,
        voiceCue: 'Polka dots. Unripe tomato, leave to grow.',
      },
      healthy_leaf: {
        displayLabel: 'HEALTHY',
        actionText: 'Leaf Clear',
        nhbHint: null,
        voiceCue: 'Circle check. Healthy leaf.',
      },
      spot_or_blight_leaf: {
        displayLabel: 'LEAF ALERT',
        actionText: 'Check Leaf',
        nhbHint: null,
        voiceCue: 'Warning triangle. Leaf alert, inspect plant closely.',
      },
      yellowing_or_viral_leaf: {
        displayLabel: 'LEAF ALERT',
        actionText: 'Check Leaf',
        nhbHint: null,
        voiceCue: 'Warning triangle. Leaf alert, inspect plant closely.',
      },
      uncertain: {
        displayLabel: 'PLEASE INSPECT',
        actionText: 'Check closely',
        nhbHint: null,
        voiceCue: 'Question mark. Check closely.',
      },
    },
    nearRipeLongDistance: {
      displayLabel: 'NEAR RIPE',
      actionText: 'Pick for Ship',
      nhbHint: null,
      voiceCue: 'Slanting lines. Near ripe, pick for ship today.',
    },
    noDetectionsCue: 'Aim at tomatoes and click photo.',
  },
  'hi-IN': {
    languageNames: NATIVE_LANGUAGE_NAMES,
    portal: {
      govRibbon: 'कृषि एवं बागवानी विभाग | फसल ग्रेडिंग प्रभाग',
      title: 'ईशीलेंस — टमाटर परिपक्वता एवं फसल जांच पोर्टल',
      subtitle: 'पैटर्न-आधारित फसल वर्गीकरण — सभी किसानों के लिए सुलभ',
      apiOnline: 'सर्वर जुड़ा है',
      apiOffline: 'ऑफ़लाइन (डेमो तैयार)',
      skipToContent: 'मुख्य सामग्री पर जाएं',
    },
    nav: {
      scan: 'स्कैन एवं ग्रेड',
      dashboard: 'फसल डैशबोर्ड',
    },
    scanner: {
      unitBadge: 'फसल ग्रेडिंग इकाई · पैटर्न एवं बैच विश्लेषण',
      sectionTitle: 'टमाटर परिपक्वता स्कैनर',
      sectionSubtitle:
        'टमाटर की फोटो लेने के लिए लैपटॉप कैमरा खोलें, फ़ाइल अपलोड करें, या सैंपल फसल बैच की जांच करें।',
      openCamera: 'कैमरा खोलें',
      cameraSublabel: 'वेबकैम चालू करें',
      stopCamera: 'कैमरा बंद करें',
      capturePhoto: 'फोटो लें व स्कैन करें',
      captureSublabel: 'फोटो कैप्चर',
      retakePhoto: 'दोबारा फोटो लें',
      uploadPhoto: 'फोटो अपलोड करें',
      uploadSublabel: 'JPG / PNG फ़ाइल',
      demoButton: 'डेमो फोटो',
      demoSublabel: '12 टमाटर बैच',
      sampleFloorBatch: 'फर्श पर फैले टमाटर (12)',
      sampleMixed: 'पौधे का गुच्छा',
      sampleLeaf: 'पत्ती जांच',
      sampleLowLight: 'कम रोशनी नमूना',
      idleHint: 'कैमरा चालू करने के लिए "कैमरा खोलें" दबाएं, या सैंपल देखने के लिए "डेमो फोटो" चुनें।',
      cameraActiveHint: 'कैमरा चालू है। सभी टमाटर फ्रेम में रखें और "फोटो लें व स्कैन करें" दबाएं।',
      analyzingLabel: 'टमाटर की जांच हो रही है...',
      backendOfflineNotice:
        'डिटेक्शन सर्वर ऑफ़लाइन है। बैकएंड चालू करें या पूरा परिणाम देखने के लिए "डेमो फोटो" दबाएं।',
      cameraErrorNotice:
        'कैमरा अनुमति नहीं मिली। ब्राउज़र में कैमरा अनुमति दें, फोटो अपलोड करें या "डेमो फोटो" चुनें।',
      insecureNotice: 'कैमरा के लिए HTTPS या localhost आवश्यक है। नीचे फोटो अपलोड या डेमो फोटो उपयोग करें।',
      speakResult: 'परिणाम सुनें',
      openDashboard: 'चार्ट डैशबोर्ड देखें',
      visionLabel: 'दृष्टि जांच',
      normalMode: 'सामान्य',
      deuteranopiaMode: 'ड्यूटेरानोपिया',
      protanopiaMode: 'प्रोटानोपिया',
      grayscaleMode: 'ग्रेस्केल',
      marketLabel: 'बाज़ार लक्ष्य',
      localMandi: 'स्थानीय मंडी',
      longDistance: 'लंबी दूरी ढुलाई',
      patternLegendTitle: 'पैटर्न पहचान कुंजी',
      patternRipeName: 'क्रिस-क्रॉस ग्रिड',
      patternNearName: 'तिरछी रेखाएं',
      patternUnripeName: 'पोल्का डॉट्स (बिंदियां)',
      resultsHeading: 'कुल टमाटर गिनती एवं प्रतिशत विवरण',
      noScanYet: 'अभी कोई स्कैन नहीं हुआ है। ऊपर "कैमरा खोलें" या "डेमो फोटो" चुनें।',
    },
    batch: {
      title: 'फसल गणना सारांश',
      ripeLabel: 'पके टमाटर',
      nearRipeLabel: 'अधपके टमाटर',
      unripeLabel: 'कच्चे टमाटर',
      totalLabel: 'कुल गिनती',
      categoryCol: 'श्रेणी',
      patternCol: 'पैटर्न',
      countCol: 'संख्या',
      formulaCol: 'प्रतिशत सूत्र (संख्या / कुल × 100)',
      percentCol: 'प्रतिशत (%)',
    },
    dashboard: {
      title: 'फसल ग्रेडिंग एनालिटिक्स डैशबोर्ड',
      subtitle: 'टमाटर की संख्या, प्रतिशत हिस्सेदारी और स्कैन किए गए बैचों का चार्ट विश्लेषण।',
      emptyTitle: 'अभी कोई बैच स्कैन नहीं हुआ',
      emptyBody: 'चार्ट देखने के लिए कैमरे से स्कैन करें या डेमो बैच चलाएं।',
      goToScanner: 'स्कैनर पर जाएं',
      runFloorDemo: 'फर्श बैच डेमो चलाएं',
      pieChartTitle: 'परिपक्वता प्रतिशत वितरण (%)',
      barChartTitle: 'श्रेणी के अनुसार टमाटर संख्या',
      historyTitle: 'स्कैन किए गए बैच रिकॉर्ड',
      clearHistory: 'इतिहास साफ़ करें',
      sourceCamera: 'कैमरा',
      sourceUpload: 'अपलोड',
      sourceDemo: 'डेमो',
      batchCol: 'बैच',
      sourceCol: 'स्रोत',
      totalCol: 'कुल',
      ripeCol: 'पके (%)',
      nearCol: 'अधपके (%)',
      unripeCol: 'कच्चे (%)',
      actionCol: 'देखें',
      viewBatch: 'लोड करें',
      waffleTitle: '100-इकाई फसल ग्रिड (1 वर्ग = 1%)',
      waffleSubtitle: 'बिना रंग निर्भरता के फसल हिस्सेदारी दिखाने वाला 10×10 पैटर्न ग्रिड।',
      exportCsv: 'CSV रिपोर्ट डाउनलोड करें',
    },
    farmerGuide: {
      title: 'किसान क्रेट छंटाई एवं बिक्री योजना',
      filterHint: 'फोटो पर केवल वही श्रेणी देखने के लिए पैटर्न कार्ड दबाएं',
      showAll: 'सभी दिखाएं',
      crateRipeTitle: 'क्रेट A · आज मंडी बिक्री',
      crateRipeAction: 'आज बेचें — पूर्ण पकाव',
      crateNearTitle: 'क्रेट B · ढुलाई / 2 दिन रोकें',
      crateNearAction: 'ढुलाई पैक करें या छांव में पकाएं',
      crateUnripeTitle: 'क्रेट C · पकने के लिए रखें',
      crateUnripeAction: 'बिक्री से पहले 4–5 दिन रोकें',
      verdictImmediate: 'उच्च कटाई तैयारी — मुख्य क्रेट आज मंडी भेजें।',
      verdictSplit: 'विभाजित बिक्री सलाह — क्रेट A स्थानीय मंडी व क्रेट B ढुलाई में भेजें।',
      verdictHold: 'प्रारंभिक बैच — छांव में पकाएं या पौधे पर कुछ दिन छोड़ें।',
    },
    labels: {
      ripe: {
        displayLabel: 'पका',
        actionText: 'अभी तोड़ें',
        nhbHint: null,
        voiceCue: 'क्रिस-क्रॉस ग्रिड। पका टमाटर, अभी तोड़ें।',
      },
      near_ripe: {
        displayLabel: 'अधपका',
        actionText: 'जल्द जांचें',
        nhbHint: null,
        voiceCue: 'तिरछी रेखाएं। अधपका टमाटर, जल्द जांचें।',
      },
      unripe: {
        displayLabel: 'कच्चा',
        actionText: 'बढ़ने दें',
        nhbHint: null,
        voiceCue: 'पोल्का डॉट्स। कच्चा टमाटर, पौधे पर छोड़ें।',
      },
      healthy_leaf: {
        displayLabel: 'स्वस्थ पत्ती',
        actionText: 'पत्ती ठीक',
        nhbHint: null,
        voiceCue: 'स्वस्थ पत्ती।',
      },
      spot_or_blight_leaf: {
        displayLabel: 'पत्ती चेतावनी',
        actionText: 'पत्ती जांचें',
        nhbHint: null,
        voiceCue: 'चेतावनी त्रिभुज। पत्ती खराब है, पास से जांचें।',
      },
      yellowing_or_viral_leaf: {
        displayLabel: 'पत्ती चेतावनी',
        actionText: 'पत्ती जांचें',
        nhbHint: null,
        voiceCue: 'चेतावनी त्रिभुज। पत्ती खराब है, पास से जांचें।',
      },
      uncertain: {
        displayLabel: 'जांचें',
        actionText: 'पास से देखें',
        nhbHint: null,
        voiceCue: 'प्रश्न चिह्न। कृपया पास से जांचें।',
      },
    },
    nearRipeLongDistance: {
      displayLabel: 'अधपका',
      actionText: 'ढुलाई तोड़ें',
      nhbHint: null,
      voiceCue: 'तिरछी रेखाएं। अधपका टमाटर, ढुलाई के लिए तोड़ें।',
    },
    noDetectionsCue: 'टमाटर पर कैमरा रखें और फोटो लें।',
  },
  'or-IN': {
    languageNames: NATIVE_LANGUAGE_NAMES,
    portal: {
      govRibbon: 'କୃଷି ଓ ଉଦ୍ୟାନ କୃଷି ବିଭାଗ | ଫସଲ ଗ୍ରେଡିଂ ବିଭାଗ',
      title: 'ଇଶିଲେନ୍ସ — ଟମାଟୋ ପାଚିଲା ଓ ଅମଳ ଯାଞ୍ଚ ପୋର୍ଟାଲ୍',
      subtitle: 'ପ୍ୟାଟର୍ଣ୍ଣ-ଆଧାରିତ ଫସଲ ଗ୍ରେଡିଂ — ସମସ୍ତ ଚାଷୀଙ୍କ ପାଇଁ ଉପଲବ୍ଧ',
      apiOnline: 'ସର୍ଭର ସଂଯୁକ୍ତ',
      apiOffline: 'ଅଫଲାଇନ୍ (ଡେମୋ ପ୍ରସ୍ତୁତ)',
      skipToContent: 'ମୁଖ୍ୟ ବିଷୟକୁ ଯାଆନ୍ତୁ',
    },
    nav: {
      scan: 'ସ୍କାନ୍ ଓ ଗ୍ରେଡ୍',
      dashboard: 'ଅମଳ ଡ୍ୟାଶବୋର୍ଡ',
    },
    scanner: {
      unitBadge: 'ଫସଲ ଗ୍ରେଡିଂ ୟୁନିଟ୍ · ପ୍ୟାଟର୍ଣ୍ଣ ଓ ବ୍ୟାଚ୍ ବିଶ୍ଳେଷଣ',
      sectionTitle: 'ଟମାଟୋ ପାଚିଲା ସ୍କାନର୍',
      sectionSubtitle:
        'ଟମାଟୋ ଫଟୋ ଉଠାଇବା ପାଇଁ କ୍ୟାମେରା ଖୋଲନ୍ତୁ, ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା ନମୁନା ଅମଳ ବ୍ୟାଚ୍ ଦେଖନ୍ତୁ।',
      openCamera: 'କ୍ୟାମେରା ଖୋଲନ୍ତୁ',
      cameraSublabel: 'ୱେବକ୍ୟାମ୍ ଚାଲୁ',
      stopCamera: 'କ୍ୟାମେରା ବନ୍ଦ କରନ୍ତୁ',
      capturePhoto: 'ଫଟୋ ନିଅନ୍ତୁ ଓ ସ୍କାନ୍ କରନ୍ତୁ',
      captureSublabel: 'ଫଟୋ କ୍ୟାପଚର୍',
      retakePhoto: 'ପୁନଃ ଫଟୋ ନିଅନ୍ତୁ',
      uploadPhoto: 'ଫଟୋ ଅପଲୋଡ୍',
      uploadSublabel: 'JPG / PNG ଫାଇଲ୍',
      demoButton: 'ଡେମୋ ଫଟୋ',
      demoSublabel: '12 ଟମାଟୋ ବ୍ୟାଚ୍',
      sampleFloorBatch: 'ଚଟାଣ ଅମଳ ବ୍ୟାଚ୍ (12)',
      sampleMixed: 'ଗଛ ଗୁଚ୍ଛ',
      sampleLeaf: 'ପତ୍ର ଯାଞ୍ଚ',
      sampleLowLight: 'କମ୍ ଆଲୁଅ ନମୁନା',
      idleHint: 'ୱେବକ୍ୟାମ୍ ଚାଲୁ କରିବାକୁ "କ୍ୟାମେରା ଖୋଲନ୍ତୁ" କ୍ଲିକ୍ କରନ୍ତୁ କିମ୍ବା "ଡେମୋ ଫଟୋ" ବାଛନ୍ତୁ।',
      cameraActiveHint: 'କ୍ୟାମେରା ଚାଲୁ ଅଛି। ସମସ୍ତ ଟମାଟୋ ଫ୍ରେମରେ ରଖି "ଫଟୋ ନିଅନ୍ତୁ ଓ ସ୍କାନ୍ କରନ୍ତୁ" କ୍ଲିକ୍ କରନ୍ତୁ।',
      analyzingLabel: 'ଟମାଟୋ ପରୀକ୍ଷା ଚାଲିଛି...',
      backendOfflineNotice:
        'ସର୍ଭର ଅଫଲାଇନ୍ ଅଛି। ବ୍ୟାକଏଣ୍ଡ ଚାଲୁ କରନ୍ତୁ କିମ୍ବା ଡେମୋ ଦେଖିବା ପାଇଁ "ଡେମୋ ଫଟୋ" ଦବାନ୍ତୁ।',
      cameraErrorNotice:
        'କ୍ୟାମେରା ଅନୁମତି ମିଳିଲା ନାହିଁ। ବ୍ରାଉଜରରେ ଅନୁମତି ଦିଅନ୍ତୁ, ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ କିମ୍ବା "ଡେମୋ ଫଟୋ" ଚଲାନ୍ତୁ।',
      insecureNotice: 'କ୍ୟାମେରା ପାଇଁ HTTPS କିମ୍ବା localhost ଦରକାର। ତଳେ ଅପଲୋଡ୍ କିମ୍ବା ଡେମୋ ବ୍ୟବହାର କରନ୍ତୁ।',
      speakResult: 'ଫଳାଫଳ ଶୁଣନ୍ତୁ',
      openDashboard: 'ଚାର୍ଟ ଡ୍ୟାଶବୋର୍ଡ ଦେଖନ୍ତୁ',
      visionLabel: 'ଭିଜନ୍ ଯାଞ୍ଚ',
      normalMode: 'ସାଧାରଣ',
      deuteranopiaMode: 'ଡ୍ୟୁଟେରାନୋପିଆ',
      protanopiaMode: 'ପ୍ରୋଟାନୋପିଆ',
      grayscaleMode: 'ଗ୍ରେସ୍କେଲ୍',
      marketLabel: 'ବଜାର ଲକ୍ଷ୍ୟ',
      localMandi: 'ସ୍ଥାନୀୟ ମଣ୍ଡି',
      longDistance: 'ଦୂର ପଠାଣ',
      patternLegendTitle: 'ପ୍ୟାଟର୍ଣ୍ଣ ଚିହ୍ନଟ ସୂଚୀ',
      patternRipeName: 'କ୍ରିସ୍-କ୍ରସ୍ ଗ୍ରିଡ୍',
      patternNearName: 'ତେରଛା ଗାର',
      patternUnripeName: 'ପୋଲକା ଡଟ୍ସ୍',
      resultsHeading: 'ଚଟାଣ ଅମଳ ଗଣନା ଓ ଶତକଡ଼ା ବିବରଣୀ',
      noScanYet: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ସ୍କାନ୍ ହୋଇନାହିଁ। ଉପରେ "କ୍ୟାମେରା ଖୋଲନ୍ତୁ" କିମ୍ବା "ଡେମୋ ଫଟୋ" କ୍ଲିକ୍ କରନ୍ତୁ।',
    },
    batch: {
      title: 'ଅମଳ ଗଣନା ସାରାଂଶ',
      ripeLabel: 'ପାଚିଲା ଟମାଟୋ',
      nearRipeLabel: 'ଅଧା ପାଚିଲା ଟମାଟୋ',
      unripeLabel: 'କଞ୍ଚା ଟମାଟୋ',
      totalLabel: 'ମୋଟ ଗଣନା',
      categoryCol: 'ଶ୍ରେଣୀ',
      patternCol: 'ପ୍ୟାଟର୍ଣ୍ଣ',
      countCol: 'ସଂଖ୍ୟା',
      formulaCol: 'ଶତକଡ଼ା ସୂତ୍ର (ସଂଖ୍ୟା / ମୋଟ × 100)',
      percentCol: 'ଶତକଡ଼ା (%)',
    },
    dashboard: {
      title: 'ଅମଳ ଗ୍ରେଡିଂ ଆନାଲିଟିକ୍ସ ଡ୍ୟାଶବୋର୍ଡ',
      subtitle: 'ଟମାଟୋ ସଂଖ୍ୟା, ଶତକଡ଼ା ଅଂଶ ଏବଂ ସ୍କାନ୍ ହୋଇଥିବା ବ୍ୟାଚ୍ ଚାର୍ଟ ବିଶ୍ଳେଷଣ।',
      emptyTitle: 'ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ବ୍ୟାଚ୍ ସ୍କାନ୍ ହୋଇନାହିଁ',
      emptyBody: 'ଚାର୍ଟ ଦେଖିବା ପାଇଁ କ୍ୟାମେରା ସ୍କାନ୍ କରନ୍ତୁ କିମ୍ବା ଚଟାଣ ଅମଳ ଡେମୋ ଚଲାନ୍ତୁ।',
      goToScanner: 'ସ୍କାନର୍ କୁ ଯାଆନ୍ତୁ',
      runFloorDemo: 'ଚଟାଣ ଡେମୋ ଚଲାନ୍ତୁ',
      pieChartTitle: 'ପାଚିଲା ଶତକଡ଼ା ବଣ୍ଟନ (%)',
      barChartTitle: 'ଶ୍ରେଣୀ ଅନୁଯାୟୀ ଟମାଟୋ ସଂଖ୍ୟା',
      historyTitle: 'ସ୍କାନ୍ ହୋଇଥିବା ବ୍ୟାଚ୍ ରେକର୍ଡ',
      clearHistory: 'ଇତିହାସ ସଫା କରନ୍ତୁ',
      sourceCamera: 'କ୍ୟାମେରା',
      sourceUpload: 'ଅପଲୋଡ୍',
      sourceDemo: 'ଡେମୋ',
      batchCol: 'ବ୍ୟାଚ୍',
      sourceCol: 'ସ୍ରୋତ',
      totalCol: 'ମୋଟ',
      ripeCol: 'ପାଚିଲା (%)',
      nearCol: 'ଅଧା ପାଚିଲା (%)',
      unripeCol: 'କଞ୍ଚା (%)',
      actionCol: 'ଦେଖନ୍ତୁ',
      viewBatch: 'ଲୋଡ୍',
      waffleTitle: '100-ୟୁନିଟ୍ ଅମଳ ଗ୍ରୀଡ୍ (1 ବର୍ଗ = 1%)',
      waffleSubtitle: 'ରଙ୍ଗ ବିନା ଫସଲ ଅଂଶ ଦେଖାଉଥିବା 10×10 ପ୍ୟାଟର୍ଣ୍ଣ ଗ୍ରୀଡ୍।',
      exportCsv: 'CSV ରିପୋର୍ଟ ଡାଉନଲୋଡ୍',
    },
    farmerGuide: {
      title: 'ଚାଷୀ କ୍ରେଟ୍ ବଛା ଓ ବିକ୍ରି ଯୋଜନା',
      filterHint: 'ଫଟୋରେ କେବଳ ସେହି ଶ୍ରେଣୀ ଦେଖିବାକୁ ପ୍ୟାଟର୍ଣ୍ଣ କାର୍ଡ ଟ୍ୟାପ୍ କରନ୍ତୁ',
      showAll: 'ସବୁ ଦେଖାନ୍ତୁ',
      crateRipeTitle: 'କ୍ରେଟ୍ A · ଆଜି ମଣ୍ଡି ବିକ୍ରି',
      crateRipeAction: 'ଆଜି ବିକ୍ରି କରନ୍ତୁ — ସମ୍ପୂର୍ଣ୍ଣ ପାଚିଲା',
      crateNearTitle: 'କ୍ରେଟ୍ B · ପଠାଣ / 2 ଦିନ ରଖନ୍ତୁ',
      crateNearAction: 'ପଠାଣ ପ୍ୟାକ୍ କରନ୍ତୁ କିମ୍ବା ଛାଇରେ ରଖନ୍ତୁ',
      crateUnripeTitle: 'କ୍ରେଟ୍ C · ପାଚିବାକୁ ରଖନ୍ତୁ',
      crateUnripeAction: 'ବିକ୍ରି ପୂର୍ବରୁ 4–5 ଦିନ ଅପେକ୍ଷା କରନ୍ତୁ',
      verdictImmediate: 'ଉଚ୍ଚ ଅମଳ ପ୍ରସ୍ତୁତି — ମୁଖ୍ୟ କ୍ରେଟ୍ ଆଜି ମଣ୍ଡିକୁ ପଠାନ୍ତୁ।',
      verdictSplit: 'ବିଭକ୍ତ ଅମଳ ପରାମର୍ଶ — କ୍ରେଟ୍ A ସ୍ଥାନୀୟ ବିକ୍ରି ଓ କ୍ରେଟ୍ B ପଠାଣ କରନ୍ତୁ।',
      verdictHold: 'ପ୍ରାରମ୍ଭିକ ଅବସ୍ଥା — ଅଧିକ ଦିନ ଗଛରେ କିମ୍ବା ଛାଇରେ ରଖନ୍ତୁ।',
    },
    labels: {
      ripe: {
        displayLabel: 'ପାଚିଲା',
        actionText: 'ଏବେ ତୋଳନ୍ତୁ',
        nhbHint: null,
        voiceCue: 'କ୍ରିସ୍-କ୍ରସ୍ ଗ୍ରିଡ୍। ପାଚିଲା ଟମାଟୋ, ଏବେ ତୋଳନ୍ତୁ।',
      },
      near_ripe: {
        displayLabel: 'ଅଧା ପାଚିଲା',
        actionText: 'ଶୀଘ୍ର ଦେଖନ୍ତୁ',
        nhbHint: null,
        voiceCue: 'ତେରଛା ଗାର। ଅଧା ପାଚିଲା, ଶୀଘ୍ର ଦେଖନ୍ତୁ।',
      },
      unripe: {
        displayLabel: 'କଞ୍ଚା',
        actionText: 'ବଢ଼ିବାକୁ ଦିଅନ୍ତୁ',
        nhbHint: null,
        voiceCue: 'ପୋଲକା ଡଟ୍ସ୍। କଞ୍ଚା ଟମାଟୋ, ଗଛରେ ଛାଡ଼ନ୍ତୁ।',
      },
      healthy_leaf: {
        displayLabel: 'ସୁସ୍ଥ ପତ୍ର',
        actionText: 'ପତ୍ର ଠିକ୍',
        nhbHint: null,
        voiceCue: 'ସୁସ୍ଥ ପତ୍ର।',
      },
      spot_or_blight_leaf: {
        displayLabel: 'ପତ୍ର ସତର୍କତା',
        actionText: 'ପତ୍ର ଦେଖନ୍ତୁ',
        nhbHint: null,
        voiceCue: 'ସତର୍କ ତ୍ରିଭୁଜ। ପତ୍ର ଖରାପ ଅଛି, ପାଖରୁ ଦେଖନ୍ତୁ।',
      },
      yellowing_or_viral_leaf: {
        displayLabel: 'ପତ୍ର ସତର୍କତା',
        actionText: 'ପତ୍ର ଦେଖନ୍ତୁ',
        nhbHint: null,
        voiceCue: 'ସତର୍କ ତ୍ରିଭୁଜ। ପତ୍ର ଖରାପ ଅଛି, ପାଖରୁ ଦେଖନ୍ତୁ।',
      },
      uncertain: {
        displayLabel: 'ଯାଞ୍ଚ କରନ୍ତୁ',
        actionText: 'ପାଖରୁ ଦେଖନ୍ତୁ',
        nhbHint: null,
        voiceCue: 'ପ୍ରଶ୍ନ ଚିହ୍ନ। ପାଖରୁ ଦେଖନ୍ତୁ।',
      },
    },
    nearRipeLongDistance: {
      displayLabel: 'ଅଧା ପାଚିଲା',
      actionText: 'ପଠାଣ ତୋଳନ୍ତୁ',
      nhbHint: null,
      voiceCue: 'ତେରଛା ଗାର। ଦୂର ପଠାଣ ପାଇଁ ତୋଳନ୍ତୁ।',
    },
    noDetectionsCue: 'ଟମାଟୋ ଉପରେ କ୍ୟାମେରା ରଖି ଫଟୋ ନିଅନ୍ତୁ।',
  },
};

export function getLabelCopy(
  lang: AppLanguage,
  label: DetectionLabel,
  marketGoal: MarketGoal
): LabelCopy {
  const bundle = TRANSLATIONS[lang];
  if (label === 'near_ripe' && marketGoal === 'long_distance') {
    return bundle.nearRipeLongDistance;
  }
  return bundle.labels[label];
}

export function formatSummaryVoiceCue(
  lang: AppLanguage,
  summary: Omit<SceneSummary, 'primary_voice_cue'>,
  marketGoal: MarketGoal
): string {
  const { ripe_count, near_ripe_count, unripe_count, uncertain_count, leaf_alert_count } =
    summary;

  if (leaf_alert_count > 0) {
    if (lang === 'hi-IN') return `${leaf_alert_count} पत्ती चेतावनी। पास से जांचें।`;
    if (lang === 'or-IN') return `${leaf_alert_count}ଟି ପତ୍ର ସତର୍କତା। ପାଖରୁ ଦେଖନ୍ତୁ।`;
    return `Warning triangle. ${leaf_alert_count} leaf alert, inspect plant.`;
  }

  if (ripe_count > 0) {
    if (lang === 'hi-IN') return `${ripe_count} पका टमाटर। अभी तोड़ें।`;
    if (lang === 'or-IN') return `${ripe_count}ଟି ପାଚିଲା ଟମାଟୋ। ଏବେ ତୋଳନ୍ତୁ।`;
    return `Criss-cross grid. ${ripe_count} ripe, pick now.`;
  }

  if (near_ripe_count > 0) {
    if (marketGoal === 'long_distance') {
      if (lang === 'hi-IN') return `${near_ripe_count} अधपका। ढुलाई के लिए तोड़ें।`;
      if (lang === 'or-IN') return `${near_ripe_count}ଟି ଅଧା ପାଚିଲା। ପଠାଣ ପାଇଁ ତୋଳନ୍ତୁ।`;
      return `Slanting lines. ${near_ripe_count} near ripe, pick for ship.`;
    }
    if (lang === 'hi-IN') return `${near_ripe_count} अधपका। जल्द जांचें।`;
    if (lang === 'or-IN') return `${near_ripe_count}ଟି ଅଧା ପାଚିଲା। ଶୀଘ୍ର ଦେଖନ୍ତୁ।`;
    return `Slanting lines. ${near_ripe_count} near ripe, check soon.`;
  }

  if (unripe_count > 0) {
    if (lang === 'hi-IN') return `${unripe_count} कच्चा टमाटर। छोड़ दें।`;
    if (lang === 'or-IN') return `${unripe_count}ଟି କଞ୍ଚା ଟମାଟୋ। ଛାଡ଼ିଦିଅନ୍ତୁ।`;
    return `Polka dots. ${unripe_count} unripe, leave to grow.`;
  }

  if (uncertain_count > 0) {
    return TRANSLATIONS[lang].labels.uncertain.voiceCue;
  }

  return TRANSLATIONS[lang].noDetectionsCue;
}
