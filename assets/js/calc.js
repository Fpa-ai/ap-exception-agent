window.AGC = (function () {
  'use strict';
  var D = window.AGD;
  var C = {};

  var OPEN = ['new', 'running', 'ready'];
  var RANK = { new: 0, running: 1, ready: 2, escalated: 3, approved: 4, rejected: 5 };

  C.clamp = function (n, lo, hi) { return Math.max(lo, Math.min(hi, Number(n) || 0)); };
  C.num = function (n, d) {
    return Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  };
  C.money = function (n, currency, compact) {
    var cur = currency || 'USD';
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency', currency: cur,
        notation: compact ? 'compact' : 'standard',
        maximumFractionDigits: compact ? 1 : 2,
        minimumFractionDigits: compact ? 0 : 2
      }).format(Number(n) || 0);
    } catch (e) { return '$' + C.num(n, 0); }
  };
  C.money0 = function (n, currency) {
    var cur = currency || 'USD';
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(Number(n) || 0);
    } catch (e) { return '$' + C.num(n, 0); }
  };
  C.pct = function (n, d) { return Number(n || 0).toFixed(d === undefined ? 1 : d) + '%'; };
  C.dateShort = function (iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso || '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };
  C.usd = function (c) { return Number(c.amountUsd || c.amount) || 0; };
  C.entity = function (id) {
    return D.entities.find(function (e) { return e.id === id; }) || D.entities[0];
  };
  C.scopeLabel = function (id) { return C.entity(id).name; };
  C.caseById = function (id) { return D.cases.find(function (c) { return c.id === id; }); };
  C.statusOf = function (c, caseState) {
    var s = caseState && caseState[c.id];
    return s && s.status ? s.status : 'new';
  };
  C.riskRank = function (risk) { return risk === 'High' ? 0 : risk === 'Medium' ? 1 : 2; };
  C.riskTone = function (risk) { return risk === 'High' ? 'red' : risk === 'Medium' ? 'amber' : 'green'; };
  C.isOpen = function (status) { return OPEN.indexOf(status) >= 0; };

  C.queue = function (entityId, caseState) {
    return D.cases.filter(function (c) {
      return entityId === 'all' || c.entity === entityId;
    }).map(function (c) {
      var s = (caseState && caseState[c.id]) || null;
      return Object.assign({}, c, {
        status: s && s.status ? s.status : 'new',
        entry: s,
        confidenceNow: s && s.confidence ? s.confidence : c.confidence
      });
    }).sort(function (a, b) {
      var ra = RANK[a.status] === undefined ? 9 : RANK[a.status];
      var rb = RANK[b.status] === undefined ? 9 : RANK[b.status];
      if (ra !== rb) return ra - rb;
      if (statusOpen(a.status) && statusOpen(b.status)) {
        var rk = C.riskRank(a.risk) - C.riskRank(b.risk);
        if (rk !== 0) return rk;
      }
      return C.usd(b) - C.usd(a);
    });
  };
  function statusOpen(s) { return OPEN.indexOf(s) >= 0; }

  C.eligible = function (c, settings) {
    var s = settings || { autoApprove: true, strictHighRisk: true, autoThreshold: 95 };
    var threshold = Number(s.autoThreshold || 95);
    return !!s.autoApprove && Number(c.confidenceNow || c.confidence) >= threshold &&
      C.usd(c) <= D.policy.maxAutoValue && !(s.strictHighRisk && c.risk === 'High');
  };

  C.autoApproveCount = function (entityId, caseState, settings) {
    return C.queue(entityId, caseState).filter(function (c) {
      return statusOpen(c.status) && C.eligible(c, settings);
    }).length;
  };

  C.kpis = function (entityId, caseState) {
    var q = C.queue(entityId, caseState);
    var open = q.filter(function (c) { return statusOpen(c.status); });
    var ready = q.filter(function (c) { return c.status === 'ready'; });
    var high = open.filter(function (c) { return c.risk === 'High'; });
    var approved = q.filter(function (c) { return c.status === 'approved'; });
    var auto = approved.filter(function (c) { return c.entry && c.entry.auto; });
    var decided = q.filter(function (c) { return ['approved', 'rejected', 'escalated'].indexOf(c.status) >= 0; });
    var eligible = open.filter(function (c) { return C.eligible(c, { autoApprove: true, strictHighRisk: true, autoThreshold: 95 }); });
    var openValue = open.reduce(function (s, c) { return s + C.usd(c); }, 0);
    var avgConf = open.length ? open.reduce(function (s, c) { return s + c.confidenceNow; }, 0) / open.length : 0;
    return {
      total: q.length, open: open.length, ready: ready.length, highRisk: high.length,
      approved: approved.length, autoApproved: auto.length, decided: decided.length,
      eligible: eligible.length, openValue: openValue, avgConfidence: avgConf,
      automationRate: open.length ? eligible.length / open.length * 100 : 0,
      highRiskValue: high.reduce(function (s, c) { return s + C.usd(c); }, 0),
      touched: approved.length + ready.length,
      rejected: q.filter(function (c) { return c.status === 'rejected'; }).length,
      escalated: q.filter(function (c) { return c.status === 'escalated'; }).length
    };
  };

  C.typeStats = function (entityId, caseState) {
    var q = C.queue(entityId, caseState);
    var map = {};
    q.forEach(function (c) {
      if (!map[c.type]) map[c.type] = { type: c.type, count: 0, open: 0, value: 0, conf: 0, matched: 0 };
      var t = map[c.type];
      t.count += 1; t.conf += c.confidenceNow;
      if (statusOpen(c.status)) { t.open += 1; t.value += C.usd(c); }
      if (c.status === 'ready' || c.status === 'approved') t.matched += 1;
    });
    return Object.keys(map).map(function (k) {
      var t = map[k];
      return { type: t.type, count: t.count, open: t.open, value: t.value, matched: t.matched, avgConfidence: t.count ? t.conf / t.count : 0 };
    }).sort(function (a, b) { return b.open - a.open || b.value - a.value; });
  };

  C.entityStats = function (caseState) {
    return D.entities.filter(function (e) { return e.id !== 'all'; }).map(function (e) {
      var q = C.queue(e.id, caseState);
      var open = q.filter(function (c) { return statusOpen(c.status); });
      return {
        id: e.id, name: e.name, short: e.short,
        open: open.length,
        value: open.reduce(function (s, c) { return s + C.usd(c); }, 0),
        high: open.filter(function (c) { return c.risk === 'High'; }).length,
        eligible: open.filter(function (c) { return C.eligible(c, { autoApprove: true, strictHighRisk: true, autoThreshold: 95 }); }).length,
        ready: q.filter(function (c) { return c.status === 'ready'; }).length
      };
    });
  };

  C.confidence = function (c) { return Number(c.confidence) || 0; };
  C.steps = function (c) { return c.steps || []; };
  C.records = function (c) { return c.records || []; };
  C.findings = function (c) { return c.findings || []; };
  C.evidence = function (c) { return c.evidence || []; };
  C.draft = function (c) { return c.draft || ''; };

  C.activity = function (c, entry) {
    var rows = [];
    var age = c.ageDays || 0;
    rows.push({ text: 'Exception ' + c.id + ' detected in SAP · block code raised', time: age + 'd ago', tone: '' });
    if (entry && entry.status === 'running') {
      rows.push({ text: 'Agent is executing the resolution plan', time: 'now', tone: 'amber' });
    }
    if (entry && entry.stepIndex) {
      rows.push({ text: 'Agent run completed at ' + Math.round(entry.confidence || c.confidence) + '% confidence', time: 'today', tone: 'green' });
    }
    if (entry && entry.status === 'ready') rows.push({ text: 'Awaiting human decision · no SAP write-back', time: 'today', tone: 'amber' });
    if (entry && entry.status === 'approved') rows.push({ text: entry.auto ? 'Auto-posted within guardrails' : 'Approved and posted to SAP by ' + (c.owner || 'controller'), time: 'today', tone: 'green' });
    if (entry && entry.status === 'rejected') rows.push({ text: 'Resolution rejected and returned to the queue', time: 'today', tone: 'red' });
    if (entry && entry.status === 'escalated') rows.push({ text: 'Escalated to the finance control owner', time: 'today', tone: 'red' });
    rows.push({ text: 'Invoice ' + c.invoice + ' received from ' + c.vendor, time: c.ageDays + 'd ago', tone: '' });
    return rows;
  };

  C.alerts = function (entityId, caseState) {
    var q = C.queue(entityId, caseState).filter(function (c) { return statusOpen(c.status); });
    var out = [];
    var high = q.filter(function (c) { return c.risk === 'High'; });
    if (high.length) out.push({
      title: high.length + ' high-risk case' + (high.length === 1 ? '' : 's') + ' need a human decision',
      meta: C.money0(high.reduce(function (s, c) { return s + C.usd(c); }, 0)) + ' exposed · duplicates, bank changes and compliance blocks',
      tone: 'danger', caseId: high[0].id
    });
    var dup = q.filter(function (c) { return c.type === 'Duplicate invoice'; });
    if (dup.length) out.push({
      title: 'Duplicate invoice risk on ' + dup.length + ' case' + (dup.length === 1 ? '' : 's'),
      meta: C.money0(dup.reduce(function (s, c) { return s + C.usd(c); }, 0)) + ' could be recovered if confirmed',
      tone: 'warn', caseId: dup[0].id
    });
    var ready = q.filter(function (c) { return c.status === 'ready'; });
    if (ready.length) out.push({
      title: ready.length + ' resolution' + (ready.length === 1 ? '' : 's') + ' ready for approval',
      meta: 'Agent run complete · human approval gate before posting',
      tone: 'info', caseId: ready[0].id
    });
    var low = q.filter(function (c) { return c.confidenceNow < 78; }).sort(function (a, b) { return a.confidenceNow - b.confidenceNow; });
    if (low.length) out.push({
      title: 'Lowest confidence: ' + Math.round(low[0].confidenceNow) + '% on ' + low[0].id,
      meta: low[0].type + ' · ' + low[0].vendor + ' · review evidence manually',
      tone: 'warn', caseId: low[0].id
    });
    return out;
  };

  C.insights = function (entityId, caseState) {
    var k = C.kpis(entityId, caseState);
    var q = C.queue(entityId, caseState).filter(function (c) { return statusOpen(c.status); });
    var top = q.slice().sort(function (a, b) { return C.usd(b) - C.usd(a); })[0];
    var low = q.slice().sort(function (a, b) { return a.confidenceNow - b.confidenceNow; })[0];
    var out = [];
    out.push({
      title: k.ready ? k.ready + ' case' + (k.ready === 1 ? '' : 's') + ' ready for a decision' : 'No agent results waiting',
      text: k.ready ? C.money(k.openValue, 'USD', true) + ' open across ' + k.open + ' exceptions; ' + k.ready + ' already have a resolved agent draft.' : 'Run the agent sweep to triage the remaining queue.',
      tone: k.ready ? 'amber' : 'green', icon: k.ready ? 'clipboard-check' : 'shield-check'
    });
    out.push({
      title: k.highRisk + ' high-risk hold' + (k.highRisk === 1 ? '' : 's'),
      text: C.money(k.highRiskValue, 'USD', true) + ' at risk from duplicate, bank-change and compliance exceptions. These cannot auto-post.',
      tone: 'red', icon: 'shield-alert'
    });
    if (low) out.push({
      title: 'Confidence floor · ' + Math.round(low.confidenceNow) + '%',
      text: low.id + ' (' + low.type.toLowerCase() + ') is the weakest case; validate ' + low.vendor + ' evidence before approving.',
      tone: low.confidenceNow < 78 ? 'red' : 'cyan', icon: 'scan-search'
    });
    if (top) out.push({
      title: 'Largest exposure · ' + top.id,
      text: C.money(top.amount, top.currency) + ' ' + top.vendor + ' · ' + top.type.toLowerCase() + ' · ' + top.risk.toLowerCase() + ' risk.',
      tone: 'cyan', icon: 'trending-up'
    });
    return out;
  };

  C.answerMetrics = function (entityId, caseState) {
    var k = C.kpis(entityId, caseState);
    return [
      { label: 'Open', value: String(k.open) },
      { label: 'At risk', value: C.money0(k.openValue) },
      { label: 'Ready', value: String(k.ready) },
      { label: 'Avg conf.', value: Math.round(k.avgConfidence) + '%' }
    ];
  };

  C.copilotWelcome = function (entityId, caseState) {
    var k = C.kpis(entityId, caseState);
    return {
      title: 'I can triage ' + C.scopeLabel(entityId) + '.',
      text: 'I read the current exception queue, match invoices to POs and goods receipts, and explain confidence and guardrails. ' +
        'Nothing posts without a human decision.',
      metrics: C.answerMetrics(entityId, caseState),
      note: k.open + ' open exceptions · ' + k.ready + ' ready for review · ' + k.highRisk + ' high risk.'
    };
  };

  C.copilotReply = function (qRaw, entityId, caseState) {
    var q = String(qRaw || '').toLowerCase();
    var k = C.kpis(entityId, caseState);
    var queue = C.queue(entityId, caseState).filter(function (c) { return statusOpen(c.status); });
    var metrics = C.answerMetrics(entityId, caseState);

    if (/duplicate|dupe/.test(q)) {
      var dup = queue.filter(function (c) { return c.type === 'Duplicate invoice'; });
      return {
        title: dup.length ? dup.length + ' duplicate case' + (dup.length === 1 ? '' : 's') + ' need review' : 'No duplicate suspicions in scope',
        text: dup.length
          ? dup.map(function (c) { return c.id + ' · ' + c.vendor + ' · ' + C.money(c.amount, c.currency) + ' · ' + Math.round(c.confidenceNow) + '% confidence'; }).join(' ') +
            ' Duplicate cases are high risk and cannot auto-approve, even when confidence is high.'
          : 'Every open invoice passed the 90-day duplicate scan for this scope.',
        metrics: dup.length ? [{ label: 'Duplicates', value: String(dup.length) }, { label: 'Exposure', value: C.money0(dup.reduce(function (s, c) { return s + C.usd(c); }, 0)) }, { label: 'Auto-post', value: 'Blocked' }] : metrics,
        note: 'Duplicate detection compares vendor, amount, invoice number and service period.'
      };
    }
    if (/confidence|lowest|weak/.test(q)) {
      var low = queue.slice().sort(function (a, b) { return a.confidenceNow - b.confidenceNow; })[0];
      return {
        title: low ? 'Lowest confidence is ' + Math.round(low.confidenceNow) + '%' : 'No low-confidence cases',
        text: low ? low.id + ' (' + low.type + ') at ' + low.vendor + '. ' + low.summary + ' Recommended next step: ' + low.action + '.' : 'The queue has no open cases.',
        metrics: low ? [{ label: 'Case', value: low.id }, { label: 'Confidence', value: Math.round(low.confidenceNow) + '%' }, { label: 'Risk', value: low.risk }, { label: 'Amount', value: C.money0(C.usd(low)) }] : metrics,
        note: 'Cases below the confidence floor always require manual evidence review.'
      };
    }
    if (/approve|approval|ready|decide|decision|today/.test(q)) {
      var ready = queue.filter(function (c) { return c.status === 'ready'; });
      return {
        title: ready.length ? ready.length + ' resolution' + (ready.length === 1 ? '' : 's') + ' ready for approval' : 'Nothing is waiting for approval',
        text: ready.length ? ready.map(function (c) { return c.id + ' · ' + c.title + ' · ' + C.money(c.amount, c.currency) + ' · ' + Math.round(c.confidenceNow) + '%'; }).join(' ') +
          ' Open a case to approve, reject or escalate the draft.' :
          'Run the agent sweep first; completed runs will appear here for a human decision.',
        metrics: [{ label: 'Ready', value: String(ready.length) }, { label: 'Open', value: String(k.open) }, { label: 'High risk', value: String(k.highRisk) }],
        note: 'Approvals are simulated; no SAP posting occurs in this prototype.'
      };
    }
    if (/value|risk|exposure|summary|summar|queue|open/.test(q)) {
      var high = queue.filter(function (c) { return c.risk === 'High'; });
      var top = queue.slice().sort(function (a, b) { return C.usd(b) - C.usd(a); })[0];
      return {
        title: C.money0(k.openValue) + ' of AP value at risk',
        text: k.open + ' open exceptions across ' + (entityId === 'all' ? D.entities.length - 1 + ' company codes' : C.scopeLabel(entityId)) +
          '. ' + high.length + ' are high risk (' + C.money0(k.highRiskValue) + '). ' +
          (top ? 'Largest case is ' + top.id + ' · ' + top.vendor + ' · ' + C.money(top.amount, top.currency) + '.' : ''),
        metrics: metrics,
        note: 'Value at risk uses group USD equivalents for cross-currency comparability.'
      };
    }
    if (/guardrail|polic|autonom|auto|threshold|limit/.test(q)) {
      return {
        title: 'Autonomy is capped by three guardrails',
        text: 'A case can auto-post only when all three pass: confidence at or above the threshold, USD value at or below ' +
          C.money0(D.policy.maxAutoValue) + ', and no high-risk flag while the strict control is enabled. ' +
          'The current queue has ' + C.autoApproveCount(entityId, caseState, { autoApprove: true, strictHighRisk: true, autoThreshold: 95 }) + ' cases eligible under the default policy.',
        metrics: [{ label: 'Value cap', value: C.money0(D.policy.maxAutoValue) }, { label: 'Default floor', value: '95%' }, { label: 'High risk', value: 'Blocked' }],
        note: 'Guardrails are configurable on the Guardrails page.'
      };
    }
    if (/bank|compliance|sanction|fraud/.test(q)) {
      var sensitive = queue.filter(function (c) { return c.type === 'Bank change' || c.type === 'Payment block'; });
      return {
        title: sensitive.length ? sensitive.length + ' bank or compliance hold' + (sensitive.length === 1 ? '' : 's') : 'No bank or compliance holds',
        text: sensitive.length ? sensitive.map(function (c) { return c.id + ' · ' + c.vendor + ' · ' + c.type + ' · ' + C.money(c.amount, c.currency); }).join(' ') +
          ' These are hard stops: no auto-approval, regardless of confidence.' : 'No bank-change or compliance-blocked invoices in scope.',
        metrics: sensitive.length ? [{ label: 'Holds', value: String(sensitive.length) }, { label: 'Exposure', value: C.money0(sensitive.reduce(function (s, c) { return s + C.usd(c); }, 0)) }, { label: 'Auto-post', value: 'Never' }] : metrics,
        note: 'Bank-change cases require dual-channel callback and treasury verification.'
      };
    }
    if (/entity|company|country|region/.test(q)) {
      var ents = C.entityStats(caseState).filter(function (e) { return e.open > 0; }).sort(function (a, b) { return b.value - a.value; });
      return {
        title: 'Open exceptions by company code',
        text: ents.map(function (e) { return e.short + ' · ' + e.open + ' cases · ' + C.money0(e.value) + ' · ' + e.high + ' high risk'; }).join(' '),
        metrics: [{ label: 'Company codes', value: String(ents.length) }, { label: 'Open', value: String(k.open) }, { label: 'Largest', value: ents[0] ? ents[0].short : '—' }],
        note: 'Use the company code selector in the top bar to narrow every page.'
      };
    }
    if (/type|root cause|cause|mix/.test(q)) {
      var types = C.typeStats(entityId, caseState).filter(function (t) { return t.open > 0; }).slice(0, 4);
      return {
        title: 'Top exception root causes',
        text: types.map(function (t) { return t.type + ' · ' + t.open + ' open · ' + C.money0(t.value) + ' · ' + Math.round(t.avgConfidence) + '% avg'; }).join(' '),
        metrics: [{ label: 'Types', value: String(types.length) }, { label: 'Open', value: String(k.open) }, { label: 'Avg conf.', value: Math.round(k.avgConfidence) + '%' }],
        note: 'Root-cause mix drives where the agent can automate safely.'
      };
    }
    return {
      title: 'Here is the current AP agent picture',
      text: k.open + ' exceptions are open for ' + C.scopeLabel(entityId) + ', worth ' + C.money0(k.openValue) + '. ' +
        k.ready + ' have agent drafts ready, ' + k.highRisk + ' are high risk, and average confidence is ' +
        Math.round(k.avgConfidence) + '%. Ask me about duplicates, confidence, approvals, value at risk or guardrails.',
      metrics: metrics,
      note: 'Try: "What needs my approval today?" or "Show duplicate invoice risk".'
    };
  };

  return C;
})();
