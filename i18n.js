"use strict";
/* English, Hindi, and Marathi translations for Nagpur Civic Reporter. */

(function () {
  const LANG_KEY = "nagpur-civic-lang";

  const I18N = {
    en: {
      locale: "en-IN",
      appTitle: "Nagpur Civic Reporter — Report. Map. Fix.",
      badge: "📍 Nagpur, Maharashtra",
      heroTitle: "Nagpur Civic Reporter",
      tagline: "Snap it. Map it. Get it fixed.",
      subtitle: "Report potholes, garbage piles, broken streetlights and more — with AI classification, community upvoting, before/after resolution proof, and a ready-to-send complaint.",
      modeLocal: "Local Demo Mode",
      modeSupabase: "Live Shared Mode (Supabase)",
      backendBtn: "⚙️ Backend",
      signInBtn: "👤 Sign in",
      signOutBtn: "Sign out",
      signedInAs: "Signed in: {name}",
      langLabel: "Language",

      statTotal: "Total reports",
      statOpen: "Open",
      statHigh: "High severity",
      statResolved: "Resolved",
      statUpvotes: "Community votes",

      formTitle: "📸 Report an issue",
      dropPrompt: "Tap to take / upload a photo",
      dropSub: "or drag & drop an image here",
      removePhoto: "Remove photo",
      aiBtn: "🤖 Classify with AI",
      aiBusy: "🤖 Analysing…",
      aiDone: "✅ Classified — review & submit",
      locBtn: "📍 Use my location",
      aiHintPrefix: "AI classification uses your own Gemini API key, stored only in your browser.",
      addKeyBtn: "Add key",
      locDefault: "Location: Nagpur (default) — tap “Use my location” or click the map to pin the exact spot.",
      locUpdated: "Location: {lat}, {lng} — drag the pin or click the map to adjust.",
      issueTypeLabel: "Issue type",
      areaLabel: "Area / landmark",
      areaPlaceholder: "e.g. Near Futala Lake, Dharampeth",
      areaError: "Please enter the area or landmark.",
      severityLabel: "Severity:",
      descLabel: "Description",
      descPlaceholder: "What is the problem? Since when? Any danger to people?",
      descError: "Please enter a short description of the issue.",
      nameLabel: "Your name (optional)",
      namePlaceholder: "e.g. Amritanshu",
      submitBtn: "Submit report",
      submittingBtn: "Submitting…",
      storageHintLocal: "Local Demo Mode: reports stay in your browser. Connect Supabase in Backend settings for shared public reports.",
      storageHintLive: "Connected to Supabase: submitted reports are shared publicly across all citizens.",
      needSignInToSubmit: "Please sign in first to submit to the shared public database.",

      mapTitle: "🗺️ Issue map",
      mapPinPopup: "📍 Your report location — drag me or click the map",
      reportsTitle: "🧾 Reports",
      statusAll: "All statuses",
      statusOpen: "Open",
      statusResolved: "Resolved",
      sortNewest: "Newest",
      sortUpvotes: "Most upvoted",
      sortSeverity: "Highest severity",
      refreshBtn: "↻ Refresh",
      filterAll: "🌐 All",
      emptyReports: "No reports match these filters yet. Be the first to report one! 📸",
      sevSuffix: "{label} severity",
      byAuthor: "By {name}",
      upvoteBtn: "👍 I face this too",
      upvoteTitle: "Upvote if you also face this civic issue",
      locateBtn: "📍 Map",
      complaintBtn: "📨 Complaint",
      resolveBtn: "✅ Mark resolved",
      reopenBtn: "↩️ Reopen",
      deleteBtn: "🗑️ Delete",
      beforeLabel: "Before",
      afterLabel: "After",
      resolvedNotePrefix: "Resolution note:",
      resolvedOn: "Resolved on {date}",
      confirmDelete: "Delete this report?",
      confirmReopen: "Reopen this resolved issue?",

      complaintTitle: "📨 Ready-to-send complaint",
      copyComplaint: "Copy complaint",
      copiedComplaint: "✅ Copied!",
      closeBtn: "Close",
      cancelBtn: "Cancel",
      complaintHint: "Send it via the NMC grievance portal / MyGov / your ward office, or paste it into an email or tweet tagging the authorities.",

      authTitleSignIn: "👤 Sign in to Civic Reporter",
      authTitleSignUp: "👤 Create Citizen Account",
      authTabSignIn: "Sign in",
      authTabSignUp: "Create account",
      authLocalNote: "You are in Local Demo Mode. Enter a display name to personalize your reports and upvotes locally, or connect Supabase for real shared accounts.",
      authDisplayNameLabel: "Display name",
      authDisplayNamePlaceholder: "e.g. Amritanshu",
      authEmailLabel: "Email address",
      authEmailPlaceholder: "you@example.com",
      authPasswordLabel: "Password",
      authPasswordHint: "At least 6 characters.",
      authContinueLocal: "Continue in Demo Mode",
      authSubmitSignIn: "Sign in",
      authSubmitSignUp: "Create account",
      authSignedUpNotice: "Account created! Check your email if confirmation is enabled, or sign in right away.",
      authInvalid: "Please check your email and password (min 6 characters).",

      resolveTitle: "✅ Mark Issue Resolved",
      resolveIntro: "Optionally attach an “After” photo and resolution note to show verified proof of the fix.",
      afterPhotoPrompt: "Tap to add an “After” photo (optional)",
      resolveNoteLabel: "Resolution note (optional)",
      resolveNotePlaceholder: "e.g. Pothole filled and resurfaced by NMC squad",
      resolveConfirmBtn: "Save as Resolved",

      backendTitle: "⚙️ Shared Backend (Supabase)",
      backendIntro: "Connect a free Supabase project to enable shared public reports, citizen accounts, upvoting, and cloud photo storage. Leave blank to keep using Local Demo Mode.",
      supabaseUrlLabel: "Supabase Project URL",
      supabaseKeyLabel: "Supabase Anon / Public Key",
      saveBackendBtn: "Save & Connect",
      clearBackendBtn: "Use Local Demo Mode",
      backendSchemaTip: "Run supabase/schema.sql in your Supabase SQL Editor first to create tables, RLS policies, and the report-photos bucket.",

      geminiTitle: "🤖 Gemini API Key (Optional)",
      geminiIntro: "Paste your free Gemini API key from ai.google.dev. It stays only in your browser's localStorage.",
      geminiKeyLabel: "Gemini API Key",
      saveKeyBtn: "Save key",
      removeKeyBtn: "Remove key",

      lightboxTitle: "🔍 Issue Photo Preview",

      toastSaved: "Report submitted!",
      toastSavedNoPhoto: "Report saved (photo dropped — browser storage was full).",
      toastResolved: "Issue marked as resolved!",
      toastReopened: "Issue reopened.",
      toastDeleted: "Report deleted.",
      toastSignedIn: "Signed in as {name}.",
      toastSignedOut: "Signed out.",
      toastBackendSaved: "Supabase settings updated.",
      toastBackendLocal: "Switched to Local Demo Mode.",
      toastKeySaved: "Gemini API key saved in browser.",
      toastKeyRemoved: "Gemini API key removed.",
      toastGeoUnsupported: "Geolocation is not supported in this browser.",
      toastGeoError: "Could not get your location. Click the map to pin the spot instead.",
      toastAiError: "AI classification failed ({msg}). You can fill the form manually.",
      toastAuthRequired: "Sign in first to upvote or modify shared reports.",

      footerText: "Built by Amritanshu · Nagpur Civic Reporter · Open Source Civic Tech",

      types: {
        Pothole: "Pothole",
        Garbage: "Garbage / waste dumping",
        Streetlight: "Broken streetlight",
        Water: "Water leakage / waterlogging",
        Road: "Damaged road / footpath",
        Drainage: "Blocked drain / sewage",
        Traffic: "Traffic signal / sign issue",
        Other: "Other",
      },
      sev: ["", "Very low", "Low", "Medium", "High", "Critical"],
      complaintTemplate: (r, sevLabel, date) => `To,
The Municipal Commissioner,
Nagpur Municipal Corporation, Nagpur

Subject: Complaint regarding ${r.type.toLowerCase()} issue at ${r.area}

Respected Sir/Madam,

I wish to bring to your notice a civic issue in our area:

• Issue: ${r.type}
• Location: ${r.area}, Nagpur (Coordinates: ${r.lat.toFixed(5)}, ${r.lng.toFixed(5)})
• Severity: ${sevLabel} (${r.severity}/5)
• Community impact: ${r.upvotesCount || 0} citizen(s) confirmed facing this issue
• Reported on: ${date}

${r.desc}

This is causing inconvenience and risk to residents and commuters. I request you to kindly look into the matter and take necessary action at the earliest.

Thanking you.

Yours faithfully,
${r.name}
(Reported via Nagpur Civic Reporter)`,
    },

    hi: {
      locale: "hi-IN",
      appTitle: "नागपुर सिविक रिपोर्टर — रिपोर्ट करें. मैप करें. सुधारें.",
      badge: "📍 नागपुर, महाराष्ट्र",
      heroTitle: "नागपुर सिविक रिपोर्टर",
      tagline: "फोटो लें. मैप पर पिन करें. समाधान पाएं.",
      subtitle: "गड्ढे, कचरे के ढेर, खराब स्ट्रीटलाइट और अन्य नागरिक समस्याओं की रिपोर्ट करें — AI वर्गीकरण, नागरिक अपवोटिंग, समाधान से पहले/बाद की फोटो और तैयार शिकायत पत्र के साथ।",
      modeLocal: "लोकल डेमो मोड",
      modeSupabase: "लाइव साझा मोड (Supabase)",
      backendBtn: "⚙️ बैकएंड",
      signInBtn: "👤 साइन इन",
      signOutBtn: "साइन आउट",
      signedInAs: "लॉग इन: {name}",
      langLabel: "भाषा",

      statTotal: "कुल रिपोर्ट",
      statOpen: "सक्रिय",
      statHigh: "अधिक गंभीर",
      statResolved: "हल हो चुकी",
      statUpvotes: "नागरिक वोट",

      formTitle: "📸 समस्या रिपोर्ट करें",
      dropPrompt: "फोटो खींचें या अपलोड करें",
      dropSub: "या इमेज को यहाँ ड्रैग और ड्रॉप करें",
      removePhoto: "फोटो हटाएं",
      aiBtn: "🤖 AI से पहचानें",
      aiBusy: "🤖 विश्लेषण जारी…",
      aiDone: "✅ पहचाना गया — जाँचें और भेजें",
      locBtn: "📍 मेरी लोकेशन चुनें",
      aiHintPrefix: "AI वर्गीकरण आपकी अपनी Gemini API कुंजी का उपयोग करता है, जो केवल आपके ब्राउज़र में सुरक्षित रहती है।",
      addKeyBtn: "कुंजी जोड़ें",
      locDefault: "लोकेशन: नागपुर (डिफ़ॉल्ट) — “मेरी लोकेशन चुनें” दबाएं या मैप पर क्लिक करें।",
      locUpdated: "लोकेशन: {lat}, {lng} — बदलने के लिए पिन खींचें या मैप पर क्लिक करें।",
      issueTypeLabel: "समस्या का प्रकार",
      areaLabel: "क्षेत्र / प्रमुख स्थान",
      areaPlaceholder: "जैसे: फुताला झील के पास, धरमपेठ",
      areaError: "कृपया क्षेत्र या प्रमुख स्थान दर्ज करें।",
      severityLabel: "गंभीरता:",
      descLabel: "विवरण",
      descPlaceholder: "समस्या क्या है? कब से है? लोगों को क्या खतरा है?",
      descError: "कृपया समस्या का संक्षिप्त विवरण लिखें।",
      nameLabel: "आपका नाम (वैकल्पिक)",
      namePlaceholder: "जैसे: अमृतांशु",
      submitBtn: "रिपोर्ट सबमिट करें",
      submittingBtn: "सबमिट हो रहा है…",
      storageHintLocal: "लोकल डेमो मोड: रिपोर्ट केवल आपके ब्राउज़र में सहेजी जाती हैं। साझा रिपोर्ट के लिए बैकएंड सेटिंग्स में Supabase जोड़ें।",
      storageHintLive: "Supabase से जुड़ा है: सबमिट की गई रिपोर्ट सभी नागरिकों को दिखाई देंगी।",
      needSignInToSubmit: "साझा डेटाबेस में रिपोर्ट सबमिट करने के लिए पहले साइन इन करें।",

      mapTitle: "🗺️ समस्या मानचित्र",
      mapPinPopup: "📍 आपकी रिपोर्ट की लोकेशन — इसे खींचें या मैप पर क्लिक करें",
      reportsTitle: "🧾 रिपोर्ट्स",
      statusAll: "सभी स्थितियाँ",
      statusOpen: "सक्रिय",
      statusResolved: "हल हो चुकी",
      sortNewest: "नवीनतम",
      sortUpvotes: "सर्वाधिक वोट",
      sortSeverity: "अधिकतम गंभीरता",
      refreshBtn: "↻ रीफ्रेश",
      filterAll: "🌐 सभी",
      emptyReports: "इन फ़िल्टर से मेल खाने वाली कोई रिपोर्ट नहीं है। पहली रिपोर्ट दर्ज करें! 📸",
      sevSuffix: "{label} गंभीरता",
      byAuthor: "द्वारा: {name}",
      upvoteBtn: "👍 मैं भी इससे प्रभावित हूँ",
      upvoteTitle: "यदि आप भी इस समस्या का सामना कर रहे हैं तो वोट करें",
      locateBtn: "📍 मैप",
      complaintBtn: "📨 शिकायत पत्र",
      resolveBtn: "✅ हल चिह्नित करें",
      reopenBtn: "↩️ फिर खोलें",
      deleteBtn: "🗑️ हटाएं",
      beforeLabel: "पहले",
      afterLabel: "बाद में",
      resolvedNotePrefix: "समाधान टिप्पणी:",
      resolvedOn: "{date} को हल हुआ",
      confirmDelete: "क्या आप इस रिपोर्ट को हटाना चाहते हैं?",
      confirmReopen: "क्या इस हल हो चुकी समस्या को फिर से खोलें?",

      complaintTitle: "📨 भेजने के लिए तैयार शिकायत पत्र",
      copyComplaint: "शिकायत कॉपी करें",
      copiedComplaint: "✅ कॉपी हो गया!",
      closeBtn: "बंद करें",
      cancelBtn: "रद्द करें",
      complaintHint: "इसे NMC शिकायत पोर्टल / MyGov / वार्ड कार्यालय में भेजें, या ईमेल या सोशल मीडिया पर साझा करें।",

      authTitleSignIn: "👤 सिविक रिपोर्टर में साइन इन करें",
      authTitleSignUp: "👤 नागरिक खाता बनाएं",
      authTabSignIn: "साइन इन",
      authTabSignUp: "खाता बनाएं",
      authLocalNote: "आप लोकल डेमो मोड में हैं। अपनी रिपोर्ट और वोट के लिए नाम दर्ज करें, या वास्तविक साझा खातों के लिए Supabase जोड़ें।",
      authDisplayNameLabel: "आपका नाम",
      authDisplayNamePlaceholder: "जैसे: अमृतांशु",
      authEmailLabel: "ईमेल पता",
      authEmailPlaceholder: "you@example.com",
      authPasswordLabel: "पासवर्ड",
      authPasswordHint: "कम से कम 6 अक्षर।",
      authContinueLocal: "डेमो मोड में जारी रखें",
      authSubmitSignIn: "साइन इन करें",
      authSubmitSignUp: "खाता बनाएं",
      authSignedUpNotice: "खाता बन गया! यदि ईमेल पुष्टि सक्षम है तो ईमेल जांचें, या सीधे साइन इन करें।",
      authInvalid: "कृपया सही ईमेल और पासवर्ड (कम से कम 6 अक्षर) दर्ज करें।",

      resolveTitle: "✅ समस्या हल के रूप में चिह्नित करें",
      resolveIntro: "सत्यापित प्रमाण दिखाने के लिए वैकल्पिक रूप से “बाद की” फोटो और समाधान टिप्पणी जोड़ें।",
      afterPhotoPrompt: "“बाद की” फोटो जोड़ने के लिए टैप करें (वैकल्पिक)",
      resolveNoteLabel: "समाधान टिप्पणी (वैकल्पिक)",
      resolveNotePlaceholder: "जैसे: NMC टीम द्वारा गड्ढा भर दिया गया",
      resolveConfirmBtn: "हल के रूप में सहेजें",

      backendTitle: "⚙️ साझा बैकएंड (Supabase)",
      backendIntro: "साझा सार्वजनिक रिपोर्ट, नागरिक खातों, अपवोटिंग और क्लाउड फोटो स्टोरेज के लिए अपना मुफ्त Supabase प्रोजेक्ट जोड़ें।",
      supabaseUrlLabel: "Supabase प्रोजेक्ट URL",
      supabaseKeyLabel: "Supabase Anon / Public कुंजी",
      saveBackendBtn: "सहेजें और जोड़ें",
      clearBackendBtn: "लोकल डेमो मोड उपयोग करें",
      backendSchemaTip: "टेबल, RLS नियम और report-photos बकेट बनाने के लिए पहले Supabase SQL Editor में supabase/schema.sql चलाएं।",

      geminiTitle: "🤖 Gemini API कुंजी (वैकल्पिक)",
      geminiIntro: "ai.google.dev से अपनी मुफ्त Gemini API कुंजी यहाँ पेस्ट करें। यह केवल आपके ब्राउज़र में सहेजी जाती है।",
      geminiKeyLabel: "Gemini API कुंजी",
      saveKeyBtn: "कुंजी सहेजें",
      removeKeyBtn: "कुंजी हटाएं",

      lightboxTitle: "🔍 समस्या फोटो पूर्वावलोकन",

      toastSaved: "रिपोर्ट सबमिट हो गई!",
      toastSavedNoPhoto: "रिपोर्ट सहेजी गई (ब्राउज़र स्टोरेज भरने के कारण फोटो छोड़ी गई)।",
      toastResolved: "समस्या हल के रूप में चिह्नित की गई!",
      toastReopened: "समस्या फिर से खोली गई।",
      toastDeleted: "रिपोर्ट हटा दी गई।",
      toastSignedIn: "{name} के रूप में साइन इन किया गया।",
      toastSignedOut: "साइन आउट हो गया।",
      toastBackendSaved: "Supabase सेटिंग्स अपडेट की गईं।",
      toastBackendLocal: "लोकल डेमो मोड पर स्विच किया गया।",
      toastKeySaved: "Gemini API कुंजी ब्राउज़र में सहेजी गई।",
      toastKeyRemoved: "Gemini API कुंजी हटा दी गई।",
      toastGeoUnsupported: "इस ब्राउज़र में जियोलोकेशन समर्थित नहीं है।",
      toastGeoError: "आपकी लोकेशन नहीं मिल सकी। कृपया मैप पर क्लिक करके स्थान चुनें।",
      toastAiError: "AI वर्गीकरण विफल रहा ({msg})। आप फॉर्म मैन्युअल रूप से भर सकते हैं।",
      toastAuthRequired: "साझा रिपोर्ट पर वोट या बदलाव करने के लिए पहले साइन इन करें।",

      footerText: "अमृतांशु द्वारा निर्मित · नागपुर सिविक रिपोर्टर · ओपन सोर्स सिविक टेक",

      types: {
        Pothole: "सड़क का गड्ढा",
        Garbage: "कचरा / गंदगी",
        Streetlight: "खराब स्ट्रीटलाइट",
        Water: "पानी रिसाव / जलभराव",
        Road: "टूटी सड़क / फुटपाथ",
        Drainage: "बंद नाली / सीवेज",
        Traffic: "ट्रैफिक सिग्नल / साइन समस्या",
        Other: "अन्य",
      },
      sev: ["", "बहुत कम", "कम", "मध्यम", "उच्च", "अति गंभीर"],
      complaintTemplate: (r, sevLabel, date) => `सेवा में,
नगर आयुक्त,
नागपुर महानगरपालिका (NMC), नागपुर

विषय: ${r.area} में ${I18N.hi.types[r.type] || r.type} की समस्या के संबंध में शिकायत

महोदय/महोदया,

मैं आपके ध्यान में हमारे क्षेत्र की एक गंभीर नागरिक समस्या लाना चाहता/चाहती हूँ:

• समस्या: ${I18N.hi.types[r.type] || r.type}
• स्थान: ${r.area}, नागपुर (निर्देशांक: ${r.lat.toFixed(5)}, ${r.lng.toFixed(5)})
• गंभीरता: ${sevLabel} (${r.severity}/5)
• नागरिक प्रभाव: ${r.upvotesCount || 0} नागरिक इस समस्या से प्रभावित हैं
• रिपोर्ट दिनांक: ${date}

${r.desc}

इससे निवासियों और राहगीरों को भारी असुविधा और खतरा हो रहा है। कृपया इस मामले में शीघ्र आवश्यक कार्रवाई करने की कृपा करें।

धन्यवाद।

भवदीय,
${r.name}
(नागपुर सिविक रिपोर्टर के माध्यम से दर्ज)`,
    },

    mr: {
      locale: "mr-IN",
      appTitle: "नागपूर सिव्हिक रिपोर्टर — तक्रार नोंदवा. नकाशावर दाखवा. सोडवून घ्या.",
      badge: "📍 नागपूर, महाराष्ट्र",
      heroTitle: "नागपूर सिव्हिक रिपोर्टर",
      tagline: "फोटो काढा. नकाशावर दाखवा. समस्या सोडवून घ्या.",
      subtitle: "खड्डे, कचऱ्याचे ढीग, बंद पथदिवे आणि इतर नागरी समस्यांची तक्रार नोंदवा — AI वर्गीकरण, नागरिक अपव्होटिंग, कामापूर्वी/नंतरचे फोटो आणि तयार तक्रार पत्रासह.",
      modeLocal: "लोकल डेमो मोड",
      modeSupabase: "लाइव्ह शेअर्ड मोड (Supabase)",
      backendBtn: "⚙️ बॅकएंड",
      signInBtn: "👤 साइन इन",
      signOutBtn: "साइन आउट",
      signedInAs: "लॉग इन: {name}",
      langLabel: "भाषा",

      statTotal: "एकूण तक्रारी",
      statOpen: "सक्रिय",
      statHigh: "अति गंभीर",
      statResolved: "सोडवलेल्या",
      statUpvotes: "नागरिक मते",

      formTitle: "📸 समस्या नोंदवा",
      dropPrompt: "फोटो काढा किंवा अपलोड करा",
      dropSub: "किंवा इमेज येथे ड्रॅग आणि ड्रॉप करा",
      removePhoto: "फोटो काढा",
      aiBtn: "🤖 AI ने ओळखा",
      aiBusy: "🤖 विश्लेषण सुरू…",
      aiDone: "✅ ओळखले — तपासा आणि सबमिट करा",
      locBtn: "📍 माझे लोकेशन वापरा",
      aiHintPrefix: "AI वर्गीकरण तुमची स्वतःची Gemini API की वापरते, जी फक्त तुमच्या ब्राउझरमध्ये सुरक्षित राहते.",
      addKeyBtn: "की जोडा",
      locDefault: "लोकेशन: नागपूर (डीफॉल्ट) — “माझे लोकेशन वापरा” दाबा किंवा नकाशावर क्लिक करा.",
      locUpdated: "लोकेशन: {lat}, {lng} — बदलण्यासाठी पिन ड्रॅग करा किंवा नकाशावर क्लिक करा.",
      issueTypeLabel: "समस्येचा प्रकार",
      areaLabel: "परिसर / महत्त्वाचे ठिकाण",
      areaPlaceholder: "उदा. फुटाळा तलावाजवळ, धरमपेठ",
      areaError: "कृपया परिसर किंवा ठिकाण नोंदवा.",
      severityLabel: "तीव्रता:",
      descLabel: "वर्णन",
      descPlaceholder: "समस्या काय आहे? कधीपासून आहे? नागरिकांना काही धोका आहे का?",
      descError: "कृपया समस्येचे थोडक्यात वर्णन लिहा.",
      nameLabel: "तुमचे नाव (ऐच्छिक)",
      namePlaceholder: "उदा. अमृतांशू",
      submitBtn: "तक्रार सबमिट करा",
      submittingBtn: "सबमिट होत आहे…",
      storageHintLocal: "लोकल डेमो मोड: तक्रारी फक्त तुमच्या ब्राउझरमध्ये जतन होतात. सार्वजनिक शेअर्ड तक्रारींसाठी बॅकएंड सेटिंग्जमध्ये Supabase जोडा.",
      storageHintLive: "Supabase शी जोडलेले: नोंदवलेल्या तक्रारी सर्व नागरिकांना दिसतील.",
      needSignInToSubmit: "शेअर्ड डेटाबेसमध्ये तक्रार सबमिट करण्यासाठी कृपया आधी साइन इन करा.",

      mapTitle: "🗺️ समस्या नकाशा",
      mapPinPopup: "📍 तुमच्या तक्रारीचे ठिकाण — ड्रॅग करा किंवा नकाशावर क्लिक करा",
      reportsTitle: "🧾 तक्रारी",
      statusAll: "सर्व स्थिती",
      statusOpen: "सक्रिय",
      statusResolved: "सोडवलेल्या",
      sortNewest: "नवीनतम",
      sortUpvotes: "सर्वाधिक मते",
      sortSeverity: "सर्वाधिक तीव्रता",
      refreshBtn: "↻ रिफ्रेश",
      filterAll: "🌐 सर्व",
      emptyReports: "या फिल्टरनुसार कोणतीही तक्रार नाही. पहिली तक्रार नोंदवा! 📸",
      sevSuffix: "{label} तीव्रता",
      byAuthor: "नोंदवणारे: {name}",
      upvoteBtn: "👍 मलाही हीच समस्या आहे",
      upvoteTitle: "तुम्हालाही ही समस्या जाणवत असल्यास मत द्या",
      locateBtn: "📍 नकाशा",
      complaintBtn: "📨 तक्रार पत्र",
      resolveBtn: "✅ सोडवले म्हणून नोंदवा",
      reopenBtn: "↩️ पुन्हा उघडा",
      deleteBtn: "🗑️ हटवा",
      beforeLabel: "आधी",
      afterLabel: "नंतर",
      resolvedNotePrefix: "निराकरण नोंद:",
      resolvedOn: "{date} रोजी सोडवले",
      confirmDelete: "ही तक्रार हटवायची का?",
      confirmReopen: "ही सोडवलेली समस्या पुन्हा सक्रिय करायची का?",

      complaintTitle: "📨 पाठवण्यासाठी तयार तक्रार पत्र",
      copyComplaint: "तक्रार कॉपी करा",
      copiedComplaint: "✅ कॉपी झाले!",
      closeBtn: "बंद करा",
      cancelBtn: "रद्द करा",
      complaintHint: "हे पत्र NMC तक्रार पोर्टल / MyGov / प्रभाग कार्यालयात पाठवा, किंवा ईमेल किंवा सोशल मीडियावर शेअर करा.",

      authTitleSignIn: "👤 सिव्हिक रिपोर्टरमध्ये साइन इन करा",
      authTitleSignUp: "👤 नागरिक खाते तयार करा",
      authTabSignIn: "साइन इन",
      authTabSignUp: "खाते तयार करा",
      authLocalNote: "तुम्ही लोकल डेमो मोडमध्ये आहात. तुमचे नाव देऊन स्थानिक पातळीवर तक्रारी व मते नोंदवा, किंवा खऱ्या शेअर्ड खात्यांसाठी Supabase जोडा.",
      authDisplayNameLabel: "तुमचे नाव",
      authDisplayNamePlaceholder: "उदा. अमृतांशू",
      authEmailLabel: "ईमेल पत्ता",
      authEmailPlaceholder: "you@example.com",
      authPasswordLabel: "पासवर्ड",
      authPasswordHint: "किमान 6 अक्षरे.",
      authContinueLocal: "डेमो मोडमध्ये पुढे जा",
      authSubmitSignIn: "साइन इन करा",
      authSubmitSignUp: "खाते तयार करा",
      authSignedUpNotice: "खाते तयार झाले! ईमेल पडताळणी सुरू असल्यास ईमेल तपासा, किंवा थेट साइन इन करा.",
      authInvalid: "कृपया वैध ईमेल आणि पासवर्ड (किमान 6 अक्षरे) प्रविष्ट करा.",

      resolveTitle: "✅ समस्या सोडवल्याची नोंद करा",
      resolveIntro: "कामाचा पुरावा दाखवण्यासाठी ऐच्छिकपणे “नंतरचा” फोटो आणि निराकरण नोंद जोडा.",
      afterPhotoPrompt: "“नंतरचा” फोटो जोडण्यासाठी टॅप करा (ऐच्छिक)",
      resolveNoteLabel: "निराकरण नोंद (ऐच्छिक)",
      resolveNotePlaceholder: "उदा. NMC पथकाने खड्डा बुजवला",
      resolveConfirmBtn: "सोडवले म्हणून जतन करा",

      backendTitle: "⚙️ शेअर्ड बॅकएंड (Supabase)",
      backendIntro: "सार्वजनिक तक्रारी, नागरिक खाती, अपव्होटिंग आणि क्लाउड फोटो स्टोरेजसाठी तुमचा मोफत Supabase प्रकल्प जोडा.",
      supabaseUrlLabel: "Supabase प्रकल्प URL",
      supabaseKeyLabel: "Supabase Anon / Public की",
      saveBackendBtn: "जतन करा आणि जोडा",
      clearBackendBtn: "लोकल डेमो मोड वापरा",
      backendSchemaTip: "टेबल्स, RLS धोरणे आणि report-photos बकेट तयार करण्यासाठी प्रथम Supabase SQL Editor मध्ये supabase/schema.sql चालवा.",

      geminiTitle: "🤖 Gemini API की (ऐच्छिक)",
      geminiIntro: "ai.google.dev वरून तुमची मोफत Gemini API की येथे पेस्ट करा. ही फक्त तुमच्या ब्राउझरमध्ये जतन केली जाते.",
      geminiKeyLabel: "Gemini API की",
      saveKeyBtn: "की जतन करा",
      removeKeyBtn: "की काढा",

      lightboxTitle: "🔍 समस्येचा फोटो",

      toastSaved: "तक्रार सबमिट झाली!",
      toastSavedNoPhoto: "तक्रार जतन झाली (ब्राउझर स्टोरेज भरल्यामुळे फोटो वगळला).",
      toastResolved: "समस्या सोडवली म्हणून नोंदवली!",
      toastReopened: "समस्या पुन्हा उघडली.",
      toastDeleted: "तक्रार हटवली.",
      toastSignedIn: "{name} म्हणून साइन इन झाले.",
      toastSignedOut: "साइन आउट झाले.",
      toastBackendSaved: "Supabase सेटिंग्ज अद्यतनित केल्या.",
      toastBackendLocal: "लोकल डेमो मोडवर स्विच केले.",
      toastKeySaved: "Gemini API की ब्राउझरमध्ये जतन केली.",
      toastKeyRemoved: "Gemini API की काढली.",
      toastGeoUnsupported: "या ब्राउझरमध्ये जिओलोकेशन समर्थित नाही.",
      toastGeoError: "तुमचे लोकेशन मिळू शकले नाही. कृपया नकाशावर क्लिक करून ठिकाण निवडा.",
      toastAiError: "AI वर्गीकरण अयशस्वी झाले ({msg}). तुम्ही फॉर्म स्वतः भरू शकता.",
      toastAuthRequired: "शेअर्ड तक्रारींवर मत देण्यासाठी किंवा बदल करण्यासाठी आधी साइन इन करा.",

      footerText: "अमृतांशू निर्मित · नागपूर सिव्हिक रिपोर्टर · ओपन सोर्स सिव्हिक टेक",

      types: {
        Pothole: "रस्त्यावरील खड्डा",
        Garbage: "कचरा / अस्वच्छता",
        Streetlight: "बंद पथदिवा",
        Water: "पाणी गळती / पाणी साचणे",
        Road: "खराब रस्ता / पदपथ",
        Drainage: "तुंबलेले गटार / सांडपाणी",
        Traffic: "ट्रॅफिक सिग्नल / चिन्ह समस्या",
        Other: "इतर",
      },
      sev: ["", "अतिशय कमी", "कमी", "मध्यम", "तीव्र", "अति गंभीर"],
      complaintTemplate: (r, sevLabel, date) => `प्रति,
महानगरपालिका आयुक्त,
नागपूर महानगरपालिका (NMC), नागपूर

विषय: ${r.area} येथील ${I18N.mr.types[r.type] || r.type} समस्येबाबत तक्रार

महोदय/महोदया,

आमच्या परिसरातील खालील नागरी समस्या मी आपल्या निदर्शनास आणू इच्छितो/इच्छिते:

• समस्या: ${I18N.mr.types[r.type] || r.type}
• ठिकाण: ${r.area}, नागपूर (निर्देशांक: ${r.lat.toFixed(5)}, ${r.lng.toFixed(5)})
• तीव्रता: ${sevLabel} (${r.severity}/5)
• नागरिक परिणाम: ${r.upvotesCount || 0} नागरिकांनी या समस्येला दुजोरा दिला आहे
• तक्रार दिनांक: ${date}

${r.desc}

यामुळे स्थानिक रहिवासी आणि प्रवाशांना मोठा त्रास व धोका निर्माण झाला आहे. कृपया या प्रकरणी त्वरित आवश्यक ती कार्यवाही करावी, ही विनंती.

धन्यवाद.

आपला/आपली विश्वासू,
${r.name}
(नागपूर सिव्हिक रिपोर्टरद्वारे नोंदवलेले)`,
    },
  };

  let currentLang = localStorage.getItem(LANG_KEY) || "en";
  if (!I18N[currentLang]) currentLang = "en";

  function t(key, vars = {}) {
    const dict = I18N[currentLang] || I18N.en;
    let val = dict[key] !== undefined ? dict[key] : I18N.en[key];
    if (typeof val !== "string") return val;
    return val.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
  }

  function tType(type) {
    const dict = I18N[currentLang] || I18N.en;
    return dict.types?.[type] || I18N.en.types[type] || type;
  }

  function tSev(level) {
    const dict = I18N[currentLang] || I18N.en;
    return dict.sev?.[level] || I18N.en.sev[level] || "";
  }

  function setLang(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.title = t("appTitle");
    applyStaticTranslations();
  }

  function applyStaticTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    document.querySelectorAll("#type option").forEach((opt) => {
      const icon = opt.dataset.icon || "";
      opt.textContent = `${icon} ${tType(opt.value)}`.trim();
    });
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      const active = btn.dataset.langBtn === currentLang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  window.CivicI18n = {
    get lang() { return currentLang; },
    get locale() { return (I18N[currentLang] || I18N.en).locale; },
    t,
    tType,
    tSev,
    setLang,
    applyStaticTranslations,
    formatComplaint(r) {
      const dict = I18N[currentLang] || I18N.en;
      const date = new Date(r.createdAt).toLocaleDateString(dict.locale, {
        day: "numeric", month: "long", year: "numeric",
      });
      return dict.complaintTemplate(r, tSev(r.severity), date);
    },
  };
})();
