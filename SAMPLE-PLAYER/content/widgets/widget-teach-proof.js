/**
 * widget-teach-proof.js — LD01-U02 teaching-proof engine (6 screens), KEYWAY adaptation of the gold chassis.
 * Screens are sub-divided so that each one teaches ONE idea (owner 2026-11-24), and
 * every concept, criterion line and piece of assessment grammar carries a visible
 * plain-words gloss — the learner never has to work out what a screen means.
 * Modes (s.data.kind):
 *   "case-story"  S02a — cinematic case introduction: her outcome and her task, glossed.
 *   "case-prices" S02b — the two labels, and the gap between task and outcome.
 *   "watch"       S04a — mentor video (click-to-play, poster, captions) + the idea glossed.
 *   "moves"       S04b — tap-to-advance replay of the mentor's four moves, one coach note each.
 *   "model"       S10  — the mentor's model judgement (rev-3 restyle: record card,
 *                  three-row mark card, one plain-words popover).
 *   "judge"       S11 S12a S12b S15 S16 S19 S23 S25 S36 — the learner's ONE judgement;
 *                  one template: record card, criterion card with two word+meaning
 *                  choice cells, consequence feedback, coach on the miss.
 *   "resources"   S38b — your resource pack: five designed download buttons (<a download>).
 * ES5 vanilla JS; offline file:// safe (no fetch/storage/external imports);
 * tap-only, widget controls >=64px; bold-content rule (body >=20px, headings
 * >=34px on the 1280x720 logical canvas). Engines self-define their tokens.
 * (c) SAGACIA CATALYST CONSULTING / KEYWAY TRAINING CONSULT LTD
 */
