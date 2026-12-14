/* ============================================================================
   Pavan Digital Service - Interactive Form Document Checklist Engine
   100% Client-Side | LocalStorage Persistence | WhatsApp Share | Print Ready
   ============================================================================ */
(function () {
    'use strict';

    const STORAGE_KEY = 'pds_doc_checklist_v1';

    const SERVICES = [
        {
            id: 'income',
            category: 'mponline',
            title: 'आय प्रमाण पत्र (Income Certificate)',
            shortTitle: 'आय प्रमाण पत्र',
            portal: 'MP e-District / Lok Seva Kendra',
            timeline: 'समय: 3–7 कार्यदिवस',
            docs: [
                { id: 'aadhaar', name: 'आधार कार्ड (Aadhaar Card)', required: true, note: 'आवेदक (या नाबालिग होने पर पिता/माता) का स्पष्ट आधार कार्ड।' },
                { id: 'samagra', name: 'समग्र आईडी (Samagra Member & Family ID)', required: true, note: '9 अंकों की सदस्य आईडी और 8 अंकों की परिवार आईडी साथ रखें।' },
                { id: 'photo', name: 'पासपोर्ट साइज फोटो (Passport Photo)', required: true, note: 'हाल ही में खींची गई साफ रंगीन फोटो (ऑनलाइन के लिए 20–50KB JPG)।', tool: { label: 'Photo 50KB Resize करें', href: 'exam-tools.html#resizer' } },
                { id: 'self_decl', name: 'स्व-घोषणा पत्र (Self-Declaration Form)', required: true, note: 'वार्षिक आय का विवरण व आवेदक के हस्ताक्षर सहित भरा हुआ फॉर्म।' },
                { id: 'mobile', name: 'आधार से लिंक चालू मोबाइल नंबर', required: true, note: 'OTP वेरिफिकेशन और प्रमाण पत्र डाउनलोड SMS के लिए आवश्यक।' },
                { id: 'income_proof', name: 'वेतन पर्ची / किसान बही / राशन कार्ड (यदि लागू हो)', required: false, note: 'नौकरीपेशा होने पर Salary Slip या किसान होने पर भूमि/बही की कॉपी।' }
            ],
            tips: [
                'समग्र आईडी और आधार कार्ड में आवेदक व पिता के नाम की स्पेलिंग एक जैसी होनी चाहिए।',
                'नाबालिग छात्र (18 वर्ष से कम) के लिए आय प्रमाण पत्र माता-पिता की आय के आधार पर बनता है।',
                'आय प्रमाण पत्र सामान्यतः 3 वर्षों तक मान्य रहता है — छात्रवृत्ति से पहले वैधता तिथि ज़रूर जांचें।'
            ]
        },
        {
            id: 'caste',
            category: 'mponline',
            title: 'जाति प्रमाण पत्र (Digital Caste Certificate)',
            shortTitle: 'जाति प्रमाण पत्र',
            portal: 'MP e-District / लोक सेवा केंद्र',
            timeline: 'समय: 15–30 कार्यदिवस',
            docs: [
                { id: 'aadhaar', name: 'आवेदक व पिता का आधार कार्ड', required: true, note: 'पहचान और वर्तमान पते की पुष्टि के लिए दोनों कॉपी रखें।' },
                { id: 'samagra', name: 'समग्र परिवार आईडी (Samagra ID)', required: true, note: 'आवेदक का नाम परिवार समग्र में जुड़ा होना चाहिए।' },
                { id: 'old_record', name: '1950 (SC/ST) या 1984 (OBC) का निवास व जाति रिकॉर्ड', required: true, note: 'पिता/दादा की पुरानी मार्कशीट, दाखिल-खारिज, खसरा खतौनी या पुराना जाति प्रमाण पत्र।', tool: { label: 'डॉक्यूमेंट से PDF बनाएं', href: 'exam-tools.html#pdf' } },
                { id: 'marksheet', name: 'आवेदक की 5वीं / 10वीं मार्कशीट या जन्म प्रमाण पत्र', required: true, note: 'जन्मतिथि और पिता के नाम के सत्यापन हेतु।' },
                { id: 'affidavit', name: 'स्व-घोषणा / वंशावली पत्र (Family Tree)', required: true, note: 'दादा से आवेदक तक का संबंध दर्शाने वाली वंशावली व घोषणा पत्र।' },
                { id: 'photo', name: '2 पासपोर्ट साइज फोटो व मोबाइल नंबर', required: true, note: 'आवेदन की स्थिति और डिजिटल सर्टिफिकेट लिंक SMS पर आता है।' },
                { id: 'income_obc', name: 'आय प्रमाण पत्र (केवल OBC नॉन-क्रीमी लेयर के लिए)', required: false, note: 'OBC वर्ग में नॉन-क्रीमी लेयर स्थिति जांचने के लिए वैध आय प्रमाण पत्र।' }
            ],
            tips: [
                'यदि पिता या भाई-बहन का डिजिटल जाति प्रमाण पत्र पहले से बना है, तो उसकी प्रति लगाने से प्रक्रिया बहुत तेज़ होती है।',
                'जाति का नाम मध्य प्रदेश की आधिकारिक SC/ST/OBC सूची के अनुसार ही भरा जाता है।',
                'स्कैन किए गए पुराने खसरा/दाखिल-खारिज बिल्कुल साफ और पढ़ने योग्य होने चाहिए।'
            ]
        },
        {
            id: 'domicile',
            category: 'mponline',
            title: 'मूल निवासी प्रमाण पत्र (Domicile Certificate)',
            shortTitle: 'मूल निवासी प्रमाण पत्र',
            portal: 'MP e-District / MP Online',
            timeline: 'समय: 3–7 कार्यदिवस',
            docs: [
                { id: 'aadhaar', name: 'आधार कार्ड (MP के पते सहित)', required: true, note: 'आवेदक का वैध आधार कार्ड (वर्तमान पता सही होना चाहिए)।' },
                { id: 'samagra', name: 'समग्र आईडी (Samagra Member ID)', required: true, note: 'e-KYC पूर्ण समग्र आईडी से वेरिफिकेशन तेज़ होता है।' },
                { id: 'residence_proof', name: 'निवास प्रमाण (बिजली बिल / वोटर ID / राशन कार्ड / मार्कशीट)', required: true, note: 'मध्य प्रदेश में कम से कम 10 वर्षों से निवास या शिक्षा का प्रमाण।' },
                { id: 'self_decl', name: 'स्व-घोषणा पत्र (Self-Declaration)', required: true, note: 'MP e-District के निर्धारित प्रारूप में हस्ताक्षरित घोषणा पत्र।' },
                { id: 'photo', name: 'पासपोर्ट फोटो व आधार लिंक मोबाइल नंबर', required: true, note: 'OTP वेरिफिकेशन और डिजिटल सर्टिफिकेट प्राप्ति के लिए।', tool: { label: 'Photo 50KB Resize करें', href: 'exam-tools.html#resizer' } }
            ],
            tips: [
                'यदि आपने मध्य प्रदेश के किसी स्कूल/कॉलेज से पढ़ाई की है, तो 10वीं की मार्कशीट निवास प्रमाण में बहुत सहायक होती है।',
                'आधार और समग्र में पते का जिला व तहसील सही होना चाहिए।'
            ]
        },
        {
            id: 'samagra',
            category: 'mponline',
            title: 'समग्र ID व e-KYC (Samagra Portal MP)',
            shortTitle: 'समग्र e-KYC / सुधार',
            portal: 'samagra.gov.in / MP Online',
            timeline: 'समय: तुरंत (OTP) / 2–5 दिन (सत्यापन)',
            docs: [
                { id: 'samagra_id', name: '9 अंकों की समग्र सदस्य आईडी', required: true, note: 'जिस सदस्य की e-KYC या सुधार करना है उसकी सही सदस्य आईडी।' },
                { id: 'aadhaar', name: 'आधार कार्ड (सही नाम व जन्मतिथि सहित)', required: true, note: 'e-KYC के बाद समग्र का डेटा आधार के अनुसार अपडेट होता है।' },
                { id: 'mobile', name: 'आधार से लिंक मोबाइल नंबर (या बायोमेट्रिक फिंगरप्रिंट)', required: true, note: 'यदि मोबाइल लिंक नहीं है, तो CSC/MP Online पर फिंगरप्रिंट से e-KYC होगी।' },
                { id: 'khasra', name: 'भूमि का खसरा नंबर (यदि आपके नाम जमीन है)', required: false, note: 'किसान सम्मान निधि और ई-उपार्जन के लिए समग्र से भूमि लिंक करना ज़रूरी है।' }
            ],
            tips: [
                'e-KYC करने से पहले जांच लें कि आधार कार्ड में आपका नाम व जन्मतिथि बिल्कुल सही हो।',
                'नाम या जन्मतिथि बदलने पर स्थानीय निकाय (पंचायत/नगर पालिका) से अप्रूवल में 2 से 5 दिन लग सकते हैं।'
            ]
        },
        {
            id: 'ayushman',
            category: 'mponline',
            title: 'आयुष्मान भारत कार्ड (Ayushman / PM-JAY)',
            shortTitle: 'आयुष्मान भारत कार्ड',
            portal: 'beneficiary.nha.gov.in / CSC',
            timeline: 'समय: तुरंत या 24–72 घंटे',
            docs: [
                { id: 'aadhaar', name: 'आधार कार्ड (Aadhaar Card)', required: true, note: 'e-KYC और फोटो वेरिफिकेशन के लिए अनिवार्य।' },
                { id: 'samagra_ration', name: 'समग्र परिवार आईडी / पात्रता पर्ची (राशन कार्ड)', required: true, note: 'पात्र परिवार सूची (NFSA / Sambal / SECC) में नाम जांचने हेतु।' },
                { id: 'mobile', name: 'चालू मोबाइल नंबर', required: true, note: 'लाभार्थी लॉगिन OTP और कार्ड डाउनलोड करने के लिए।' },
                { id: 'sambal', name: 'संबल कार्ड (यदि संबल योजना के पात्र हैं)', required: false, note: 'मध्य प्रदेश के संबल कार्ड धारक भी आयुष्मान कार्ड के लिए पात्र हैं।' },
                { id: 'senior', name: '70+ आयु प्रमाण (वरिष्ठ नागरिकों के लिए केवल आधार)', required: false, note: '70 वर्ष से अधिक आयु के सभी वरिष्ठ नागरिकों के लिए केवल आधार से कार्ड बनता है।' }
            ],
            tips: [
                'आधार और समग्र/राशन कार्ड में नाम का मिलान न होने पर कार्ड Pending (अप्रूवल) में चला जाता है।',
                'कार्ड बनने के बाद इसे तुरंत डाउनलोड करके प्रिंट व लेमिनेशन करवा कर सुरक्षित रखें।'
            ]
        },
        {
            id: 'ration',
            category: 'mponline',
            title: 'राशन कार्ड / पात्रता पर्ची (NFSA MP)',
            shortTitle: 'राशन कार्ड / पात्रता पर्ची',
            portal: 'M-Ration Mitra / लोक सेवा / पंचायत',
            timeline: 'समय: 15–30 दिन',
            docs: [
                { id: 'samagra', name: 'समग्र परिवार आईडी (सभी सदस्यों की e-KYC पूर्ण)', required: true, note: 'परिवार के प्रत्येक सदस्य की समग्र e-KYC होना अनिवार्य है।' },
                { id: 'aadhaar_all', name: 'परिवार के सभी सदस्यों के आधार कार्ड', required: true, note: 'मुखिया (महिला सदस्य) सहित सभी सदस्यों की स्पष्ट प्रतियां।', tool: { label: 'सभी फोटो की एक PDF बनाएं', href: 'exam-tools.html#pdf' } },
                { id: 'eligibility_doc', name: 'पात्रता श्रेणी प्रमाण (संबल / BPL / श्रमिक / दिव्यांग कार्ड)', required: true, note: 'NFSA की 28 पात्रता श्रेणियों में से किसी एक का वैध प्रमाण पत्र।' },
                { id: 'photo', name: 'परिवार के मुखिया की पासपोर्ट फोटो व मोबाइल नंबर', required: true, note: 'राशन पर्ची अपडेट और SMS अलर्ट के लिए।' }
            ],
            tips: [
                'जिस सदस्य की आधार e-KYC राशन दुकान (POS मशीन) या समग्र पर नहीं हुई है, उसका नाम पात्रता पर्ची से कट सकता है।',
                'नया सदस्य जोड़ने के लिए बच्चे का जन्म प्रमाण पत्र और समग्र आईडी में नाम जुड़वाना पहले ज़रूरी है।'
            ]
        },
        {
            id: 'pan',
            category: 'idcards',
            title: 'नया पैन कार्ड / सुधार (PAN Card - NSDL / UTI)',
            shortTitle: 'पैन कार्ड (नया / सुधार)',
            portal: 'NSDL / UTIITSL / CSC',
            timeline: 'समय: e-PAN 2–4 दिन, फिजिकल 10–15 दिन',
            docs: [
                { id: 'aadhaar', name: 'आधार कार्ड (नाम, जन्मतिथि व पता सही हो)', required: true, note: 'पहचान, पता और जन्मतिथि तीनों के प्रमाण के रूप में मान्य।' },
                { id: 'photos', name: '2 पासपोर्ट साइज फोटो (सफेद बैकग्राउंड)', required: true, note: 'फिजिकल/स्कैन आवेदन के लिए साफ फोटो (e-KYC में आधार फोटो आती है)।', tool: { label: 'Photo 50KB Resize करें', href: 'exam-tools.html#resizer' } },
                { id: 'sign', name: 'सफेद कागज़ पर काले पेन से हस्ताक्षर (Signature)', required: true, note: 'स्कैन करके अपलोड करने के लिए साफ सिग्नेचर।', tool: { label: 'Signature 20KB Resize करें', href: 'exam-tools.html#resizer' } },
                { id: 'mobile_email', name: 'चालू मोबाइल नंबर व ईमेल आईडी', required: true, note: 'e-PAN PDF सीधे आपकी ईमेल आईडी पर आता है।' },
                { id: 'old_pan', name: 'पुराने पैन कार्ड की कॉपी (केवल Correction / Reprint में)', required: false, note: 'यदि नाम, पिता का नाम या जन्मतिथि सुधार करवा रहे हैं।' }
            ],
            tips: [
                'यदि आधार में केवल जन्म वर्ष (Year only) लिखा है, तो पहले आधार में पूरी जन्मतिथि (DD/MM/YYYY) अपडेट करवाएं।',
                'Correction फॉर्म में गलत जानकारी सुधारने के लिए 10वीं मार्कशीट या गजट नोटिफिकेशन साथ रखें।',
                'पैन बनने के बाद आधार-पैन लिंक स्टेटस ज़रूर जांचें।'
            ]
        },
        {
            id: 'aadhaar',
            category: 'idcards',
            title: 'आधार कार्ड अपडेट (Address / Name / DOB)',
            shortTitle: 'आधार कार्ड अपडेट',
            portal: 'myAadhaar (UIDAI) / Aadhaar Seva Kendra',
            timeline: 'समय: 7–30 दिन',
            docs: [
                { id: 'aadhaar', name: 'वर्तमान आधार कार्ड या आधार नंबर', required: true, note: 'ऑनलाइन पता बदलने के लिए रजिस्टर्ड मोबाइल पर OTP आना ज़रूरी है।' },
                { id: 'poa', name: 'पता प्रमाण (बिजली बिल / बैंक पासबुक / वोटर ID / निवास प्रमाण)', required: true, note: 'पता अपडेट करने के लिए 3 महीने से पुराना बिल न हो; PDF 2MB से कम रखें।', tool: { label: 'डॉक्यूमेंट PDF बनाएं', href: 'exam-tools.html#pdf' } },
                { id: 'poi', name: 'नाम सुधार प्रमाण (10वीं मार्कशीट / पैन / पासपोर्ट / वोटर ID)', required: false, note: 'नाम सुधार केवल आधार सेवा केंद्र पर ओरिजिनल डॉक्यूमेंट से होता है।' },
                { id: 'dob_proof', name: 'जन्मतिथि प्रमाण (जन्म प्रमाण पत्र / 10वीं मार्कशीट / पासपोर्ट)', required: false, note: 'ध्यान दें: आधार में जन्मतिथि केवल 1 बार ही बदली जा सकती है।' }
            ],
            tips: [
                'फोटोकॉपी या मोबाइल स्क्रीनशॉट अपलोड करने पर UIDAI अपडेट रिजेक्ट कर देता है — हमेशा ओरिजिनल डॉक्यूमेंट की रंगीन स्कैन अपलोड करें।',
                'मोबाइल नंबर जोड़ने या फोटो बदलने के लिए नज़दीकी आधार सेवा केंद्र (बायोमेट्रिक) जाना अनिवार्य है।'
            ]
        },
        {
            id: 'passport',
            category: 'idcards',
            title: 'भारतीय पासपोर्ट आवेदन (New / Renewal Passport)',
            shortTitle: 'पासपोर्ट (Passport)',
            portal: 'passportindia.gov.in (PSK / POPSK)',
            timeline: 'समय: Normal 15–30 दिन, Tatkaal 3–7 दिन',
            docs: [
                { id: 'aadhaar', name: 'आधार कार्ड (ओरिजिनल + फोटोकॉपी)', required: true, note: 'पहचान और वर्तमान पते के प्रमाण के लिए।' },
                { id: 'pan_voter', name: 'पैन कार्ड या वोटर आईडी कार्ड', required: true, note: 'द्वितीयक पहचान प्रमाण (तत्काल पासपोर्ट में अनिवार्य)।' },
                { id: 'marksheet_10', name: '10वीं की मार्कशीट (ECNR श्रेणी के लिए)', required: true, note: '10वीं पास होने पर ECNR स्टाम्प मिलता है और जन्मतिथि भी सत्यापित होती है।' },
                { id: 'bank_passbook', name: 'फोटो लगी बैंक पासबुक / बिजली-गैस बिल (पता प्रमाण)', required: false, note: 'वर्तमान पते पर 1 वर्ष से अधिक निवास का प्रमाण।' },
                { id: 'old_passport', name: 'पुराना पासपोर्ट (केवल Renewal के मामले में)', required: false, note: 'पहले और आखिरी पेज की स्व-प्रमाणित कॉपी सहित मूल पासपोर्ट।' }
            ],
            tips: [
                'PSK अपॉइंटमेंट वाले दिन सभी दस्तावेज़ों की Original कॉपी और 2 सेट Self-Attested फोटोकॉपी साथ ले जाएं।',
                'आधार, पैन और 10वीं मार्कशीट में नाम का अक्षर-दर-अक्षर मिलान होना चाहिए, वरना PSK पर फाइल होल्ड हो सकती है।'
            ]
        },
        {
            id: 'dl',
            category: 'idcards',
            title: 'ड्राइविंग लाइसेंस (Learner & Permanent DL)',
            shortTitle: 'ड्राइविंग लाइसेंस (DL)',
            portal: 'parivahan.gov.in (Sarathi)',
            timeline: 'समय: LL 1–3 दिन, Permanent DL 30 दिन बाद',
            docs: [
                { id: 'aadhaar', name: 'आधार कार्ड (e-KYC के लिए मोबाइल लिंक हो)', required: true, note: 'आधार e-KYC होने पर घर बैठे ऑनलाइन Learner Test दिया जा सकता है।' },
                { id: 'age_proof', name: 'आयु प्रमाण (10वीं मार्कशीट / पैन / जन्म प्रमाण पत्र)', required: true, note: 'गियर वाले वाहन के लिए न्यूनतम आयु 18 वर्ष पूर्ण होनी चाहिए।', tool: { label: 'अपनी सटीक उम्र जांचें', href: 'exam-tools.html#age' } },
                { id: 'photo_sign', name: 'पासपोर्ट फोटो व सफेद कागज़ पर हस्ताक्षर', required: true, note: 'Sarathi पोर्टल पर 20KB के अंदर फोटो व सिग्नेचर अपलोड होते हैं।', tool: { label: 'Photo / Sign 20KB करें', href: 'exam-tools.html#resizer' } },
                { id: 'blood_group', name: 'ब्लड ग्रुप की जानकारी / फॉर्म 1 (स्व-घोषणा)', required: true, note: 'लाइसेंस कार्ड पर ब्लड ग्रुप प्रिंट होता है।' },
                { id: 'medical_1a', name: 'मेडिकल सर्टिफिकेट Form 1A (40 वर्ष से अधिक आयु पर)', required: false, note: 'यदि आवेदक की उम्र 40+ है या कमर्शियल लाइसेंस बनवाना है, तो डॉक्टर का Form 1A अनिवार्य है।' }
            ],
            tips: [
                'लर्निंग लाइसेंस (LL) जारी होने के 30 दिन बाद से 180 दिन के भीतर Permanent DL का ड्राइविंग टेस्ट स्लॉट बुक करना ज़रूरी है।',
                'ऑनलाइन LL टेस्ट के दौरान कमरे में अच्छी रोशनी और वेबकैम/फ्रंट कैमरा साफ रखें।'
            ]
        },
        {
            id: 'govt-exam',
            category: 'exams',
            title: 'सरकारी परीक्षा फॉर्म (SSC / MPPSC / Vyapam ESB / Railway)',
            shortTitle: 'SSC / MPPSC / ESB फॉर्म',
            portal: 'ssc.gov.in / esb.mp.gov.in / mppsc.mp.gov.in',
            timeline: 'फॉर्म भरने से पहले तैयारी',
            docs: [
                { id: 'photo', name: 'पासपोर्ट फोटो (20KB–50KB JPG, Name & Date पट्टी सहित)', required: true, note: 'साफ सफेद/हल्का बैकग्राउंड, बिना चश्मे या टोपी की ताज़ा फोटो।', tool: { label: 'Photo 50KB + DOP पट्टी बनाएं', href: 'exam-tools.html#resizer' } },
                { id: 'sign', name: 'हस्ताक्षर (Signature 10KB–20KB, काले/नीले पेन से)', required: true, note: 'सफेद बिना लाइन वाले कागज़ पर स्पष्ट सिग्नेचर (Capital Letters में न करें)।', tool: { label: 'Signature 18KB Resize करें', href: 'exam-tools.html#resizer' } },
                { id: 'marksheets', name: '10वीं, 12वीं व ग्रेजुएशन मार्कशीट (रोल नंबर व % सहित)', required: true, note: 'सही प्रतिशत/CGPA और उत्तीर्ण वर्ष भरने के लिए सभी मार्कशीट रखें।', tool: { label: 'CGPA से % निकालें', href: 'typing-calculator.html#cgpa' } },
                { id: 'id_card', name: 'पहचान पत्र (आधार / वोटर ID / पैन / DL)', required: true, note: 'परीक्षा केंद्र पर यही मूल पहचान पत्र ले जाना होता है।' },
                { id: 'esb_profile', name: 'MP ESB प्रोफाइल / SSC OTR व रोजगार पंजीयन (MP के लिए)', required: true, note: 'MP की भर्तियों में जीवित रोजगार पंजीयन (Live Rojgar Panjiyan) अनिवार्य होता है।' },
                { id: 'caste_ews', name: 'जाति / EWS / मूल निवासी / दिव्यांग प्रमाण पत्र (यदि आरक्षित वर्ग)', required: false, note: 'आरक्षण या आयु छूट (Age Relaxation) लेने के लिए वैध डिजिटल सर्टिफिकेट।', tool: { label: 'Exam Age Limit जांचें', href: 'exam-tools.html#age' } },
                { id: 'email_mobile', name: 'स्वयं की सक्रिय ईमेल आईडी व मोबाइल नंबर', required: true, note: 'एडमिट कार्ड, OTR और रिजल्ट की सूचनाएं इसी पर आती हैं।' }
            ],
            tips: [
                'अंतिम तिथि का इंतज़ार न करें — आखिरी 3 दिनों में SSC और MP ESB सर्वर अक्सर धीमे हो जाते हैं।',
                'फीस जमा करने के बाद Final Printout PDF डाउनलोड करके Google Drive या ईमेल में सुरक्षित रखें।',
                'यदि भर्ती में टाइपिंग टेस्ट है, तो अभी से CPCT/SSC स्पीड प्रैक्टिस शुरू करें।'
            ]
        },
        {
            id: 'scholarship',
            category: 'exams',
            title: 'कॉलेज एडमिशन व छात्रवृत्ति (MP Scholarship / Post-Matric)',
            shortTitle: 'छात्रवृत्ति व एडमिशन',
            portal: 'scholarshipportal.mp.nic.in / MPTAAS',
            timeline: 'समय: शैक्षणिक सत्र के दौरान',
            docs: [
                { id: 'samagra_aadhaar', name: 'आधार कार्ड व e-KYC पूर्ण समग्र आईडी', required: true, note: 'MPTAAS व MP Scholarship प्रोफाइल बनाने के लिए अनिवार्य।' },
                { id: 'caste_income', name: 'डिजिटल जाति प्रमाण पत्र व वैध आय प्रमाण पत्र', required: true, note: 'SC/ST/OBC छात्रवृत्ति के लिए दोनों डिजिटल सर्टिफिकेट पोर्टल से वेरिफाई होते हैं।' },
                { id: 'domicile', name: 'मध्य प्रदेश मूल निवासी प्रमाण पत्र', required: true, note: 'राज्य स्तरीय छात्रवृत्ति व मेधावी विद्यार्थी योजना के लिए आवश्यक।' },
                { id: 'marksheets', name: '10वीं, 12वीं व पिछली कक्षा की मार्कशीट + TC/Migration', required: true, note: 'सही रोल नंबर व प्राप्त अंक दर्ज करने और PDF अपलोड हेतु।', tool: { label: 'मार्कशीट PDF बनाएं', href: 'exam-tools.html#pdf' } },
                { id: 'bank_dbt', name: 'बैंक पासबुक (आधार से NPCI / DBT लिंक्ड खाता)', required: true, note: 'छात्रवृत्ति की राशि केवल आधार-सीडेड (NPCI DBT Active) बैंक खाते में ही आती है।' },
                { id: 'fee_receipt', name: 'कॉलेज एडमिशन फीस रसीद व नामांकन (Enrollment) नंबर', required: true, note: 'संस्था कोड और कोर्स कोड सही चुनने के लिए।' },
                { id: 'gap_cert', name: 'गैप सर्टिफिकेट (यदि पढ़ाई में अंतराल है)', required: false, note: '12वीं और कॉलेज के बीच 1 वर्ष या अधिक का अंतर होने पर नोटरी शपथ पत्र।' }
            ],
            tips: [
                'बैंक शाखा में जाकर यह ज़रूर सुनिश्चित करें कि आपका खाता NPCI / Aadhaar DBT के लिए सक्रिय (Seeded) है, वरना छात्रवृत्ति फेल हो सकती है।',
                'आय प्रमाण पत्र की समय-सीमा (3 वर्ष) समाप्त न हो गई हो, फॉर्म भरने से पहले जांच लें।'
            ]
        }
    ];

    /* ---- State ---- */
    let savedState = loadState();
    let activeCategory = 'all';
    let searchQuery = '';
    let activeServiceId = SERVICES[0].id;

    /* ---- DOM Refs ---- */
    const searchInput = document.getElementById('dc-search');
    const filterBtns = document.querySelectorAll('.dc-filter-btn');
    const serviceListEl = document.getElementById('dc-service-list');
    const activeTitleEl = document.getElementById('dc-active-title');
    const activeMetaEl = document.getElementById('dc-active-meta');
    const checklistEl = document.getElementById('dc-checklist');
    const tipsListEl = document.getElementById('dc-tips-list');
    const statCheckedEl = document.getElementById('dc-stat-checked');
    const statMandatoryEl = document.getElementById('dc-stat-mandatory');
    const statPercentEl = document.getElementById('dc-stat-percent');
    const progressBarEl = document.getElementById('dc-progress-bar');
    const progressFillEl = document.getElementById('dc-progress-fill');
    const statusMsgEl = document.getElementById('dc-status-msg');
    const statusTextEl = document.getElementById('dc-status-text');
    const copyFeedbackEl = document.getElementById('dc-copy-feedback');
    const shareWaEl = document.getElementById('dc-share-wa');
    const copyBtn = document.getElementById('dc-copy-btn');
    const printBtn = document.getElementById('dc-print-btn');
    const resetBtn = document.getElementById('dc-reset-btn');
    const checkAllBtn = document.getElementById('dc-check-all-btn');
    const customForm = document.getElementById('dc-custom-form');
    const customInput = document.getElementById('dc-custom-input');

    /* ---- LocalStorage Helpers ---- */
    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') {
                    return {
                        checked: parsed.checked && typeof parsed.checked === 'object' ? parsed.checked : {},
                        custom: parsed.custom && typeof parsed.custom === 'object' ? parsed.custom : {}
                    };
                }
            }
        } catch (_err) {
            // Ignore storage access errors in private browsing
        }
        return { checked: {}, custom: {} };
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState));
        } catch (_err) {
            // Ignore quota errors
        }
    }

    function getCheckedMap(serviceId) {
        if (!savedState.checked[serviceId]) {
            savedState.checked[serviceId] = {};
        }
        return savedState.checked[serviceId];
    }

    function getCustomDocs(serviceId) {
        if (!Array.isArray(savedState.custom[serviceId])) {
            savedState.custom[serviceId] = [];
        }
        return savedState.custom[serviceId];
    }

    function getAllDocsForService(service) {
        return service.docs.concat(getCustomDocs(service.id));
    }

    function getServiceStats(service) {
        const docs = getAllDocsForService(service);
        const checkedMap = getCheckedMap(service.id);
        let checkedCount = 0;
        let mandatoryLeft = 0;
        for (const doc of docs) {
            const isChecked = Boolean(checkedMap[doc.id]);
            if (isChecked) {
                checkedCount++;
            } else if (doc.required) {
                mandatoryLeft++;
            }
        }
        const total = docs.length;
        const percent = total > 0 ? Math.round((checkedCount / total) * 100) : 0;
        return { total, checkedCount, mandatoryLeft, percent };
    }

    function getActiveService() {
        return SERVICES.find((s) => s.id === activeServiceId) || SERVICES[0];
    }

    /* ---- Sidebar Render ---- */
    function renderSidebar() {
        const q = searchQuery.trim().toLowerCase();
        const filtered = SERVICES.filter((s) => {
            const catMatch = activeCategory === 'all' || s.category === activeCategory;
            if (!catMatch) return false;
            if (!q) return true;
            const hay = (s.title + ' ' + s.shortTitle + ' ' + s.portal + ' ' + s.docs.map((d) => d.name).join(' ')).toLowerCase();
            return hay.includes(q);
        });

        serviceListEl.innerHTML = '';

        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'dc-empty-sidebar';
            empty.textContent = 'कोई मिलता-जुलता फॉर्म नहीं मिला। कृपया दूसरा शब्द खोजें।';
            serviceListEl.appendChild(empty);
            return;
        }

        for (const service of filtered) {
            const stats = getServiceStats(service);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dc-service-btn' + (service.id === activeServiceId ? ' active' : '');
            btn.dataset.serviceId = service.id;

            const left = document.createElement('span');
            const titleSpan = document.createElement('span');
            titleSpan.className = 'dc-service-title';
            titleSpan.textContent = service.shortTitle;

            const subSpan = document.createElement('span');
            subSpan.className = 'dc-service-sub';
            subSpan.textContent = service.portal;

            left.appendChild(titleSpan);
            left.appendChild(subSpan);

            const prog = document.createElement('span');
            prog.className = 'dc-service-progress' + (stats.mandatoryLeft === 0 && stats.total > 0 ? ' done' : '');
            prog.textContent = stats.checkedCount + '/' + stats.total;

            btn.appendChild(left);
            btn.appendChild(prog);

            btn.addEventListener('click', function () {
                selectService(service.id, true);
            });

            serviceListEl.appendChild(btn);
        }
    }

    /* ---- Main Checklist Render ---- */
    function renderActiveChecklist() {
        const service = getActiveService();
        const docs = getAllDocsForService(service);
        const checkedMap = getCheckedMap(service.id);
        const stats = getServiceStats(service);

        activeTitleEl.textContent = service.title;
        activeMetaEl.innerHTML = '';

        const metaParts = [service.portal, service.timeline, docs.length + ' दस्तावेज़'];
        metaParts.forEach((part, idx) => {
            if (idx > 0) {
                const sep = document.createElement('span');
                sep.setAttribute('aria-hidden', 'true');
                sep.textContent = '·';
                activeMetaEl.appendChild(sep);
            }
            const span = document.createElement('span');
            span.textContent = part;
            activeMetaEl.appendChild(span);
        });

        // Stats
        statCheckedEl.textContent = stats.checkedCount + ' / ' + stats.total;
        statMandatoryEl.textContent = String(stats.mandatoryLeft);
        statMandatoryEl.className = 'dc-stat-value ' + (stats.mandatoryLeft === 0 ? 'ok' : 'warn');
        statPercentEl.textContent = stats.percent + '%';
        statPercentEl.className = 'dc-stat-value' + (stats.mandatoryLeft === 0 ? ' ok' : '');

        progressBarEl.setAttribute('aria-valuenow', String(stats.percent));
        progressFillEl.style.width = stats.percent + '%';
        progressFillEl.className = 'dc-progress-fill' + (stats.mandatoryLeft === 0 ? ' complete' : '');

        if (stats.mandatoryLeft === 0) {
            statusMsgEl.className = 'dc-status-msg ready';
            statusTextEl.textContent = 'सभी ज़रूरी दस्तावेज़ तैयार हैं — अब आप फॉर्म भर सकते हैं या MP Online / CSC जा सकते हैं।';
        } else {
            statusMsgEl.className = 'dc-status-msg pending';
            statusTextEl.textContent = 'अभी ' + stats.mandatoryLeft + ' ज़रूरी (Mandatory) दस्तावेज़ बाकी हैं।';
        }

        const allChecked = stats.total > 0 && stats.checkedCount === stats.total;
        checkAllBtn.textContent = allChecked ? 'सभी अनटिक करें' : 'सभी टिक करें';

        // Checklist Rows
        checklistEl.innerHTML = '';
        for (const doc of docs) {
            const isChecked = Boolean(checkedMap[doc.id]);
            const li = document.createElement('li');
            li.className = 'dc-item' + (isChecked ? ' checked' : '');

            const cbWrap = document.createElement('div');
            cbWrap.className = 'dc-checkbox-wrap';

            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.className = 'dc-checkbox';
            cb.id = 'chk-' + service.id + '-' + doc.id;
            cb.checked = isChecked;
            cb.addEventListener('change', function () {
                checkedMap[doc.id] = cb.checked;
                saveState();
                renderActiveChecklist();
                renderSidebar();
            });
            cbWrap.appendChild(cb);

            const body = document.createElement('div');
            body.className = 'dc-item-body';

            const head = document.createElement('div');
            head.className = 'dc-item-head';

            const label = document.createElement('label');
            label.className = 'dc-item-name';
            label.setAttribute('for', cb.id);
            label.textContent = doc.name;

            const req = document.createElement('span');
            req.className = 'dc-item-req' + (doc.required ? '' : ' optional');
            req.textContent = doc.required ? '· ज़रूरी (Mandatory)' : '· वैकल्पिक (Optional)';

            head.appendChild(label);
            head.appendChild(req);
            body.appendChild(head);

            if (doc.note) {
                const noteP = document.createElement('p');
                noteP.className = 'dc-item-note';
                noteP.textContent = doc.note;
                body.appendChild(noteP);
            }

            if (doc.tool) {
                const toolLink = document.createElement('a');
                toolLink.className = 'dc-item-tool-link';
                toolLink.href = doc.tool.href;
                toolLink.innerHTML = '<i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i> ' + doc.tool.label;
                body.appendChild(toolLink);
            }

            li.appendChild(cbWrap);
            li.appendChild(body);

            if (doc.isCustom) {
                const delBtn = document.createElement('button');
                delBtn.type = 'button';
                delBtn.className = 'dc-remove-custom';
                delBtn.setAttribute('aria-label', 'Remove custom document');
                delBtn.title = 'हटाएं';
                delBtn.innerHTML = '<i class="fas fa-trash-alt" aria-hidden="true"></i>';
                delBtn.addEventListener('click', function () {
                    const list = getCustomDocs(service.id);
                    savedState.custom[service.id] = list.filter((item) => item.id !== doc.id);
                    delete checkedMap[doc.id];
                    saveState();
                    renderActiveChecklist();
                    renderSidebar();
                });
                li.appendChild(delBtn);
            }

            checklistEl.appendChild(li);
        }

        // Rejection Tips
        tipsListEl.innerHTML = '';
        for (const tip of service.tips) {
            const li = document.createElement('li');
            li.textContent = tip;
            tipsListEl.appendChild(li);
        }

        // Update WhatsApp Share Link
        shareWaEl.href = 'https://wa.me/?text=' + encodeURIComponent(buildShareText(service));
    }

    function buildShareText(service) {
        const docs = getAllDocsForService(service);
        const checkedMap = getCheckedMap(service.id);
        const stats = getServiceStats(service);

        const lines = [
            '📋 *' + service.title + ' — Document Checklist*',
            'पोर्टल: ' + service.portal + ' | तैयारी: ' + stats.checkedCount + '/' + stats.total + ' (' + stats.percent + '%)',
            ''
        ];

        for (const doc of docs) {
            const icon = checkedMap[doc.id] ? '✅' : '⬜';
            const tag = doc.required ? ' (ज़रूरी)' : ' (वैकल्पिक)';
            lines.push(icon + ' ' + doc.name + tag);
        }

        lines.push('');
        lines.push('🔗 फ्री ऑनलाइन चेकलिस्ट: https://pavandigitalservice.github.io/document-checklist.html#' + service.id);
        return lines.join('\n');
    }

    function selectService(id, updateHash) {
        const exists = SERVICES.some((s) => s.id === id);
        activeServiceId = exists ? id : SERVICES[0].id;
        copyFeedbackEl.textContent = '';
        if (updateHash && window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '#' + activeServiceId);
        }
        renderSidebar();
        renderActiveChecklist();
    }

    /* ---- Event Wiring ---- */
    searchInput.addEventListener('input', function () {
        searchQuery = searchInput.value;
        renderSidebar();
    });

    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            activeCategory = btn.dataset.cat || 'all';
            filterBtns.forEach(function (b) {
                const isActive = b === btn;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-selected', String(isActive));
            });
            renderSidebar();
        });
    });

    copyBtn.addEventListener('click', function () {
        const text = buildShareText(getActiveService());
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
                copyFeedbackEl.textContent = 'चेकलिस्ट कॉपी हो गई!';
                setTimeout(function () {
                    copyFeedbackEl.textContent = '';
                }, 3000);
            }).catch(function () {
                copyFeedbackEl.textContent = 'कॉपी नहीं हो सकी — WhatsApp बटन उपयोग करें।';
            });
        } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            copyFeedbackEl.textContent = 'चेकलिस्ट कॉपी हो गई!';
            setTimeout(function () {
                copyFeedbackEl.textContent = '';
            }, 3000);
        }
    });

    printBtn.addEventListener('click', function () {
        window.print();
    });

    resetBtn.addEventListener('click', function () {
        const service = getActiveService();
        savedState.checked[service.id] = {};
        saveState();
        copyFeedbackEl.textContent = 'इस फॉर्म की चेकलिस्ट रीसेट कर दी गई।';
        setTimeout(function () {
            copyFeedbackEl.textContent = '';
        }, 2500);
        renderActiveChecklist();
        renderSidebar();
    });

    checkAllBtn.addEventListener('click', function () {
        const service = getActiveService();
        const docs = getAllDocsForService(service);
        const checkedMap = getCheckedMap(service.id);
        const stats = getServiceStats(service);
        const targetState = stats.checkedCount !== stats.total;
        for (const doc of docs) {
            checkedMap[doc.id] = targetState;
        }
        saveState();
        renderActiveChecklist();
        renderSidebar();
    });

    customForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const val = customInput.value.trim();
        if (!val) return;
        const service = getActiveService();
        const list = getCustomDocs(service.id);
        list.push({
            id: 'custom_' + Date.now(),
            name: val,
            required: true,
            note: 'आपके द्वारा जोड़ा गया कस्टम दस्तावेज़',
            isCustom: true
        });
        saveState();
        customInput.value = '';
        renderActiveChecklist();
        renderSidebar();
    });

    /* ---- Hash Routing Support ---- */
    function initFromHash() {
        const hashId = (window.location.hash || '').replace(/^#/, '').trim();
        if (hashId && SERVICES.some((s) => s.id === hashId)) {
            selectService(hashId, false);
        } else {
            selectService(SERVICES[0].id, false);
        }
    }

    window.addEventListener('hashchange', initFromHash);
    initFromHash();
})();
