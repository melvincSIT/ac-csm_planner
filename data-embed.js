global.__CSM_PROGRAMME_DATA__ = {
  "institution": "Singapore Institute of Technology",
  "defaultProgramId": "applied-computing",
  "programs": {
    "applied-computing": {
      "title": "Applied Computing Degree (via CSM Pathway)",
      "institution": "Singapore Institute of Technology",
      "source": "Candidature Plan_30 Jun 26 v2.xlsx + SIT programme page (verified Jul 2026)",
      "sitUrl": "https://www.singaporetech.edu.sg/undergraduate-programmes/applied-computing-csm",
      "bannerImage": "assets/banners/applied-computing.jpg",
      "bannerPosition": "center center",
      "totalCredits": 180,
      "mcCredits": 18,
      "mcCount": 8,
      "foundationCount": 2,
      "stackableCount": 6,
      "wfeCcCredits": 10,
      "riweCredits": 10,
      "capstoneCredits": 16,
      "maxCoreTrimesters": 9,
      "maxExtensionTrimesters": 5,
      "maxTotalTrimesters": 14,
      "riweCreditsPerTrimester": 5,
      "maxCandidatureDuration": "4 years 8 months",
      "minCohortYear": 2023,
      "defaultCohortYear": 2023,
      "rplMaxCreditsPerTrimester": 24,
      "rplMaxTotalCredits": 90,
      "rplWfeCredits": 10,
      "rplWfeMaxCredits": 20,
      "rplWfeCreditSteps": [0, 5, 10, 15, 20],
      "rplMaxMcPerTrimester": 2,
      "rplModuleCredits": 3,
      "rplCreditSteps": [
        0,
        3,
        6,
        9,
        12,
        15,
        18
      ],
      "reattemptOfferWindowTrimesters": 2,
      "monthCycle": [
        "Sep",
        "Jan",
        "May"
      ],
      "constraints": {
        "wfeRiweYear": 2,
        "capstoneMinYear": 3,
        "wfeCcNote": "Career Catalyst offered every trimester",
        "wfeRiweNote": "Relevant Industry Work Experience in study Year 2 (2 trimesters, 5 credits each); must finish before Capstone",
        "capstoneNote": "Capstone starts in study Year 3 or later after RIWE is complete (or fully RPL'd). Once eligible, it can start in any trimester and spans 3 trimesters. Leave, Reattempt, and Remodule defer the earliest eligible start."
      },
      "componentAvailability": {
        "wfe_cc": "Anytime",
        "riwe": "Year 2+",
        "capstone": "Year 3+ (any eligible trimester)"
      },
      "offeringsByMonth": {
        "Sep": [
          "dlc",
          "isma",
          "genai"
        ],
        "Jan": [
          "ethical",
          "mse",
          "ml"
        ],
        "May": [
          "cloud",
          "netsec",
          "cyber",
          "dlts"
        ]
      },
      "foundationSlots": {
        "Foundation MC 1": "Digital Logic & Computing",
        "Foundation MC 2": "Ethical Computing & Data Analytics"
      },
      "prerequisites": {
        "wfeRiwe": {
          "description": "After 3 micro-credentials OR 2 micro-credentials + Career Catalyst",
          "minMc": 3,
          "altMinMc": 2,
          "durationTrimesters": 2,
          "minDurationTrimesters": 1,
          "latestStartTriInYear": 2
        },
        "capstone": {
          "description": "After 6 micro-credentials OR 5 micro-credentials + Career Catalyst",
          "minMc": 6,
          "altMinMc": 5,
          "durationTrimesters": 3
        }
      },
      "courses": [
        {
          "id": "dlc",
          "name": "Digital Logic & Computing",
          "sitName": "Digital Logic and Computing",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "ethical",
          "name": "Ethical Computing & Data Analytics",
          "sitName": "Ethical Computing and Data Analysis",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "isma",
          "name": "Information Security Management & Audit",
          "sitName": "Information Security Risk Management and Audit",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "mse",
          "name": "Modern Software Engineering Practices",
          "sitName": "Modern Software Engineering Practices",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "cloud",
          "name": "Cloud Architecting & Security",
          "sitName": "Cloud Architecting and Security",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "ml",
          "name": "Machine Learning",
          "sitName": "Machine Learning",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "netsec",
          "name": "Computer Networking & Network Security",
          "sitName": "Computer Networking and Network Security",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "cyber",
          "name": "Cybersecurity",
          "sitName": "Cybersecurity",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "genai",
          "name": "Advanced Generative Text Artificial Intelligence",
          "sitName": "Advanced Generative Text Artificial Intelligence",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "dlts",
          "name": "Deep Learning Forecasting with Time Series Analysis",
          "sitName": "Deep Learning Forecasting with Time Series Analysis",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        }
      ],
      "components": [
        {
          "id": "wfe_cc",
          "name": "Career Catalyst",
          "credits": 10,
          "kind": "wfe_cc"
        },
        {
          "id": "wfe_riwe",
          "name": "Relevant Industry Work Experience",
          "credits": 10,
          "kind": "riwe"
        },
        {
          "id": "capstone",
          "name": "Capstone Project",
          "credits": 16,
          "kind": "capstone"
        }
      ],
      "intakes": {
        "sep": {
          "label": "Sep",
          "startMonth": "Sep",
          "idealFirstAttempt": [
            "Foundation MC 1",
            "Foundation MC 2",
            "WFE-CC",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            "MC 7",
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            7,
            8,
            9
          ]
        },
        "jan": {
          "label": "Jan",
          "startMonth": "Jan",
          "idealFirstAttempt": [
            "Foundation MC 2",
            "WFE-CC",
            "Foundation MC 1",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            "MC 7",
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            7,
            8,
            9
          ]
        },
        "may": {
          "label": "May",
          "startMonth": "May",
          "idealFirstAttempt": [
            "WFE-CC",
            "Foundation MC 1",
            "Foundation MC 2",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            "MC 7",
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            7,
            8,
            9
          ]
        }
      },
      "id": "applied-computing",
      "degreeTitle": "Bachelor of Science (Honours), Applied Computing",
      "order": 1,
      "catalogLabels": {
        "foundation": "Foundation",
        "stackable": "Stackable",
        "essentials": "Essentials",
        "wfeSection": "WFE"
      },
      "timelineLead": "Choose when to study each micro-credential, Career Catalyst, RIWE, Capstone, and RPL across trimesters. Leave, Reattempt, and Remodule defer RIWE and Capstone to later trimesters.",
      "features": {
        "wfeCc": true,
        "riwe": true,
        "capstone": true,
        "rpl": true,
        "reattempt": true,
        "remodule": true
      },
      "planHelp": [
        "Click a coloured tile to assign a module to that trimester. Click again to remove it.",
        "Leave — mark trimesters when you are not studying; defers RIWE and Capstone.",
        "Reattempt — repeat the previous trimester's micro-credential (up to 3 attempts total per module); defers RIWE and Capstone.",
        "Remodule — schedule a repeat attempt for a module taken earlier (up to 3 attempts total); defers RIWE and Capstone.",
        "RPL (Recognition of Prior Learning) — pick micro-credential modules (3 cr each) via popup; up to 2 MCs / 24 cr per trimester. WFE RPL up to 20 cr (Career Catalyst 10 + RIWE 10). Max 90 cr RPL total.",
        "Micro-credential, Reattempt, and Remodule can each hold a different course in the same trimester (subject to the 24 cr/trimester cap). Reattempt and remodule are only allowed in the two trimesters when that course is offered.",
        "Career Catalyst — 10 credits (part of 20-cr Workforce Essentials with RIWE); available in any trimester, but not in the same trimester as a micro-credential.",
        "Relevant Industry Work Experience (RIWE) — 5 credits per trimester across 2 trimesters (10 credits total). Must be completed (or fully covered by WFE RPL) before Capstone.",
        "Capstone — once Year 3+ and RIWE complete, can start in any eligible trimester (3-trimester span)."
      ],
      "candidatureDuration": "3–5 years",
      "mcDuration": "1 trimester (~3 months) each",
      "standardCandidatureYears": 3,
      "maxCandidatureYears": 5
    },
    "electrical-electronic-engineering": {
      "id": "electrical-electronic-engineering",
      "degreeTitle": "Bachelor of Engineering (Honours), Electrical and Electronic Engineering",
      "order": 2,
      "title": "Electrical and Electronic Engineering Degree (via CSM Pathway)",
      "institution": "Singapore Institute of Technology",
      "source": "SIT CSM pathway micro-credentials page (verified Jul 2026)",
      "sitUrl": "https://www.singaporetech.edu.sg/sitlearn/competency-based-stackable-micro-credential-pathway/electrical-electronic-engineering",
      "bannerImage": "assets/banners/electrical-electronic-engineering.jpg",
      "bannerPosition": "center center",
      "totalCredits": 138,
      "fullDegreeCredits": 240,
      "mcCredits": 18,
      "mcCount": 6,
      "foundationCount": 2,
      "stackableCount": 4,
      "wfeCcCredits": 10,
      "riweCredits": 10,
      "capstoneCredits": 10,
      "maxCoreTrimesters": 12,
      "maxExtensionTrimesters": 6,
      "maxTotalTrimesters": 18,
      "monthCycle": [
        "Sep",
        "Jan",
        "May"
      ],
      "catalogLabels": {
        "foundation": "Engineering",
        "stackable": "Programme & Elective",
        "essentials": "Essentials",
        "wfeSection": "WFE"
      },
      "timelineLead": "Choose when to study each micro-credential, Workforce Essentials, Engineering Experience, and Capstone across trimesters.",
      "features": {
        "wfeCc": true,
        "riwe": true,
        "capstone": true,
        "rpl": false,
        "reattempt": false,
        "remodule": false
      },
      "planHelp": [
        "Click a coloured tile to assign a module to that trimester. Click again to remove it.",
        "Leave — bottom row; mark trimesters when you are not studying.",
        "Workforce Essentials — 10 credits (planner tracks a portion of the 30-credit requirement); available in any trimester, but not in the same trimester as a micro-credential.",
        "Engineering Experience — 10 credits (planner tracks a portion of the 50-credit requirement); Year 2 only. Start in trimester 1 or 2 of Year 2. Available after 2 micro-credentials, or 1 micro-credential plus Workforce Essentials.",
        "Capstone — Year 4 only; available after at least 4 micro-credentials (72 credits), or 3 micro-credentials plus Workforce Essentials."
      ],
      "constraints": {
        "wfeRiweYear": 2,
        "capstoneMinYear": 4,
        "wfeCcNote": "Workforce Essentials offered every trimester",
        "wfeRiweNote": "Engineering Experience in Year 2; latest start is trimester 2 of Year 2",
        "capstoneNote": "Capstone in Year 4 (trimesters 10–12)"
      },
      "offeringsByMonth": {
        "Sep": [
          "eee-da",
          "eee-elec-sys",
          "eee-sustain",
          "eee-robot",
          "eee-design"
        ],
        "Jan": [
          "eee-opex",
          "eee-sense",
          "eee-semi",
          "eee-env",
          "eee-maint",
          "eee-rail"
        ],
        "May": [
          "eee-elec",
          "eee-semi-dev",
          "eee-supply",
          "eee-marine",
          "eee-energy"
        ]
      },
      "foundationSlots": {
        "Foundation MC 1": "Data Analytics for Engineering",
        "Foundation MC 2": "Operational Excellence in Engineering"
      },
      "prerequisites": {
        "wfeRiwe": {
          "description": "After 2 micro-credentials OR 1 micro-credential + Workforce Essentials",
          "minMc": 2,
          "altMinMc": 1,
          "durationTrimesters": 2,
          "minDurationTrimesters": 1,
          "latestStartTriInYear": 2
        },
        "capstone": {
          "description": "After 4 micro-credentials OR 3 micro-credentials + Workforce Essentials (72 MC credits)",
          "minMc": 4,
          "altMinMc": 3,
          "durationTrimesters": 3
        }
      },
      "courses": [
        {
          "id": "eee-da",
          "name": "Data Analytics for Engineering",
          "sitName": "Data Analytics for Engineering",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "eee-opex",
          "name": "Operational Excellence in Engineering",
          "sitName": "Operational Excellence in Engineering",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "eee-elec",
          "name": "Electrical Systems",
          "sitName": "Electrical Systems",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "eee-elec-sys",
          "name": "Electronic Systems",
          "sitName": "Electronic Systems",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "eee-sense",
          "name": "Sensing and Actuation",
          "sitName": "Sensing and Actuation",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "eee-semi",
          "name": "Semiconductor Manufacturing and Process Control",
          "sitName": "Semiconductor Manufacturing and Process Control",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "eee-sustain",
          "name": "Sustainable Energy Systems",
          "sitName": "Sustainable Energy Systems",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "eee-robot",
          "name": "Robotics and Automation",
          "sitName": "Robotics and Automation",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "eee-semi-dev",
          "name": "Semiconductor Devices and Fabrication Technology",
          "sitName": "Semiconductor Devices and Fabrication Technology",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "eee-supply",
          "name": "Supply Chain Essentials",
          "sitName": "Supply Chain Essentials",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "eee-marine",
          "name": "Marine Electrical and Electronic Systems Design",
          "sitName": "Marine Electrical and Electronic Systems Design",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "eee-env",
          "name": "Environmental Sustainability Measurement and Management",
          "sitName": "Environmental Sustainability Measurement and Management",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "eee-maint",
          "name": "Smart Maintenance",
          "sitName": "Smart Maintenance",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "eee-rail",
          "name": "Railway Technologies",
          "sitName": "Railway Technologies",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "eee-energy",
          "name": "Energy Systems Efficiency",
          "sitName": "Energy Systems Efficiency",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "eee-design",
          "name": "Engineering Design and Solutioning",
          "sitName": "Engineering Design and Solutioning",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        }
      ],
      "components": [
        {
          "id": "wfe_cc",
          "name": "Workforce Essentials",
          "credits": 10,
          "kind": "wfe_cc"
        },
        {
          "id": "wfe_riwe",
          "name": "Engineering Experience",
          "credits": 10,
          "kind": "riwe"
        },
        {
          "id": "capstone",
          "name": "Capstone Project",
          "credits": 10,
          "kind": "capstone"
        }
      ],
      "intakes": {
        "sep": {
          "label": "Sep",
          "startMonth": "Sep",
          "idealFirstAttempt": [
            "Foundation MC 1",
            "Foundation MC 2",
            "WFE-CC",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            10,
            11,
            12
          ]
        },
        "jan": {
          "label": "Jan",
          "startMonth": "Jan",
          "idealFirstAttempt": [
            "Foundation MC 2",
            "WFE-CC",
            "Foundation MC 1",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            10,
            11,
            12
          ]
        },
        "may": {
          "label": "May",
          "startMonth": "May",
          "idealFirstAttempt": [
            "WFE-CC",
            "Foundation MC 1",
            "Foundation MC 2",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            10,
            11,
            12
          ]
        }
      },
      "candidatureDuration": "4–6 years",
      "mcDuration": "1 trimester (~3 months) each",
      "standardCandidatureYears": 4,
      "maxCandidatureYears": 6
    },
    "infrastructure-systems-engineering": {
      "id": "infrastructure-systems-engineering",
      "degreeTitle": "Bachelor of Engineering (Honours), Infrastructure and Systems Engineering",
      "order": 3,
      "title": "Infrastructure and Systems Engineering Degree (via CSM Pathway)",
      "institution": "Singapore Institute of Technology",
      "source": "SIT CSM pathway micro-credentials page (verified Jul 2026)",
      "sitUrl": "https://www.singaporetech.edu.sg/sitlearn/competency-based-stackable-micro-credential-pathway/infrastructure-systems-engineering",
      "bannerImage": "assets/banners/infrastructure-systems-engineering.jpg",
      "bannerPosition": "center center",
      "totalCredits": 138,
      "fullDegreeCredits": 240,
      "mcCredits": 18,
      "mcCount": 6,
      "foundationCount": 2,
      "stackableCount": 4,
      "wfeCcCredits": 10,
      "riweCredits": 10,
      "capstoneCredits": 10,
      "maxCoreTrimesters": 12,
      "maxExtensionTrimesters": 6,
      "maxTotalTrimesters": 18,
      "monthCycle": [
        "Sep",
        "Jan",
        "May"
      ],
      "catalogLabels": {
        "foundation": "Engineering",
        "stackable": "Programme & Elective",
        "essentials": "Essentials",
        "wfeSection": "WFE"
      },
      "timelineLead": "Choose when to study each micro-credential, Workforce Essentials, Engineering Experience, and Capstone across trimesters.",
      "features": {
        "wfeCc": true,
        "riwe": true,
        "capstone": true,
        "rpl": false,
        "reattempt": false,
        "remodule": false
      },
      "planHelp": [
        "Click a coloured tile to assign a module to that trimester. Click again to remove it.",
        "Leave — bottom row; mark trimesters when you are not studying.",
        "Workforce Essentials — 10 credits (planner tracks a portion of the 30-credit requirement); available in any trimester, but not in the same trimester as a micro-credential.",
        "Engineering Experience — 10 credits (planner tracks a portion of the 50-credit requirement); Year 2 only. Start in trimester 1 or 2 of Year 2. Available after 2 micro-credentials, or 1 micro-credential plus Workforce Essentials.",
        "Capstone — Year 4 only; available after at least 4 micro-credentials (72 credits), or 3 micro-credentials plus Workforce Essentials."
      ],
      "constraints": {
        "wfeRiweYear": 2,
        "capstoneMinYear": 4,
        "wfeCcNote": "Workforce Essentials offered every trimester",
        "wfeRiweNote": "Engineering Experience in Year 2; latest start is trimester 2 of Year 2",
        "capstoneNote": "Capstone in Year 4 (trimesters 10–12)"
      },
      "offeringsByMonth": {
        "Sep": [
          "ise-da",
          "ise-design",
          "ise-robot",
          "ise-elec-sys",
          "ise-sustain"
        ],
        "Jan": [
          "ise-opex",
          "ise-maint",
          "ise-rail",
          "ise-env",
          "ise-sense",
          "ise-semi"
        ],
        "May": [
          "ise-energy",
          "ise-supply",
          "ise-elec",
          "ise-semi-dev",
          "ise-marine"
        ]
      },
      "foundationSlots": {
        "Foundation MC 1": "Data Analytics for Engineering",
        "Foundation MC 2": "Operational Excellence in Engineering"
      },
      "prerequisites": {
        "wfeRiwe": {
          "description": "After 2 micro-credentials OR 1 micro-credential + Workforce Essentials",
          "minMc": 2,
          "altMinMc": 1,
          "durationTrimesters": 2,
          "minDurationTrimesters": 1,
          "latestStartTriInYear": 2
        },
        "capstone": {
          "description": "After 4 micro-credentials OR 3 micro-credentials + Workforce Essentials (72 MC credits)",
          "minMc": 4,
          "altMinMc": 3,
          "durationTrimesters": 3
        }
      },
      "courses": [
        {
          "id": "ise-da",
          "name": "Data Analytics for Engineering",
          "sitName": "Data Analytics for Engineering",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "ise-opex",
          "name": "Operational Excellence in Engineering",
          "sitName": "Operational Excellence in Engineering",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "ise-energy",
          "name": "Energy Systems Efficiency",
          "sitName": "Energy Systems Efficiency",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "ise-design",
          "name": "Engineering Design and Solutioning",
          "sitName": "Engineering Design and Solutioning",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "ise-maint",
          "name": "Smart Maintenance",
          "sitName": "Smart Maintenance",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "ise-supply",
          "name": "Supply Chain Essentials",
          "sitName": "Supply Chain Essentials",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "ise-rail",
          "name": "Railway Technologies",
          "sitName": "Railway Technologies",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "ise-elec",
          "name": "Electrical Systems",
          "sitName": "Electrical Systems",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "ise-robot",
          "name": "Robotics and Automation",
          "sitName": "Robotics and Automation",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "ise-env",
          "name": "Environmental Sustainability Measurement and Management",
          "sitName": "Environmental Sustainability Measurement and Management",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "ise-sense",
          "name": "Sensing and Actuation",
          "sitName": "Sensing and Actuation",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "ise-semi",
          "name": "Semiconductor Manufacturing and Process Control",
          "sitName": "Semiconductor Manufacturing and Process Control",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "ise-semi-dev",
          "name": "Semiconductor Devices and Fabrication Technology",
          "sitName": "Semiconductor Devices and Fabrication Technology",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "ise-marine",
          "name": "Marine Electrical and Electronic Systems Design",
          "sitName": "Marine Electrical and Electronic Systems Design",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "ise-elec-sys",
          "name": "Electronic Systems",
          "sitName": "Electronic Systems",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "ise-sustain",
          "name": "Sustainable Energy Systems",
          "sitName": "Sustainable Energy Systems",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        }
      ],
      "components": [
        {
          "id": "wfe_cc",
          "name": "Workforce Essentials",
          "credits": 10,
          "kind": "wfe_cc"
        },
        {
          "id": "wfe_riwe",
          "name": "Engineering Experience",
          "credits": 10,
          "kind": "riwe"
        },
        {
          "id": "capstone",
          "name": "Capstone Project",
          "credits": 10,
          "kind": "capstone"
        }
      ],
      "intakes": {
        "sep": {
          "label": "Sep",
          "startMonth": "Sep",
          "idealFirstAttempt": [
            "Foundation MC 1",
            "Foundation MC 2",
            "WFE-CC",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            10,
            11,
            12
          ]
        },
        "jan": {
          "label": "Jan",
          "startMonth": "Jan",
          "idealFirstAttempt": [
            "Foundation MC 2",
            "WFE-CC",
            "Foundation MC 1",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            10,
            11,
            12
          ]
        },
        "may": {
          "label": "May",
          "startMonth": "May",
          "idealFirstAttempt": [
            "WFE-CC",
            "Foundation MC 1",
            "Foundation MC 2",
            "MC 3",
            "MC 4",
            "MC 5",
            "MC 6",
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [
            4,
            5
          ],
          "capstoneTrimesters": [
            10,
            11,
            12
          ]
        }
      },
      "candidatureDuration": "4–6 years",
      "mcDuration": "1 trimester (~3 months) each",
      "standardCandidatureYears": 4,
      "maxCandidatureYears": 6
    },
    "master-health-sciences": {
      "id": "master-health-sciences",
      "degreeTitle": "Master of Health Sciences",
      "order": 4,
      "title": "Master of Health Sciences (via CSM Pathway)",
      "institution": "Singapore Institute of Technology",
      "source": "SIT MHSc CSM pages (verified Jul 2026)",
      "sitUrl": "https://www.singaporetech.edu.sg/postgraduate-programmes/master-of-health-sciences-csm",
      "bannerImage": "assets/banners/master-of-health-sciences.jpg",
      "bannerPosition": "center center",
      "totalCredits": 60,
      "mcCredits": 18,
      "mcCount": 3,
      "foundationCount": 1,
      "stackableCount": 2,
      "wfeCcCredits": 0,
      "riweCredits": 0,
      "capstoneCredits": 6,
      "maxCoreTrimesters": 6,
      "maxExtensionTrimesters": 3,
      "maxTotalTrimesters": 9,
      "monthCycle": [
        "Sep",
        "Jan",
        "May"
      ],
      "catalogLabels": {
        "foundation": "Specialisation",
        "stackable": "Core & Elective",
        "essentials": "Research",
        "wfeSection": "Research"
      },
      "timelineLead": "Choose when to study each graduate micro-credential and Research Capstone across trimesters.",
      "features": {
        "wfeCc": false,
        "riwe": false,
        "capstone": true,
        "rpl": false,
        "reattempt": false,
        "remodule": false
      },
      "planHelp": [
        "Click a coloured tile to assign a module to that trimester. Click again to remove it.",
        "Leave — bottom row; mark trimesters when you are not studying.",
        "Each graduate micro-credential is 18 credits; SIT notes an MC may span up to 2 trimesters depending on module scheduling.",
        "Select one specialisation micro-credential plus core and elective micro-credentials toward the 60-credit MHSc (normal candidature: 2 years / 6 trimesters).",
        "Research Capstone — 6 credits; schedule in Year 2 after completing at least 2 micro-credentials (36 credits)."
      ],
      "constraints": {
        "capstoneMinYear": 2,
        "capstoneNote": "Research Capstone in Year 2 (trimesters 4–6)"
      },
      "offeringsByMonth": {
        "Sep": [
          "mhsc-sono",
          "mhsc-lead"
        ],
        "Jan": [
          "mhsc-agr"
        ],
        "May": [
          "mhsc-evidence"
        ]
      },
      "foundationSlots": {
        "Foundation MC 1": "Adult and Geriatric Rehabilitation"
      },
      "prerequisites": {
        "capstone": {
          "description": "After 2 micro-credentials (36 credits)",
          "minMc": 2,
          "altMinMc": 2,
          "durationTrimesters": 2
        }
      },
      "courses": [
        {
          "id": "mhsc-agr",
          "name": "Adult and Geriatric Rehabilitation",
          "sitName": "Adult and Geriatric Rehabilitation",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Jan"
        },
        {
          "id": "mhsc-sono",
          "name": "Medical Sonography",
          "sitName": "Medical Sonography",
          "category": "foundation",
          "credits": 18,
          "intakeMonth": "Sep"
        },
        {
          "id": "mhsc-evidence",
          "name": "Evidence-based Practice in Healthcare",
          "sitName": "Evidence-based Practice and Ethics",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "May"
        },
        {
          "id": "mhsc-lead",
          "name": "Health Systems Leadership",
          "sitName": "Health Systems Leadership",
          "category": "stackable",
          "credits": 18,
          "intakeMonth": "Sep"
        }
      ],
      "components": [
        {
          "id": "capstone",
          "name": "Research Capstone",
          "credits": 6,
          "kind": "capstone"
        }
      ],
      "intakes": {
        "sep": {
          "label": "Sep",
          "startMonth": "Sep",
          "idealFirstAttempt": [
            "Foundation MC 1",
            "MC 3",
            "MC 4",
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [],
          "capstoneTrimesters": [
            4,
            5,
            6
          ]
        },
        "jan": {
          "label": "Jan",
          "startMonth": "Jan",
          "idealFirstAttempt": [
            "Foundation MC 1",
            "MC 3",
            "MC 4",
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [],
          "capstoneTrimesters": [
            4,
            5,
            6
          ]
        },
        "may": {
          "label": "May",
          "startMonth": "May",
          "idealFirstAttempt": [
            "MC 3",
            "Foundation MC 1",
            "MC 4",
            null,
            null,
            null,
            null,
            null,
            null,
            null
          ],
          "wfeRiweTrimesters": [],
          "capstoneTrimesters": [
            4,
            5,
            6
          ]
        }
      },
      "candidatureDuration": "2 years",
      "mcDuration": "up to 2 trimesters each (per module schedule)",
      "standardCandidatureYears": 2,
      "maxCandidatureYears": 3
    }
  }
};