(function () {
  'use strict';
  var SC = window.SAGACIA_CORE;

  /* Media prefix: the widget file may be loaded from the build root
     ("content/widgets/...") or from the proof sub-player ("../content/widgets/...").
     Derive the prefix from our own <script src> so hardcoded media paths resolve
     in BOTH players (a wrong prefix would 404 and read as a broken image). */
  var PREFIX = (function () {
    var ss = document.getElementsByTagName('script');
    for (var i = ss.length - 1; i >= 0; i--) {
      var src = ss[i].getAttribute('src') || '';
      if (src.indexOf('widget-teach-proof.js') >= 0) {
        return src.replace(/widgets\/widget-teach-proof\.js.*$/, '');
      }
    }
    return '';
  })();
  var MENTOR_IMG = PREFIX + 'plates/CINE_MENTOR_adaeze.jpg';

  var TP_CSS = [
    '.tp-root{width:100%;height:100%;display:flex;flex-direction:column;gap:9px;',
    'padding:14px 26px 16px;background:linear-gradient(180deg,#F7F9FC,#EDF2F8);',
    'color:#17222E;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;',
    'overflow:auto;min-width:0}',
    '.tp-root *,.tp-root *::before,.tp-root *::after{box-sizing:border-box}',
    '.tp-head{flex:0 0 auto}',
    '.tp-tag{display:inline-block;padding:4px 12px;border-radius:99px;background:#0E2A47;color:#E8F1F9;',
    'font-size:13px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase}',
    '.tp-title{font-size:36px;font-weight:800;line-height:1.08;color:#11406E;margin:6px 0 0;letter-spacing:-.4px}',
    '.tp-copy{font-size:20px;line-height:1.42;margin:6px 0 0;color:#17222E;font-weight:700;max-width:92ch}',
    /* ONE intent per screen (owner 2026-11-24): a single instruction bar so the
       learner never has to work out what the screen wants from them. */
    '.tp-intent{flex:0 0 auto;display:flex;gap:12px;align-items:center;background:#0E2A47;color:#F7F9FC;',
    'border-radius:12px;padding:9px 15px;font-size:20px;font-weight:800;line-height:1.26;',
    'box-shadow:0 6px 16px rgba(8,28,49,.18)}',
    '.tp-intent .k{flex:0 0 auto;font-size:12px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;',
    'color:#F2B33D;background:rgba(0,0,0,.26);border-radius:99px;padding:7px 12px}',
    '.tp-link{background:none;border:none;color:#11406E;font-size:16px;font-weight:800;text-decoration:underline;',
    'padding:11px 2px;min-height:44px;cursor:pointer;font-family:inherit;text-align:left}',
    '.tp-cols{flex:1 1 auto;min-height:0;display:flex;gap:16px;align-items:stretch}',
    '.tp-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:10px}',
    '.tp-col.narrow{flex:0 0 46%}',
    /* .tight - a screen whose action row sits BELOW the columns must not let the
       columns absorb the vertical slack, or the row is pushed under the control deck. */
    '.tp-cols.tight{flex:0 0 auto}',
    '.tp-card{background:#FFFFFF;border:1px solid rgba(14,42,71,.22);border-radius:16px;',
    'padding:11px 15px;box-shadow:0 8px 22px rgba(8,28,49,.12)}',
    '.tp-lab{font-size:15px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:#195D9C}',
    '.tp-big{font-size:23px;font-weight:800;line-height:1.3;margin-top:5px;color:#17222E}',
    '.tp-quote{font-family:Georgia,"Times New Roman",serif;font-size:27px;font-weight:700;margin-top:4px;color:#11406E}',
    '.tp-casegrid{display:flex;gap:14px}',
    '.tp-casegrid .tp-card{flex:1 1 0;min-width:0}',
    '.tp-prices{display:flex;gap:14px}',
    '.tp-price{flex:1 1 0;min-width:0;background:#fff;border:2.5px solid #17222E;border-radius:14px;',
    'padding:7px 13px 9px;text-align:center;box-shadow:0 6px 16px rgba(8,28,49,.14)}',
    '.tp-price-shop{font-size:16px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;color:#11406E}',
    '.tp-price-qty{font-size:18px;margin-top:3px;font-weight:750;color:#17222E}',
    '.tp-price-val{font-size:34px;font-weight:800;margin-top:2px;line-height:1.1;color:#17222E}',
    '.tp-promise{text-align:left;padding:10px 16px 12px}',
    '.tp-price-lab{font-size:12.5px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:#195D9C;margin-top:8px}',
    '.tp-price-said{font-family:Georgia,"Times New Roman",serif;font-size:20px;font-weight:700;line-height:1.3;color:#11406E;margin-top:3px}',
    '.tp-price-hap{font-size:18px;font-weight:750;line-height:1.32;color:#17222E;margin-top:3px}',
    '.tp-coach{display:flex;gap:12px;align-items:flex-start;background:linear-gradient(180deg,#F7F9FC,#E8F1F9);',
    'border:1.5px solid #195D9C;border-radius:16px;padding:11px 14px;box-shadow:0 8px 20px rgba(8,28,49,.10)}',
    '.tp-coach-av{flex:0 0 52px;width:52px;height:52px;border-radius:50%;background:#0E2A47;color:#E8F1F9;',
    'display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;',
    'overflow:hidden;box-shadow:0 0 0 2.5px #F2B33D}',
    '.tp-coach-av img{width:100%;height:100%;object-fit:cover;display:block}',
    '.tp-coach-name{font-size:15px;font-weight:900;letter-spacing:.7px;text-transform:uppercase;color:#195D9C}',
    '.tp-coach-text{font-size:19px;line-height:1.38;margin-top:4px;font-weight:700;color:#17222E}',
    '.tp-btn{min-height:64px;padding:0 28px;border:none;border-radius:99px;background:#0E2A47;color:#F7F9FC;',
    'font-size:20px;font-weight:800;cursor:pointer;font-family:inherit;letter-spacing:.2px}',
    '.tp-btn.gold{background:#195D9C;color:#fff}',
    '.tp-btn.sec{background:#fff;color:#11406E;box-shadow:inset 0 0 0 2px rgba(14,42,71,.4)}',
    '.tp-btn[disabled]{opacity:.4;pointer-events:none}',
    '.tp-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}',
    '.tp-note{font-size:17px;font-weight:700;color:#17222E;background:#FFFFFF;border:1.5px solid rgba(14,42,71,.42);',
    'border-radius:10px;padding:8px 12px}',
    /* hero overrides — bold-content rule */
    '.tp-hero{min-height:206px;margin-bottom:0}',
    '.tp-hero .cine-herobody{min-height:206px;gap:8px;padding:14px 20px 13px}',
    '.tp-hero .cine-badge{font-size:13px;padding:6px 14px}',
    '.tp-hero .cine-title{font-size:40px}',
    /* T01 — authoring-tool cover (owner round 6: "feel like iSpring or Rise"): the plate
       fills the WHOLE stage edge-to-edge; type, journey and the single Start sit over a
       scrim inside the ~590px visible band. No parchment, no inset card. */
    '.tp-coverroot{padding:0;gap:0;background:none;overflow:hidden;position:relative}',
    '.tp-coverfull{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;display:block}',
    '.tp-coverfull-scrim{position:absolute;left:0;top:0;width:100%;height:100%;',
    'background:linear-gradient(90deg,rgba(8,28,49,.90) 0%,rgba(8,28,49,.72) 40%,rgba(8,28,49,.18) 72%,rgba(8,28,49,.04) 100%),',
    'linear-gradient(180deg,rgba(8,28,49,.28) 0%,rgba(8,28,49,0) 30%,rgba(8,28,49,.62) 78%,rgba(8,28,49,.86) 100%)}',
    '.tp-coverui{position:relative;height:588px;padding:24px 34px 16px;display:flex;flex-direction:column;gap:8px}',
    '.tp-cover-badge{align-self:flex-start;font-size:13px;font-weight:900;letter-spacing:2px;text-transform:uppercase;',
    'color:#E8F1F9;background:rgba(14,42,71,.92);border-radius:99px;padding:7px 16px}',
    '.tp-cover-title{font-size:58px;font-weight:800;line-height:1.04;color:#FFFFFF;letter-spacing:-.8px;',
    'text-shadow:0 3px 16px rgba(0,0,0,.85);margin:0;max-width:calc(100% - 190px)}',
    '.tp-cover-sub{font-size:22px;line-height:1.3;font-weight:750;color:#F7F9FC;text-shadow:0 2px 10px rgba(0,0,0,.9)}',
    '.tp-cover-promise{font-size:17px;line-height:1.45;font-weight:700;color:#DCE7F2;max-width:64ch;text-shadow:0 1px 8px rgba(0,0,0,.9)}',
    '.tp-cover-gloss{font-size:14.5px;line-height:1.4;font-weight:700;color:#DCE7F2;max-width:78ch;text-shadow:0 1px 6px rgba(0,0,0,.9)}',
    '.tp-cover-spacer{flex:1 1 auto;min-height:8px}',
    '.tp-coverui .tp-phase{background:rgba(8,28,49,.55);border:1px solid rgba(247,249,252,.28);padding:9px 12px;gap:6px;',
    'flex-direction:column;align-items:flex-start}',
    '.tp-coverui .tp-phase .k{background:rgba(242,179,61,.92);color:#0E2A47;padding:3px 10px;font-size:11px}',
    '.tp-coverui .tp-phase .n{color:#F7F9FC;font-size:14px;line-height:1.3}',
    '.tp-cover-meta{font-size:12.5px;line-height:1.4;font-weight:750;color:#DCE7F2;text-shadow:0 1px 6px rgba(0,0,0,.9)}',
    '.tp-cover-meta b{color:#F2B33D}',
    '.tp-coverui .tp-intent{background:rgba(14,42,71,.85)}',
    '.tp-coverlogo{position:absolute;right:26px;top:22px;background:#FFFFFF;border-radius:16px;',
    'padding:10px 12px;box-shadow:0 6px 22px rgba(0,0,0,.45)}',
    '.tp-coverlogo img{display:block;height:132px;width:auto}',
    '.tp-titlefoot{flex:0 0 auto;display:flex;gap:12px;align-items:stretch}',
    '.tp-titlefoot .tp-intent{flex:1 1 auto}',
    '.tp-titlefoot .tp-btn{flex:0 0 auto;min-height:64px;padding:0 40px;font-size:22px}',
    /* W01 fill: the beat grid absorbs the leftover band; each card carries a beat
       numeral, bold head, body and a gloss pinned to the card foot (owner round 6). */
    '.tp-whyrows{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:10px}',
    '.tp-whyrows .tp-card{flex:1 1 0;min-height:0;padding:12px 18px;display:flex;flex-direction:row;align-items:center;gap:18px}',
    '.tp-whynum{font-size:44px;font-weight:900;color:rgba(14,42,71,.28);line-height:1;letter-spacing:-1px;flex:0 0 auto}',
    '.tp-whymid{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:4px}',
    '.tp-whyrows .tp-pchead{font-size:21px;line-height:1.2;margin-top:0}',
    '.tp-whyrows .tp-pctext{font-size:16.5px;line-height:1.42;margin-top:0}',
    '.tp-whyrows .tp-card .tp-gloss{flex:0 0 300px;margin-top:0;font-size:15px;line-height:1.35;padding:9px 12px}',
    '.tp-whynote{font-size:17px;padding:8px 14px}',
    /* case text over the plate: the core scrim is only .04-.60 and the sub is
       #DCE7F2, which the owner called low-contrast — darken the scrim, brighten ink. */
    '.tp-hero .cine-scrim{background:linear-gradient(180deg,rgba(8,28,49,.66) 0%,rgba(8,28,49,.80) 46%,',
    'rgba(8,28,49,.95) 100%)}',
    '.tp-hero .cine-title{color:#FFFFFF;text-shadow:0 2px 10px rgba(0,0,0,.85)}',
    '.tp-hero .cine-sub{font-size:21px;line-height:1.36;font-weight:750;color:#F7F9FC;max-width:60ch;',
    'text-shadow:0 2px 8px rgba(0,0,0,.9)}',
    '.tp-hero .cine-chip{font-size:14px;padding:7px 14px;font-weight:800;background:#F7F9FC;',
    'color:#11406E;border-color:rgba(14,42,71,.55)}',
    /* video card */
    '.tp-video{width:100%;max-height:264px;border-radius:14px;background:#000;display:block}',
    '.tp-vnote{font-size:16px;font-weight:750;color:#17222E;margin-top:8px}',
    '.tp-tr{font-size:16px;line-height:1.5;background:#FFFFFF;border:1px solid rgba(14,42,71,.2);',
    'border-radius:12px;padding:10px 12px;max-height:132px;overflow:auto;margin-top:8px;white-space:pre-line}',
    /* steps */
    '.tp-stephead{display:flex;align-items:center;gap:10px;font-size:17px;font-weight:900;color:#195D9C;',
    'letter-spacing:1.2px;text-transform:uppercase}',
    '.tp-dots{display:flex;gap:6px}',
    '.tp-dot{width:13px;height:13px;border-radius:50%;background:rgba(14,42,71,.22)}',
    '.tp-dot.on{background:#195D9C}',
    '.tp-step-t{font-size:26px;font-weight:800;color:#11406E;line-height:1.18}',
    '.tp-board{margin-top:8px;background:#0E2A47;color:#F7F9FC;border-radius:12px;padding:11px 15px;',
    'font-family:Georgia,"Times New Roman",serif;font-size:23px;line-height:1.34;',
    'box-shadow:inset 0 0 0 3px rgba(247,249,252,.18)}',
    '.tp-board .ln{display:block}',
    '.tp-board .ln.dim{opacity:.9}',
    /* marking */
    '.tp-script{font-family:Georgia,"Times New Roman",serif;font-size:22px;line-height:1.4;margin-top:6px;',
    'font-weight:700;color:#17222E}',
    '.tp-ptag{display:inline-block;font-size:14px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase;',
    'color:#fff;background:#0E2A47;border-radius:99px;padding:5px 14px}',
    '.tp-verdict{display:inline-block;font-size:18px;font-weight:800;border-radius:99px;padding:6px 18px;',
    'background:#2E7D32;color:#fff;letter-spacing:.6px}',
    '.tp-verdict.miss{background:#C62828}',
    '.tp-ev{font-family:Georgia,"Times New Roman",serif;font-size:22px;color:#11406E;font-weight:700;margin-top:6px}',
    '.tp-cellbtns{display:flex;gap:12px;flex-wrap:wrap}',
    '.tp-cellbtn{min-height:64px;min-width:150px;flex:1 1 150px;font-size:22px;font-weight:800;border-radius:14px;',
    'border:2px solid rgba(14,42,71,.35);background:#fff;cursor:pointer;font-family:inherit;color:#17222E}',
    '.tp-cellbtn.sel{border-color:#195D9C;background:#E8F1F9;box-shadow:0 0 0 3px rgba(25,93,156,.25)}',
    '.tp-cellbtn.lock{border-color:#2E7D32;background:#E6F2E7;color:#14572A;pointer-events:none}',
    '.tp-cell{flex:1 1 150px;display:flex;flex-direction:column;gap:4px}',
    '.tp-cell .tp-cellbtn{flex:0 0 auto;width:100%}',
    '.tp-cellcap{font-size:14px;font-weight:800;color:#4A5A6A;text-align:center;line-height:1.25}',
    '.tp-stem{font-size:18px;font-weight:800;color:#17222E;margin:10px 0 6px;line-height:1.35}',
    '.tp-write{width:100%;min-height:96px;font:16px/1.5 inherit;padding:10px;border:2px solid #C7D3E0;border-radius:10px;background:#FFFFFF;color:#17222E}',
    '.tp-table{width:100%;border-collapse:collapse;margin:8px 0}',
    '.tp-table th,.tp-table td{border:2px solid #C7D3E0;padding:8px 12px;font-size:18px;font-weight:800;color:#17222E}',
    '.tp-table th{background:#E8F1F9}',
    '.tp-saved{font-size:16px;font-weight:700;color:#17222E;background:#FFFFFF;border:2px solid #C7D3E0;border-radius:10px;padding:10px;margin-top:8px}',
    '.tp-vmean{font-size:16px;font-weight:800;color:#17222E;margin-left:8px}',
    '.tp-fb{border-radius:14px;padding:12px 16px;font-size:20px;line-height:1.42;font-weight:650}',
    '.tp-fb.ok{background:#E6F2E7;border:1.5px solid rgba(46,125,50,.5);color:#14572A}',
    '.tp-fb.no{background:#FBEAEA;border:1.5px solid rgba(14,42,71,.45);color:#11406E}',
    '.tp-msg{min-height:0;font-size:17px;font-weight:700;color:#8F1D1D}',
    /* explanatory gloss (owner 2026-11-24): nothing ships un-explained. One visible
       plain-words line per concept / criterion / grammar element; the fuller
       explanation is carried by the narration and the transcript. */
    '.tp-gloss{font-size:18px;line-height:1.36;font-weight:700;color:#17222E;background:#E8F1F9;',
    'border-left:5px solid #195D9C;border-radius:0 12px 12px 0;padding:9px 14px;margin-top:8px}',
    '.tp-gloss .gk{display:block;font-size:12px;font-weight:900;letter-spacing:1.4px;',
    'text-transform:uppercase;color:#195D9C;margin-bottom:3px}',
    '.tp-hint{font-size:17px;font-weight:750;color:#11406E;line-height:1.34}',
    /* title screen: seven phase chips on ONE row so the journey fits the height budget */
    '.tp-titlegrid{flex-wrap:nowrap}',
    '.tp-titlegrid .tp-phase{flex:1 1 0;min-width:0;flex-direction:column;align-items:flex-start;gap:5px}',
    '.tp-phasegrid{display:flex;gap:8px;flex-wrap:wrap}',
    '.tp-phase{flex:1 1 22%;min-width:130px;background:#FFFFFF;border:1px solid rgba(14,42,71,.22);',
    'border-radius:12px;padding:7px 12px;display:flex;gap:9px;align-items:center}',
    '.tp-phase .k{flex:0 0 auto;font-size:12px;font-weight:900;color:#E8F1F9;background:#0E2A47;',
    'border-radius:99px;padding:4px 10px;letter-spacing:1px}',
    '.tp-phase .n{font-size:15px;font-weight:800;color:#17222E;line-height:1.25}',
    /* learning outcomes */
    '.tp-pchead{font-size:21px;font-weight:800;color:#11406E;margin-top:4px;line-height:1.2}',
    '.tp-pctext{font-size:17px;font-weight:700;color:#17222E;line-height:1.36;margin-top:4px}',
    /* full-screen film (owner 2026-12-15: "the video frame should be full screen").
       The video fills the WHOLE visible stage band edge-to-edge on black; title/tag
       become a thin overlay chip on a scrim; the intent line is a fading bottom
       overlay; the transcript is a collapsed-by-default toggle because the VTT
       already carries every word. Native controls stay (real fullscreen). */
    '.tp-filmroot{gap:0;padding:0;background:#000;position:relative;overflow:hidden}',
    '.tp-film{flex:1 1 auto;min-height:0;width:100%;position:relative;background:#000;overflow:hidden;display:flex}',
    '.tp-film video{flex:1 1 auto;min-height:0;width:100%;object-fit:contain;background:#000;display:block}',
    '.tp-filmfail{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;',
    'color:#E8F1F9;font-size:20px;font-weight:800;padding:20px;text-align:center}',
    '.tp-film-chip{position:absolute;left:18px;top:14px;display:flex;gap:10px;align-items:center;max-width:58%;',
    'background:linear-gradient(90deg,rgba(8,28,49,.86),rgba(8,28,49,.42));border-radius:12px;padding:8px 14px;pointer-events:none}',
    '.tp-film-chip .tp-tag{background:rgba(242,179,61,.95);color:#0E2A47}',
    '.tp-film-chip .tp-title{font-size:24px;color:#FFFFFF;margin:0;text-shadow:0 2px 8px rgba(0,0,0,.85)}',
    '.tp-film-ctl{position:absolute;right:14px;top:14px;display:flex;gap:10px;align-items:center}',
    '.tp-film-ctl .tp-btn{min-height:56px;font-size:17px;padding:0 24px}',
    '.tp-film-ctl .tp-link{color:#E8F1F9;background:rgba(8,28,49,.78);border-radius:99px;padding:0 18px;min-height:56px}',
    '.tp-film-intent{position:absolute;left:18px;right:18px;bottom:76px;pointer-events:none;',
    'background:linear-gradient(90deg,rgba(8,28,49,.80),rgba(8,28,49,.34));transition:opacity 1s ease}',
    '.tp-film-intent.run{opacity:0}',
    '.tp-film-tr{display:none;position:absolute;top:0;right:0;bottom:0;width:430px;background:rgba(8,28,49,.94);',
    'color:#F7F9FC;font-size:16px;line-height:1.5;padding:16px;overflow:auto;white-space:pre-line}',
    '.tp-film-tr.open{display:block}',
    /* photographic plate column (owner 2026-12-15: adult learning needs visuals).
       Desktop >=1200px: a ~34% photo column beside the content with a plain-words
       caption chip over a scrim. Below that width the column hides and a top band
       (aspect 16/7, max 150px) carries the photo instead. */
    '.tp-platewrap{width:100%;height:100%;display:flex;gap:16px;align-items:stretch}',
    '.tp-platewrap>.tp-root{flex:1 1 auto;min-width:0;width:auto;height:100%}',
    /* the column takes ~34% of the 1280 canvas, so the longest screens and their
       feedback states can outgrow the 720 band: fitPlateNow lays the content out at
       width/f and scales it by f so the whole screen stays visible with no inner
       scroll. Screens that fit natively never get this holder. */
    '.tp-fitholder{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;width:100%}',
    '.tp-fitbox{position:absolute;left:0;top:0;display:flex;flex-direction:column;gap:9px;transform-origin:top left}',
    '.tp-platecol{flex:0 0 34%;min-width:0;display:flex;flex-direction:column;gap:10px}',
    /* owner 2026-12-16: a photo must never be reduced to a cropped slice. The tall
       column is painted by a blurred, darkened echo of the SAME photo; the photo
       itself sits whole (object-fit:contain, full column width) on top of it with
       a soft print shadow. */
    '.tp-plateframe{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;border-radius:16px;background:#0E2A47}',
    '.tp-plateecho{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;',
    'filter:blur(26px) saturate(1.18) brightness(.56);transform:scale(1.28);transform-origin:center}',
    '.tp-plateimg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;z-index:1;',
    'filter:drop-shadow(0 10px 22px rgba(0,0,0,.55))}',
    '.tp-platescrim{position:absolute;left:0;right:0;bottom:0;height:42%;pointer-events:none;z-index:2;',
    'background:linear-gradient(180deg,rgba(8,28,49,0) 0%,rgba(8,28,49,.48) 62%,rgba(8,28,49,.84) 100%)}',
    '.tp-platecap{position:absolute;left:12px;right:12px;bottom:12px;z-index:3;font-size:15px;line-height:1.3;font-weight:800;',
    'color:#F7F9FC;background:rgba(8,28,49,.62);border-radius:10px;padding:7px 11px;text-shadow:0 1px 6px rgba(0,0,0,.9)}',
    '.tp-plateband{display:none}',
    /* evidence artefact: the photograph supplies authenticity, the HTML panel
       supplies the readable record (generated glyphs are never the record). */
    '.tp-artrec{flex:0 0 auto;background:#FFFFFF;border:1.5px solid rgba(14,42,71,.42);border-radius:14px;padding:10px 13px}',
    '.tp-artrec .tp-lab{color:#11406E}',
    '.tp-artrec ul{margin:6px 0 0;padding:0 0 0 18px}',
    '.tp-artrec li{font-size:16px;line-height:1.38;font-weight:700;color:#17222E;margin-top:4px}',
    '.tp-artrec-m{display:none}',
    /* S38b — your resource pack (owner 2026-12-16: a Resources Download Screen just before
       the last screen, each resource a beautifully designed button). Five real <a download>
       cards, one per file kept beside the player; the rows flex to fill the visible band. */
    '.tp-reslist{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:8px}',
    '.tp-resbtn{flex:1 1 0;min-height:64px;display:flex;align-items:center;gap:13px;padding:8px 16px 8px 12px;',
    'background:#FFFFFF;border:1.5px solid rgba(14,42,71,.18);border-left:6px solid #195D9C;border-radius:16px;',
    'box-shadow:0 8px 22px rgba(8,28,49,.12);text-decoration:none;color:#17222E;cursor:pointer;',
    'transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}',
    '.tp-resbtn:hover{transform:translateY(-2px);border-color:#195D9C;box-shadow:0 14px 30px rgba(8,28,49,.20)}',
    '.tp-resbtn:active{transform:translateY(0) scale(.995)}',
    '.tp-resbtn:focus-visible{outline:3px solid #F2B33D;outline-offset:3px}',
    '.tp-resic{flex:0 0 48px;width:48px;height:48px;border-radius:13px;display:flex;align-items:center;justify-content:center;',
    'background:linear-gradient(135deg,#195D9C 0%,#0E2A47 100%);color:#F2B33D;box-shadow:0 4px 10px rgba(14,42,71,.25)}',
    '.tp-resic svg{width:26px;height:26px;display:block}',
    '.tp-resmid{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}',
    '.tp-resh{display:flex;align-items:center;flex-wrap:wrap;gap:3px 10px}',
    '.tp-resname{font-size:21px;font-weight:800;letter-spacing:-.2px;line-height:1.18;color:#11406E}',
    '.tp-reskind{font-size:12px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:#195D9C;',
    'background:#E8F1F9;border-radius:99px;padding:3px 9px;white-space:nowrap}',
    '.tp-resdesc{font-size:15.5px;line-height:1.3;font-weight:650;color:#39485A}',
    '.tp-resdl{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:46px;',
    'padding:0 18px;border-radius:99px;background:#195D9C;color:#FFFFFF;font-size:16.5px;font-weight:800;',
    'letter-spacing:.2px;box-shadow:0 6px 14px rgba(25,93,156,.30);transition:background .2s ease}',
    '.tp-resdl svg{width:19px;height:19px;display:block}',
    '.tp-resbtn:hover .tp-resdl,.tp-resbtn:focus-visible .tp-resdl{background:#0E2A47}',
    '@media (prefers-reduced-motion: reduce){.tp-resbtn,.tp-resdl{transition:none}',
    '.tp-resbtn:hover,.tp-resbtn:active{transform:none}}',
    /* Ken Burns drift lives INSIDE the overflow-hidden frame, so no layout box can
       ever move; prefers-reduced-motion disables it (owner wow package D6). */
    '@keyframes kw-kb{from{transform:scale(1) translate(0,0)}to{transform:scale(1.04) translate(-.5%,.4%)}}',
    '.tp-kb{animation:kw-kb 18s ease-in-out infinite alternate;will-change:transform}',
    '@media (prefers-reduced-motion: reduce){.tp-kb{animation:none}}',
    /* certificate (D7): print-styled A4 sheet, isolated by @media print, no LMS writes */
    '.tp-btn.cert{background:#F2B33D;color:#0E2A47}',
    '.kw-cert-veil{position:fixed;inset:0;z-index:4000;background:rgba(8,28,49,.72);overflow:auto;padding:24px 12px}',
    '.kw-cert-a4{width:min(760px,96vw);margin:0 auto;background:#FFFFFF;color:#17222E;border:10px solid #0E2A47;',
    'outline:3px solid #F2B33D;outline-offset:-16px;padding:44px 46px 34px;box-shadow:0 24px 60px rgba(0,0,0,.5)}',
    '.kw-cert-brand{font-size:13px;font-weight:900;letter-spacing:2.2px;text-transform:uppercase;color:#195D9C;text-align:center}',
    '.kw-cert-brand b{color:#B8860B}',
    '.kw-cert-rule{height:4px;background:linear-gradient(90deg,#0E2A47,#F2B33D,#0E2A47);margin:14px 0 18px;border-radius:2px}',
    '.kw-cert-title{font-size:40px;font-weight:900;color:#0E2A47;text-align:center;letter-spacing:-.5px}',
    '.kw-cert-sub{font-size:17px;font-weight:750;color:#17222E;text-align:center;margin-top:8px;line-height:1.4}',
    '.kw-cert-field{margin-top:20px;font-size:15px;font-weight:800;color:#11406E}',
    '.kw-cert-field input{display:block;width:100%;margin-top:5px;font:700 19px/1.3 inherit;color:#17222E;',
    'border:none;border-bottom:2px solid #0E2A47;background:transparent;padding:6px 2px}',
    '.kw-cert-score{margin-top:20px;font-size:19px;font-weight:800;color:#17222E;text-align:center}',
    '.kw-cert-score b{color:#0E2A47}',
    '.kw-cert-note{margin-top:10px;font-size:15px;font-weight:700;color:#4A5A6A;text-align:center;line-height:1.45}',
    '.kw-cert-actions{display:flex;gap:10px;justify-content:center;margin-top:24px}',
    '@media print{',
    'body>*:not(#kw-cert-sheet):not(#kw-promise-sheet){display:none!important}',
    '.kw-cert-veil{position:static;background:none;padding:0;overflow:visible}',
    '.kw-cert-a4{width:auto;margin:0;border-width:8px;box-shadow:none}',
    '.kw-cert-actions{display:none!important}',
    '@page{size:A4;margin:12mm}',
    '}',
    /* module quiz */
    '.tp-qprog{display:flex;align-items:center;gap:10px;font-size:16px;font-weight:900;color:#195D9C;',
    'letter-spacing:1.2px;text-transform:uppercase}',
    '.tp-qopts{display:flex;flex-direction:column;gap:9px}',
    '.tp-qopt{min-height:64px;width:100%;text-align:left;font-size:19px;font-weight:750;border-radius:14px;',
    'border:2px solid rgba(14,42,71,.35);background:#fff;cursor:pointer;font-family:inherit;color:#17222E;',
    'padding:9px 16px;line-height:1.3}',
    '.tp-qopt.sel{border-color:#195D9C;background:#E8F1F9;box-shadow:0 0 0 3px rgba(25,93,156,.25)}',
    '.tp-qopt.right{border-color:#2E7D32;background:#E6F2E7}',
    '.tp-qopt.wrong{border-color:#11406E;background:#FBEAEA}',
    '.tp-qopt.lock{cursor:default}',
    '.tp-scorebig{font-size:42px;font-weight:800;color:#11406E;line-height:1.1}',
    '.tp-revq{font-size:19px;font-weight:800;color:#17222E;line-height:1.35}',
    '.tp-reva{font-size:17px;font-weight:700;color:#17222E;line-height:1.4;margin-top:6px}',
    '.tp-reva b{color:#11406E}',
    /* .tp-compact — dense screens (outcomes, why, quiz) that must fit the ~590px
       visible stage band at 1280x720. Same voice, tighter leading and cards. */
    '.tp-compact{gap:7px;padding:12px 26px 12px}',
    '.tp-compact .tp-title{font-size:30px}',
    '.tp-compact .tp-card{padding:8px 12px}',
    '.tp-compact .tp-big{font-size:19px;line-height:1.28;margin-top:4px}',
    '.tp-compact .tp-gloss{font-size:14px;line-height:1.3;padding:6px 11px;margin-top:6px}',
    '.tp-compact .tp-gloss .gk{font-size:11px;margin-bottom:2px}',
    '.tp-compact .tp-pchead{font-size:18px;margin-top:3px}',
    '.tp-compact .tp-pctext{font-size:15px;line-height:1.3;margin-top:3px}',
    '.tp-compact .tp-note{font-size:15px;padding:6px 11px}',
    '.tp-compact .tp-intent{font-size:18px;padding:7px 13px}',
    '.tp-compact .tp-btn{min-height:56px;font-size:18px}',
    '.tp-compact .tp-qopts{gap:7px}',
    '.tp-compact .tp-qopt{min-height:48px;font-size:17px;padding:7px 14px}',
    '.tp-compact .tp-fb{font-size:17px;padding:8px 13px}',
    /* mobile fluid (.wg-m added by player) */
    '.wg-m .tp-root{height:auto;overflow:visible;padding:12px 14px 130px}',
    '.wg-m .tp-cols{flex-direction:column}',
    '.wg-m .tp-col.narrow{flex:1 1 auto}',
    '.wg-m .tp-title{font-size:27px}',
    '.wg-m .tp-copy{font-size:18px}',
    '.wg-m .tp-intent{font-size:17px;padding:10px 13px;gap:9px}',
    '.wg-m .tp-intent .k{font-size:11px;padding:6px 10px}',
    '.wg-m .tp-link{font-size:15px}',
    '.wg-m .tp-casegrid{flex-direction:column}',
    '.wg-m .tp-big{font-size:19px}',
    '.wg-m .tp-quote{font-size:22px}',
    '.wg-m .tp-price-val{font-size:28px}',
    '.wg-m .tp-price-qty{font-size:16px}',
    '.wg-m .tp-price-said{font-size:17px}.wg-m .tp-price-hap{font-size:16px}',
    '.wg-m .tp-prices{flex-direction:column}',
    '.wg-m .tp-coach-text{font-size:17px}',
    '.wg-m .tp-btn{min-height:56px;font-size:18px;padding:0 20px}',
    '.wg-m .tp-board{font-size:19px}',
    '.wg-m .tp-step-t{font-size:21px}',
    '.wg-m .tp-script{font-size:19px}',
    '.wg-m .tp-ev{font-size:18px}',
    '.wg-m .tp-cell{flex:1 1 40%}',
    '.wg-m .tp-cellbtn{min-height:56px;min-width:0;font-size:19px}',
    '.wg-m .tp-cellcap{font-size:13px}',
    '.wg-m .tp-fb{font-size:17px}',
    '.wg-m .tp-note{font-size:15px}',
    '.wg-m .tp-gloss{font-size:15px;padding:8px 12px}',
    '.wg-m .tp-hint{font-size:15px}',
    '.wg-m .tp-tr{font-size:15px}',
    '.wg-m .tp-video{max-height:230px}',
    '.wg-m .tp-hero{min-height:170px}.wg-m .tp-hero .cine-herobody{min-height:170px}',
    '.wg-m .tp-hero .cine-title{font-size:27px}',
    '.wg-m .tp-hero .cine-sub{font-size:17px}',
    '.wg-m .tp-filmroot{padding:0 0 120px}',
    '.wg-m .tp-film{flex:0 0 auto;width:100%;aspect-ratio:16/9;min-height:180px}',
    '.wg-m .tp-film-chip{position:static;left:auto;top:auto;max-width:none;order:-1;padding:12px 12px 10px;flex-wrap:wrap;gap:8px;border-radius:0}',
    '.wg-m .tp-film-chip .tp-title{font-size:17px}',
    '.wg-m .tp-film-ctl{position:static;padding:10px 12px 0;flex-wrap:wrap}',
    '.wg-m .tp-film-intent{position:static;margin:10px 12px 0;animation:none;opacity:1}',
    '.wg-m .tp-film-tr{position:static;width:100%;max-height:220px;margin:10px 0 0}',
    /* plate: below desktop width the column hides and a top band carries the photo */
    '.wg-m .tp-platewrap{display:block;height:auto}',
    '.wg-m .tp-platewrap>.tp-root{width:100%;height:auto}',
    '.wg-m .tp-platecol{display:none}',
    '.wg-m .tp-fitholder{position:static;overflow:visible;flex:none;width:auto}',
    '.wg-m .tp-fitbox{position:static;transform:none!important;width:auto!important}',
    '.wg-m .tp-plateband{display:block;position:relative;overflow:hidden;border-radius:14px;',
    'background:#0E2A47;margin-bottom:10px}',
    '.wg-m .tp-plateband .tp-plateecho{display:none}',
    '.wg-m .tp-plateband .tp-plateimg{position:static;width:100%;height:auto;display:block;filter:none}',
    '.wg-m .tp-plateband .tp-kb{animation:none}',
    '.wg-m .tp-plateband .tp-platecap{font-size:13px;padding:5px 9px;left:8px;right:8px;bottom:8px}',
    '.wg-m .tp-artrec-m{display:block;margin:0 0 10px}',
    '.wg-m .tp-artrec-m ul{margin:6px 0 0;padding:0 0 0 18px}',
    '.wg-m .tp-artrec-m li{font-size:15px;line-height:1.36;margin-top:3px}',
    '.wg-m .tp-phase{flex:1 1 100%}',
    '.wg-m .tp-coverui{height:auto;padding:18px 16px 130px}',
    '.wg-m .tp-coverfull-scrim{background:linear-gradient(180deg,rgba(8,28,49,.55) 0%,rgba(8,28,49,.82) 45%,rgba(8,28,49,.94) 100%)}',
    '.wg-m .tp-cover-title{font-size:34px;max-width:100%}',
    '.wg-m .tp-cover-sub{font-size:18px}',
    '.wg-m .tp-cover-promise{font-size:15px;max-width:100%}',
    '.wg-m .tp-cover-spacer{min-height:14px}',
    '.wg-m .tp-titlegrid{flex-wrap:wrap}',
    '.wg-m .tp-coverui .tp-phase{flex:1 1 46%;min-width:0}',
    '.wg-m .tp-cover-meta{font-size:11.5px}',
    '.wg-m .tp-coverlogo{position:static;align-self:flex-start;padding:8px 10px;border-radius:12px}',
    '.wg-m .tp-coverlogo img{height:64px}',
    '.wg-m .tp-titlefoot{flex-direction:column}',
    '.wg-m .tp-whyrows{flex:0 0 auto}',
    '.wg-m .tp-whyrows .tp-card{flex:0 0 auto;flex-direction:column;align-items:stretch;gap:8px;padding:14px}',
    '.wg-m .tp-whyrows .tp-card .tp-gloss{flex:0 0 auto}',
    '.wg-m .tp-whynum{font-size:30px}',
    '.wg-m .tp-qopt{min-height:56px;font-size:17px}',
    '.wg-m .tp-scorebig{font-size:32px}',
    '.wg-m .tp-pchead{font-size:18px}',
    '.wg-m .tp-pctext{font-size:15px}',
    '.wg-m .tp-reslist{flex:0 0 auto;gap:10px}',
    '.wg-m .tp-resbtn{flex:0 0 auto;flex-wrap:wrap;padding:11px 12px;gap:8px 10px;border-left-width:5px}',
    '.wg-m .tp-resic{flex:0 0 42px;width:42px;height:42px;border-radius:11px}',
    '.wg-m .tp-resic svg{width:22px;height:22px}',
    '.wg-m .tp-resmid{flex:1 1 calc(100% - 54px)}',
    '.wg-m .tp-resname{font-size:18px}',
    '.wg-m .tp-resdesc{font-size:14.5px}',
    '.wg-m .tp-resdl{flex:1 1 100%;min-height:48px;font-size:16px}',
    /* Signature layer (owner 2026-12-19): the Promise Clock (S04c) and the branch scene (S20b). */
    '.tp-ck{display:flex;flex-direction:column;gap:8px;flex:0 0 auto}',
    '.tp-ck-promise{background:#0E2A47;color:#F7F9FC;border-radius:12px;padding:7px 14px 8px}',
    '.tp-ck-ptop{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}',
    '.tp-ck-plab{font-size:12px;font-weight:900;letter-spacing:1.4px;text-transform:uppercase;color:#F2B33D}',
    '.tp-ck-from{font-size:13px;font-weight:700;color:#BFD4E8}',
    '.tp-ck-ptext{font-family:Georgia,"Times New Roman",serif;font-size:19px;font-weight:700;line-height:1.25;margin-top:2px}',
    '.tp-ck-days{display:flex;align-items:center;gap:6px}',
    '.tp-ck-dlab{flex:0 0 auto;font-size:12px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:#195D9C;margin-right:4px}',
    '.tp-clock-day{flex:1 1 0;min-height:42px;border:none;border-radius:99px;background:#fff;color:#11406E;cursor:pointer;',
    'font-family:inherit;font-size:16px;font-weight:800;box-shadow:inset 0 0 0 2px rgba(14,42,71,.35)}',
    '.tp-clock-day.sel{background:#195D9C;color:#fff;box-shadow:none}',
    '.tp-ck-body{display:flex;gap:12px;align-items:stretch}',
    '.tp-ck-left{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:8px}',
    '.tp-ck-right{flex:0 0 232px;display:flex;flex-direction:column;gap:6px}',
    '.tp-ck-rlab{font-size:12px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:#195D9C}',
    '.tp-ck-meter{background:#fff;border:1px solid rgba(14,42,71,.22);border-radius:14px;padding:8px 13px 10px;box-shadow:0 8px 22px rgba(8,28,49,.10)}',
    '.tp-ck-mrow{display:flex;align-items:center;gap:8px}',
    '.tp-ck-mlab{font-size:12px;font-weight:900;letter-spacing:1.3px;text-transform:uppercase;color:#195D9C}',
    '.tp-clock-trustnum{font-size:30px;font-weight:900;color:#0E2A47;line-height:1}',
    '.tp-ck-of{font-size:13px;font-weight:800;color:#5A6472}',
    '.tp-clock-status{margin-left:auto;font-size:13px;font-weight:900;letter-spacing:.7px;text-transform:uppercase;border-radius:99px;padding:4px 11px}',
    '.tp-clock-status.st-ok{background:#E6F2E7;color:#1E7A46}',
    '.tp-clock-status.st-warn{background:#FDF3DC;color:#8A5A00}',
    '.tp-clock-status.st-bad{background:#FBEAEA;color:#9B2C2C}',
    '.tp-ck-bar{height:11px;border-radius:99px;background:#E3EAF2;margin-top:7px;overflow:hidden}',
    '.tp-ck-barfill{height:100%;border-radius:99px;background:#D98E04;width:55%}',
    '.tp-ck-bubblecard{background:#fff;border:1px solid rgba(14,42,71,.22);border-radius:14px;padding:8px 13px 9px;box-shadow:0 8px 22px rgba(8,28,49,.10)}',
    '.tp-ck-bwho{font-size:12px;font-weight:900;letter-spacing:1.2px;text-transform:uppercase;color:#195D9C}',
    '.tp-bubble{background:#E8F1F9;border-radius:14px;border-bottom-left-radius:4px;padding:8px 12px;margin-top:5px;',
    'font-size:18px;font-weight:750;line-height:1.3;color:#17222E}',
    '.tp-ck-note{font-size:14px;font-weight:700;line-height:1.3;color:#17222E;margin-top:6px}',
    '.tp-switch{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 9px 0 8px;border-radius:12px;border:2px solid rgba(14,42,71,.28);',
    'background:#fff;color:#17222E;font-family:inherit;font-size:15.5px;font-weight:800;text-align:left;cursor:pointer;line-height:1.15}',
    '.tp-switch::before{content:attr(data-n);flex:0 0 22px;width:22px;height:22px;border-radius:50%;background:#0E2A47;color:#F7F9FC;',
    'font-size:12.5px;font-weight:900;display:inline-flex;align-items:center;justify-content:center}',
    '.tp-switch::after{content:"OFF";flex:0 0 auto;margin-left:auto;font-size:11px;font-weight:900;letter-spacing:.8px;color:#5A6472;',
    'background:#E3EAF2;border-radius:99px;padding:3px 8px}',
    '.tp-switch.on{border-color:#195D9C;background:#E8F1F9}',
    '.tp-switch.on::after{content:"ON";background:#1E7A46;color:#fff}',
    '.tp-ck-foot{display:flex;gap:10px;align-items:stretch}',
    '.tp-ck-foot .tp-gloss{flex:1 1 0;margin-top:0;font-size:16px;line-height:1.3}',
    '.tp-ck-foot .tp-coach{flex:1.25 1 0}',
    '.tp-ck-foot .tp-coach-text{font-size:17px;line-height:1.3}',
    /* branch scene (S20b): her email, your reply, her answer */
    '.tp-inbox{padding:10px 14px}',
    '.tp-inbox-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}',
    '.tp-inbox-from{font-size:17px;font-weight:900;color:#11406E}',
    '.tp-inbox-when{font-size:13px;font-weight:800;color:#5A6472}',
    '.tp-inbox-subj{font-size:18px;font-weight:850;line-height:1.25;color:#17222E;margin-top:3px}',
    '.tp-inbox-body{font-size:17px;font-weight:600;line-height:1.38;color:#17222E;margin-top:5px}',
    '.tp-branchcells{flex-direction:column}',
    '.tp-branchcells .tp-cell{flex:0 0 auto}',
    '.tp-cell .tp-branchbtn{font-size:18px;font-weight:750;text-align:left;padding:10px 14px;line-height:1.3;min-height:56px}',
    '.tp-reply{display:flex;flex-direction:column;align-items:flex-start;gap:5px}',
    '.tp-reply:empty{display:none}',
    '.tp-reply-who{font-size:12px;font-weight:900;letter-spacing:1.1px;text-transform:uppercase;color:#195D9C}',
    '.tp-reply .tp-bubble{width:100%}',
    '.tp-rxtag{font-size:12px;font-weight:900;letter-spacing:.9px;text-transform:uppercase;border-radius:99px;padding:4px 11px}',
    '.tp-rxtag.ok{background:#E6F2E7;color:#1E7A46}',
    '.tp-rxtag.bad{background:#FBEAEA;color:#9B2C2C}',
    /* My promise page keepsake (S38): a designed A4 sheet, printed like the certificate */
    '.kw-keep-a4{padding:34px 42px 28px}',
    '.kw-keep-a4 label.kw-cert-field{display:block}',
    '.kw-keep-grid{display:flex;gap:22px;margin-top:4px}',
    '.kw-keep-main{flex:1 1 0;min-width:0}',
    '.kw-keep-side{flex:0 0 236px;background:#E8F1F9;border-radius:14px;padding:13px 15px;border:1.5px solid #195D9C;align-self:flex-start}',
    '.kw-keep-looplab{font-size:12px;font-weight:900;letter-spacing:1.5px;text-transform:uppercase;color:#195D9C}',
    '.kw-keep-moves{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:7px}',
    '.kw-keep-moves li{display:flex;align-items:center;gap:9px;font-size:16px;font-weight:800;color:#11406E;line-height:1.25}',
    '.kw-keep-n{flex:0 0 26px;width:26px;height:26px;border-radius:50%;background:#0E2A47;color:#fff;font-size:13px;font-weight:900;display:inline-flex;align-items:center;justify-content:center}',
    '.kw-keep-a4 textarea{display:block;width:100%;margin-top:5px;font-family:inherit;font-size:19px;font-weight:700;line-height:1.35;color:#17222E;',
    'border:2px solid rgba(14,42,71,.35);border-radius:10px;background:#FBFDFF;padding:8px 10px;resize:vertical}',
    '.kw-keep-done{margin-top:4px;font-size:17px;font-weight:700;line-height:1.35;color:#17222E;border-bottom:2px dotted #0E2A47;padding:5px 2px;min-height:30px}',
    '.kw-keep-empty{color:#7A8794;font-weight:600}',
    '.kw-keep-signrow{display:flex;gap:22px}',
    '.kw-keep-sign{flex:1 1 auto}',
    '.kw-keep-date{flex:0 0 230px}',
    '.kw-keep-today{margin-top:12px;font-size:14px;font-weight:800;color:#5A6472;text-align:right}',
    '.kw-keep-today b{color:#0E2A47}',
    '.kw-keep-actions{flex-wrap:wrap}',
    '@media (max-width:640px){',
    '.kw-keep-a4{padding:24px 18px 20px}',
    '.kw-keep-grid{display:block}',
    '.kw-keep-side{margin-top:12px}',
    '.kw-keep-signrow{display:block}',
    '.kw-keep-date{flex:none}',
    '.kw-cert-actions{flex-direction:column;align-items:stretch}',
    '}',
    '.wg-m .tp-ck-body{flex-direction:column-reverse}',
    '.wg-m .tp-ck-right{flex:0 0 auto}',
    '.wg-m .tp-switch{min-height:48px;font-size:16px}',
    '.wg-m .tp-clock-day{min-height:46px}',
    '.wg-m .tp-cell .tp-branchbtn{font-size:17px}',
    '.wg-m .tp-ck-foot{flex-direction:column}',
    /* pass 14 — the judgement restyle (S10 model rev-3 + the 9-screen judge template).
       Desktop values are the approved study (1040px mock) scaled x1.18 to fill the
       1280x720 stage; .wg-m values are the study's phone mock at its own scale. */
    '.tp-jroot{width:100%;height:100%;display:flex;flex-direction:column;background:#F3F6FA;color:#17222E;font-family:Verdana,Geneva,sans-serif;overflow:auto;min-width:0;position:relative;text-align:left}',
    '.tp-jroot *,.tp-jroot *::before,.tp-jroot *::after{box-sizing:border-box}',
    '.tp-jroot [hidden]{display:none!important}',
    /* pass 16 — the photo page (owner: "images seem small ... not clear"): the rail is
       now a true photograph column. Desktop ~ 38% of the spread; phone full width ABOVE
       the text (order:-1) so the picture is seen first, never hidden under the deck. */
    '.tp-jwrap{width:100%;max-width:1228px;margin:0 auto;display:flex;gap:26px;padding:14px 0 12px;align-items:flex-start}',
    '.tp-jmain{flex:1;min-width:0;display:flex;flex-direction:column}',
    '.tp-jrail{flex:0 0 400px;min-width:0}',
    '.tp-jpostcard{margin:0;background:#fff;padding:7px 7px 0;border-radius:5px;box-shadow:0 10px 26px rgba(14,42,71,.22),0 2px 5px rgba(14,42,71,.14)}',
    '.tp-jpostcard img{display:block;width:100%;height:auto;border-radius:2px}',
    '.tp-jpostcap{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:15.5px;line-height:1.4;color:#44515F;text-align:left;padding:9px 3px 11px}',
    '.tp-jpostart{max-width:none}',
    '.tp-jpostart img{width:auto;height:auto;max-width:100%;max-height:430px;margin:0 auto}',
    '.tp-jphase{font-size:12px;letter-spacing:1.9px;text-transform:uppercase;color:#5A6472;font-weight:bold}',
    '.tp-jh1{font-family:Georgia,"Times New Roman",serif;font-size:44px;line-height:1.1;color:#0E2A47;margin:6px 0 0;font-weight:bold}',
    '.tp-jjob{font-size:16.5px;line-height:1.5;color:#3B4857;margin:12px 0 0;padding-left:14px;border-left:3.5px solid #F2B33D}',
    '.tp-jrecord{margin-top:16px;background:#FFFDF7;border:1px solid #E4DAC5;border-radius:6px;box-shadow:0 2px 10px rgba(14,42,71,.09);padding:16px 28px 18px;position:relative}',
    '.tp-jrecj{margin-top:14px}',
    '.tp-jrechead{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:12px;letter-spacing:1.9px;text-transform:uppercase;color:#8B7E67;font-weight:bold;margin-bottom:7px}',
    '.tp-jscript{font-family:Georgia,"Times New Roman",serif;font-size:24px;line-height:1.5;color:#1B2430;margin:0}',
    '.tp-jmarked{position:relative;display:inline-block;padding-bottom:3.5px;font-weight:bold}',
    '.tp-jmarked svg{position:absolute;left:-2.5px;bottom:-3.5px;width:calc(100% + 5px);height:9.5px;display:block}',
    '.tp-jcard{margin-top:14px;background:#fff;border:1px solid #D7E0EA;border-left:5px solid #0E2A47;border-radius:9px;padding:14px 21px 11px;box-shadow:0 2px 10px rgba(14,42,71,.07)}',
    '.tp-jhead{font-size:12px;letter-spacing:1.8px;text-transform:uppercase;color:#3D4B5C;font-weight:bold;margin:0 0 5px}',
    '.tp-jrow{display:flex;align-items:baseline;gap:12px;padding:8px 0;border-top:1px solid #EDF2F7}',
    '.tp-jhead + .tp-jrow{border-top:0;padding-top:5px}',
    '.tp-jnum{flex:0 0 21px;width:21px;height:21px;border-radius:50%;background:#0E2A47;color:#fff;font-size:11px;font-weight:bold;display:inline-flex;align-items:center;justify-content:center;position:relative;top:-1px}',
    '.tp-jlab{flex:0 0 137px;font-size:13.5px;font-weight:bold;color:#0E2A47;line-height:1.35}',
    '.tp-jtxt{flex:1;min-width:0;font-family:Georgia,"Times New Roman",serif;font-size:17.5px;line-height:1.38;color:#1B2430}',
    '.tp-jmark{flex:1;display:flex;align-items:baseline;gap:10px}',
    '.tp-jvchip{display:inline-block;transform:rotate(-2deg);font-family:Verdana,Geneva,sans-serif;font-size:13.5px;font-weight:bold;letter-spacing:2.6px;text-transform:uppercase;color:#B8432F;border:2px solid #B8432F;border-radius:3.5px;padding:2px 8px 1px;line-height:1.15;position:relative;top:2px}',
    '.tp-jmean{font-family:Georgia,"Times New Roman",serif;font-size:17.5px;font-style:italic;color:#33404F}',
    '.tp-jfoot{position:relative;margin-top:5px;padding-top:10px;border-top:1px solid #EDF2F7;display:flex;justify-content:space-between;align-items:center;gap:12px}',
    '.tp-jrule{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:16px;color:#44515F;line-height:1.35}',
    '.tp-gbtn{font:inherit;font-family:Verdana,Geneva,sans-serif;font-size:13.5px;color:#195D9C;background:#E8F1F9;border:1px solid #C9DDEE;border-radius:24px;padding:5px 13px;cursor:pointer;font-weight:bold;white-space:nowrap;line-height:1.3}',
    '.tp-gbtn .tp-gmob{display:none}',
    '.tp-jnote{display:none;position:absolute;left:0;bottom:calc(100% + 11px);width:640px;max-width:100%;background:#fff;border:1px solid #C9DDEE;border-left:3.5px solid #195D9C;border-radius:7px;box-shadow:0 10px 26px rgba(14,42,71,.2);padding:12px 15px;font-size:14.5px;line-height:1.5;color:#26323F;z-index:9;font-family:Georgia,"Times New Roman",serif;text-align:left}',
    '.tp-jnote.on{display:block}',
    '.tp-jnote b{display:block;font-family:Verdana,Geneva,sans-serif;font-size:10.5px;letter-spacing:1.5px;text-transform:uppercase;color:#195D9C;margin-bottom:4px}',
    '.tp-jnote em{display:block;font-style:normal;font-family:Verdana,Geneva,sans-serif;font-size:10.5px;letter-spacing:1.4px;text-transform:uppercase;color:#8B7E67;font-weight:bold;margin-bottom:1px}',
    '.tp-jnote p{margin:0 0 8px}',
    '.tp-jnote p:last-child{margin:0}',
    '.tp-jcoach{margin-top:14px;display:flex;align-items:center;gap:12px}',
    '.tp-jcoach img{width:42px;height:42px;border-radius:50%;object-fit:cover;flex:0 0 42px;border:2.5px solid #F2B33D}',
    '.tp-jconame{display:block;font-size:10.5px;letter-spacing:1.3px;text-transform:uppercase;color:#5A6472;font-weight:bold}',
    '.tp-jcotext{display:block;font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:16.5px;color:#33404F;line-height:1.4}',
    '.tp-jnextrow{display:flex;align-items:center;gap:14px;margin-top:16px}',
    '.tp-jnexthint{font-size:13.5px;color:#5A6472}',
    '.tp-jcontinue{background:#0E2A47;color:#fff;border:0;border-radius:30px;padding:14px 35px;font-family:Verdana,Geneva,sans-serif;font-size:16.5px;font-weight:bold;cursor:pointer;line-height:1.25}',
    '.tp-jcontinue[disabled]{background:#BCC8D6;cursor:default}',
    '.tp-jcontinue.sec{background:#fff;color:#0E2A47;border:2px solid #0E2A47;padding:12px 33px}',
    '.tp-jcheck{margin:0;font-family:Georgia,"Times New Roman",serif;font-size:23px;line-height:1.33;color:#1B2430}',
    '.tp-jchoices{display:flex;gap:16px;margin-top:13px}',
    '.tp-jchoice{flex:1;display:flex;flex-direction:column;align-items:center;background:#fff;border:2.5px solid #C3D2E2;border-radius:12px;padding:9px 12px 8px;cursor:pointer;font-family:Verdana,Geneva,sans-serif;color:#0E2A47;-webkit-appearance:none}',
    '.tp-jchoice:hover{border-color:#195D9C}',
    '.tp-jchword{font-size:21px;font-weight:bold;line-height:1.2;letter-spacing:.2px}',
    '.tp-jchcap{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:15.5px;line-height:1.3;color:#4A5868}',
    '.tp-jchoice.sel{border-color:#0E2A47;background:#0E2A47;color:#fff}',
    '.tp-jchoice.sel .tp-jchword:after{content:"\\00a0\\2713"}',
    '.tp-jchoice.sel .tp-jchcap{color:#D5E1EE}',
    '.tp-jchoice[disabled]{cursor:default}',
    '.tp-jchoice[disabled]:not(.sel){opacity:.45}',
    '.tp-jchoice.ro{cursor:default}',
    '.tp-jchoice.ro:hover{border-color:#C3D2E2}',
    '.tp-jfb{margin-top:7px;padding:8px 15px 9px;border-radius:0 7px 7px 0;font-family:Georgia,"Times New Roman",serif;font-size:18px;line-height:1.42}',
    '.tp-jfb.ok{background:#EDF6EE;border-left:4.5px solid #2F7D3B;color:#1D3A25}',
    '.tp-jfb.no{background:#FBF0EC;border-left:4.5px solid #B8432F;color:#47231A}',
    '.tp-jfb p{margin:0}',
    '.tp-jroot.j-sub .tp-jrule{display:none}',
    '.tp-jroot.j-sub .tp-jfoot{justify-content:flex-end}',
    '.tp-jexhibit{margin-top:13px;background:#FFFDF7;border:1px solid #E4DAC5;border-radius:5px;box-shadow:0 2px 8px rgba(14,42,71,.07);padding:9px 13px 11px}',
    '.tp-jexhhead{font-size:10.5px;letter-spacing:1.5px;text-transform:uppercase;color:#8B7E67;font-weight:bold;margin-bottom:5px}',
    '.tp-jexhlist{list-style:none;margin:0;padding:0}',
    '.tp-jexhlist li{position:relative;padding-left:13px;font-family:Georgia,"Times New Roman",serif;font-size:14px;line-height:1.34;color:#1B2430;margin-bottom:3.5px}',
    '.tp-jexhlist li:last-child{margin-bottom:0}',
    '.tp-jexhlist li:before{content:"";position:absolute;left:1px;top:.6em;width:4.5px;height:4.5px;border-radius:50%;background:#B8432F}',
    '.wg-m .tp-jroot{height:auto;overflow:visible;padding:10px 12px 130px}',
    '.wg-m .tp-jwrap{display:flex;flex-direction:column;gap:0;max-width:none;padding:0}',
    '.wg-m .tp-jrail{order:-1;width:100%;flex:none;margin:0 0 11px}',
    '.wg-m .tp-jphase{font-size:9px;letter-spacing:1.4px}',
    '.wg-m .tp-jh1{font-size:25px;margin-top:4px}',
    '.wg-m .tp-jjob{font-size:11.5px;margin-top:7px;padding-left:9px;line-height:1.5}',
    '.wg-m .tp-jrecord{padding:11px 14px;margin-top:9px}',
    '.wg-m .tp-jrechead{font-size:8.5px;letter-spacing:1.3px}',
    '.wg-m .tp-jscript{font-size:15.5px;line-height:1.48}',
    '.wg-m .tp-jmarked{padding-bottom:2px}',
    '.wg-m .tp-jmarked svg{height:6.5px;bottom:-2px}',
    '.wg-m .tp-jcard{margin-top:8px;padding:8px 11px 7px;border-left-width:3px}',
    '.wg-m .tp-jhead{font-size:8px;letter-spacing:1.2px;margin-bottom:2px}',
    '.wg-m .tp-jcheck{font-size:15px}',
    '.wg-m .tp-jchoices{gap:8px;margin-top:8px}',
    '.wg-m .tp-jchoice{padding:7px 6px 6px;border-radius:8px;border-width:2px}',
    '.wg-m .tp-jchword{font-size:14px}',
    '.wg-m .tp-jchcap{font-size:10.5px}',
    '.wg-m .tp-jfb{font-size:12.5px;margin-top:7px;padding:7px 10px 8px}',
    '.wg-m .tp-jrow{flex-wrap:wrap;gap:0 7px;padding:4px 0}',
    '.wg-m .tp-jhead + .tp-jrow{padding-top:3px}',
    '.wg-m .tp-jnum{flex-basis:13px;width:13px;height:13px;font-size:8px}',
    '.wg-m .tp-jlab{flex:0 0 auto;font-size:10px}',
    '.wg-m .tp-jtxt{flex:1 1 100%;padding-left:20px;font-size:13px;line-height:1.38}',
    '.wg-m .tp-jmark{flex:1 1 auto;gap:6px}',
    '.wg-m .tp-jvchip{font-size:9px;letter-spacing:1.5px;padding:2px 5px;border-width:1.5px}',
    '.wg-m .tp-jmean{font-size:12px}',
    '.wg-m .tp-jfoot{flex-direction:column;align-items:flex-start;gap:5px;margin-top:2px;padding-top:6px}',
    '.wg-m .tp-jrule{font-size:11px}',
    '.wg-m .tp-gbtn{font-size:10.5px}',
    '.wg-m .tp-jfoot .tp-gbtn{white-space:normal}',
    '.wg-m .tp-gbtn .tp-gdesk{display:none}',
    '.wg-m .tp-gbtn .tp-gmob{display:inline}',
    '.wg-m .tp-jnote{width:330px;font-size:12px}',
    '.wg-m .tp-jcoach{margin-top:8px;gap:8px}',
    '.wg-m .tp-jcoach img{width:28px;height:28px;flex-basis:28px;border-width:2px}',
    '.wg-m .tp-jcotext{font-size:11.5px}',
    '.wg-m .tp-jnextrow{margin-top:9px;gap:9px}',
    '.wg-m .tp-jnexthint{font-size:10px}',
    '.wg-m .tp-jcontinue{padding:10px 22px;font-size:12px}',
    '.wg-m .tp-jcontinue.sec{padding:8px 20px}',
    '.wg-m .tp-jpostcard{margin:0;width:100%;padding:5px 5px 0;border-radius:4px;box-shadow:0 6px 16px rgba(14,42,71,.2),0 1px 2px rgba(14,42,71,.15)}',
    '.wg-m .tp-jpostart{max-width:100%}',
    '.wg-m .tp-jpostart img{max-height:420px}',
    '.wg-m .tp-jpostcap{font-size:12.5px;text-align:left;padding:6px 3px 7px}',
    '.wg-m .tp-jexhibit{margin:9px 4px 0}',
    '.wg-m .tp-jexhlist li{font-size:11px}',
    '.wg-m .tp-jroot.j-sub .tp-jfoot{justify-content:flex-start}',
    '.wg-m .tp-jroot.j-sub .tp-jcoach{margin-top:6px}',
    '.wg-m .tp-jroot.j-sub .tp-jnextrow{margin-top:7px}',
    '.wg-m .tp-jroot.j-sub .tp-jfb{margin-top:6px}',
    /* ---- pass 15 (owner rollout): the editorial template on the remaining 41 screens ---- */
    '.tp-jsub{margin:7px 0 0;font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:17.5px;line-height:1.42;color:#44515F}',
    '.tp-jhand{margin:11px 0 0;font-family:Georgia,"Times New Roman",serif;font-weight:bold;font-size:17.5px;line-height:1.4;color:#0E2A47}',
    '.tp-jduo{display:flex;gap:16px;margin-top:14px;align-items:stretch}',
    '.tp-jduo>.tp-jcard,.tp-jduo>.tp-jrecord{flex:1 1 0;min-width:0;margin-top:0}',
    '.tp-jrowhead{display:block;font-family:Verdana,Geneva,sans-serif;font-size:13px;font-weight:bold;color:#0E2A47;letter-spacing:.2px;margin-bottom:2px}',
    '.tp-jfoot.bare{margin-top:10px;padding-top:0;border-top:0}',
    '.tp-jfoot.solo{justify-content:flex-end}',
    '.tp-titlefoot.solo{justify-content:flex-end}',
    '.tp-jokwrap{margin-top:14px}',
    '.tp-jalt{background:#fff;color:#0E2A47;border:2px solid #0E2A47;border-radius:30px;padding:12px 30px;font-family:Verdana,Geneva,sans-serif;font-size:16.5px;font-weight:bold;cursor:pointer;line-height:1.25}',
    '.tp-jalt[disabled]{opacity:.45;cursor:default}',
    '.tp-jops{display:flex;flex-direction:column;gap:8px;margin-top:11px}',
    '.tp-jcell{background:#fff;border:2px solid #C3D2E2;border-radius:10px;padding:8px 15px 9px;cursor:pointer;transition:border-color .15s ease}',
    '.tp-jcell:hover{border-color:#195D9C}',
    '.tp-jcell .tp-cellbtn{display:block;width:100%;min-height:0;background:none;border:0;border-radius:0;padding:0;margin:0;font-family:Verdana,Geneva,sans-serif;font-size:20px;font-weight:bold;line-height:1.28;letter-spacing:.1px;color:#0E2A47;text-align:left;cursor:pointer;box-shadow:none;flex:none}',
    '.tp-jcell .tp-cellbtn:disabled{cursor:default}',
    '.tp-jcell .tp-jchcap{display:block;margin-top:3px}',
    '.tp-jcell.sel{border-color:#0E2A47;background:#0E2A47}',
    '.tp-jcell.sel .tp-cellbtn{color:#fff}',
    '.tp-jcell.sel .tp-jchword:after{content:"\\00a0\\2713"}',
    '.tp-jcell.sel .tp-jchcap{color:#D5E1EE}',
    '.tp-jcell.dis{cursor:default}',
    '.tp-jcell.dis:hover{border-color:#C3D2E2}',
    '.tp-jcell.dis:not(.sel){opacity:.45}',
    '.tp-jpromhap{margin:9px 0 0;padding-top:8px;border-top:1px dashed #E4DAC5;font-family:Georgia,"Times New Roman",serif;font-size:17.5px;line-height:1.4;color:#1B2430}',
    '.tp-jpromhap em{display:block;font-style:normal;font-family:Verdana,Geneva,sans-serif;font-size:10.5px;letter-spacing:1.5px;text-transform:uppercase;color:#8B7E67;font-weight:bold;margin-bottom:1px}',
    '.tp-jinbox-subj{font-family:Georgia,"Times New Roman",serif;font-size:21px;font-weight:bold;line-height:1.3;color:#0E2A47;margin:0 0 4px}',
    '.tp-jqbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px}',
    '.tp-jqbar .tp-qprog{display:inline;font-size:12px;letter-spacing:1.8px;text-transform:uppercase;color:#3D4B5C;font-weight:bold}',
    '.tp-jroot .tp-fb{margin-top:12px;padding:8px 15px 9px;border:0;border-radius:0 7px 7px 0;font-family:Georgia,"Times New Roman",serif;font-size:18px;line-height:1.42;font-weight:normal}',
    '.tp-jroot .tp-fb.ok{border-left:4.5px solid #2F7D3B;background:#EDF6EE;color:#1D3A25}',
    '.tp-jroot .tp-fb.no{border-left:4.5px solid #B8432F;background:#FBF0EC;color:#47231A}',
    '.tp-jroot .tp-scorebig{font-family:Georgia,"Times New Roman",serif;font-size:56px;font-weight:bold;color:#0E2A47;line-height:1.05}',
    '.tp-jroot .tp-revq{margin:0;font-family:Georgia,"Times New Roman",serif;font-size:20px;font-weight:bold;line-height:1.4;color:#1B2430}',
    '.tp-jroot .tp-reva{font-family:Georgia,"Times New Roman",serif;font-size:17.5px;font-weight:normal;line-height:1.42;color:#1B2430;margin-top:6px}',
    '.tp-jroot .tp-reva b{font-family:Verdana,Geneva,sans-serif;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#3D4B5C;margin-right:5px;font-weight:bold}',
    '.tp-jroot .tp-write{display:block;width:100%;font-family:Georgia,"Times New Roman",serif;font-size:20px;line-height:1.45;min-height:92px;padding:11px 15px;border:1px solid #E4DAC5;border-radius:6px;background:#FFFDF7;color:#1B2430;margin-top:10px;resize:none}',
    '.tp-jroot .tp-table{width:100%;border-collapse:collapse;margin:0}',
    '.tp-jroot .tp-table th{font-family:Verdana,Geneva,sans-serif;font-size:10.5px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#8B7E67;border:0;border-bottom:2px solid #D7E0EA;padding:2px 12px 6px;text-align:left;background:none}',
    '.tp-jroot .tp-table td{font-family:Georgia,"Times New Roman",serif;font-size:19px;font-weight:normal;color:#1B2430;border:0;border-top:1px solid #EDF2F7;padding:7px 12px}',
    '.tp-jroot .tp-table tbody tr:first-child td{border-top:0}',
    '.tp-jroot .tp-stephead{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase;color:#3D4B5C}',
    '.tp-jroot .tp-dots{display:flex;align-items:center;gap:5px}',
    '.tp-jroot .tp-dot{width:8px;height:8px;background:#D7E0EA}',
    '.tp-jroot .tp-dot.on{background:#0E2A47}',
    '.tp-jroot .tp-step-t{font-family:Georgia,"Times New Roman",serif;font-size:25px;font-weight:bold;line-height:1.25;color:#0E2A47;margin:3px 0 0}',
    '.tp-jroot .tp-board{margin-top:10px;border-radius:6px;padding:12px 18px;font-family:Georgia,"Times New Roman",serif;font-size:22px;line-height:1.4;font-weight:normal;box-shadow:none;background:#0E2A47;color:#FFFDF7}',
    '.tp-jroot .tp-qopts{display:flex;flex-direction:column;gap:8px;margin-top:10px}',
    '.tp-jroot .tp-qopt{min-height:46px;width:100%;text-align:left;font-family:Georgia,"Times New Roman",serif;font-size:19px;font-weight:normal;line-height:1.32;border-radius:9px;border:2px solid #C3D2E2;background:#fff;cursor:pointer;color:#1B2430;padding:8px 15px;box-shadow:none}',
    '.tp-jroot .tp-qopt:hover{border-color:#195D9C}',
    '.tp-jroot .tp-qopt.sel{border-color:#0E2A47;background:#E8F1F9;box-shadow:none}',
    '.tp-jroot .tp-qopt.right{border-color:#2F7D3B;background:#EDF6EE}',
    '.tp-jroot .tp-qopt.wrong{border-color:#B8432F;background:#FBF0EC}',
    '.tp-jroot .tp-qopt.lock{cursor:default}',
    '.tp-jroot .tp-reslist{flex:0 0 auto;gap:8px;margin-top:14px}',
    '.tp-jroot .tp-resbtn{flex:0 0 auto;min-height:70px;border:1px solid #D7E0EA;border-left:5px solid #0E2A47;border-radius:9px;box-shadow:0 2px 10px rgba(14,42,71,.07)}',
    '.tp-jroot .tp-resname{font-family:Georgia,"Times New Roman",serif;font-size:21px;font-weight:bold;letter-spacing:0;color:#0E2A47}',
    '.tp-jroot .tp-resdesc{font-family:Verdana,Geneva,sans-serif;font-size:12.5px;line-height:1.4;font-weight:normal;color:#5A6472}',
    '.tp-jroot .tp-saved{font-weight:normal}',
    '.tp-jroot .tp-ck-days{display:flex;align-items:center;gap:6px;margin-top:4px}',
    '.tp-jroot .tp-ck-dlab{font-family:Verdana,Geneva,sans-serif;font-size:10.5px;font-weight:bold;letter-spacing:1.9px;text-transform:uppercase;color:#8B7E67;margin-right:4px}',
    '.tp-jroot .tp-clock-day{flex:1 1 0;min-height:40px;border:1.5px solid #C3D2E2;border-radius:99px;background:#fff;color:#0E2A47;cursor:pointer;font-family:Verdana,Geneva,sans-serif;font-size:13.5px;font-weight:bold;box-shadow:none}',
    '.tp-jroot .tp-clock-day.sel{background:#0E2A47;border-color:#0E2A47;color:#fff}',
    '.tp-jroot .tp-ck-body{display:flex;gap:18px;align-items:stretch;margin-top:9px}',
    '.tp-jroot .tp-ck-right{flex:0 0 250px;display:flex;flex-direction:column;gap:6px}',
    '.tp-jroot .tp-ck-rlab,.tp-jroot .tp-ck-mlab,.tp-jroot .tp-ck-bwho{font-family:Verdana,Geneva,sans-serif;font-size:10.5px;font-weight:bold;letter-spacing:1.9px;text-transform:uppercase;color:#8B7E67}',
    '.tp-jroot .tp-clock-trustnum{font-family:Georgia,"Times New Roman",serif;font-size:34px;font-weight:bold;color:#0E2A47;line-height:1}',
    '.tp-jroot .tp-ck-of{font-family:Verdana,Geneva,sans-serif;font-size:11px;font-weight:bold;color:#5A6472}',
    '.tp-jroot .tp-ck-meter{background:#FBFCFE;border:1px solid #D7E0EA;border-radius:9px;padding:10px 14px 11px;box-shadow:none}',
    '.tp-jroot .tp-ck-bubblecard{background:#FBFCFE;border:1px solid #D7E0EA;border-radius:9px;padding:10px 14px 11px;box-shadow:none}',
    '.tp-jroot .tp-ck-bubblecard .tp-bubble{background:#F3F6FA;border-radius:9px;border-bottom-left-radius:3px;padding:8px 12px;margin-top:5px;font-family:Georgia,"Times New Roman",serif;font-size:18px;font-weight:normal;line-height:1.4;color:#1B2430}',
    '.tp-jroot .tp-ck-note{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:15px;line-height:1.4;font-weight:normal;color:#44515F;margin-top:6px}',
    '.tp-jroot .tp-switch{min-height:42px;border-radius:9px;border:1.5px solid #C3D2E2;background:#fff;color:#0E2A47;font-family:Verdana,Geneva,sans-serif;font-size:13px;font-weight:bold;line-height:1.2}',
    '.tp-jroot .tp-switch.on{border-color:#0E2A47;background:#E8F1F9}',
    '.tp-jroot .tp-reply{margin-top:14px}',
    '.tp-jroot .tp-reply-who{font-family:Verdana,Geneva,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1.9px;text-transform:uppercase;color:#8B7E67}',
    '.tp-jroot .tp-reply .tp-bubble{display:block;width:auto;max-width:100%;background:#fff;border:1px solid #D7E0EA;border-left:5px solid #0E2A47;border-radius:9px;padding:11px 17px;margin:0;font-family:Georgia,"Times New Roman",serif;font-size:19px;font-weight:normal;line-height:1.45;color:#1B2430}',
    '.tp-jroot .tp-rxtag{font-family:Verdana,Geneva,sans-serif;font-size:11px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;border-radius:4px;padding:3px 9px}',
    '.tp-coverui .tp-cover-title{font-family:Georgia,"Times New Roman",serif;font-weight:bold;letter-spacing:-.3px}',
    '.tp-coverui .tp-cover-badge{background:none;padding:0;color:#F2B33D;letter-spacing:2.4px;font-size:12.5px}',
    '.tp-coverui .tp-cover-job{font-family:Verdana,Geneva,sans-serif;font-size:18px;line-height:1.45;font-weight:bold;color:#F2F4F7;text-shadow:0 1px 8px rgba(0,0,0,.9);border-left:4px solid #F2B33D;padding-left:14px;margin:12px 0 0;max-width:62ch}',
    '.wg-m .tp-jduo{display:block}',
    '.wg-m .tp-jduo>*{margin-top:8px}',
    '.wg-m .tp-jops{gap:6px;margin-top:7px}',
    '.wg-m .tp-jcell{padding:6px 10px 7px;border-radius:8px}',
    '.wg-m .tp-jcell .tp-cellbtn{font-size:14px}',
    '.wg-m .tp-jalt{font-size:12px;padding:9px 18px}',
    '.wg-m .tp-jnextrow{flex-wrap:wrap}',
    '.wg-m .tp-jsub{font-size:12.5px;margin-top:5px}',
    '.wg-m .tp-jhand{font-size:12.5px;margin-top:6px}',
    '.wg-m .tp-jrowhead{font-size:10px}',
    '.wg-m .tp-jpromhap{font-size:13px}',
    '.wg-m .tp-jpromhap em{font-size:8px}',
    '.wg-m .tp-jinbox-subj{font-size:15px}',
    '.wg-m .tp-jqbar{margin-top:9px}',
    '.wg-m .tp-jqbar .tp-qprog{font-size:8.5px;letter-spacing:1.2px}',
    '.wg-m .tp-jroot .tp-write{font-size:14px;min-height:76px;padding:8px 10px}',
    '.wg-m .tp-jroot .tp-qopt{font-size:13px;padding:7px 10px;min-height:36px}',
    '.wg-m .tp-jroot .tp-table th{font-size:8px;letter-spacing:1px;padding:2px 6px 4px}',
    '.wg-m .tp-jroot .tp-table td{font-size:12.5px;padding:4px 6px}',
    '.wg-m .tp-jroot .tp-scorebig{font-size:34px}',
    '.wg-m .tp-jroot .tp-revq{font-size:14.5px}',
    '.wg-m .tp-jroot .tp-reva{font-size:13px}',
    '.wg-m .tp-jroot .tp-reva b{font-size:8.5px}',
    '.wg-m .tp-jroot .tp-reslist{gap:8px;margin-top:8px}',
    '.wg-m .tp-jroot .tp-resname{font-size:16px}',
    '.wg-m .tp-jroot .tp-resdesc{font-size:11.5px}',
    '.wg-m .tp-jroot .tp-resbtn{min-height:56px}',
    '.wg-m .tp-jroot .tp-board{font-size:16px;padding:9px 12px}',
    '.wg-m .tp-jroot .tp-step-t{font-size:16px}',
    '.wg-m .tp-jroot .tp-clock-trustnum{font-size:24px}',
    '.wg-m .tp-jroot .tp-clock-day{min-height:42px}',
    '.wg-m .tp-jroot .tp-switch{min-height:44px}',
    '.wg-m .tp-jroot .tp-ck-right{flex:0 0 auto}',
    '.wg-m .tp-jroot .tp-ck-body{gap:8px;margin-top:7px}',
    '.wg-m .tp-jroot .tp-ck-meter,.wg-m .tp-jroot .tp-ck-bubblecard{padding:8px 10px 9px}',
    '.wg-m .tp-jroot .tp-ck-bubblecard .tp-bubble{font-size:13px;padding:7px 10px}',
    '.wg-m .tp-jroot .tp-ck-note{font-size:11px}',
    '.wg-m .tp-jroot .tp-reply .tp-bubble{font-size:13px;padding:8px 11px}',
    '.wg-m .tp-jroot .tp-rxtag{font-size:8.5px;letter-spacing:1px}',
    '.wg-m .tp-jroot .tp-fb{font-size:12.5px;margin-top:7px;padding:7px 10px 8px}',
    '.wg-m .tp-coverui .tp-cover-job{font-size:12.5px;margin-top:8px;padding-left:10px}'
  ].join('\n');

  function inject() {
    if (document.getElementById('tp-css')) return;
    var st = document.createElement('style');
    st.id = 'tp-css';
    st.appendChild(document.createTextNode(TP_CSS));
    document.head.appendChild(st);
  }

  function head(s) {
    var h = SC.div('tp-head');
    h.innerHTML = '<span class="tp-tag">' + SC.esc(s.lead || 'LD01-U02') + '</span>' +
      '<h1 class="tp-title">' + SC.esc(s.title || '') + '</h1>' +
      (s.copy ? '<p class="tp-copy">' + SC.esc(s.copy) + '</p>' : '');
    return h;
  }

  /* coach card (D5): a circular 44-56px portrait plus a name/role line. The coach
     sits with the learner on TEACHING screens only; scored Phase F screens carry
     no coach field in the register, so she never renders there. */
  function coachCard(text) {
    var c = SC.div('tp-coach');
    var av = SC.div('tp-coach-av');
    var im = document.createElement('img');
    im.src = MENTOR_IMG;
    im.alt = 'Portrait of Mrs. Adaeze Nwosu, your leadership coach';
    im.addEventListener('error', function () {
      /* loud-free fallback: initials, never a broken glyph box */
      if (im.parentNode) im.parentNode.removeChild(im);
      av.appendChild(document.createTextNode('AN'));
    });
    av.appendChild(im);
    c.appendChild(av);
    c.appendChild(SC.div(null,
      '<div class="tp-coach-name">Mrs. Adaeze Nwosu &mdash; your leadership coach</div>' +
      '<div class="tp-coach-text">' + SC.esc(text) + '</div>'));
    return c;
  }

  /* photographic plate affordance (D3): desktop a ~34% photo column beside the
     content, below desktop width a top band (full width, natural aspect ratio).
     Owner 2026-12-16: the WHOLE photo is shown — the frame carries a blurred
     echo of the same photo behind it, the photo itself is object-fit:contain
     (desktop) or full-width natural aspect (phone). The caption chip carries
     plain words over a scrim; the Ken Burns drift lives inside the
     overflow-hidden frame so no layout box can move. */
  function plateFrame(imgSrc, cap, cls) {
    var f = SC.div(cls);
    var echo = document.createElement('img');
    echo.className = 'tp-plateecho';
    echo.setAttribute('aria-hidden', 'true');
    echo.alt = '';
    echo.src = imgSrc;
    f.appendChild(echo);
    var im = document.createElement('img');
    im.className = 'tp-plateimg tp-kb';
    im.src = imgSrc;
    im.alt = cap || '';
    f.appendChild(im);
    f.appendChild(SC.div('tp-platescrim'));
    if (cap) f.appendChild(SC.div('tp-platecap', SC.esc(cap)));
    return f;
  }

  /* evidence artefact (D4): the photograph supplies authenticity, the HTML panel
     supplies the verbatim readable record. Generated glyphs are never the record. */
  function artefactPanel(a, cls) {
    var p = SC.div(cls);
    var h = '<div class="tp-lab">What the record says</div><ul>';
    for (var i = 0; i < (a.record || []).length; i++) {
      h += '<li>' + SC.esc(a.record[i]) + '</li>';
    }
    h += '</ul>';
    p.innerHTML = h;
    return p;
  }

  function intentBar(text) {
    var b = SC.div('tp-intent');
    b.innerHTML = '<span class="k">Your one job</span><span>' + SC.esc(text) + '</span>';
    return b;
  }

  /* a gloss is the plain-words meaning of whatever sits above it: a concept, a
     criterion, or a word of assessment grammar ("Met", "Not met", "evidence"). */
  function gloss(key, text) {
    var g = SC.div('tp-gloss');
    g.innerHTML = '<span class="gk">' + SC.esc(key) + '</span>' + SC.esc(text);
    return g;
  }

  function hint(text) {
    return SC.div('tp-hint', SC.esc(text));
  }
  /* the professional words stay - they are what the course teaches - but they never
     appear bare: every Met/Not met and every C-code travels with its plain meaning. */
  var MEAN = { 'Met': 'the record shows it', 'Not met': 'it is not there' };
  function checkName(code) {
    var m = /^C(\d+)$/i.exec(code || '');
    return m ? ('Criterion ' + m[1]) : (code || '');
  }

  function scriptCard(d) {
    /* a record that already carries its own quotation marks is not wrapped again */
    var t = d.script || '';
    var qo = /^[\u201c"]/.test(t) ? '' : '&ldquo;';
    var qc = /[\u201d"]$/.test(t) ? '' : '&rdquo;';
    return SC.div('tp-card',
      '<span class="tp-ptag">' + SC.esc(d.pupil || 'The record') + '</span>' +
      '<div class="tp-script">' + qo + SC.esc(t) + qc + '</div>');
  }

  function pricesRow(items) {
    var w = SC.div('tp-prices');
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.said !== undefined || it.happened !== undefined) {
        /* PROMISES card: what he said / what happened — driven by data fields. */
        w.appendChild(SC.div('tp-price tp-promise',
          '<div class="tp-price-shop">' + SC.esc(it.name) + '</div>' +
          '<div class="tp-price-lab">' + SC.esc(it.labSaid || 'What he said') + '</div>' +
          '<div class="tp-price-said">&ldquo;' + SC.esc(it.said) + '&rdquo;</div>' +
          '<div class="tp-price-lab">' + SC.esc(it.labHappened || 'What happened') + '</div>' +
          '<div class="tp-price-hap">' + SC.esc(it.happened) + '</div>'));
      } else {
        w.appendChild(SC.div('tp-price',
          '<div class="tp-price-shop">' + SC.esc(it.name) + '</div>' +
          '<div class="tp-price-qty">' + SC.esc(it.qty) + '</div>' +
          '<div class="tp-price-val">' + SC.esc(it.price) + '</div>'));
      }
    }
    return w;
  }

  function btn(label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'tp-btn' + (cls ? ' ' + cls : '');
    b.textContent = label;
    if (fn) b.addEventListener('click', fn);
    return b;
  }

  function priceItems(d) {
    var ctx = d.ctx || [];
    for (var i = 0; i < ctx.length; i++) {
      if (ctx[i] && ctx[i].kind === 'prices') return ctx[i].items;
    }
    return [];
  }

  /* ---------------- S02a — meet the lesson (story only, no decision) ---------------- */
  function buildCaseStory(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var root = SC.div('tp-jroot');
    var lo = d.labOutcome || 'Her learning outcome';
    var lt = d.labTask || 'Her pupil-facing task';
    var rail = d.hero ? '<aside class="tp-jrail"><figure class="tp-jpostcard">' +
      '<img src="' + SC.esc(d.hero) + '" alt="' + SC.esc(s.title || '') + '">' +
      '</figure></aside>' : '';
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      jRecord(d.badge || 'The case', d.heroSub || s.copy || '', null, 'tp-jrecj') +
      '<div class="tp-jduo">' +
      '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(lo) + '</div>' +
      '<p class="tp-jcheck">' + SC.esc(d.outcome || '') + '</p></section>' +
      '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(lt) + '</div>' +
      '<p class="tp-jcheck">&ldquo;' + SC.esc(d.task || '') + '&rdquo;</p></section>' +
      '</div>' +
      jFoot('', 'Plain words', [
        { k: lo + ', in plain words', t: d.glOutcome },
        { k: lt + ', in plain words', t: d.glTask }
      ], true) +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + rail + '</div>';
    inner.appendChild(root);
    wireJ(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  /* ---------------- S02b — the two labels, and the gap they expose ---------------- */
  function buildCasePrices(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var items = priceItems(d);
    var duo = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      duo += '<section class="tp-jrecord tp-jprom"><div class="tp-jrechead"><span>' + SC.esc(it.name || '') + '</span></div>' +
        '<p class="tp-jscript">&ldquo;' + SC.esc(it.said || '') + '&rdquo;</p>' +
        '<p class="tp-jpromhap"><em>' + SC.esc(it.labHappened || 'What happened') + '</em>' + SC.esc(it.happened || '') + '</p></section>';
    }
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<div class="tp-jduo">' + duo + '</div>' +
      jFoot('', 'Plain words', [{ k: 'What this pair is for', t: d.glPrices }], true) +
      (d.coach ? jCoach(d.coach) : '') +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    wireCoachImg(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  /* ---------------- S04a — mentor video: one idea, watched once ---------------- */
  function buildWatch(inner, s) {
    var d = s.data || {};
    var root = SC.div('tp-root');
    root.appendChild(head(s));
    root.appendChild(intentBar(d.intent || 'Press play and watch once.'));

    /* tight: the Continue row sits BELOW the columns, so the columns must not
       absorb the 720-box slack or the row is pushed under the control deck. */
    var cols = SC.div('tp-cols tight');
    var left = SC.div('tp-col narrow');
    var right = SC.div('tp-col');
    cols.appendChild(left); cols.appendChild(right);
    root.appendChild(cols);

    /* video card: click-to-play only, poster, captions track */
    var vc = SC.div('tp-card');
    var avail = window.SAGACIA_MEDIA_AVAILABLE;
    var trBox = SC.div(null);
    trBox.className = 'tp-tr';
    trBox.style.display = 'none';
    trBox.appendChild(document.createTextNode(d.transcript || ''));
    if (avail && avail.mentor && d.video) {
      var v = document.createElement('video');
      v.className = 'tp-video';
      v.setAttribute('controls', 'controls');
      v.setAttribute('preload', 'metadata');
      v.setAttribute('poster', d.poster || d.video.replace(/\.mp4$/, '_poster.jpg'));
      v.setAttribute('src', d.video);
      v.setAttribute('aria-label', 'Mentor video \u2014 ' + (s.title || ''));
      if (d.captions) {
        var tr = document.createElement('track');
        tr.kind = 'captions';
        tr.src = d.captions;
        tr.srclang = 'en';
        tr.label = 'English';
        v.appendChild(tr);
      }
      vc.appendChild(v);
      v.addEventListener('error', function () {
        vc.innerHTML = '<div class="tp-note">Mentor video slot: ' + SC.esc(d.video) +
          ' \u2014 the transcript link beside it carries the same words.</div>';
      });
    } else {
      vc.appendChild(SC.div('tp-note', 'Mentor video slot: ' + SC.esc(d.video || '') +
        ' \u2014 the transcript link beside it carries the same words.'));
    }
    left.appendChild(vc);

    /* the idea is STATED beside the video: watching alone leaves the learner to infer
       the test, and inference is exactly where a course becomes vague. */
    if (d.glConcept) right.appendChild(gloss('The idea in plain words', d.glConcept));
    right.appendChild(SC.div('tp-vnote', 'Plays on your click. Captions on the CC button.'));
    /* a quiet text link, not a competing pill: the transcript is an access route to the
       same words, never a second activity on this screen. */
    var trBtn = document.createElement('button');
    trBtn.type = 'button';
    trBtn.className = 'tp-link';
    trBtn.textContent = 'Read the video transcript';
    trBtn.addEventListener('click', function () {
      var open = trBox.style.display !== 'none';
      trBox.style.display = open ? 'none' : 'block';
      trBtn.textContent = open ? 'Read the video transcript' : 'Hide the video transcript';
    });
    right.appendChild(trBtn);
    right.appendChild(trBox);

    var row = SC.div('tp-row');
    row.appendChild(btn('Continue', 'gold', function () { SC.goToScreen(s.n + 1); }));
    root.appendChild(row);
    inner.appendChild(root);
  }

  /* ---------------- S04b — replay the mentor's moves, one tap at a time ---------------- */
  function buildMoves(inner, s) {
    var d = s.data || {};
    var st = SC.state();
    var steps = d.steps || [];
    var nh = nextHint(s);
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard">' +
      '<div class="tp-jhead tp-stephead"><span class="tp-steplab"></span><span class="tp-dots" aria-hidden="true"></span></div>' +
      '<p class="tp-jcheck tp-step-t"></p>' +
      '<div class="tp-board"></div>' +
      jFoot('', 'How to follow', [{ k: 'How to follow', t: d.glHow }], true) +
      '</section>' +
      '<div class="tp-jcoachwrap"></div>' +
      '<div class="tp-jnextrow"></div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);

    var prev = st.resp ? st.resp(s.id) : undefined;
    var idx = (prev && typeof prev.st === 'number') ? prev.st : 0;
    if (idx < 0 || idx >= steps.length) idx = 0;

    var labEl = root.querySelector('.tp-steplab');
    var dotsEl = root.querySelector('.tp-dots');
    var tEl = root.querySelector('.tp-step-t');
    var boardEl = root.querySelector('.tp-board');
    var coachWrap = root.querySelector('.tp-jcoachwrap');
    var row = root.querySelector('.tp-jnextrow');

    function render() {
      var sp = steps[idx] || { t: '', board: [] };
      var dots = '';
      for (var i = 0; i < steps.length; i++) dots += '<span class="tp-dot' + (i <= idx ? ' on' : '') + '"></span>';
      labEl.textContent = 'Mentor move ' + (idx + 1) + ' of ' + steps.length;
      dotsEl.innerHTML = dots;
      tEl.textContent = sp.t || '';
      var bh = '';
      for (var j = 0; j < (sp.board || []).length; j++) bh += '<span class="ln">' + SC.esc(sp.board[j]) + '</span>';
      boardEl.innerHTML = bh;
      coachWrap.innerHTML = sp.coach ? jCoach(sp.coach) : '';
      wireCoachImg(coachWrap);
      row.innerHTML = '';
      if (idx < steps.length - 1) {
        row.appendChild(jBtn('Next move', '', function () {
          idx++;
          if (st.resp) st.resp(s.id, { st: idx });
          st.save();
          render();
        }));
      } else {
        row.appendChild(jBtn('Continue', '', function () { SC.goToScreen(s.n + 1); }));
        if (nh) row.appendChild(SC.div('tp-jnexthint', SC.esc(nh)));
      }
      fitPlateNow(root);
    }
    render();
    watchPlateRoot(root);
  }

  /* ---------------- pass 14: the judgement restyle (owner-approved studies) ----------------
     S10 model rev-3: record card, a three-row mark card (quote / criterion / mark) and one
     "Click/Tap for more explanation" popover holding the three plain-words notes.
     The nine judge screens share ONE template: record card, criterion card with two
     word + meaning choice cells, consequence feedback, coach only on the miss. */

  var JMARK_SVG = '<svg viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4.6 Q9 1.6 16 4.4 T30 4.5 T44 4.4 T58 4.5 T72 4.4 T86 4.5 T100 4.4 T114 4.5" fill="none" stroke="#B8432F" stroke-width="1.7" stroke-linecap="round"/></svg>';

  function jHead(s) {
    return '<div class="tp-jphase">' + SC.esc(s.lead || '') + '</div>' +
      '<h1 class="tp-jh1">' + SC.esc(s.title || '') + '</h1>';
  }

  /* the record card; an optional phrase gets the pen stroke under it (S10 marks
     "He did not call." on the model record). */
  function jRecord(pupil, script, markPhrase, cls) {
    var t = script || '';
    var body;
    var at = markPhrase ? t.indexOf(markPhrase) : -1;
    if (at >= 0) {
      body = SC.esc(t.slice(0, at)) +
        '<span class="tp-jmarked">' + SC.esc(markPhrase) + JMARK_SVG + '</span>' +
        SC.esc(t.slice(at + markPhrase.length));
    } else {
      body = SC.esc(t);
    }
    return '<section class="tp-jrecord' + (cls ? ' ' + cls : '') + '">' +
      '<div class="tp-jrechead"><span>' + SC.esc(pupil || 'The record') + '</span></div>' +
      '<p class="tp-jscript">' + body + '</p></section>';
  }

  function jGbtn() {
    return '<button type="button" class="tp-gbtn"><span class="tp-gdesk">Click</span><span class="tp-gmob">Tap</span> for more explanation &mdash; in plain words</button>';
  }

  function jCoach(text) {
    return '<div class="tp-jcoach">' +
      '<img src="' + MENTOR_IMG + '" alt="Portrait of Mrs. Adaeze Nwosu, your leadership coach">' +
      '<div><span class="tp-jconame">Mrs. Adaeze Nwosu &middot; your leadership coach</span>' +
      '<span class="tp-jcotext">' + SC.esc(text) + '</span></div></div>';
  }

  /* "Next: ..." from the player's own screen list (gen_full.py publishes
     window.SAGACIA_SCREEN_TITLES right after SCREENS; s.n is 1-based, so the next
     screen's title sits at index s.n). Falls back to '' and the hint is omitted. */
  function nextHint(s) {
    var tt = window.SAGACIA_SCREEN_TITLES || [];
    var t = tt[s.n] || '';
    if (!t) return '';
    return 'Next: ' + t.charAt(0).toLowerCase() + t.slice(1);
  }

  /* one listener on the root: the popover button toggles the screen's single note */
  function wireJ(root) {
    root.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== root && !(t.className && (' ' + t.className + ' ').indexOf(' tp-gbtn ') >= 0)) t = t.parentNode;
      if (!t || t === root) return;
      var n = root.querySelector('.tp-jnote');
      if (!n) return;
      n.className = 'tp-jnote' + ((' ' + n.className + ' ').indexOf(' on ') >= 0 ? '' : ' on');
    });
  }

  function wireCoachImg(root) {
    var ims = root.querySelectorAll('.tp-jcoach img');
    for (var i = 0; i < ims.length; i++) {
      ims[i].addEventListener('error', function () {
        if (this.parentNode) this.parentNode.removeChild(this);
      });
    }
  }

  /* ---- pass 15: shared pieces of the editorial template (the 41 rolled-out screens) ---- */

  /* postcard rail: the artefact exhibit when the screen carries one, else the plate photo */
  function jRail(d) {
    var rail = '';
    if (d.artefact) {
      var a = d.artefact;
      rail = '<figure class="tp-jpostcard tp-jpostart">' +
        '<img src="' + SC.esc(a.img || '') + '" alt="' + SC.esc(a.what || '') + '">' +
        (a.what ? '<figcaption class="tp-jpostcap">' + SC.esc(a.what) + '</figcaption>' : '') +
        '</figure><div class="tp-jexhibit"><div class="tp-jexhhead">What the record says</div><ul class="tp-jexhlist">';
      for (var i = 0; i < (a.record || []).length; i++) rail += '<li>' + SC.esc(a.record[i]) + '</li>';
      rail += '</ul></div>';
    } else if (d.plateImg) {
      rail = '<figure class="tp-jpostcard">' +
        '<img src="' + SC.esc(d.plateImg) + '" alt="' + SC.esc(d.plateCap || '') + '">' +
        (d.plateCap ? '<figcaption class="tp-jpostcap">' + SC.esc(d.plateCap) + '</figcaption>' : '') +
        '</figure>';
    }
    return rail ? '<aside class="tp-jrail">' + rail + '</aside>' : '';
  }

  /* the plain-words popover: items = [{k: label, t: text}, ...] */
  function jNote(title, items) {
    var h = '<div class="tp-jnote"><b>' + SC.esc(title || 'Plain words') + '</b>';
    for (var i = 0; i < items.length; i++) {
      if (items[i] && items[i].t) {
        h += '<p>' + (items[i].k ? '<em>' + SC.esc(items[i].k) + '</em>' : '') + SC.esc(items[i].t) + '</p>';
      }
    }
    return h + '</div>';
  }

  /* the foot of the editorial card: the italic rule line + the explanation button when
     there is at least one note. bare = no top divider (card already ends in a row). */
  function jFoot(rule, title, items, bare) {
    var notes = [];
    for (var i = 0; i < (items || []).length; i++) if (items[i] && items[i].t) notes.push(items[i]);
    if (!rule && !notes.length) return '';
    return '<div class="tp-jfoot' + (bare ? ' bare' : '') + (rule ? '' : ' solo') + '">' +
      (rule ? '<span class="tp-jrule">' + SC.esc(rule) + '</span>' : '') +
      (notes.length ? jGbtn() + jNote(title, notes) : '') +
      '</div>';
  }

  /* the word + caption choice cells, editorial style: navy cell when selected */
  function jOps(choices) {
    var h = '<div class="tp-jops">';
    for (var i = 0; i < (choices || []).length; i++) {
      var c = choices[i];
      h += '<div class="tp-jcell" data-i="' + i + '"><button type="button" class="tp-cellbtn" aria-pressed="false">' +
        '<span class="tp-jchword">' + SC.esc(c.v) + '</span></button>' +
        (c.cap ? '<span class="tp-jchcap">' + SC.esc(c.cap) + '</span>' : '') + '</div>';
    }
    return h + '</div>';
  }

  /* the editorial pill button; variant: '' navy, 'sec' quiet, 'alt' outlined */
  function jBtn(label, variant, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = variant === 'alt' ? 'tp-jalt' : ('tp-jcontinue' + (variant === 'sec' ? ' sec' : ''));
    b.textContent = label;
    if (fn) b.addEventListener('click', fn);
    return b;
  }

  /* ---------------- S10 — the mentor's model judgement (rev-3 restyle) ---------------- */
  function buildModel(inner, s) {
    var d = s.data || {};
    var mo = d.model || {};
    var crit = mo.crit || 'C1';
    var verdict = mo.verdict || 'Met';
    var nh = nextHint(s);
    var root = SC.div('tp-jroot');
    var rail = d.plateImg ? '<aside class="tp-jrail"><figure class="tp-jpostcard">' +
      '<img src="' + SC.esc(d.plateImg) + '" alt="' + SC.esc(d.plateCap || '') + '">' +
      (d.plateCap ? '<figcaption class="tp-jpostcap">' + SC.esc(d.plateCap) + '</figcaption>' : '') +
      '</figure></aside>' : '';
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      jRecord(d.pupil, d.script, 'He did not call.', 'tp-jrecj') +
      '<section class="tp-jcard">' +
      '<div class="tp-jhead">' + SC.esc(checkName(crit)) + ' (' + SC.esc(crit) + ') &mdash; marked for you by Mrs. Adaeze Nwosu</div>' +
      '<div class="tp-jrow"><span class="tp-jnum">1</span><span class="tp-jlab">Quote his record</span>' +
      '<span class="tp-jtxt">&ldquo;' + SC.esc(mo.evidence || '') + '&rdquo;</span></div>' +
      '<div class="tp-jrow"><span class="tp-jnum">2</span><span class="tp-jlab">State the criterion</span>' +
      '<span class="tp-jtxt">' + SC.esc(mo.text || '') + '</span></div>' +
      '<div class="tp-jrow"><span class="tp-jnum">3</span><span class="tp-jlab">Give your mark</span>' +
      '<span class="tp-jmark"><span class="tp-jvchip">' + SC.esc(verdict) + '</span>' +
      '<span class="tp-jmean">= ' + SC.esc(MEAN[verdict] || '') + '</span></span></div>' +
      '<div class="tp-jfoot"><span class="tp-jrule">' + SC.esc(mo.words || '') + '</span>' + jGbtn() +
      '<div class="tp-jnote"><b>Plain words &mdash; the three notes</b>' +
      (d.glWords ? '<p><em>The two words and the numbers</em>' + SC.esc(d.glWords) + '</p>' : '') +
      (d.glC1 ? '<p><em>' + SC.esc(checkName(crit)) + ' in plain words</em>' + SC.esc(d.glC1) + '</p>' : '') +
      (d.glModel ? '<p><em>What a judgement looks like</em>' + SC.esc(d.glModel) + '</p>' : '') +
      '</div></div></section>' +
      (d.coach ? jCoach(d.coach) : '') +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + rail + '</div>';
    inner.appendChild(root);
    wireJ(root);
    wireCoachImg(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  /* ---------------- judge — the learner's ONE judgement (9-screen template) ----------------
     Register-driven: S11, S12a, S12b, S15, S16, S19, S23, S25, S36. S36 reads its record
     (scriptFrom) and its criterion (critFrom) from the learner's own earlier answers and
     is a reflection (reflect: true), so any answer earns the ok state. */
  function buildJudge(inner, s) {
    var d = s.data || {};
    var st = SC.state();
    var lr = d.learner || {};
    if (d.scriptFrom && st.resp) {
      var sv = st.resp(d.scriptFrom);
      if (sv && sv.text) d.script = sv.text;
    }
    if (d.critFrom && st.resp) {
      var cv = st.resp(d.critFrom);
      if (cv && cv.text) lr.text = cv.text;
    }
    var crit = lr.crit || 'C2';
    var prev = st.resp ? st.resp(s.id) : undefined;
    var choice = (prev && prev.c2) ? prev.c2 : null;
    var submitted = !!(prev && prev.sub);
    var ok = !!(prev && prev.ok);
    var nh = nextHint(s);
    var root = SC.div('tp-jroot');

    var rail = '';
    if (d.artefact) {
      var a = d.artefact;
      rail = '<figure class="tp-jpostcard tp-jpostart">' +
        '<img src="' + SC.esc(a.img || '') + '" alt="' + SC.esc(a.what || '') + '">' +
        (a.what ? '<figcaption class="tp-jpostcap">' + SC.esc(a.what) + '</figcaption>' : '') +
        '</figure><div class="tp-jexhibit"><div class="tp-jexhhead">What the record says</div><ul class="tp-jexhlist">';
      for (var i = 0; i < (a.record || []).length; i++) rail += '<li>' + SC.esc(a.record[i]) + '</li>';
      rail += '</ul></div>';
    } else if (d.plateImg) {
      rail = '<figure class="tp-jpostcard">' +
        '<img src="' + SC.esc(d.plateImg) + '" alt="' + SC.esc(d.plateCap || '') + '">' +
        (d.plateCap ? '<figcaption class="tp-jpostcap">' + SC.esc(d.plateCap) + '</figcaption>' : '') +
        '</figure>';
    }
    if (rail) rail = '<aside class="tp-jrail">' + rail + '</aside>';

    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      jRecord(d.pupil, d.script, null, 'tp-jrecj') +
      '<section class="tp-jcard">' +
      '<div class="tp-jhead">' + SC.esc(checkName(crit)) + ' (' + SC.esc(crit) + ') &mdash; your judgement</div>' +
      '<p class="tp-jcheck">' + SC.esc(lr.text || '') + '</p>' +
      '<div class="tp-jchoices">' +
      '<button type="button" class="tp-jchoice" data-v="Met" aria-pressed="false"><span class="tp-jchword">Met</span><span class="tp-jchcap">' + SC.esc(MEAN['Met']) + '</span></button>' +
      '<button type="button" class="tp-jchoice" data-v="Not met" aria-pressed="false"><span class="tp-jchword">Not met</span><span class="tp-jchcap">' + SC.esc(MEAN['Not met']) + '</span></button>' +
      '</div>' +
      '<div class="tp-jfb" hidden><p class="tp-jfbtxt"></p></div>' +
      '<div class="tp-jfoot"><span class="tp-jrule">' + SC.esc(d.hint || '') + '</span>' + jGbtn() +
      '<div class="tp-jnote"><b>Plain words</b>' +
      (d.glC2 ? '<p><em>' + SC.esc(checkName(crit)) + ' in plain words</em>' + SC.esc(d.glC2) + '</p>' : '') +
      '</div></div></section>' +
      (d.coach ? jCoach(d.coach) : '') +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue" disabled>Check my marking</button>' +
      (nh ? '<span class="tp-jnexthint" hidden>' + SC.esc(nh) + '</span>' : '') +
      '</div></main>' + rail + '</div>';

    inner.appendChild(root);
    wireJ(root);
    wireCoachImg(root);

    var cells = root.querySelectorAll('.tp-jchoice');
    var fb = root.querySelector('.tp-jfb');
    var fbTxt = root.querySelector('.tp-jfbtxt');
    var coachEl = root.querySelector('.tp-jcoach');
    var btn = root.querySelector('.tp-jcontinue');
    var hintEl = root.querySelector('.tp-jnexthint');

    function persist() {
      if (st.resp) st.resp(s.id, { c2: choice, sub: submitted ? 1 : 0, ok: ok ? 1 : 0 });
      st.save();
    }

    function paint() {
      root.className = 'tp-jroot' + (submitted ? ' j-sub' : '');
      for (var k = 0; k < cells.length; k++) {
        var c = cells[k];
        var on = (choice === c.getAttribute('data-v'));
        c.className = 'tp-jchoice' + (on ? ' sel' : '');
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
        c.disabled = submitted;
      }
      fb.hidden = !submitted;
      if (submitted) {
        fb.className = 'tp-jfb ' + (ok ? 'ok' : 'no');
        fbTxt.textContent = ok ? (d.fbOk || '') : (d.fbNo || '');
      }
      /* the coach speaks only on the miss: on the asking state she would compete with
         the one decision the learner must make. */
      if (coachEl) coachEl.hidden = !(submitted && !ok);
      btn.className = 'tp-jcontinue' + ((submitted && !ok) ? ' sec' : '');
      btn.textContent = !submitted ? 'Check my marking' : (ok ? 'Continue' : 'Try again');
      btn.disabled = (!submitted && !choice);
      if (hintEl) hintEl.hidden = !(submitted && ok);
    }

    for (var ci = 0; ci < cells.length; ci++) {
      (function (c) {
        c.addEventListener('click', function () {
          if (submitted) return;
          var v = c.getAttribute('data-v');
          choice = (choice === v) ? null : v;
          paint();
        });
      })(cells[ci]);
    }

    btn.addEventListener('click', function () {
      if (submitted) {
        if (ok) { SC.goToScreen(s.n + 1); return; }
        /* retry: the missed choice is cleared; the record stays in view */
        choice = null; submitted = false; ok = false;
        persist(); paint(); return;
      }
      if (!choice) return;
      submitted = true;
      ok = lr.reflect ? true : (choice === lr.answer);
      if (window.KW_SOUND) window.KW_SOUND.sfx(ok ? 'kw_sting_right' : 'kw_sting_wrong');
      persist(); paint();
    });

    paint();
    watchPlateRoot(root);
  }


  /* ---------------- pick: one decision among glossed choices ---------------- */
  function buildPick(inner, s, scored) {
    var d = s.data || {};
    var st = SC.state();
    var nh = nextHint(s);
    var notes = [];
    if (d.glChoices) notes.push({ k: 'The choices in plain words', t: d.glChoices });
    if (d.glOutcome) notes.push({ k: 'In plain words', t: d.glOutcome });
    var recs = '';
    if (d.script) recs += jRecord(d.pupil, d.script, null, 'tp-jrecj');
    var items = priceItems(d);
    for (var pi = 0; pi < items.length; pi++) {
      var it = items[pi];
      recs += '<section class="tp-jrecord tp-jrecj"><div class="tp-jrechead"><span>' + SC.esc(it.name || '') + '</span></div>' +
        '<p class="tp-jscript">&ldquo;' + SC.esc(it.said || '') + '&rdquo;</p>' +
        (it.happened ? '<p class="tp-jpromhap"><em>' + SC.esc(it.labHappened || 'What happened') + '</em>' + SC.esc(it.happened) + '</p>' : '') + '</section>';
    }
    if (d.passage) recs += jRecord('The passage', d.passage, null, 'tp-jrecj');
    if (d.bench) recs += jRecord('The bench', d.bench, null, 'tp-jrecj');
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      recs +
      '<section class="tp-jcard">' +
      '<div class="tp-jhead">' + (scored ? 'Check ' + (d.check || 1) + ' of 3 &mdash; scored' : 'Your choice') + '</div>' +
      '<p class="tp-jcheck">' + SC.esc(d.stem || d.q || '') + '</p>' +
      jOps(d.choices) +
      '<div class="tp-jfb" hidden><p class="tp-jfbtxt"></p></div>' +
      jFoot('', 'Plain words', notes, true) +
      '</section>' +
      '<div class="tp-jcoachwrap"></div>' +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue" disabled>' + (scored ? 'Submit my answer' : 'Check my choice') + '</button>' +
      (nh ? '<span class="tp-jnexthint" hidden>' + SC.esc(nh) + '</span>' : '') +
      '</div></main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);

    var prev = st.resp ? st.resp(s.id) : undefined;
    var pick = (prev && typeof prev.pick === 'number') ? prev.pick : null;
    var submitted = !!(prev && prev.sub);
    var ok = !!(prev && prev.ok);

    var cells = root.querySelectorAll('.tp-jcell');
    var fb = root.querySelector('.tp-jfb');
    var fbTxt = root.querySelector('.tp-jfbtxt');
    var coachWrap = root.querySelector('.tp-jcoachwrap');
    var btn = root.querySelector('.tp-jcontinue');
    var hintEl = root.querySelector('.tp-jnexthint');

    function persist() {
      if (st.resp) st.resp(s.id, { pick: pick, sub: submitted ? 1 : 0, ok: ok ? 1 : 0 });
      st.save();
    }

    function paint() {
      for (var k = 0; k < cells.length; k++) {
        var cell = cells[k];
        var cb = cell.querySelector('.tp-cellbtn');
        var on = (pick === k);
        cell.className = 'tp-jcell' + (on ? ' sel' : '') + (submitted ? ' dis' : '');
        cb.className = 'tp-cellbtn' + (on ? ' sel' : '');
        cb.setAttribute('aria-pressed', on ? 'true' : 'false');
        cb.disabled = submitted;
      }
      fb.hidden = !submitted;
      if (submitted) {
        fb.className = 'tp-jfb ' + (ok ? 'ok' : 'no');
        fbTxt.textContent = ok ? (d.fbOk || '') : (d.fbNo || '');
      }
      /* the coach speaks only on the miss: asking state stays one decision. */
      coachWrap.innerHTML = (submitted && !ok && d.coach) ? jCoach(d.coach) : '';
      wireCoachImg(coachWrap);
      btn.className = 'tp-jcontinue' + ((submitted && !ok) ? ' sec' : '');
      btn.textContent = !submitted ? (scored ? 'Submit my answer' : 'Check my choice') : (ok ? 'Continue' : 'Retry');
      btn.disabled = (!submitted && pick === null);
      if (hintEl) hintEl.hidden = !(submitted && ok);
      fitPlateNow(root);
    }

    for (var ci = 0; ci < cells.length; ci++) {
      (function (c, i) {
        c.querySelector('.tp-cellbtn').addEventListener('click', function () {
          if (submitted) return;
          pick = (pick === i) ? null : i;
          paint();
        });
      })(cells[ci], ci);
    }

    btn.addEventListener('click', function () {
      if (submitted) {
        if (ok) { SC.goToScreen(s.n + 1); return; }
        /* retry: the missed choice is cleared; the record stays in view */
        pick = null; submitted = false; ok = false;
        persist(); paint(); return;
      }
      if (pick === null) return;
      submitted = true;
      ok = !!d.choices[pick].ok;
      if (window.KW_SOUND) window.KW_SOUND.sfx(ok ? 'kw_sting_right' : 'kw_sting_wrong');
      /* The scored checks write the LMS score from the same tap that grades the
         screen, so cmi.core.score.raw and the mark the learner sees cannot drift. */
      if (scored && d.checkId !== undefined && st.submitCheck) {
        st.submitCheck(String(d.checkId), d.choices[pick].v, d.answer);
      }
      persist();
      paint();
    });

    paint();
    watchPlateRoot(root);
  }

  /* ---------------- branch (S20b): one inbox moment, two replies, her answer changes ----------------
     The learner steps into the manager's chair: her email is on screen, two replies sit under
     the stem, one Send button. The chosen reply posts into the thread and her NEXT message
     changes with it (trust falls / trust holds). Same graded contract as pick: prev.sub
     keys the state, the answer is never pre-revealed, a wrong send offers Try again. */
  function buildBranch(inner, s) {
    var d = s.data || {};
    var st = SC.state();
    var nh = nextHint(s);
    var ib = d.inbox || {};
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jrecord tp-jrecj tp-inbox">' +
      '<div class="tp-jrechead"><span>Her email to you &middot; from ' + SC.esc(ib.from || '') + '</span><span>' + SC.esc(ib.when || '') + '</span></div>' +
      '<p class="tp-jinbox-subj">' + SC.esc(ib.subject || '') + '</p>' +
      '<p class="tp-jscript">' + SC.esc(ib.body || '') + '</p></section>' +
      '<section class="tp-jcard">' +
      '<div class="tp-jhead">Your reply</div>' +
      '<p class="tp-jcheck">' + SC.esc(d.stem || '') + '</p>' +
      jOps(d.choices) +
      '<div class="tp-jfb" hidden><p class="tp-jfbtxt"></p></div>' +
      jFoot('', 'Plain words', [{ k: 'The branch in plain words', t: d.glBranch }], true) +
      '</section>' +
      '<div class="tp-reply"></div>' +
      '<div class="tp-jcoachwrap"></div>' +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue" disabled>Send my reply</button>' +
      (nh ? '<span class="tp-jnexthint" hidden>' + SC.esc(nh) + '</span>' : '') +
      '</div></main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);

    var prev = st.resp ? st.resp(s.id) : undefined;
    var pick = (prev && typeof prev.pick === 'number') ? prev.pick : null;
    var submitted = !!(prev && prev.sub);
    var ok = !!(prev && prev.ok);

    var cells = root.querySelectorAll('.tp-jcell');
    var fb = root.querySelector('.tp-jfb');
    var fbTxt = root.querySelector('.tp-jfbtxt');
    var replyBox = root.querySelector('.tp-reply');
    var coachWrap = root.querySelector('.tp-jcoachwrap');
    var btn = root.querySelector('.tp-jcontinue');
    var hintEl = root.querySelector('.tp-jnexthint');

    function persist() {
      if (st.resp) st.resp(s.id, { pick: pick, sub: submitted ? 1 : 0, ok: ok ? 1 : 0 });
      st.save();
    }

    function paintReply() {
      replyBox.innerHTML = '';
      if (!submitted || pick === null) return;
      var c = d.choices[pick];
      replyBox.innerHTML =
        '<div class="tp-reply-who">Her reply &middot; ' + SC.esc(c.replyWho || '') + '</div>' +
        '<div class="tp-bubble">' + SC.esc(c.reply || '') + '</div>' +
        '<div class="tp-rxtag ' + (ok ? 'ok' : 'bad') + '">' + SC.esc(c.rxTag || '') + '</div>';
    }

    function paint() {
      for (var k = 0; k < cells.length; k++) {
        var cell = cells[k];
        var cb = cell.querySelector('.tp-cellbtn');
        var on = (pick === k);
        cell.className = 'tp-jcell' + (on ? ' sel' : '') + (submitted ? ' dis' : '');
        cb.className = 'tp-cellbtn' + (on ? ' sel' : '');
        cb.setAttribute('aria-pressed', on ? 'true' : 'false');
        cb.disabled = submitted;
      }
      paintReply();
      fb.hidden = !submitted;
      if (submitted) {
        fb.className = 'tp-jfb ' + (ok ? 'ok' : 'no');
        fbTxt.textContent = ok ? (d.fbOk || '') : (d.fbNo || '');
      }
      coachWrap.innerHTML = (submitted && !ok && d.coach) ? jCoach(d.coach) : '';
      wireCoachImg(coachWrap);
      btn.className = 'tp-jcontinue' + ((submitted && !ok) ? ' sec' : '');
      btn.textContent = !submitted ? 'Send my reply' : (ok ? 'Continue' : 'Try again');
      btn.disabled = (!submitted && pick === null);
      if (hintEl) hintEl.hidden = !(submitted && ok);
      fitPlateNow(root);
    }

    for (var ci = 0; ci < cells.length; ci++) {
      (function (c, i) {
        c.querySelector('.tp-cellbtn').addEventListener('click', function () {
          if (submitted) return;
          pick = (pick === i) ? null : i;
          paint();
        });
      })(cells[ci], ci);
    }

    btn.addEventListener('click', function () {
      if (submitted) {
        if (ok) { SC.goToScreen(s.n + 1); return; }
        pick = null; submitted = false; ok = false;
        persist(); paint(); return;
      }
      if (pick === null) return;
      submitted = true;
      ok = !!d.choices[pick].ok;
      if (window.KW_SOUND) window.KW_SOUND.sfx(ok ? 'kw_sting_right' : 'kw_sting_wrong');
      persist();
      paint();
    });

    paint();
    watchPlateRoot(root);
  }

  /* ---------------- clock (S04c): the Promise Clock — one week, four switches, her trust ----------------
     The learner runs one promised week (Mon..Fri). Four switches are the four moves of the
     loop, on or off; her latest message and a 0-100 trust meter answer whatever the week
     and the switches say. Nothing is scored and nothing is sent anywhere: it is a sandbox
     with a stop (Continue), explored before the learner meets the loop's checks. */
  function buildClock(inner, s) {
    var d = s.data || {};
    var st = SC.state();
    var nh = nextHint(s);
    var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var SW = [
      { k: 'c', n: 1, v: 'Promise clearly' },
      { k: 'w', n: 2, v: 'Write it down' },
      { k: 't', n: 3, v: 'Do it, or tell them early' },
      { k: 'r', n: 4, v: 'Report back' }
    ];
    function evaluate(x) {
      var day = x.d, c = x.c, w = x.w, t = x.t, r = x.r;
      var trust, msg, note;
      if (!c) {
        trust = [40, 36, 32, 28, 24][day];
        msg = ['Sorry, what are you sending me? And when?',
               'You said you would send something. When?',
               'I still do not know what to expect.',
               'Should I ask someone else?',
               'I will ask someone else for it.'][day];
        note = 'No clear promise was made. She does not know what to expect, or by when.';
      } else if (day === 0) {
        trust = 55;
        msg = 'Thank you. I will look out for the schedule by Tuesday, 5 p.m.';
        note = 'Monday morning. The promise is clear, and nothing is due yet.';
      } else if (w && t) {
        if (day === 1) { trust = r ? 82 : 72; msg = r ? 'The schedule has arrived. Thank you. It is done, as promised.' : 'The schedule has arrived. Thank you.'; }
        else if (day === 2) { trust = r ? 88 : 72; msg = r ? 'I have what I need. Thank you.' : 'No new message.'; }
        else if (day === 3) { trust = r ? 93 : 72; msg = r ? 'I have shared it with my team.' : 'No new message.'; }
        else { trust = r ? 96 : 72; msg = r ? 'All done. Thank you for closing the loop.' : 'No new message.'; }
        note = r ? 'The promise was kept and reported back. Nobody had to follow up.'
                 : 'She has the schedule, but nobody told her it was done. The report back is still missing.';
      } else if (t && !w) {
        if (day === 1) { trust = 58; msg = 'Thank you for telling me early. Thursday is fine.'; }
        else if (day === 2) { trust = 58; msg = 'I will look out for it tomorrow.'; }
        else if (day === 3) { trust = r ? 78 : 64; msg = r ? 'It has arrived. Thank you for telling me early. It came on the day you said.' : 'It has arrived. Thank you.'; }
        else { trust = r ? 84 : 64; msg = r ? 'Thank you for keeping me informed.' : 'It has arrived. Thank you.'; }
        note = day < 3 ? 'Telling her early protects trust. She knows when it will come.'
             : (r ? 'Told early, delivered on the new day, and reported back.'
                  : 'It arrived. She was told early, but nobody reported back that it was done.');
      } else {
        if (day === 1) { trust = 46; msg = 'It is five p.m. The schedule has not arrived.'; }
        else if (day === 2) { trust = 34; msg = w ? 'You said Tuesday at five. It is Wednesday.' : 'Did you forget the schedule?'; }
        else if (day === 3) { trust = 22; msg = 'I still need the schedule. Please reply.'; }
        else { trust = 10; msg = 'I have asked someone else to send it.'; }
        note = 'The deadline passed in silence. Telling her early is the move that was missed.';
      }
      var status, cls;
      if (!c) { status = 'Unsure'; cls = 'st-warn'; }
      else if (trust >= 85) { status = 'Calm'; cls = 'st-ok'; }
      else if (trust >= 70) { status = 'Steady'; cls = 'st-ok'; }
      else if (trust >= 48) { status = 'Waiting'; cls = 'st-warn'; }
      else if (trust >= 30) { status = 'At risk'; cls = 'st-warn'; }
      else { status = 'Broken'; cls = 'st-bad'; }
      return { trust: trust, status: status, cls: cls, msg: msg, note: note };
    }

    var prev = st.resp ? st.resp(s.id) : undefined;
    var cur = { d: (prev && typeof prev.d === 'number') ? prev.d : 0,
                c: prev ? (prev.c ? 1 : 0) : 1,
                w: prev && prev.w ? 1 : 0, t: prev && prev.t ? 1 : 0, r: prev && prev.r ? 1 : 0 };

    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jrecord tp-jrecj"><div class="tp-jrechead"><span>The promise &middot; ' + SC.esc(d.fromWho || '') + '</span></div>' +
      '<p class="tp-jscript">&ldquo;' + SC.esc(d.promise || '') + '&rdquo;</p></section>' +
      '<section class="tp-jcard tp-jclock">' +
      '<div class="tp-jhead">One week &middot; the four moves &middot; her trust</div>' +
      '<div class="tp-ck-days"><span class="tp-ck-dlab">The week</span></div>' +
      '<div class="tp-ck-body">' +
      '<div class="tp-ck-left">' +
      '<div class="tp-ck-meter"><div class="tp-ck-mrow"><span class="tp-ck-mlab">Her trust</span>' +
      '<span class="tp-clock-trustnum">55</span><span class="tp-ck-of">of 100</span>' +
      '<span class="tp-clock-status st-warn">Waiting</span></div>' +
      '<div class="tp-ck-bar"><div class="tp-ck-barfill"></div></div></div>' +
      '<div class="tp-ck-bubblecard"><div class="tp-ck-bwho">Mrs. Bob &middot; her latest message</div>' +
      '<div class="tp-bubble"></div><div class="tp-ck-note"></div></div>' +
      '</div>' +
      '<div class="tp-ck-right"><div class="tp-ck-rlab">The four moves &middot; on or off</div></div>' +
      '</div>' +
      jFoot('', 'Plain words', [{ k: 'How to use the clock', t: d.glClock }], true) +
      '</section>' +
      (d.coach ? jCoach(d.coach) : '') +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    wireCoachImg(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });

    var days = root.querySelector('.tp-ck-days');
    var dayBtns = [];
    for (var di = 0; di < DAYS.length; di++) {
      (function (i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'tp-clock-day';
        b.textContent = DAYS[i];
        b.setAttribute('aria-label', 'Move the week to ' + DAYS[i]);
        b.addEventListener('click', function () { act({ d: i }); });
        days.appendChild(b);
        dayBtns.push(b);
      })(di);
    }
    var right = root.querySelector('.tp-ck-right');
    var swBtns = {};
    for (var si = 0; si < SW.length; si++) {
      (function (sw) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'tp-switch';
        b.setAttribute('data-k', sw.k);
        b.setAttribute('data-n', String(sw.n));
        b.setAttribute('aria-label', 'Move ' + sw.n + ': ' + sw.v + '. Press to turn it on or off.');
        b.textContent = sw.v;
        b.addEventListener('click', function () {
          var ch = {};
          ch[sw.k] = cur[sw.k] ? 0 : 1;
          act(ch);
        });
        right.appendChild(b);
        swBtns[sw.k] = b;
      })(SW[si]);
    }
    var meter = root.querySelector('.tp-ck-meter');
    var bcard = root.querySelector('.tp-ck-bubblecard');

    var tn = meter.querySelector('.tp-clock-trustnum');
    var stEl = meter.querySelector('.tp-clock-status');
    var fill = meter.querySelector('.tp-ck-barfill');
    var bub = bcard.querySelector('.tp-bubble');
    var note = bcard.querySelector('.tp-ck-note');

    function sync() {
      var v = evaluate(cur);
      for (var i = 0; i < dayBtns.length; i++) {
        dayBtns[i].className = 'tp-clock-day' + (cur.d === i ? ' sel' : '');
        dayBtns[i].setAttribute('aria-pressed', cur.d === i ? 'true' : 'false');
      }
      for (var k in swBtns) if (Object.prototype.hasOwnProperty.call(swBtns, k)) {
        swBtns[k].className = 'tp-switch' + (cur[k] ? ' on' : '');
        swBtns[k].setAttribute('aria-pressed', cur[k] ? 'true' : 'false');
      }
      tn.textContent = String(v.trust);
      stEl.textContent = v.status;
      stEl.className = 'tp-clock-status ' + v.cls;
      fill.style.width = v.trust + '%';
      fill.style.background = v.trust >= 70 ? '#1E7A46' : (v.trust >= 48 ? '#D98E04' : '#C0392B');
      bub.textContent = v.msg;
      note.textContent = v.note;
    }
    function act(change) {
      var before = evaluate(cur);
      for (var k in change) if (Object.prototype.hasOwnProperty.call(change, k)) cur[k] = change[k];
      var after = evaluate(cur);
      if (window.KW_SOUND) {
        if (after.status === 'Calm' && before.status !== 'Calm') window.KW_SOUND.sfx('kw_sting_right');
        else if (after.status === 'Broken' && before.status !== 'Broken') window.KW_SOUND.sfx('kw_sting_wrong');
      }
      if (st.resp) st.resp(s.id, { d: cur.d, c: cur.c, w: cur.w, t: cur.t, r: cur.r });
      st.save();
      sync();
    }
    sync();
    watchPlateRoot(root);
  }

  /* ---------------- write: one saved sentence, model beside it ---------------- */
  function buildWrite(inner, s) {
    var d = s.data || {};
    var st = SC.state();
    var nh = nextHint(s);
    var notes = [];
    if (d.glWrite) notes.push({ k: 'In plain words', t: d.glWrite });
    if (d.model && d.glModel) notes.push({ k: 'How to compare', t: d.glModel });
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard">' +
      '<div class="tp-jhead">Your sentence</div>' +
      (d.stem ? '<p class="tp-jcheck">' + SC.esc(d.stem) + '</p>' : '') +
      '<textarea class="tp-write" aria-label="' + SC.esc(s.title || 'Your answer') + '"></textarea>' +
      jFoot('', 'Plain words', notes, true) +
      '</section>' +
      '<div class="tp-jout"></div>' +
      '<div class="tp-jnextrow"></div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);

    var prev = st.resp ? st.resp(s.id) : undefined;
    var txt = (prev && prev.text) ? prev.text : '';
    var saved = !!txt;
    var ta = root.querySelector('.tp-write');
    var out = root.querySelector('.tp-jout');
    var row = root.querySelector('.tp-jnextrow');
    ta.value = txt;

    function render() {
      out.innerHTML = '';
      row.innerHTML = '';
      if (!saved) {
        ta.style.display = '';
        row.appendChild(jBtn('Save my sentence', '', function () {
          txt = ta.value.replace(/^\s+|\s+$/g, '');
          if (!txt) { return; }
          saved = true;
          if (st.resp) st.resp(s.id, { text: txt });
          st.save();
          render();
        }));
      } else {
        ta.style.display = 'none';
        out.innerHTML =
          '<section class="tp-jrecord tp-jrecj tp-saved"><div class="tp-jrechead"><span>You wrote</span></div>' +
          '<p class="tp-jscript">' + SC.esc(txt) + '</p></section>' +
          (d.model ? '<section class="tp-jrecord tp-jrecj"><div class="tp-jrechead"><span>Beside yours, mine</span><span>Mrs. Adaeze Nwosu</span></div>' +
            '<p class="tp-jscript">' + SC.esc(d.model) + '</p></section>' : '');
        row.appendChild(jBtn('Edit my sentence', 'alt', function () {
          saved = false; render();
        }));
        row.appendChild(jBtn('Continue', '', function () { SC.goToScreen(s.n + 1); }));
        if (nh) row.appendChild(SC.div('tp-jnexthint', SC.esc(nh)));
      }
      fitPlateNow(root);
    }
    render();
    watchPlateRoot(root);
  }

  /* ---------------- S38 keepsake: "My promise page" — one printable sheet ----------------
     Owner 2026-12-19: the promise page is a designed keepsake, not only a .txt. It opens
     as an A4 sheet built from the learner's own answers (S33a, S33b, S34a, S34b): the
     promise in their words, the four moves drawn beside it, a signature line and a check
     date. Print it, add the check date to a calendar (.ics), or send it on WhatsApp.
     Everything stays on the device; nothing is written to any LMS for it. */
  function openPromiseSheet(s) {
    var old = document.getElementById('kw-promise-sheet');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var st = SC.state();
    var d = s.data || {};
    var K = d.keep || {};
    function g(id) { var r = st.resp ? st.resp(id) : null; return (r && r.text) ? r.text : ''; }
    function iso(dt) {
      return dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2);
    }
    var today = new Date();
    var todayIso = iso(today), soonIso = iso(new Date(today.getTime() + 7 * 24 * 3600 * 1000));
    var said = g('S33a'), clear = g('S33b'), done = g('S34a'), rev = g('S34b');
    var pre = rev || clear || said;
    var moves = K.moves || [];
    var mv = '';
    for (var i = 0; i < moves.length; i++) {
      mv += '<li><span class="kw-keep-n">' + (i + 1) + '</span>' + SC.esc(moves[i]) + '</li>';
    }
    var veil = SC.div('kw-cert-veil');
    veil.id = 'kw-promise-sheet';
    veil.innerHTML =
      '<div class="kw-cert-a4 kw-keep-a4" role="dialog" aria-label="' + SC.esc(K.title || 'My promise page') + '">' +
      '<div class="kw-cert-brand">' + SC.esc(K.brand || '') + '</div>' +
      '<div class="kw-cert-rule"></div>' +
      '<div class="kw-cert-title">' + SC.esc(K.title || 'My promise page') + '</div>' +
      '<div class="kw-cert-sub">' + SC.esc(K.sub || '') + '</div>' +
      '<div class="kw-keep-grid"><div class="kw-keep-main">' +
      '<label class="kw-cert-field">' + SC.esc(K.nameLab || 'Your name') + '<input id="kwKeepName" type="text" ' +
      'placeholder="' + SC.esc(K.namePh || '') + '"></label>' +
      '<label class="kw-cert-field">' + SC.esc(K.promiseLab || 'My promise') + '<textarea id="kwKeepPromise" rows="2" ' +
      'placeholder="' + SC.esc(K.promisePh || '') + '">' + SC.esc(pre) + '</textarea></label>' +
      '<div class="kw-cert-field">' + SC.esc(K.doneLab || 'What counts as done') + '<div class="kw-keep-done" id="kwKeepDone">' +
      (done ? SC.esc(done) : '<span class="kw-keep-empty">Write it when you complete the check above.</span>') +
      '</div></div>' +
      '</div><div class="kw-keep-side"><div class="kw-keep-looplab">' + SC.esc(K.loopLab || '') + '</div>' +
      '<ol class="kw-keep-moves">' + mv + '</ol></div></div>' +
      '<div class="kw-keep-signrow">' +
      '<label class="kw-cert-field kw-keep-sign">' + SC.esc(K.signLab || 'Your signature') +
      '<input id="kwKeepSign" type="text" placeholder="Sign here"></label>' +
      '<label class="kw-cert-field kw-keep-date">' + SC.esc(K.dateLab || 'My check date') +
      '<input id="kwKeepDate" type="date" value="' + soonIso + '"></label>' +
      '</div>' +
      '<div class="kw-keep-today">' + SC.esc(K.signDateLab || "Today's date") + ': <b>' + todayIso + '</b></div>' +
      '<div class="kw-cert-actions kw-keep-actions">' +
      '<button type="button" class="tp-btn cert" id="kwKeepPrint">' + SC.esc(K.print || 'Print') + '</button>' +
      '<button type="button" class="tp-btn" id="kwKeepIcs">' + SC.esc(K.ics || 'Add to calendar') + '</button>' +
      '<button type="button" class="tp-btn" id="kwKeepSend">' + SC.esc(K.send || 'Send') + '</button>' +
      '<button type="button" class="tp-btn sec" id="kwKeepClose">' + SC.esc(K.close || 'Close') + '</button>' +
      '</div>' +
      '<div class="kw-cert-note">This page lives on your device. Printing, saving the date and sending are yours to do.</div>' +
      '</div>';
    document.body.appendChild(veil);
    document.getElementById('kwKeepPrint').addEventListener('click', function () { window.print(); });
    document.getElementById('kwKeepClose').addEventListener('click', function () {
      if (veil.parentNode) veil.parentNode.removeChild(veil);
    });
    document.getElementById('kwKeepIcs').addEventListener('click', function () {
      var dtEl = document.getElementById('kwKeepDate');
      var dv = (dtEl && dtEl.value) ? dtEl.value : soonIso;
      var p = dv.split('-');
      var nxt = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10) + 1);
      var flat = dv.replace(/-/g, '');
      var now = new Date();
      var stamp = now.getUTCFullYear() + ('0' + (now.getUTCMonth() + 1)).slice(-2) + ('0' + now.getUTCDate()).slice(-2) +
        'T' + ('0' + now.getUTCHours()).slice(-2) + ('0' + now.getUTCMinutes()).slice(-2) + ('0' + now.getUTCSeconds()).slice(-2) + 'Z';
      var pr = ((document.getElementById('kwKeepPromise') || {}).value || '').replace(/\s+/g, ' ').trim();
      pr = pr.replace(/[\\;,]/g, ' ').slice(0, 140);
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Keyway Training Consult//LD01-U02//EN',
        'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:kw-ld01u02-' + flat + '@keyway-training',
        'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + flat, 'DTEND;VALUE=DATE:' + iso(nxt),
        'SUMMARY:' + (K.icsName || 'Check my promise'),
        'DESCRIPTION:Report back on my promise' + (pr ? ': ' + pr : ''),
        'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
      var blob = new Blob([ics], { type: 'text/calendar' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'LD01-U02_my_check_date.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
    document.getElementById('kwKeepSend').addEventListener('click', function () {
      var pr = ((document.getElementById('kwKeepPromise') || {}).value || '').replace(/\s+/g, ' ').trim();
      var dv = (document.getElementById('kwKeepDate') || {}).value || '';
      var msg = 'My promise: ' + (pr || 'I am keeping a promise this week.') +
        (dv ? ' I will report back by ' + dv + '.' : '') + ' Keep this so you can check me on it.';
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  /* ---------------- recap: cards, table, gauge, commitment download ---------------- */
  function buildRecap(inner, s) {
    var d = s.data || {};
    var st = SC.state();
    var nh = nextHint(s);
    var body = '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '');
    if (d.table) {
      var tt = '<section class="tp-jcard"><div class="tp-jhead">The week in one table</div><table class="tp-table"><thead><tr>';
      for (var h = 0; h < d.table.header.length; h++) tt += '<th>' + SC.esc(d.table.header[h]) + '</th>';
      tt += '</tr></thead><tbody>';
      for (var r = 0; r < d.table.rows.length; r++) {
        tt += '<tr>';
        for (var c2 = 0; c2 < d.table.rows[r].length; c2++) tt += '<td>' + SC.esc(d.table.rows[r][c2]) + '</td>';
        tt += '</tr>';
      }
      body += tt + '</tbody></table></section>';
    }
    if (d.gauge) {
      /* one source of truth: the same scored state the LMS receives, never a second
         count kept beside it. */
      var sc = (st.scores ? st.scores() : null) || { first: 0, latest: 0 };
      var allIn = st.allSubmitted ? st.allSubmitted() : false;
      body += '<section class="tp-jcard"><div class="tp-jhead">Your scored checks</div>' +
        '<p class="tp-jcheck">' + (allIn
          ? (sc.latest + ' of 3 correct on your latest attempt')
          : 'Not all three checks are submitted yet') + '</p>' +
        '<p class="tp-jsub">' + (allIn
          ? ('First attempt: ' + sc.first + ' of 3. A retry that improves is the whole point of practice.')
          : 'Answer Check 1, Check 2 and Check 3, then come back. Your score appears here and is sent to your LMS.') + '</p></section>';
    }
    function recapCard(cd) {
      return '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(cd.lab) + '</div>' +
        '<p class="tp-jcheck">' + SC.esc(cd.big) + '</p>' +
        (cd.sub ? '<p class="tp-jsub">' + SC.esc(cd.sub) + '</p>' : '') + '</section>';
    }
    var cards = d.cards || [];
    if (cards.length === 1) body += recapCard(cards[0]);
    else if (cards.length > 1) {
      body += '<div class="tp-jduo">';
      for (var i = 0; i < cards.length; i++) body += recapCard(cards[i]);
      body += '</div>';
    }
    var gls = [];
    for (var k = 0; k < (d.glosses || []).length; k++) gls.push({ k: d.glosses[k].k, t: d.glosses[k].t });
    body += jFoot('', 'Plain words', gls, true) + '</main>' + jRail(d) + '</div>';
    var root = SC.div('tp-jroot');
    root.innerHTML = body;
    inner.appendChild(root);
    wireJ(root);
    var row = SC.div('tp-jnextrow');
    if (d.download) {
      row.appendChild(jBtn('Open my promise page', '', function () { openPromiseSheet(s); }));
      row.appendChild(jBtn('Download my promise page', 'alt', function () {
        var L = [];
        L.push('LD01-U02 - my promise page');
        L.push('The promise I made: ' + ((st.resp('S33a') || {}).text || ''));
        L.push('My clear promise: ' + ((st.resp('S33b') || {}).text || ''));
        L.push('What counts as done: ' + ((st.resp('S34a') || {}).text || ''));
        L.push('My revised promise: ' + ((st.resp('S34b') || {}).text || ''));
        L.push('Situation one: ' + ((st.resp('S35a') || {}).text || ''));
        L.push('Situation two: ' + ((st.resp('S35b') || {}).text || ''));
        var j36 = st.resp('S36') || {};
        L.push('My answer, with proof: ' + (j36.c2
          ? (j36.c2 === 'Met' ? 'Met - the record shows it'
            : 'Not met - it is not there')
          : 'not recorded yet'));
        L.push('Colleague review: ' + ((st.resp('S37') || {}).text || ''));
        var blob = new Blob([L.join('\n')], { type: 'text/plain' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'LD01-U02_my_promise_page.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }));
    }
    row.appendChild(jBtn('Continue', '', function () { SC.goToScreen(s.n + 1); }));
    if (nh) row.appendChild(SC.div('tp-jnexthint', SC.esc(nh)));
    root.querySelector('.tp-jmain').appendChild(row);
    watchPlateRoot(root);
  }

  /* ---------------- S38b — your resource pack: five designed download buttons ----------------
     Owner 2026-12-16: a Resources Download Screen just before the last screen. Each of the
     five resources is a designed button (icon tile, name, format chip, one plain line,
     Download pill) and a real <a download> to the file kept beside the player — the same
     five files as the Resources drawer, so it works offline and from the published site. */
  var RES_IC = {
    manual: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    workbook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    guide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    jobaid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    commit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>',
    deck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    poster: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="14" x2="8.01" y2="14"/><line x1="12" y1="14" x2="12.01" y2="14"/><line x1="16" y1="14" x2="16.01" y2="14"/><line x1="8" y1="18" x2="8.01" y2="18"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>'
  };
  var RES_DL_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';

  function buildResources(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<div class="tp-reslist"></div>' +
      jFoot('', 'Plain words', [{ k: 'What these files are', t: d.glPack }], true) +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    var list = root.querySelector('.tp-reslist');
    (d.cards || []).forEach(function (c) {
      var a = document.createElement('a');
      a.className = 'tp-resbtn';
      a.setAttribute('href', c.file);
      a.setAttribute('download', '');
      a.setAttribute('aria-label', 'Download ' + c.name + '. ' + c.meta + '.');
      a.innerHTML =
        '<span class="tp-resic" aria-hidden="true">' + (RES_IC[c.ic] || RES_IC.manual) + '</span>' +
        '<span class="tp-resmid">' +
          '<span class="tp-resh"><span class="tp-resname">' + SC.esc(c.name) + '</span>' +
          '<span class="tp-reskind">' + SC.esc(c.meta) + '</span></span>' +
          '<span class="tp-resdesc">' + SC.esc(c.desc) + '</span>' +
        '</span>' +
        '<span class="tp-resdl" aria-hidden="true">' + RES_DL_IC + '<span>Download</span></span>';
      list.appendChild(a);
    });
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  /* ---------------- T01 — title screen: authoring-tool cover, one Begin ---------------- */
  function buildTitle(inner, s) {
    var d = s.data || {};
    var root = SC.div('tp-root tp-coverroot');
    var img = document.createElement('img');
    img.className = 'tp-coverfull';
    img.src = d.plate;
    img.alt = 'A Nigerian corporate courier office in Port Harcourt: a customer-service team lead ' +
      'at his desk in warm natural light, his team of six at work behind him.';
    root.appendChild(img);
    root.appendChild(SC.div('tp-coverfull-scrim'));
    var ui = SC.div('tp-coverui');
    var logo = SC.div('tp-coverlogo');
    var li = document.createElement('img');
    li.src = d.emblem || 'brand/keyway-logo.jpg';
    li.alt = 'Keyway Training Consult Ltd emblem — blue tool-wheel mark on a white plaque';
    logo.appendChild(li);
    ui.appendChild(logo);
    ui.appendChild(SC.div('tp-cover-badge', SC.esc(d.badgeLine || d.unit)));
    ui.appendChild(SC.div('tp-cover-title', SC.esc(d.name)));
    ui.appendChild(SC.div('tp-cover-job tp-jjob', SC.esc(d.intent || 'Select Begin.')));
    ui.appendChild(SC.div('tp-cover-spacer'));
    var grid = SC.div('tp-phasegrid tp-titlegrid');
    (d.phases || []).forEach(function (p) {
      grid.appendChild(SC.div('tp-phase',
        '<span class="k">Phase ' + SC.esc(p.k) + '</span><span class="n">' + SC.esc(p.name) + '</span>'));
    });
    ui.appendChild(grid);
    var meta = SC.div('tp-cover-meta');
    meta.innerHTML = '<b>' + SC.esc(d.sponsor) + '</b> \u00b7 ' + SC.esc(d.mentor) +
      ' \u00b7 ' + SC.esc(d.producer);
    ui.appendChild(meta);
    var foot = SC.div('tp-titlefoot solo');
    foot.appendChild(btn('Begin', 'gold', function () { SC.goToScreen(s.n + 1); }));
    ui.appendChild(foot);
    root.appendChild(ui);
    inner.appendChild(root);
  }

  /* ---------------- O01 — learning outcomes: one outcome, three moves, glossed ---------------- */
  function buildOutcomes(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var lo = d.lo || {};
    var notes = [];
    if (lo.plain) notes.push({ k: 'The outcome in plain words', t: lo.plain });
    var rows = '';
    (d.pcs || []).forEach(function (p, i) {
      if (p.plain) notes.push({ k: 'Goal ' + (i + 1) + ' in plain words', t: p.plain });
      rows += '<div class="tp-jrow"><span class="tp-jnum">' + (i + 1) + '</span>' +
        '<span class="tp-jlab">' + SC.esc(p.head || p.code || '') + '</span>' +
        '<span class="tp-jtxt">' + SC.esc(p.text || '') + '</span></div>';
    });
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      jRecord('The unit outcome \u00b7 ' + (lo.code || ''), lo.text || '', null, 'tp-jrecj') +
      '<section class="tp-jcard"><div class="tp-jhead">Three goals &mdash; what you will be able to do</div>' +
      rows +
      jFoot(d.ev || '', 'Plain words', notes) +
      '</section>' +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  /* ---------------- W01 — why this matters: topic, context, why YOU study it ----------------
     Adult-learning "need to know" (owner 2026-11-25): the learner meets the reason
     before the case, so Mr. Tamuno's problem lands as their own problem. */
  function buildWhy(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var notes = [];
    var rows = '';
    (d.beats || []).forEach(function (b, i) {
      if (b.plain) notes.push({ k: (b.k || 'Beat ' + (i + 1)) + ', in plain words', t: b.plain });
      rows += '<div class="tp-jrow"><span class="tp-jnum">' + (i + 1) + '</span>' +
        '<span class="tp-jlab">' + SC.esc(b.k || '') + '</span>' +
        '<span class="tp-jtxt"><span class="tp-jrowhead">' + SC.esc(b.head || '') + '</span>' +
        SC.esc(b.text || '') + '</span></div>';
    });
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard"><div class="tp-jhead">Three beats &mdash; the topic, the context, why you study it</div>' +
      rows +
      jFoot(d.handover || '', 'Plain words', notes) +
      '</section>' +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  /* ---------------- pass 16 lead-in — I01 about / U01 uses / C01 criteria ----------------
     The teacher's order: Introduction -> Why -> Uses -> Application -> Criteria -> Outcomes
     -> main body. Each kind is one editorial card on the photo page (rail = plate photo).
     C01 teaches Criterion 1, Criterion 2 and the two marks BEFORE O01 names them. */

  function buildAbout(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var notes = [];
    if (d.glAbout) notes.push({ k: 'The topic in plain words', t: d.glAbout });
    var rows = '';
    (d.rows || []).forEach(function (r, i) {
      rows += '<div class="tp-jrow"><span class="tp-jnum">' + (i + 1) + '</span>' +
        '<span class="tp-jlab">' + SC.esc(r.k || '') + '</span>' +
        '<span class="tp-jtxt">' + SC.esc(r.text || '') + '</span></div>';
    });
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(d.head || '') + '</div>' +
      rows +
      jFoot(d.rule || '', 'Plain words', notes) +
      '</section>' +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  function buildUses(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var notes = [];
    if (d.glUses) notes.push({ k: 'In plain words', t: d.glUses });
    var rows = '';
    (d.rows || []).forEach(function (r, i) {
      rows += '<div class="tp-jrow"><span class="tp-jnum">' + (i + 1) + '</span>' +
        '<span class="tp-jlab">' + SC.esc(r.k || '') + '</span>' +
        '<span class="tp-jtxt">' + SC.esc(r.text || '') + '</span></div>';
    });
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(d.head || '') + '</div>' +
      rows +
      jFoot(d.rule || '', 'Plain words', notes) +
      '</section>' +
      (d.coach ? jCoach(d.coach) : '') +
      (d.handover ? '<p class="tp-jhand">' + SC.esc(d.handover) + '</p>' : '') +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    wireCoachImg(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  function buildIconic(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var notes = [];
    if (d.glIconic) notes.push({ k: 'In plain words', t: d.glIconic });
    var rows = '';
    (d.rows || []).forEach(function (r, i) {
      rows += '<div class="tp-jrow"><span class="tp-jnum">' + (i + 1) + '</span>' +
        '<span class="tp-jlab">' + SC.esc(r.k || '') + '</span>' +
        '<span class="tp-jtxt">' + SC.esc(r.text || '') + '</span></div>';
    });
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(d.head || '') + '</div>' +
      rows +
      jFoot(d.rule || '', 'Plain words', notes) +
      '</section>' +
      (d.coach ? jCoach(d.coach) : '') +
      (d.handover ? '<p class="tp-jhand">' + SC.esc(d.handover) + '</p>' : '') +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    wireCoachImg(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  function buildCriteria(inner, s) {
    var d = s.data || {};
    var nh = nextHint(s);
    var notes = [];
    if (d.glC1) notes.push({ k: 'Criterion 1 in plain words', t: d.glC1 });
    if (d.glC2) notes.push({ k: 'Criterion 2 in plain words', t: d.glC2 });
    if (d.glMean) notes.push({ k: 'Met and Not met in plain words', t: d.glMean });
    var rows = '';
    (d.rows || []).forEach(function (r, i) {
      rows += '<div class="tp-jrow"><span class="tp-jnum">' + (i + 1) + '</span>' +
        '<span class="tp-jlab">' + SC.esc(r.k || '') + '</span>' +
        '<span class="tp-jtxt"><span class="tp-jrowhead">' + SC.esc(r.head || '') + '</span>' +
        SC.esc(r.text || '') + '</span></div>';
    });
    var root = SC.div('tp-jroot');
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(d.head || '') + '</div>' +
      rows +
      '</section>' +
      '<section class="tp-jcard"><div class="tp-jhead">' + SC.esc(d.marksHead || '') + '</div>' +
      '<div class="tp-jchoices">' +
      '<div class="tp-jchoice ro"><span class="tp-jchword">Met</span><span class="tp-jchcap">' + SC.esc(MEAN['Met']) + '</span></div>' +
      '<div class="tp-jchoice ro"><span class="tp-jchword">Not met</span><span class="tp-jchcap">' + SC.esc(MEAN['Not met']) + '</span></div>' +
      '</div>' +
      jFoot(d.why || '', 'Plain words', notes) +
      '</section>' +
      (d.uses ? '<p class="tp-jsub">' + SC.esc(d.uses) + '</p>' : '') +
      (d.coach ? jCoach(d.coach) : '') +
      '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Continue</button>' +
      (nh ? '<span class="tp-jnexthint">' + SC.esc(nh) + '</span>' : '') + '</div>' +
      '</main>' + jRail(d) + '</div>';
    inner.appendChild(root);
    wireJ(root);
    wireCoachImg(root);
    root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n + 1); });
    watchPlateRoot(root);
  }

  /* ---------------- film — the mentor FILLS the whole visible stage (owner 2026-12-15) ----
     Click-to-play only, native controls (real fullscreen), poster, captions track.
     Title/tag ride as a thin overlay chip on a scrim; the intent line is a fading
     bottom overlay; the transcript row is a collapsed-by-default "Show transcript"
     toggle because the VTT already carries every word. On desktop the root bleeds
     past the player's centring offset so the video box spans the FULL stage band
     (measured >=85% of band width, black-on-black, no visible pillarbox). A load
     failure is LOUD (the audit asserts a live video element, never a silent slot). */
  function filmBleed(root) {
    function apply() {
      var p = root.parentNode;
      if (!p || !p.clientWidth || !p.clientHeight) return;
      if (window.matchMedia && window.matchMedia('(max-width:900px)').matches) {
        root.style.marginLeft = ''; root.style.marginRight = ''; root.style.width = '';
        return;
      }
      var cw = p.clientWidth, ch = p.clientHeight;
      var sc = Math.min(cw / 1280, ch / 720);
      var dx = Math.max(0, (cw - 1280 * sc) / 2);
      var bleed = dx / sc;
      if (bleed > 0.5) {
        root.style.marginLeft = (-bleed) + 'px';
        root.style.marginRight = (-bleed) + 'px';
        root.style.width = 'calc(100% + ' + (2 * bleed) + 'px)';
      } else {
        root.style.marginLeft = ''; root.style.marginRight = ''; root.style.width = '';
      }
    }
    apply();
    window.addEventListener('resize', apply);
  }

  function buildFilm(inner, s) {
    var d = s.data || {};
    var root = SC.div('tp-root tp-filmroot');
    var film = SC.div('tp-film');
    var v = document.createElement('video');
    v.setAttribute('controls', 'controls');
    v.setAttribute('preload', 'metadata');
    v.setAttribute('playsinline', 'playsinline');
    if (d.poster) v.setAttribute('poster', d.poster);
    v.setAttribute('src', d.video || '');
    v.setAttribute('aria-label', 'Mentor video \u2014 ' + (s.title || ''));
    if (d.captions) {
      var tr = document.createElement('track');
      tr.kind = 'captions'; tr.src = d.captions; tr.srclang = 'en'; tr.label = 'English';
      v.appendChild(tr);
    }
    v.addEventListener('error', function () {
      film.innerHTML = '<div class="tp-filmfail">VIDEO FAILED TO LOAD \u2014 ' + SC.esc(d.video || '') + '</div>';
    });
    film.appendChild(v);
    root.appendChild(film);

    /* thin overlay chip on a scrim: title/tag, never a head row eating the stage */
    var chip = SC.div('tp-film-chip');
    chip.innerHTML = '<span class="tp-tag">' + SC.esc(s.lead || 'LD01-U02') + '</span>' +
      '<h1 class="tp-title">' + SC.esc(s.title || '') + '</h1>';
    root.appendChild(chip);

    /* the intent line is a fading bottom overlay above the native controls */
    var intent = intentBar(d.intent || 'Press play and watch once.');
    intent.className += ' tp-film-intent';
    root.appendChild(intent);

    /* the intent fades only after ~8s of PLAYBACK, never on mount; pause/end restores it */
    var fadeT = null;
    var intentBack = function () {
      if (fadeT) { clearTimeout(fadeT); fadeT = null; }
      intent.className = intent.className.replace(/\s*run\b/g, '');
    };
    v.addEventListener('play', function () {
      if (fadeT) clearTimeout(fadeT);
      fadeT = setTimeout(function () { intent.className = (intent.className + ' run').replace(/\s+run(\s+run)+/g, ' run'); }, 8000);
      /* the film bed starts with the play press only, and stops with the film */
      if (window.KW_SOUND) window.KW_SOUND.startBed('kw_bed_film');
    });
    v.addEventListener('pause', intentBack);
    v.addEventListener('ended', intentBack);
    v.addEventListener('pause', function () { if (window.KW_SOUND) window.KW_SOUND.stopBed(); });
    v.addEventListener('ended', function () { if (window.KW_SOUND) window.KW_SOUND.stopBed(); });

    /* transcript: collapsed by default, opens as an overlay panel (no layout shift) */
    var trBox = SC.div('tp-film-tr');
    trBox.appendChild(document.createTextNode(d.transcript || ''));
    root.appendChild(trBox);

    var ctl = SC.div('tp-film-ctl');
    var trBtn = document.createElement('button');
    trBtn.type = 'button'; trBtn.className = 'tp-link';
    trBtn.textContent = 'Show transcript';
    trBtn.setAttribute('aria-expanded', 'false');
    trBtn.addEventListener('click', function () {
      var open = trBox.className.indexOf('open') >= 0;
      trBox.className = open ? 'tp-film-tr' : 'tp-film-tr open';
      trBtn.setAttribute('aria-expanded', open ? 'false' : 'true');
      trBtn.textContent = open ? 'Show transcript' : 'Hide transcript';
    });
    ctl.appendChild(trBtn);
    ctl.appendChild(btn('Continue', 'gold', function () { SC.goToScreen(s.n + 1); }));
    root.appendChild(ctl);

    inner.appendChild(root);
    filmBleed(root);
  }

  /* ---------------- Q01 — the unit quiz: 10 items, one per page, first answer counts ---------------- */
  function buildModuleQuiz(inner, s) {
    var d = s.data || {};
    var items = d.items || [];
    var st = SC.state();
    var root = SC.div('tp-jroot');
    inner.innerHTML = '';
    inner.appendChild(root);
    wireJ(root);

    if (st.data.qd) {
      root.innerHTML =
        '<div class="tp-jwrap"><main class="tp-jmain">' +
        jHead(s) +
        '<p class="tp-jjob">You have already submitted this quiz.</p>' +
        '<section class="tp-jcard"><div class="tp-jhead">Your quiz score</div>' +
        '<div class="tp-scorebig">' + (st.data.qc || 0) + ' of ' + items.length + '</div></section>' +
        '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Review my result</button>' +
        '<button type="button" class="tp-jalt">Try the quiz again</button></div>' +
        '</main>' + jRail(d) + '</div>';
      var rbtns = root.querySelectorAll('.tp-jnextrow button');
      rbtns[0].addEventListener('click', function () { SC.goToScreen(s.n + 1); });
      rbtns[1].addEventListener('click', function () { st.retryQuiz(); buildModuleQuiz(inner, s); });
      watchPlateRoot(root);
      return;
    }

    var qi = 0, answers = {}, locked = false, multiSel = {};

    function renderQ() {
      var item = items[qi];
      if (root.__fit) root.__fit = { holder: null, box: null };
      var dots = '<span class="tp-dots" aria-hidden="true">';
      for (var i = 0; i < items.length; i++) dots += '<span class="tp-dot' + (i <= qi ? ' on' : '') + '"></span>';
      dots += '</span>';
      root.innerHTML =
        '<div class="tp-jwrap"><main class="tp-jmain">' +
        jHead(s) +
        '<p class="tp-jjob">' + (item.type === 'multi'
          ? 'Select every option that applies, then select Check answer.'
          : 'Select your answer. Your first choice is the one that counts.') + '</p>' +
        '<div class="tp-jqbar"><span class="tp-qprog">Question ' + (qi + 1) + ' of ' + items.length +
        ' &middot; pass mark ' + (d.pass || 8) + '</span>' + dots + '</div>' +
        '<section class="tp-jcard">' +
        '<p class="tp-jcheck">' + SC.esc(item.q) + '</p>' +
        '<div class="tp-qopts"></div>' +
        '<div class="tp-feedbox" hidden></div>' +
        (item.gloss ? jFoot('', 'Plain words', [{ k: 'In plain words', t: item.gloss }], true) : '') +
        '</section>' +
        '<div class="tp-jnextrow"></div>' +
        '</main>' + jRail(d) + '</div>';

      var opts = root.querySelector('.tp-qopts');
      var feed = root.querySelector('.tp-feedbox');
      var row = root.querySelector('.tp-jnextrow');
      var btns = [];
      item.options.forEach(function (op, oi) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tp-qopt'; b.textContent = op;
        b.addEventListener('click', function () {
          if (locked) return;
          if (item.type === 'multi') {
            if (multiSel[oi]) { delete multiSel[oi]; b.className = 'tp-qopt'; }
            else { multiSel[oi] = true; b.className = 'tp-qopt sel'; }
            return;
          }
          locked = true;
          answers[String(qi)] = oi;
          var ok = SC.score.ansEq(oi, item.answer);
          btns.forEach(function (bb, bi) {
            bb.className = 'tp-qopt lock' + (SC.score.ansEq(bi, item.answer) ? ' right' : (bi === oi && !ok ? ' wrong' : ''));
          });
          showFeed(ok, item);
          nextBtn.disabled = false;
        });
        btns.push(b);
        opts.appendChild(b);
      });
      var checkBtn = null;
      if (item.type === 'multi') {
        checkBtn = jBtn('Check answer', 'alt', function () {
          if (locked) return;
          var sel = [];
          for (var k in multiSel) if (Object.prototype.hasOwnProperty.call(multiSel, k)) sel.push(parseInt(k, 10));
          sel.sort(function (a, b) { return a - b; });
          if (!sel.length) {
            feed.className = 'tp-fb no'; feed.hidden = false;
            feed.textContent = 'Select at least one option first.';
            fitPlateNow(root);
            return;
          }
          locked = true;
          answers[String(qi)] = sel;
          var ok = SC.score.ansEq(sel, item.answer);
          btns.forEach(function (bb, bi) {
            var inAns = SC.score.ansEq(bi, item.answer) || (item.answer.indexOf && item.answer.indexOf(bi) >= 0);
            var picked = sel.indexOf(bi) >= 0;
            bb.className = 'tp-qopt lock' + (inAns ? ' right' : (picked ? ' wrong' : ''));
          });
          checkBtn.disabled = true;
          showFeed(ok, item);
          nextBtn.disabled = false;
        });
        row.appendChild(checkBtn);
      }
      var nextBtn = jBtn(qi === items.length - 1 ? 'Submit quiz' : 'Next question', '', function () {
        if (!locked) return;
        if (qi === items.length - 1) {
          st.submitQuiz(answers);
          SC.goToScreen(s.n + 1);
        } else {
          qi++; locked = false; multiSel = {};
          renderQ();
        }
      });
      nextBtn.disabled = true;
      row.appendChild(nextBtn);
      fitPlateNow(root);

      function showFeed(ok, it) {
        if (window.KW_SOUND) window.KW_SOUND.sfx(ok ? 'kw_sting_right' : 'kw_sting_wrong');
        feed.hidden = false;
        feed.className = 'tp-fb ' + (ok ? 'ok' : 'no');
        feed.innerHTML = '<b>' + (ok ? 'Right. ' : 'Not quite. ') + '</b>' + SC.esc(it.why);
        fitPlateNow(root);
      }
    }
    renderQ();
    watchPlateRoot(root);
  }

  /* ---------------- Q02 — quiz result: score, plain verdict, one note per missed item ----------------
     D7: a PASS offers a printable A4 certificate (name, date, score/10, stated pass
     mark, Keyway branding only — owner 2026-12-23: Keyway owns the training,
     Sagacia only built it — navy/gold). A fail offers the retry path and
     NEVER a certificate. The sheet writes nothing to any LMS. */
  function openCertificate(score, total, pass) {
    if (window.KW_SOUND) window.KW_SOUND.sfx('kw_chord_close');
    var old = document.getElementById('kw-cert-sheet');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var veil = SC.div('kw-cert-veil');
    veil.id = 'kw-cert-sheet';
    var today = new Date();
    var iso = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' +
      ('0' + today.getDate()).slice(-2);
    veil.innerHTML =
      '<div class="kw-cert-a4" role="dialog" aria-label="Your certificate">' +
      '<div class="kw-cert-brand">Keyway Training Consult Ltd</div>' +
      '<div class="kw-cert-rule"></div>' +
      '<div class="kw-cert-title">Certificate of Completion</div>' +
      '<div class="kw-cert-sub">LD01-U02 Building trust through consistency and communication. ' +
      'The holder passed the unit quiz.</div>' +
      '<label class="kw-cert-field">Your full name<input id="kwCertName" type="text" ' +
      'aria-label="Type your full name for the certificate" placeholder="Type your full name here"></label>' +
      '<label class="kw-cert-field">Date<input id="kwCertDate" type="date" value="' + iso + '" ' +
      'aria-label="The date on the certificate"></label>' +
      '<div class="kw-cert-score">Quiz score: <b>' + score + ' of ' + total + '</b> &middot; Pass mark: <b>' +
      pass + ' of ' + total + '</b></div>' +
      '<div class="kw-cert-note">This certificate is printed by you on this device. ' +
      'The course writes nothing to your learning system for it.</div>' +
      '<div class="kw-cert-actions"><button type="button" class="tp-btn" id="kwCertPrint">Print now</button>' +
      '<button type="button" class="tp-btn sec" id="kwCertClose">Close</button></div>' +
      '</div>';
    document.body.appendChild(veil);
    document.getElementById('kwCertPrint').addEventListener('click', function () { window.print(); });
    document.getElementById('kwCertClose').addEventListener('click', function () {
      if (veil.parentNode) veil.parentNode.removeChild(veil);
    });
  }

  function buildQuizResult(inner, s) {
    var d = s.data || {};
    var items = d.items || [];
    var pass = d.pass || 8;
    var st = SC.state();
    var dd = st.data;
    var nh = nextHint(s);
    var root = SC.div('tp-jroot');
    inner.appendChild(root);
    wireJ(root);

    function optText(item, val) {
      if (val === undefined || val === null) return '(no answer)';
      if (({}).toString.call(val) === '[object Array]') {
        var parts = [];
        for (var j = 0; j < val.length; j++) parts.push(item.options[val[j]]);
        return parts.join('; ');
      }
      return item.options[val];
    }

    if (!dd.qd) {
      root.innerHTML =
        '<div class="tp-jwrap"><main class="tp-jmain">' +
        jHead(s) +
        '<p class="tp-jjob">The quiz has not been submitted yet.</p>' +
        '<div class="tp-jnextrow"><button type="button" class="tp-jcontinue">Go to the quiz</button></div>' +
        '</main>' + jRail(d) + '</div>';
      root.querySelector('.tp-jcontinue').addEventListener('click', function () { SC.goToScreen(s.n - 1); });
      watchPlateRoot(root);
      return;
    }
    var score = dd.qc || 0;
    var ok = score >= pass;
    var verdict = ok
      ? 'A pass \u2014 ' + pass + ' or more shows the habit is yours. Well done.'
      : 'Below the pass mark of ' + pass + '. Read each note below, then try again \u2014 your three checks are safe and your first quiz score is kept.';
    var missed = [];
    for (var i = 0; i < items.length; i++) {
      if (!SC.score.ansEq(dd.q[String(i)], items[i].answer)) missed.push(i);
    }
    root.innerHTML =
      '<div class="tp-jwrap"><main class="tp-jmain">' +
      jHead(s) +
      (d.intent ? '<p class="tp-jjob">' + SC.esc(d.intent) + '</p>' : '') +
      '<section class="tp-jcard"><div class="tp-jhead">Your quiz score</div>' +
      '<div class="tp-scorebig">' + score + ' of ' + items.length + '</div>' +
      '<div class="tp-jfb ' + (ok ? 'ok' : 'no') + '"><p>' + SC.esc(verdict) + '</p></div>' +
      (st.allSubmitted() ? '<p class="tp-jsub">Your unit score: ' + st.scores().latest + ' of ' +
        (SC.CHECK_IDS.length + SC.QUIZ_TOTAL) + ' \u2014 the three checks plus this quiz, sent to your LMS.</p>' : '') +
      '</section>' +
      '<div class="tp-jrev"></div>' +
      (missed.length ? '<div class="tp-jnextrow tp-jrevnav"></div>' : '') +
      '<div class="tp-jnextrow tp-jact"></div>' +
      '</main>' + jRail(d) + '</div>';

    var rev = root.querySelector('.tp-jrev');
    if (missed.length) {
      var ri = 0;
      var nav = root.querySelector('.tp-jrevnav');
      var prev = jBtn('Previous note', 'alt', function () { if (ri > 0) { ri--; renderRev(); } });
      var next = jBtn('Next note', 'alt', function () { if (ri < missed.length - 1) { ri++; renderRev(); } });
      nav.appendChild(prev); nav.appendChild(next);
      renderRev();
    } else {
      rev.className = 'tp-jrev tp-jokwrap';
      rev.innerHTML = '<div class="tp-jfb ok"><p>All ten correct \u2014 the habit is yours.</p></div>';
    }
    function renderRev() {
      var idx = missed[ri], it = items[idx];
      rev.className = 'tp-jcard tp-card tp-jrev';
      rev.innerHTML = '<div class="tp-jhead tp-lab">Note ' + (ri + 1) + ' of ' + missed.length +
        ' \u00b7 Question ' + (idx + 1) + '</div>' +
        '<p class="tp-revq">' + SC.esc(it.q) + '</p>' +
        '<div class="tp-reva"><b>Your answer:</b> ' + SC.esc(optText(it, dd.q[String(idx)])) + '</div>' +
        '<div class="tp-reva"><b>The correct answer:</b> ' + SC.esc(optText(it, it.answer)) + '</div>' +
        jFoot('', 'Why this answer', [{ k: 'Why', t: it.why }], true);
      prev.disabled = ri === 0;
      next.disabled = ri === missed.length - 1;
      fitPlateNow(root);
    }

    var act = root.querySelector('.tp-jact');
    if (!ok) {
      act.appendChild(jBtn('Try the quiz again', 'alt', function () {
        st.retryQuiz(); SC.goToScreen(s.n - 1);
      }));
    } else {
      /* a pass offers the certificate; a fail offers retry and never a certificate */
      act.appendChild(jBtn('Print my certificate', 'alt', function () {
        openCertificate(score, items.length, pass);
      }));
    }
    act.appendChild(jBtn('Continue', '', function () { SC.goToScreen(s.n + 1); }));
    if (nh) act.appendChild(SC.div('tp-jnexthint', SC.esc(nh)));
    fitPlateNow(root);
    watchPlateRoot(root);
  }

  /* ---------------- D3/D4 mount: photographic column (desktop) or top band (mobile) ----
     Cover (title), hero (case-story) and full-stage film screens already carry their
     plate edge-to-edge, so they are skipped here. Everything else that the register
     gives a plateImg or an artefact gets the visual column beside the content. */
  /* Desktop plate column: the photo takes ~34% of the 1280 canvas, so the longest
     screens and their feedback states can outgrow the 720 band. When a screen
     overflows, its content is laid out at width / f and scaled by f so the whole
     screen stays visible with no inner scroll; screens that fit natively are left
     untouched. State changes re-render in place (pick / wrong / retry), so a
     MutationObserver re-fits after every change. */
  function fitPlateNow(root) {
    if (!root || !root.__fit) return;
    if (!root.clientHeight || !root.clientWidth) return;
    if (root.closest && root.closest('.wg-m')) return;
    var cs = window.getComputedStyle(root);
    var W = root.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    var H = root.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
    if (W <= 0 || H <= 0) return;
    var st = root.__fit;
    if (!st.holder) {
      if (root.scrollHeight <= root.clientHeight + 2) return;
      var holder = SC.div('tp-fitholder');
      var box = SC.div('tp-fitbox');
      while (root.firstChild) box.appendChild(root.firstChild);
      holder.appendChild(box);
      root.appendChild(holder);
      st.holder = holder; st.box = box;
    }
    var fb = st.box, f = 1, h = 0, nf = 1, i;
    fb.style.transform = 'none';
    for (i = 0; i < 6; i++) {
      fb.style.width = Math.max(320, Math.round(W / f)) + 'px';
      h = fb.offsetHeight;
      if (!h) return;
      nf = Math.min(1, H / h);
      if (Math.abs(nf - f) < 0.002) { f = nf; break; }
      f = nf;
    }
    fb.style.width = Math.max(320, Math.round(W / f)) + 'px';
    h = fb.offsetHeight;
    if (h) {
      nf = Math.min(1, H / h);
      if (nf < f) f = nf;
    }
    fb.style.transform = (f < 0.997) ? ('scale(' + f.toFixed(4) + ')') : 'none';
  }

  function watchPlateRoot(root) {
    if (!root) return;
    root.__fit = { holder: null, box: null };
    fitPlateNow(root);
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { fitPlateNow(root); });
      mo.observe(root, { childList: true, subtree: true });
    }
    window.addEventListener('resize', function () { fitPlateNow(root); });
  }

  function mountVisuals(inner, s) {
    /* Pass 15: every remaining screen paints its own postcard rail (jRail) inside its
       own root and watches that root (watchPlateRoot), so the shared plate column has
       nothing left to mount. plateFrame / artefactPanel stay defined above. */
    return;
  }

  function build(inner, s) {
    inject();
    SC.injectCine();
    inner.innerHTML = '';
    inner.className = 'widget-inner tp-wrap';
    var d = s.data || {};
    var kind = d.kind || '';
    if (kind === 'case-prices') buildCasePrices(inner, s);
    else if (kind === 'title') buildTitle(inner, s);
    else if (kind === 'outcomes') buildOutcomes(inner, s);
    else if (kind === 'why') buildWhy(inner, s);
    else if (kind === 'about') buildAbout(inner, s);
    else if (kind === 'uses') buildUses(inner, s);
    else if (kind === 'criteria') buildCriteria(inner, s);
    else if (kind === 'iconic') buildIconic(inner, s);
    else if (kind === 'film') buildFilm(inner, s);
    else if (kind === 'modulequiz') buildModuleQuiz(inner, s);
    else if (kind === 'quizresult') buildQuizResult(inner, s);
    else if (kind === 'watch') buildWatch(inner, s);
    else if (kind === 'moves') buildMoves(inner, s);
    else if (kind === 'model') buildModel(inner, s);
    else if (kind === 'judge') buildJudge(inner, s);
    else if (kind === 'pick') buildPick(inner, s, false);
    else if (kind === 'quiz') buildPick(inner, s, true);
    else if (kind === 'branch') buildBranch(inner, s);
    else if (kind === 'clock') buildClock(inner, s);
    else if (kind === 'write') buildWrite(inner, s);
    else if (kind === 'recap') buildRecap(inner, s);
    else if (kind === 'resources') buildResources(inner, s);
    else buildCaseStory(inner, s);
    mountVisuals(inner, s);
  }

  window.SAGACIA_WIDGET = {
    id: 'LD01U02-TEACH-PROOF',
    init: function (inner, s) { build(inner, s); },
    getState: function () { return SC.state().data; },
    reset: function () {}
  };
})();
