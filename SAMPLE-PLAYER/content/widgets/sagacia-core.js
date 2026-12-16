/**
 * sagacia-core.js — LD01-U02 Building trust shared runtime core (KEYWAY).
 * ES5 vanilla JS. No fetch, no storage APIs, no external imports. file:// safe.
 * Provides: frame chrome, context renderers (A01 prices / books, A02 passage,
 * A03 bench, A04 rainfall), side-by-side script panels (moderation), pure
 * scoring logic for the three scored decisions (S34-S36), and the state bridge
 * to the player's SCORM 1.2 suspend-data store.
 * Player contract: engines keep inner.className 'widget-inner'.
 * (c) SAGACIA CATALYST CONSULTING / KEYWAY TRAINING CONSULT LTD
 */
(function () {
  'use strict';

  var SC = {};
  SC.version = '1.0.0-ld01u02';
  /* Gold spine v2: the three scored checks are Check 1/2/3 on S29/S30/S31 (Phase F).
     The ids are the check numbers, matched by the player's answerKey from data.checkId. */
  SC.CHECK_IDS = ['1', '2', '3'];
  /* The unit quiz (Q01) adds 10 scored items; the LMS score is the combined 13. */
  SC.QUIZ_TOTAL = 10;

  SC.esc = function (s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  };

  /* ---------------- pure scoring logic (node-testable) ---------------- */
  /* st shape: {u:"LD01-U02", s:0, first:{}, cur:{}, fs:null, ls:null, att:0, done:false} */
  SC.newState = function () {
    return { u: 'LD01-U02', s: 0, first: {}, cur: {}, fs: null, ls: null, att: 0, done: false,
             q: {}, qc: null, qd: false, qf: {}, qfc: null };
  };
  SC.score = {
    /* Submit one scored decision. First submission is preserved before feedback.
       correctKey = the answer key that earns the point. */
    submit: function (st, id, ans, correctKey) {
      st.cur[id] = ans;
      if (!Object.prototype.hasOwnProperty.call(st.first, id)) st.first[id] = ans;
      if (SC.score.allSubmitted(st)) {
        var t = SC.score.total(st);
        if (st.fs === null) st.fs = t;
        st.ls = t;
      }
      return ans === correctKey;
    },
    allSubmitted: function (st) {
      for (var i = 0; i < SC.CHECK_IDS.length; i++) {
        if (!Object.prototype.hasOwnProperty.call(st.cur, SC.CHECK_IDS[i])) return false;
      }
      return !!st.qd;
    },
    /* Submit the whole unit quiz at once. answers: {"0":idx| [idx,...], ...};
       key: array of correct answers in item order. First submission is preserved. */
    submitQuiz: function (st, answers, key) {
      var n = 0, i;
      for (i = 0; i < SC.QUIZ_TOTAL; i++) {
        if (SC.score.ansEq(answers[String(i)], key[i])) n++;
      }
      if (!st.qd) { st.qf = answers; st.qfc = n; }
      st.q = answers; st.qc = n; st.qd = true;
      if (SC.score.allSubmitted(st)) {
        var t = SC.score.total(st);
        if (st.fs === null) st.fs = t;
        st.ls = t;
      }
      return n;
    },
    ansEq: function (a, b) {
      if (a === undefined || a === null || b === undefined || b === null) return false;
      var na = ({}).toString.call(a) === '[object Array]' ? a.slice().sort().join(',') : String(a);
      var nb = ({}).toString.call(b) === '[object Array]' ? b.slice().sort().join(',') : String(b);
      return na === nb;
    },
    /* latest completed total 0-13 (3 checks + 10 quiz) */
    total: function (st) {
      var t = 0;
      for (var i = 0; i < SC.CHECK_IDS.length; i++) {
        var id = SC.CHECK_IDS[i];
        if (st.cur[id] && st.answerKey && st.cur[id] === st.answerKey[id]) t++;
      }
      return t + (st.qc || 0);
    },
    firstTotal: function (st) {
      var t = 0;
      for (var i = 0; i < SC.CHECK_IDS.length; i++) {
        var id = SC.CHECK_IDS[i];
        if (st.first[id] && st.answerKey && st.first[id] === st.answerKey[id]) t++;
      }
      return t + (st.qfc || 0);
    },
    /* Full retry clears ONLY the current attempt; first answers + first score retained. */
    retryAll: function (st) {
      st.cur = {};
      st.att = (st.att || 0) + 1;
      st.ls = null;
      return st;
    },
    /* Quiz retry clears the current quiz attempt; first quiz answers/score retained. */
    retryQuiz: function (st) {
      st.q = {}; st.qc = null; st.qd = false;
      st.ls = null;
      return st;
    },
    pack: function (st) {
      return JSON.stringify({ u: st.u, s: st.s, f: st.first, c: st.cur, fs: st.fs, ls: st.ls, a: st.att, d: st.done ? 1 : 0,
                              q: st.q, qc: st.qc, qd: st.qd ? 1 : 0, qf: st.qf, qfc: st.qfc });
    },
    unpack: function (str) {
      var st = SC.newState();
      if (!str) return st;
      try {
        var o = JSON.parse(str);
        if (o.u) st.u = o.u;
        if (typeof o.s === 'number') st.s = o.s;
        if (o.f) st.first = o.f;
        if (o.c) st.cur = o.c;
        if (o.fs !== undefined && o.fs !== null) st.fs = o.fs;
        if (o.ls !== undefined && o.ls !== null) st.ls = o.ls;
        if (o.a) st.att = o.a;
        st.done = !!o.d;
        if (o.q) st.q = o.q;
        if (typeof o.qc === 'number') st.qc = o.qc;
        st.qd = !!o.qd;
        if (o.qf) st.qf = o.qf;
        if (typeof o.qfc === 'number') st.qfc = o.qfc;
      } catch (e) { /* corrupt suspend data -> fresh state, never erase first answers silently */ }
      return st;
    }
  };

  /* ---------------- state bridge (player provides SAGACIA_STATE) ---------------- */
  SC._fallback = null;
  SC.state = function () {
    if (window.SAGACIA_STATE && window.SAGACIA_STATE.data) return window.SAGACIA_STATE;
    if (!SC._fallback) {
      var st = SC.newState();
      SC._fallback = {
        data: st,
        get: function (k) { return st[k]; },
        set: function (k, v) { st[k] = v; },
        save: function () {},
        submitCheck: function (id, ans, key) { return SC.score.submit(st, id, ans, key); },
        submitQuiz: function (answers) { return SC.score.submitQuiz(st, answers, st.quizKey || []); },
        retryQuiz: function () { return SC.score.retryQuiz(st); },
        retryAll: function () { return SC.score.retryAll(st); },
        scores: function () { return { first: st.fs === null ? SC.score.firstTotal(st) : st.fs, latest: st.ls === null ? SC.score.total(st) : st.ls, firstRaw: st.fs, latestRaw: st.ls, max: SC.CHECK_IDS.length + SC.QUIZ_TOTAL }; },
        allSubmitted: function () { return SC.score.allSubmitted(st); },
        completeUnit: function () { st.done = true; },
        isDone: function () { return !!st.done; },
        resp: function (k, v) { if (v === undefined) return st.cur['r_' + k]; st.cur['r_' + k] = v; }
      };
    }
    return SC._fallback;
  };

  SC.goToScreen = function (n) {
    if (typeof window.goTo === 'function') window.goTo(n - 1);
  };

  /* ---------------- shared CSS (injected once per document) ---------------- */
  var CORE_CSS = [
    '.kw-root{width:100%;height:100%;display:flex;flex-direction:column;background:#F7F9FC;color:#17222E;',
    'font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;}',
    '.kw-root *,.kw-root *::before,.kw-root *::after{box-sizing:border-box;}',
    '.kw-head{flex:0 0 auto;padding:14px 28px 10px;background:#fff;border-bottom:1px solid rgba(23,34,46,.08);}',
    '.kw-tag{display:inline-block;padding:3px 10px;border-radius:99px;background:#E8F1F9;color:#11406E;',
    'font-size:10.5px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;}',
    '.kw-title{margin-top:6px;font-size:22px;font-weight:800;letter-spacing:-.3px;line-height:1.2;}',
    '.kw-lead{margin-top:2px;font-size:12px;color:#6B7280;font-weight:600;}',
    '.kw-pane{flex:1 1 auto;min-height:0;overflow-y:auto;padding:14px 28px 20px;display:flex;flex-direction:column;gap:12px;}',
    '.kw-cols{display:flex;gap:16px;align-items:flex-start;}',
    '.kw-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:10px;}',
    '.kw-copy{background:#fff;border:1px solid rgba(23,34,46,.08);border-radius:12px;padding:12px 16px;',
    'font-size:15px;line-height:1.55;box-shadow:0 1px 2px rgba(23,34,46,.05);}',
    '.kw-copy .q{font-weight:750;}',
    '.kw-note{font-size:12px;line-height:1.5;color:#4B5563;background:#F3F4F6;border:1px solid rgba(23,34,46,.07);',
    'border-radius:10px;padding:9px 13px;}',
    '.kw-ctx{display:flex;flex-direction:column;gap:8px;}',
    '.kw-ctx-title{font-size:10.5px;font-weight:800;letter-spacing:1.4px;text-transform:uppercase;color:#6B7280;}',
    /* price labels / books */
    '.kw-prices{display:flex;gap:10px;flex-wrap:wrap;}',
    '.kw-price-card{flex:1 1 150px;min-width:140px;background:#fff;border:2px solid #17222E;border-radius:10px;',
    'padding:10px 12px;text-align:center;}',
    '.kw-price-shop{font-size:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#11406E;}',
    '.kw-price-qty{font-size:13px;color:#33414F;margin-top:2px;}',
    '.kw-price-val{font-size:20px;font-weight:800;margin-top:4px;}',
    '.kw-books{display:flex;gap:10px;flex-wrap:wrap;}',
    '.kw-book{flex:1 1 200px;min-width:180px;background:#FFFFFF;border:1px solid #D3DCE6;border-radius:10px;padding:10px 12px;position:relative;}',
    '.kw-book-label{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#6B7280;}',
    '.kw-book-row{font-size:14px;line-height:1.7;font-family:Georgia,"Times New Roman",serif;}',
    '.kw-tick{position:absolute;top:8px;right:10px;font-size:18px;font-weight:800;color:#2E7D32;}',
    /* passage */
    '.kw-passage{background:#FFFFFF;border:1px solid #D3DCE6;border-left:4px solid #11406E;border-radius:10px;',
    'padding:12px 16px;font-family:Georgia,"Times New Roman",serif;font-size:16px;line-height:1.6;}',
    /* rainfall table */
    '.kw-table{border-collapse:collapse;background:#fff;border:1px solid #D3DCE6;border-radius:10px;overflow:hidden;}',
    '.kw-table th,.kw-table td{border:1px solid #D3DCE6;padding:8px 18px;font-size:14px;text-align:left;}',
    '.kw-table th{background:#F3F4F6;font-weight:800;}',
    /* bench alt panel */
    '.kw-bench{background:#fff;border:1px solid #D3DCE6;border-radius:10px;padding:12px 14px;display:flex;gap:12px;align-items:center;}',
    '.kw-bench-icon{width:44px;height:44px;flex:0 0 44px;border-radius:10px;background:#E8F1F9;display:flex;align-items:center;justify-content:center;font-size:22px;}',
    '.kw-bench-text{font-size:13.5px;line-height:1.5;color:#33414F;}',
    /* side-by-side scripts */
    '.kw-scripts{display:flex;gap:12px;align-items:stretch;}',
    '.kw-script{flex:1 1 0;min-width:0;background:#fff;border:1px solid #D3DCE6;border-radius:12px;padding:10px 14px;}',
    '.kw-script-label{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;',
    'color:#fff;background:#11406E;border-radius:99px;padding:3px 10px;margin-bottom:6px;}',
    '.kw-script-text{font-size:14.5px;line-height:1.55;font-family:Georgia,"Times New Roman",serif;}',
    /* options */
    '.kw-opt{display:flex;align-items:center;gap:12px;min-height:44px;width:100%;text-align:left;',
    'background:#fff;border:1.5px solid #D3DCE6;border-radius:12px;padding:10px 14px;cursor:pointer;',
    'font-size:14px;font-weight:550;color:#33414F;line-height:1.45;font-family:inherit;}',
    '.kw-opt:hover{border-color:#9CA3AF;}',
    '.kw-opt .k{flex:0 0 28px;width:28px;height:28px;border-radius:50%;border:1.5px solid #9CA3AF;display:flex;',
    'align-items:center;justify-content:center;font-size:12.5px;font-weight:800;color:#4B5563;}',
    '.kw-opt.sel{border-color:#195D9C;background:#E8F1F9;color:#17222E;}',
    '.kw-opt.sel .k{background:#195D9C;border-color:#195D9C;color:#fff;}',
    '.kw-opt.right{border-color:#2E7D32;background:#E6F2E7;}',
    '.kw-opt.right .k{background:#2E7D32;border-color:#2E7D32;color:#fff;}',
    '.kw-opt.wrong{border-color:#C62828;background:#FBEAEA;}',
    '.kw-opt.wrong .k{background:#C62828;border-color:#C62828;color:#fff;}',
    '.kw-verdict{font-size:11px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;margin-left:auto;flex:0 0 auto;}',
    /* buttons */
    '.kw-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:0 22px;',
    'border:none;border-radius:99px;cursor:pointer;font-size:14px;font-weight:700;font-family:inherit;',
    'background:#17222E;color:#fff;}',
    '.kw-btn:hover{background:#000;}',
    '.kw-btn.sec{background:#fff;color:#17222E;box-shadow:inset 0 0 0 1.5px rgba(23,34,46,.2);}',
    '.kw-btn.sec:hover{background:#F3F4F6;}',
    '.kw-btn.gold{background:#195D9C;color:#fff;}',
    '.kw-btn.gold:hover{background:#11406E;}',
    '.kw-btn[disabled]{opacity:.38;pointer-events:none;}',
    '.kw-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;}',
    /* feedback */
    '.kw-fb{border-radius:12px;padding:11px 15px;font-size:13.5px;font-weight:600;line-height:1.55;}',
    '.kw-fb.ok{background:#E6F2E7;border:1px solid rgba(46,125,50,.25);color:#14572A;}',
    '.kw-fb.no{background:#FBEAEA;border:1px solid rgba(198,40,40,.22);color:#8F1D1D;}',
    '.kw-fb.info{background:#E8F1F9;border:1px solid rgba(25,93,156,.22);color:#123B5C;}',
    '.kw-msg{min-height:20px;font-size:13px;font-weight:700;color:#C62828;}',
    /* marking grid */
    '.kw-grid{width:100%;border-collapse:separate;border-spacing:0 8px;}',
    '.kw-grid th{font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;color:#6B7280;',
    'text-align:left;padding:2px 10px;}',
    '.kw-cellbtns{display:flex;gap:8px;}',
    '.kw-cellbtn{min-height:44px;min-width:110px;border-radius:10px;border:1.5px solid #D3DCE6;background:#fff;',
    'cursor:pointer;font-size:13.5px;font-weight:750;font-family:inherit;color:#33414F;display:inline-flex;',
    'align-items:center;justify-content:center;gap:7px;padding:0 12px;}',
    '.kw-cellbtn.sel{border-color:#195D9C;background:#E8F1F9;color:#17222E;}',
    '.kw-cellbtn.lock-ok{border-color:#2E7D32;background:#E6F2E7;color:#14572A;pointer-events:none;}',
    '.kw-cellbtn.lock-no{border-color:#C62828;background:#FBEAEA;color:#8F1D1D;}',
    '.kw-cellerr{font-size:12px;font-weight:650;color:#8F1D1D;margin-top:4px;line-height:1.4;}',
    '.kw-pupil-tag{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.8px;text-transform:uppercase;',
    'color:#fff;background:#11406E;border-radius:99px;padding:3px 10px;}',
    /* cards, chips, worksheet */
    '.kw-cards{display:flex;gap:12px;flex-wrap:wrap;}',
    '.kw-card{flex:1 1 220px;min-width:200px;background:#fff;border:1px solid rgba(23,34,46,.08);border-radius:14px;',
    'padding:14px 16px;box-shadow:0 1px 3px rgba(23,34,46,.06);border-top:3px solid #195D9C;}',
    '.kw-card-t{font-size:14px;font-weight:800;color:#11406E;}',
    '.kw-card-d{margin-top:5px;font-size:13px;line-height:1.55;color:#33414F;}',
    '.kw-chip{min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 20px;',
    'border-radius:99px;border:1.5px solid #D3DCE6;background:#fff;cursor:pointer;font-size:14px;font-weight:700;',
    'font-family:inherit;color:#33414F;margin:4px 6px 4px 0;}',
    '.kw-chip.on{border-color:#2E7D32;background:#E6F2E7;color:#14572A;}',
    '.kw-sentence{font-size:17px;line-height:1.9;font-family:Georgia,"Times New Roman",serif;background:#fff;',
    'border:1px solid rgba(23,34,46,.08);border-radius:12px;padding:12px 16px;}',
    '.kw-word{cursor:pointer;border-radius:6px;padding:1px 3px;}',
    '.kw-word.hit{background:#E8F1F9;box-shadow:inset 0 0 0 1.5px #195D9C;}',
    '.kw-field{display:flex;flex-direction:column;gap:5px;}',
    '.kw-field label{font-size:12.5px;font-weight:750;color:#33414F;line-height:1.4;}',
    '.kw-field textarea{width:100%;border:1.5px solid #D3DCE6;border-radius:10px;padding:10px 12px;font-size:14px;',
    'line-height:1.5;font-family:inherit;color:#17222E;background:#fff;resize:vertical;}',
    '.kw-field textarea:focus{outline:2px solid #195D9C;border-color:#195D9C;}',
    '.kw-private{font-size:11.5px;font-weight:650;color:#6B7280;background:#F3F4F6;border-radius:8px;padding:6px 10px;}',
    '.kw-bubble{position:relative;background:#fff;border:1.5px solid #11406E;border-radius:14px;padding:12px 16px;',
    'font-size:14.5px;line-height:1.5;max-width:520px;}',
    '.kw-bubble::after{content:"";position:absolute;left:26px;bottom:-9px;width:14px;height:14px;background:#fff;',
    'border-right:1.5px solid #11406E;border-bottom:1.5px solid #11406E;transform:rotate(45deg);}',
    '.kw-calc{font-size:17px;font-weight:800;background:#E6F2E7;border:1px solid rgba(46,125,50,.25);color:#14572A;',
    'border-radius:10px;padding:9px 16px;display:inline-block;}',
    '.kw-score{font-size:15px;font-weight:800;background:#fff;border:1px solid rgba(23,34,46,.1);border-radius:12px;',
    'padding:10px 16px;}',
    '.kw-status{display:flex;gap:12px;flex-wrap:wrap;}',
    '.kw-status-card{flex:1 1 240px;min-width:220px;border-radius:12px;padding:12px 16px;font-size:13px;line-height:1.5;}',
    '.kw-status-card.digital{background:#E6F2E7;border:1px solid rgba(46,125,50,.3);color:#14572A;}',
    '.kw-status-card.prof{background:#E8F1F9;border:1px solid rgba(17,64,110,.3);color:#7A4A08;}',
    '.kw-status-t{font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px;opacity:.8;}',
    /* mobile (wg-m): fluid, stacked, labels preserved */
    '.wg-m .kw-root{height:auto;}',
    '.wg-m .kw-pane{overflow:visible;padding:12px 14px 18px;}',
    '.wg-m .kw-head{padding:12px 14px 8px;}',
    '.wg-m .kw-cols{flex-direction:column;}',
    '.wg-m .kw-scripts{flex-direction:column;}',
    '.wg-m .kw-script{width:100%;}',
    '.wg-m .kw-title{font-size:19px;}',
    '.wg-m .kw-btn,.wg-m .kw-opt,.wg-m .kw-cellbtn,.wg-m .kw-chip{min-height:44px;}',
    '.wg-m .kw-cellbtns{flex-wrap:wrap;}',
    /* desktop compaction (kw-compact): engines add this on dense screens so the
       1280x720 pane never scrolls. Tap targets stay >=44px; only padding,
       gaps and type sizes shrink. Never added under .wg-m (fluid mode). */
    '.kw-compact .kw-pane{padding:10px 22px 12px;gap:7px;}',
    '.kw-compact .kw-copy{padding:8px 12px;font-size:13px;line-height:1.4;}',
    '.kw-compact .kw-note{font-size:11px;line-height:1.35;padding:5px 9px;}',
    '.kw-compact .kw-private{font-size:10.5px;line-height:1.35;padding:4px 8px;}',
    '.kw-compact .kw-score{font-size:13px;padding:6px 12px;}',
    '.kw-compact .kw-cards{gap:8px;}',
    '.kw-compact .kw-card{padding:9px 11px;border-radius:10px;}',
    '.kw-compact .kw-card-t{font-size:12.5px;}',
    '.kw-compact .kw-card-d{font-size:11.5px;line-height:1.4;margin-top:3px;}',
    '.kw-compact .kw-table th,.kw-compact .kw-table td{padding:4px 10px;font-size:12px;}',
    '.kw-compact .kw-ctx{gap:5px;}',
    '.kw-compact .kw-col{gap:6px;}',
    '.kw-compact .kw-field{gap:3px;}',
    '.kw-compact .kw-field label{font-size:11.5px;}',
    '.kw-compact .kw-field textarea{padding:5px 8px;font-size:12.5px;line-height:1.3;}',
    '.kw-compact .kw-cellbtns{gap:6px;}',
    '.kw-compact .kw-cellbtn{min-width:88px;padding:0 8px;font-size:12.5px;}',
    '.kw-compact .kw-btn{padding:0 14px;font-size:12.5px;}',
    '.kw-compact .kw-msg{min-height:14px;font-size:12px;}',
    '.kw-compact .kw-status-card{padding:8px 11px;font-size:12px;line-height:1.4;}',
    /* ---- CLIENT EVALUATION FIX (2026-11-22) ------------------------------------
       The block above was tuned so the 1280x720 pane NEVER scrolls. That holds at
       exactly one viewport. At 1024 wide the marking grid overflowed its column and
       was clipped (buttons measured at x=1057 in a 1024 viewport, unreachable, while
       the pane still reported scrollHeight == clientHeight so it could not scroll to
       them). Under .wg-m the last options landed under the player's fixed bottom bar
       and taps hit Next/Previous instead of the answer. Both are layout-contract
       failures, not content failures: every control must be reachable at every size. */
    '.kw-root{min-width:0;}',
    '.kw-cols{min-width:0;}',
    '.kw-col{min-width:0;max-width:100%;}',
    '.kw-pane{overflow:auto;}',
    '.kw-grid{width:100%;table-layout:fixed;}',
    '.kw-grid td,.kw-grid th{min-width:0;overflow-wrap:anywhere;}',
    '.kw-cellbtns{flex-wrap:wrap;}',
    '.kw-cellbtn{min-width:0;flex:1 1 84px;}',
    '.kw-compact .kw-cellbtn{min-width:0;flex:1 1 76px;}',
    '.wg-m .kw-pane{padding-bottom:150px;}',
    '.wg-m .kw-grid{display:block;overflow-x:auto;}',
    '.wg-m .kw-cellbtn{flex:1 1 44%;}'
  ].join('\n');

  SC.injectCss = function () {
    if (document.getElementById('kw-core-css')) return;
    var st = document.createElement('style');
    st.id = 'kw-core-css';
    st.appendChild(document.createTextNode(CORE_CSS));
    document.head.appendChild(st);
  };

  /* ---------------- context renderers (asset register) ---------------- */
  SC.ctxHtml = function (c) {
    if (!c) return '';
    var h = '', i;
    if (c.title || c.asset) {
      h += '<div class="kw-ctx-title">' + SC.esc(c.title || ('Asset ' + c.asset)) + '</div>';
    }
    if (c.kind === 'prices') {
      h += '<div class="kw-prices">';
      for (i = 0; i < c.items.length; i++) {
        h += '<div class="kw-price-card"><div class="kw-price-shop">' + SC.esc(c.items[i].name) + '</div>' +
          '<div class="kw-price-qty">' + SC.esc(c.items[i].qty) + '</div>' +
          '<div class="kw-price-val">' + SC.esc(c.items[i].price) + '</div></div>';
      }
      h += '</div>';
    } else if (c.kind === 'books') {
      h += '<div class="kw-books">';
      for (i = 0; i < c.books.length; i++) {
        var b = c.books[i];
        h += '<div class="kw-book"><div class="kw-book-label">' + SC.esc(b.label) + '</div>';
        if (b.tick) h += '<div class="kw-tick" aria-label="Tick in the margin">&#10003;</div>';
        for (var j = 0; j < b.rows.length; j++) h += '<div class="kw-book-row">' + SC.esc(b.rows[j]) + '</div>';
        h += '</div>';
      }
      h += '</div>';
      if (c.note) h += '<div class="kw-note">' + SC.esc(c.note) + '</div>';
    } else if (c.kind === 'passage') {
      h += '<div class="kw-passage">' + SC.esc(c.text) + '</div>';
      if (c.note) h += '<div class="kw-note">' + SC.esc(c.note) + '</div>';
    } else if (c.kind === 'rainfall') {
      h += '<table class="kw-table"><thead><tr>';
      for (i = 0; i < c.header.length; i++) h += '<th scope="col">' + SC.esc(c.header[i]) + '</th>';
      h += '</tr></thead><tbody>';
      for (i = 0; i < c.rows.length; i++) {
        h += '<tr><th scope="row">' + SC.esc(c.rows[i][0]) + '</th><td>' + SC.esc(c.rows[i][1]) + '</td></tr>';
      }
      h += '</tbody></table>';
      if (c.note) h += '<div class="kw-note">' + SC.esc(c.note) + '</div>';
    } else if (c.kind === 'bench') {
      h += '<div class="kw-bench"><div class="kw-bench-icon" aria-hidden="true">&#9003;</div>' +
        '<div class="kw-bench-text">' + SC.esc(c.alt) + (c.note ? '<br><em>' + SC.esc(c.note) + '</em>' : '') + '</div></div>';
    }
    return '<div class="kw-ctx">' + h + '</div>';
  };

  SC.ctxListHtml = function (ctxArr) {
    if (!ctxArr || !ctxArr.length) return '';
    var h = '';
    for (var i = 0; i < ctxArr.length; i++) h += SC.ctxHtml(ctxArr[i]);
    return h;
  };

  /* side-by-side scripts / panels; on narrow displays they stack but each
     keeps its pupil label attached (intake rule). */
  SC.scriptsHtml = function (pairs) {
    if (!pairs || !pairs.length) return '';
    var h = '<div class="kw-scripts">';
    for (var i = 0; i < pairs.length; i++) {
      h += '<div class="kw-script"><span class="kw-script-label">' + SC.esc(pairs[i].label) + '</span>' +
        '<div class="kw-script-text">' + SC.esc(pairs[i].text) + '</div></div>';
    }
    return h + '</div>';
  };

  SC.panelsHtml = function (panels) {
    if (!panels || !panels.length) return '';
    var h = '<div class="kw-scripts">';
    for (var i = 0; i < panels.length; i++) {
      h += '<div class="kw-script"><span class="kw-script-label">' + SC.esc(panels[i].label) + '</span>' +
        '<div class="kw-script-text" style="font-family:inherit">' + SC.esc(panels[i].text) + '</div></div>';
    }
    return h + '</div>';
  };

  /* ---------------- standard frame ---------------- */
  /* Returns {root, pane}. Engine appends its body into pane. */
  SC.frame = function (inner, s, opts) {
    opts = opts || {};
    SC.injectCss();
    inner.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'kw-root';
    var head = document.createElement('div');
    head.className = 'kw-head';
    head.innerHTML = '<span class="kw-tag">' + SC.esc(s.lead || s.sec || 'LD01-U02') + '</span>' +
      '<div class="kw-title">' + SC.esc(s.title || '') + '</div>' +
      (opts.subtitle ? '<div class="kw-lead">' + SC.esc(opts.subtitle) + '</div>' : '');
    var pane = document.createElement('div');
    pane.className = 'kw-pane';
    root.appendChild(head);
    root.appendChild(pane);
    inner.appendChild(root);
    return { root: root, pane: pane };
  };

  SC.copyHtml = function (s) {
    if (!s.copy) return '';
    return '<div class="kw-copy">' + SC.esc(s.copy) + '</div>';
  };

  SC.div = function (cls, html) {
    var d = document.createElement('div');
    if (cls) d.className = cls;
    if (html !== undefined && html !== null) d.innerHTML = html;
    return d;
  };

  SC.btn = function (label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'kw-btn' + (cls ? ' ' + cls : '');
    b.textContent = label;
    if (fn) b.addEventListener('click', fn);
    return b;
  };

  /* ==================================================================
     CINE layer — KEYWAY cinematic design-system tokens (ADDITIVE, opt-in).
     Untouched screens never reference .cine-* classes; upgraded screens
     opt in via s.data.cine (reveal / choice engines) or the demo-world
     engine. KEYWAY palette: navy #0E2A47, blue #195D9C, cool white #F7F9FC.
     Rollout pattern: inject SC.injectCine() once per upgraded widget.
     ================================================================== */
  var CINE_CSS = [
    '.cine-hero{position:relative;border-radius:18px;overflow:hidden;min-height:150px;background:#0E2A47;',
    'box-shadow:0 18px 40px rgba(8,28,49,.28);margin-bottom:10px}',
    '.cine-hero .cine-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.cine-scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,28,49,.08) 0%,',
    'rgba(8,28,49,.04) 34%,rgba(8,28,49,.60) 76%,rgba(8,28,49,.88) 100%)}',
    '.cine-herobody{position:relative;z-index:2;padding:12px 16px 11px;display:flex;flex-direction:column;',
    'gap:6px;justify-content:flex-end;min-height:150px}',
    '.cine-badge{align-self:flex-start;background:#195D9C;color:#fff;font-size:11px;font-weight:800;',
    'letter-spacing:1.2px;text-transform:uppercase;border-radius:99px;padding:5px 12px;',
    'box-shadow:0 6px 16px rgba(0,0,0,.35)}',
    '.cine-title{color:#F7F9FC;font-size:25px;line-height:1.15;font-weight:800;margin:0;',
    'text-shadow:0 2px 10px rgba(0,0,0,.55)}',
    '.cine-sub{color:#DCE7F2;font-size:13.5px;line-height:1.5;max-width:78ch;text-shadow:0 1px 6px rgba(0,0,0,.6)}',
    '.cine-chips{display:flex;gap:8px;flex-wrap:wrap}',
    '.cine-chip{background:rgba(247,249,252,.94);color:#11406E;border:1px solid rgba(14,42,71,.35);',
    'font-size:12px;font-weight:750;border-radius:99px;padding:6px 12px}',
    '.cine-card{background:#F7F9FC;border:1px solid rgba(14,42,71,.16);border-radius:18px;',
    'padding:14px 16px;box-shadow:0 10px 26px rgba(8,28,49,.14)}',
    '.cine-warm{background:linear-gradient(180deg,#F7F9FC,#EDF2F8)}',
    '.cine-card .kw-copy .q{color:#11406E}',
    '.cine-card .kw-fb.ok{background:#E8F1F9;border:1px solid rgba(25,93,156,.5);color:#7A4A08}',
    '.cine-card .kw-fb.no{background:#FBEAEA;border:1px solid rgba(14,42,71,.4);color:#11406E}',
    '.cine-card .kw-fb.info{background:#FFFFFF;border:1px solid rgba(14,42,71,.25);color:#17222E}',
    '.cine-card .kw-ctx,.cine-card .kw-note{background:#FFFFFF;border-color:rgba(14,42,71,.22)}',
    '.cine-opt.kw-opt{background:#FFFFFF;border:1.5px solid rgba(14,42,71,.28);border-radius:14px;',
    'color:#17222E;box-shadow:0 4px 12px rgba(8,28,49,.08)}',
    '.cine-opt.kw-opt .k{background:#11406E;color:#F7F9FC;border-radius:10px}',
    '.cine-opt.kw-opt.sel{border-color:#195D9C;background:#E8F1F9;box-shadow:0 0 0 3px rgba(25,93,156,.25)}',
    '.cine-opt.kw-opt.right{border-color:#2E7D32;background:#E6F2E7}',
    '.cine-opt.kw-opt.wrong{border-color:#11406E;background:#FBEAEA}',
    '.wg-m .cine-hero{min-height:150px}.wg-m .cine-herobody{min-height:150px}',
    '.wg-m .cine-title{font-size:19px}',
    '.cine-card video{max-height:168px !important}'
  ].join('\n');

  SC.injectCine = function () {
    if (!document.getElementById('kw-cine-css')) {
      var el = document.createElement('style');
      el.id = 'kw-cine-css';
      el.appendChild(document.createTextNode(CINE_CSS));
      document.head.appendChild(el);
    }
  };

  /* Full-bleed theatrical scene card: cover plate + scrim + badge + title + chips */
  SC.cineHero = function (o) {
    o = o || {};
    var h = SC.div('cine-hero');
    if (o.src) {
      var img = document.createElement('img');
      img.className = 'cine-img';
      img.src = o.src;
      img.alt = '';
      h.appendChild(img);
    }
    h.appendChild(SC.div('cine-scrim'));
    var body = SC.div('cine-herobody');
    if (o.badge) body.appendChild(SC.div('cine-badge', SC.esc(o.badge)));
    if (o.title) {
      var t = document.createElement('h2');
      t.className = 'cine-title';
      t.textContent = o.title;
      body.appendChild(t);
    }
    if (o.sub) body.appendChild(SC.div('cine-sub', SC.esc(o.sub)));
    if (o.chips && o.chips.length) {
      var cw = SC.div('cine-chips');
      o.chips.forEach(function (c) { cw.appendChild(SC.div('cine-chip', SC.esc(c))); });
      body.appendChild(cw);
    }
    h.appendChild(body);
    return h;
  };

  window.SAGACIA_CORE = SC;
})();
