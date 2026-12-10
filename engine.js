// 问得到 · 规则引擎（纯前端，不调用任何大模型或外部接口）
(function () {
  const TOPICS = [
    {
      id: "leak", label: "防漏 / 密封",
      q: [/leak/i, /spill/i, /seal/i, /漏/],
      listing: [/\bleak[\s-]?proof\b/i, /\bspill[\s-]?proof\b/i, /\bno[\s-]?leak/i, /\bleak/i, /防漏/],
      detail: [/inverted/i, /\b\d+\s*(seconds?|secs?|hours?|hrs?)\b/i, /screw[\s-]?(top|lid)/i, /silicone seal/i, /gasket/i, /倒置/, /旋盖/],
      reviewNeg: [/leak/i, /spill/i, /漏/],
      riskKey: "leak", claim: "leak proof",
      addFromFact: /inverted|倒置/i
    },
    {
      id: "dishwasher", label: "洗碗机",
      q: [/dishwasher/i, /洗碗机/],
      listing: [/dishwasher/i, /hand[\s-]?wash/i, /洗碗机/],
      detail: [/dishwasher safe/i, /top rack/i, /hand[\s-]?wash only/i],
      reviewNeg: [/dishwasher.{0,40}(ruin|warp|damage|melt)/i],
      riskKey: "dishwasher", claim: "dishwasher safe", claimRegs: [/dishwasher safe/i],
      addFromFact: null
    },
    {
      id: "bpa", label: "BPA / 材质安全",
      q: [/\bbpa\b/i],
      listing: [/\bbpa[\s-]?free\b/i],
      detail: [/test report/i, /certified/i, /检测报告/],
      reviewNeg: [/smell.{0,20}plastic/i, /chemical smell/i],
      riskKey: "bpa", claim: "BPA free",
      addFromFact: null
    },
    {
      id: "folded", label: "折叠后尺寸",
      q: [/fold(s|ed)? (down|small)/i, /how small/i, /collaps/i, /compact/i, /折叠后/],
      listing: [/fold/i, /collaps/i],
      detail: [/folded height/i, /folds? (down )?to\b/i, /\b\d+(\.\d+)?\s*(cm|inch|inches|in\.)\b/i, /折叠后/],
      reviewNeg: [],
      riskKey: null, claim: "",
      addFromFact: /folded height|折叠后/i
    },
    {
      id: "outdoor", label: "户外场景（徒步 / 露营）",
      q: [/hik/i, /camp/i, /outdoor/i, /travel/i, /徒步/, /露营/],
      listing: [/hik/i, /camp/i, /outdoor/i],
      detail: [/carabiner/i, /\bclip\b/i, /backpack pocket/i, /fits in (a |your )?(jacket|bag|pocket)/i],
      reviewNeg: [],
      riskKey: null, claim: "",
      addFromFact: null
    },
    {
      id: "clean", label: "清洁",
      q: [/clean/i, /\bwash/i, /清洁/, /清洗/],
      listing: [/clean/i, /wash/i, /brush/i],
      detail: [/brush/i, /rinse/i, /dishwasher/i, /wide mouth/i],
      reviewNeg: [/hard to clean/i, /difficult to clean/i, /gunk/i, /mold/i, /难清洗/],
      response: [/brush/i, /rinse the folds/i],
      riskKey: null, claim: "",
      addFromFact: /cleaning/i
    },
    {
      id: "hepa", label: "HEPA 滤芯等级",
      q: [/hepa/i],
      listing: [/hepa/i],
      detail: [/certified/i, /\bH1[0-4]\b/, /99\.9\d?\s?%/],
      reviewNeg: [],
      riskKey: "hepa", claim: "TRUE HEPA", claimRegs: [/\btrue[\s-]?hepa\b/i, /hepa certified/i, /certified hepa/i],
      addFromFact: null
    },
    {
      id: "noise", label: "噪音",
      q: [/loud/i, /noise/i, /quiet/i, /night/i, /sleep/i, /噪/],
      listing: [/quiet/i, /silent/i, /sleep mode/i, /noise/i],
      detail: [/\d+\s?dB\b/i, /decibel/i, /分贝/],
      reviewNeg: [/\bloud\b/i, /noisy/i, /太吵/],
      riskKey: null, claim: "",
      addFromFact: /\d+\s?dB\b/i
    },
    {
      id: "room", label: "适用面积",
      q: [/room size/i, /big room/i, /square/i, /how large/i, /面积/, /多大的房间/],
      listing: [/room size/i, /sq\.?\s?ft/i, /square feet/i, /m²/, /㎡/],
      detail: [/\d+\s?(sq\.?\s?ft|square feet|m²|㎡)/i],
      reviewNeg: [/too small for/i],
      riskKey: null, claim: "",
      addFromFact: /room size/i
    },
    {
      id: "filter", label: "滤芯更换与成本",
      q: [/replace/i, /replacement/i, /filter cost/i, /how much does it cost/i, /更换/, /滤芯/],
      listing: [/replace/i, /replacement/i],
      detail: [/every \d+/i, /\d+\s?(–|-|to)\s?\d+\s?months/i, /\$\s?\d+/],
      reviewNeg: [/expensive/i, /costly/i, /贵/],
      riskKey: null, claim: "",
      addFromFact: /replacement/i
    },
    {
      id: "pet", label: "宠物毛发",
      q: [/pet/i, /宠物/],
      listing: [/pet hair/i, /\bpets?\b/i],
      detail: [/pre[\s-]?filter/i, /(?:pet(?:\s+hair)?|宠物).{0,24}(?:tested|测试)|(?:tested|测试).{0,24}(?:pet(?:\s+hair)?|宠物)/i],
      reviewNeg: [],
      riskKey: null, claim: "",
      addFromFact: null
    }
  ];

  const NEGATION = /(doesn't say|does not say|doesn't give|not say|whether)/i;

  const any = (text, regs) => (regs || []).some(r => r.test(text));

  function splitUnits(text) {
    return String(text || "")
      .split(/\n+|(?<=[.!?。！？])\s+/)
      .map(s => s.trim())
      .filter(Boolean);
  }

  function findUnit(text, regs) {
    return splitUnits(text).find(u => any(u, regs)) || "";
  }

  function attrsText(p) {
    return (p.attributes || []).filter(a => a[1] && a[1].trim()).map(a => a[0] + ": " + a[1]).join("\n");
  }
  function listingAll(p) {
    return [p.title, p.bullets, p.description, attrsText(p)].filter(Boolean).join("\n");
  }
  // 找证据句时优先五点、描述、属性，最后才是标题
  function listingForEvidence(p) {
    return [p.bullets, p.description, attrsText(p), p.title].filter(Boolean).join("\n");
  }

  function topicsFor(question) {
    return TOPICS
      .map(t => ({ t, n: t.q.filter(r => r.test(question)).length }))
      .filter(x => x.n > 0)
      .sort((a, b) => b.n - a.n)
      .map(x => x.t);
  }

  // 判断事实库是否支持某个有风险的宣称
  function factStance(p, riskKey) {
    if (!riskKey) return { stance: "none", fact: null };
    const related = (p.facts || []).filter(f => (f.risky || []).includes(riskKey));
    if (!related.length) return { stance: "unknown", fact: null };
    const contradict = related.find(f => /\bno\b(?![\s-]?leak)|not tested|no certification|without|没有|未测试|无认证/i.test(f.text));
    if (contradict) return { stance: "contradict", fact: contradict };
    const limit = related.find(f => /only|self-test|self-tested|仅|自测/i.test(f.text));
    if (limit) return { stance: "limited", fact: limit };
    return { stance: "support", fact: related[0] };
  }

  function analyzeQuestion(p, item) {
    const listing = listingAll(p);
    const reviews = p.reviews || "";
    const topics = topicsFor(item.q);
    if (!topics.length) {
      return {
        q: item.q, type: item.type, topic: "未识别主题", status: "unknown",
        reasons: ["规则库里没有这个问题的主题，需要人工判断。"],
        evidence: {}, advice: "人工判断：这个问题对应 Listing 的哪一部分？"
      };
    }
    const t = topics[0];
    const listingHit = any(listing, t.listing);
    const detailHit = any(listing, t.detail);
    const reviewNeg = findUnit(reviews, t.reviewNeg);
    const stance = factStance(p, t.riskKey);
    const evidence = {
      listing: findUnit(listingForEvidence(p), detailHit ? t.detail : t.listing),
      review: reviewNeg,
      fact: stance.fact ? stance.fact.text + "（" + stance.fact.source + "）" : ""
    };

    let status, reasons = [], advice = "";
    const disclosesLimit = any(listing, t.detail) || (t.id === "hepa" && /hepa[\s-]?type/i.test(listing));
    const limitPhrase = findUnit(listingForEvidence(p), t.detail)
      || (t.id === "hepa" ? findUnit(listingForEvidence(p), [/hepa[\s-]?type/i]) : "");
    if (listingHit && (stance.stance === "limited" || stance.stance === "contradict") && disclosesLimit && !any(listing, [/\bleak[\s-]?proof\b/i, /\bspill[\s-]?proof\b/i, /\btrue[\s-]?hepa\b/i])) {
      status = "qualified";
      reasons.push("Listing 提到了「" + t.label + "」，并写清了依据的条件：" + (limitPhrase ? "「" + limitPhrase + "」" : "Listing 里写了限定说法。"));
      reasons.push("事实库里的依据本身有限：" + stance.fact.text + "。");
      if (reviewNeg) reasons.push("评论里有相反反馈：「" + reviewNeg + "」。");
      advice = "保持这种写法：不写绝对化卖点，写清测试条件。";
    } else if (listingHit && (stance.stance === "contradict" || stance.stance === "limited")) {
      status = "risk";
      reasons.push("Listing 写了「" + (t.claim || t.label) + "」，但产品事实库里：" + stance.fact.text + "。");
      if (reviewNeg) reasons.push("评论里也有相反的说法：「" + reviewNeg + "」");
      advice = "删掉或改写这句宣称，改成事实库能支撑的具体说法，并附上依据来源。";
    } else if (listingHit && reviewNeg && t.response && any(listing, t.response)) {
      status = "addressed";
      reasons.push("评论里有负面反馈：「" + reviewNeg + "」");
      reasons.push("Listing 已经给出了回应：「" + findUnit(listingForEvidence(p), t.response) + "」");
      advice = "保持。可以再看评论区是否还有同类抱怨。";
    } else if (listingHit && reviewNeg) {
      status = "conflict";
      reasons.push("Listing 提到了「" + t.label + "」，但评论里有相反反馈：「" + reviewNeg + "」");
      advice = "在 Listing 里正面回应这条评论（写清条件或改进点），不要只重复卖点词。";
    } else if (listingHit && detailHit) {
      status = "answered";
      reasons.push("Listing 里有针对「" + t.label + "」的具体信息：「" + evidence.listing + "」");
      advice = "保持。可以检查属性栏是否也填了同一信息。";
    } else if (listingHit) {
      const factToAdd = t.addFromFact ? (p.facts || []).find(f => t.addFromFact.test(f.text)) : null;
      status = "partial";
      reasons.push("Listing 提到了「" + t.label + "」，但没有给出具体数字、条件或依据。");
      if (factToAdd) {
        evidence.fact = factToAdd.text + "（" + factToAdd.source + "）";
        advice = "事实库里有可以用的信息：「" + factToAdd.text + "」。把它写进五点或属性。";
      } else {
        advice = "补充具体信息（数字、条件、适用场景）；事实库里没有的，先去补测试或资料，不要编。";
      }
    } else {
      const factToAdd = t.addFromFact ? (p.facts || []).find(f => t.addFromFact.test(f.text)) : null;
      status = "missing";
      reasons.push("Listing 没有回答「" + t.label + "」。");
      const untested = (p.facts || []).find(f => (f.risky || []).includes(t.riskKey) && /not tested|未测试/i.test(f.text));
      if (untested) {
        evidence.fact = untested.text + "（" + untested.source + "）";
        advice = "事实库写明「" + untested.text + "」。先补测试，再决定怎么写；不要直接写可以用。";
      } else if (factToAdd) {
        evidence.fact = factToAdd.text + "（" + factToAdd.source + "）";
        advice = "事实库里有可以用的信息：「" + factToAdd.text + "」。把它写进五点或属性。";
      } else {
        advice = "补充这一项信息；事实库里没有的，先去补资料。";
      }
    }
    return { q: item.q, type: item.type, topic: t.label, status, reasons, evidence, advice, topicId: t.id };
  }

  // 关键词堆砌：标题里同一类商品的多个同义词
  const SYNONYM_GROUPS = [
    { label: "杯类", words: ["cup", "mug", "bottle", "tumbler"] }
  ];
  function stuffing(p) {
    const title = (p.title || "").toLowerCase();
    const out = [];
    SYNONYM_GROUPS.forEach(g => {
      const hit = g.words.filter(w => new RegExp("\\b" + w + "\\b").test(title));
      if (hit.length >= 3) out.push("标题里同一类商品用了 " + hit.length + " 个同义词：" + hit.join(" / ") + "。这类堆词对人读起来别扭，AI 转述时也抓不到「适合谁、解决什么」。");
    });
    return out;
  }

  function emptyAttributes(p) {
    return (p.attributes || []).filter(a => !a[1] || !a[1].trim()).map(a => a[0]);
  }

  // 回放示例：示例 AI 回答里出现的宣称，是否有事实支撑
  function replay(p) {
    const listing = listingAll(p);
    const reviews = p.reviews || "";
    return (p.answers || []).map((a, i) => {
      const flags = [];
      TOPICS.forEach(t => {
        if (!t.riskKey) return;
        const claimRegs = t.claimRegs || t.listing;
        const units = splitUnits(a.text).filter(u => any(u, claimRegs));
        const asserted = units.filter(u => !NEGATION.test(u));
        if (!asserted.length) return;
        const st = factStance(p, t.riskKey);
        if (st.stance === "contradict" || st.stance === "limited") {
          flags.push({ level: "risk", text: "回答复述了「" + t.claim + "」，但事实库里：" + st.fact.text + "（" + st.fact.source + "）。" });
        }
      });
      TOPICS.forEach(t => {
        const rn = findUnit(a.text, t.reviewNeg);
        if (rn && /review/i.test(rn) && !flags.some(f => f.level === "neg")) {
          flags.push({ level: "neg", text: "回答引用了评论里的负面反馈：「" + rn + "」" });
        }
      });
      const vague = /(doesn't say|doesn't give|no folded dimensions|not sure|isn't sure|no certification)/i.exec(a.text);
      if (vague) flags.push({ level: "gap", text: "回答自己承认信息不足：「" + vague[0] + "」。" });
      const comp = (p.competitors || []).filter(c => a.text.includes(c));
      if (comp.length) flags.push({ level: "comp", text: "回答提到了竞品：" + comp.join("、") });
      if (/alternative/i.test(a.text) && !comp.length) flags.push({ level: "comp", text: "回答建议买家考虑替代品（alternative）。" });
      return { i, question: (p.questions[i] || {}).q || "", text: a.text, cited: a.cited || [], flags };
    });
  }

  window.LAC_ENGINE = { TOPICS, analyzeQuestion, stuffing, emptyAttributes, replay, listingAll };
})();
