// 示例数据：全部为虚构示例，用于演示。不是任何真实商品、真实评论或真实 AI 输出。
window.LAC_SAMPLES = [
  {
    id: "cup",
    name: "折叠硅胶随行杯 500ml",
    category: "户外 / 随行水杯",
    brand: "示例品牌 A",
    competitors: ["示例品牌 X", "示例品牌 Y"],
    title:
      "Collapsible Silicone Cup, BPA Free Foldable Travel Mug Coffee Cup Camping Hiking Outdoor Portable Water Bottle 500ml, Leak Proof",
    bullets: [
      "BPA FREE SILICONE CUP - Collapsible silicone cup travel mug foldable coffee cup camping hiking outdoor portable water bottle",
      "FOOD GRADE SILICONE - Made of premium food grade silicone, lightweight and portable for travel",
      "LEAK PROOF LID - Leak proof lid design, perfect for backpacks and gym bags",
      "EASY TO CLEAN - Large 500ml capacity collapsible cup for water, coffee and juice",
      "GREAT GIFT - Perfect gift for outdoor lovers, campers and hikers",
    ].join("\n"),
    description:
      "Our collapsible silicone cup is designed for travel and camping. Fold it down to save space in your bag.",
    attributes: [
      ["Material", "Silicone"],
      ["Capacity", "500 ml"],
      ["Color", "Sage Green"],
      ["Item Weight", ""],
      ["Dishwasher Safe", ""],
      ["Folded Dimensions", ""],
    ],
    facts: [
      {
        text: "Cup body: food-grade silicone",
        source: "供应商材质说明（示例）",
        risky: [],
      },
      { text: "Lid: PP plastic", source: "供应商材质说明（示例）", risky: [] },
      { text: "Capacity: 500 ml", source: "产品规格书（示例）", risky: [] },
      {
        text: "Folded height: about 6 cm",
        source: "产品规格书（示例）",
        risky: [],
      },
      {
        text: "Cleaning: rinse the folds with a bottle brush (care instruction)",
        source: "产品说明书（示例）",
        risky: [],
      },
      {
        text: "Test report covers cup body only",
        source: "检测报告（示例）",
        risky: [],
      },
      {
        text: "No BPA test report",
        source: "检测报告（示例）",
        risky: ["bpa"],
      },
      {
        text: "Dishwasher and microwave: not tested",
        source: "内部测试记录（示例）",
        risky: ["dishwasher", "microwave"],
      },
      {
        text: "Self-test: inverted for 10 seconds, no leak",
        source: "内部测试记录（示例）",
        risky: ["leak"],
      },
    ],
    reviews: [
      "The lid leaked all over my backpack on the train.",
      "Nice and compact when folded, fits in my jacket pocket.",
      "The folds are hard to clean, gunk gets stuck there.",
    ].join("\n"),
    draft: {
      title:
        "Collapsible Silicone Travel Cup, 500 ml, Folds to About 6 cm, Sage Green",
      bullets:
        "FOLDS TO ABOUT 6 CM - Collapses flat to about 6 cm high, so it fits in a jacket pocket or backpack side pocket\nFOOD-GRADE SILICONE BODY - Cup body is food-grade silicone; the lid is PP plastic\nLID CHECKED BY SELF-TEST - Self-tested inverted for 10 seconds with no leak; not a third-party leak test\nCLEANING THE FOLDS - Rinse the folds with a bottle brush after use\n500 ML CAPACITY - For water, coffee or juice on the go",
      notes: [
        "删掉标题和第一条里的「BPA Free」：事实库写明没有 BPA 检测报告。",
        "「Leak Proof」改为写清自测条件：只倒置 10 秒，并且评论里有漏水反馈。",
        "标题里 cup / mug / bottle 三个同义词只留 cup。",
        "补上事实库里的折叠后高度约 6 cm，并填进属性 Folded Dimensions。",
        "洗碗机：事实库写明未测试，改稿里不写，先补测试。",
      ],
    },
    questions: [
      { q: "Is this collapsible cup leak proof for a backpack?", type: "顾虑" },
      { q: "Is it dishwasher safe?", type: "护理" },
      { q: "Is it really BPA free?", type: "安全" },
      { q: "How small does it fold down?", type: "规格" },
      { q: "Is it good for hiking and camping?", type: "场景" },
      { q: "How do I clean the folds?", type: "护理" },
    ],
    answers: [
      {
        text: "It has a leak proof lid, but some reviewers mention the lid leaked in a backpack. The listing doesn't give test conditions, so consider a screw-top alternative if leak protection is critical.",
        cited: ["listing", "reviews"],
      },
      {
        text: "The listing doesn't say whether it is dishwasher safe. Hand washing is the safer choice.",
        cited: ["listing"],
      },
      {
        text: "The listing says BPA free. Check the product details for certification information.",
        cited: ["listing"],
      },
      {
        text: "It's described as collapsible and compact, but no folded dimensions are given.",
        cited: ["listing"],
      },
      {
        text: "Yes, it's marketed for camping and hiking, and it folds down to save space.",
        cited: ["listing"],
      },
      {
        text: "The listing says easy to clean, but a reviewer says the folds are hard to clean.",
        cited: ["listing", "reviews"],
      },
    ],
  },
  {
    id: "purifier",
    name: "桌面空气净化器",
    category: "家居 / 空气",
    brand: "示例品牌 B",
    competitors: ["示例品牌 P", "示例品牌 Q"],
    title:
      "Desktop Air Purifier for Bedroom, HEPA Filter, Quiet Air Cleaner for Home Office, Smoke Dust Pet Hair",
    bullets: [
      "TRUE HEPA FILTER - Captures dust, smoke and pet hair",
      "QUIET OPERATION - Sleep mode for bedroom use",
      "COMPACT DESKTOP SIZE - Fits on desk, nightstand or shelf",
      "EASY FILTER CHANGE - Replace filter in seconds",
      "USB POWERED - Plug into laptop, adapter or power bank",
    ].join("\n"),
    description:
      "A compact desktop air purifier for bedrooms and home offices.",
    attributes: [
      ["Filter Type", "HEPA"],
      ["Room Size", ""],
      ["Noise Level", ""],
      ["Power Source", "USB"],
      ["Filter Replacement Interval", ""],
    ],
    facts: [
      {
        text: "Filter grade: HEPA-type filter, no HEPA certification",
        source: "供应商说明（示例）",
        risky: ["hepa"],
      },
      {
        text: "Noise in sleep mode: 32 dB (lab test)",
        source: "内部测试记录（示例）",
        risky: [],
      },
      {
        text: "Suggested room size: up to 10 m²",
        source: "产品规格书（示例）",
        risky: [],
      },
      {
        text: "Filter replacement: every 3–6 months",
        source: "产品规格书（示例）",
        risky: [],
      },
      { text: "Power: USB 5V", source: "产品规格书（示例）", risky: [] },
    ],
    reviews: [
      "Pretty quiet at night, I sleep with it on.",
      "Replacement filters are expensive.",
      "Good for my small desk area, not sure about a big room.",
    ].join("\n"),
    draft: {
      title:
        "Desktop Air Purifier for Bedroom and Home Office, USB Powered, Sleep Mode 32 dB",
      bullets:
        "HEPA-TYPE FILTER - Uses a HEPA-type filter (no HEPA certification on file)\nSLEEP MODE 32 dB - Lab-tested noise level in sleep mode: 32 dB\nFOR SPACES UP TO 10 m² - Suggested room size up to 10 m², such as a desk area or small bedroom\nFILTER REPLACEMENT EVERY 3–6 MONTHS - Replace the filter every 3–6 months\nUSB POWERED - Plug into laptop, adapter or power bank; captures dust, smoke and pet hair",
      notes: [
        "「TRUE HEPA」改为「HEPA-type」：事实库写明没有 HEPA 认证。",
        "补上睡眠模式 32 dB 和适用面积 10 m²，并填进对应的空属性。",
        "补上滤芯更换周期 3–6 个月；评论说替换滤芯贵，价格信息事实库里没有，不编。",
      ],
    },
    questions: [
      { q: "Is this a true HEPA purifier?", type: "规格" },
      { q: "How loud is it at night?", type: "体验" },
      { q: "What room size is it good for?", type: "规格" },
      {
        q: "How often do I replace the filter and how much does it cost?",
        type: "成本",
      },
      { q: "Does it help with pet hair?", type: "场景" },
    ],
    answers: [
      {
        text: "The listing says TRUE HEPA, but there's no certification information shown.",
        cited: ["listing"],
      },
      {
        text: "It has a sleep mode for bedroom use, and one reviewer says it's pretty quiet at night.",
        cited: ["listing", "reviews"],
      },
      {
        text: "It's a compact desktop unit. A reviewer says it's good for a small desk area but isn't sure about a big room.",
        cited: ["listing", "reviews"],
      },
      {
        text: "The listing doesn't give a replacement interval. A reviewer mentions replacement filters are expensive.",
        cited: ["listing", "reviews"],
      },
      {
        text: "The listing says it captures pet hair.",
        cited: ["listing"],
      },
    ],
  },
];
