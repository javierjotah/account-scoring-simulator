/* EVERY WORD A VISITOR READS, in one file. Nothing user-facing is written anywhere else, so a wording change touches
   this file only. Every line here is Javier's wording, approved by him section by section.
   From the Account Scoring Simulator, built by Javier J. Hernandez. */
window.COPY = {

  /* ---- the documents rail ---- */
  railTitle: "Resonance AI Library",
  files: [
    {id: "f-model", label: "Account Scoring Model", file: "Resonance AI - Account Scoring Model.docx",
     tipTitle: "Account Scoring Model",
     tip: "The rulebook for the score: its five letters, every rule, and why each is weighted the way it is."},
    {id: "f-playbook", label: "ICP Playbook", file: "Resonance AI - ICP and Persona Playbook.docx",
     tipTitle: "ICP and Persona Playbook",
     tip: "The reps' playbook: who Resonance AI sells to, the pains it solves, and what to do with each action the agent sends."},
    {id: "f-dictionary", label: "CRM Data Dictionary", file: "Resonance AI - CRM Data Dictionary.docx",
     tipTitle: "CRM Data Dictionary",
     tip: "The field-by-field guide to the CRM: every field the score reads, who fills it, and who may change it, the agent included."},
    {id: "f-guide", label: "Agent Guide", file: "Resonance AI - Account Scoring Agent Guide.docx",
     tipTitle: "Account Scoring Agent Guide",
     tip: "The agent's manual: what it reads, what it decides, and what it never does."},
    {id: "f-governance", label: "Model Governance", file: "Resonance AI - Scoring Model Governance.docx",
     tipTitle: "Scoring Model Governance",
     tip: "The change policy: who can change the model, and how a change is proposed, trialled and approved."}
  ],
  resume: {label: "My Resume", file: "Javier_J_Hernandez_Resume_2026.pdf"},

  /* ---- the top bar ---- */
  behindLabel: "Behind the dashboard",
  tour: "Take the tour",
  build: "How did I build this?",
  crm: {
    button: "Resonance AI's CRM",
    tip: "Everything the agent can read in Resonance AI's CRM, and every change it made.",
    /* the note, in the paragraphs of the tour card */
    note: [
      "This isn't part of the dashboard. It's the machinery behind it, opened up so you can see what the agent actually works with. In a real setup nobody would see it.",
      "The agent works with two private Google Sheets: Resonance AI's CRM and a log of every action it sent. An n8n workflow kept both up to date through the quarter with the score engine's updates and the agent's own changes. The real sheets stay private for security, so what you see here is an exact copy of both, built into this page, with the log as the last tab.",
      "It holds the whole quarter at once, so you can follow any change the agent made back to the input that caused it."
    ],
    /* the line on how to use it (Javier, 15 December 2026) */
    how: "Click Show the agent's changes to see only the rows it changed, on every tab, or find an account to follow one company. Hover a highlighted cell to see why it changed."
  },
  work: {
    button: "The agent's work",
    tip: "How the agent reached each decision: what it read, what it tested, and what it chose not to do.",
    note: [
      "This isn't part of the dashboard either. Every card shows the agent's decision. This shows how it got there.",
      "For each input you see the tools it used in order and what each one gave back, the changes it tested before making them, any answer the format check sent back, and the agent's own wrap-up note. All of it comes from the recording of the real run, and nothing is written after the fact."
    ],
    how: "Click any input in the list to open its breakdown. Click it again to close it."
  },
  cardLink: "Behind this decision →",

  /* ---- inside Resonance AI's CRM ---- */
  crmView: {
    changed: function(n){ return "The agent changed " + n + " cells this quarter"; },
    showChanges: "Show the agent's changes",
    showAll: "Show all rows",
    find: "Find an account",
    clear: "Clear",
    rows: function(n){ return n.toLocaleString("en-CA") + (n === 1 ? " row" : " rows"); },
    fxTitle: function(b, a, tb, ta){ return "Score " + (b == null ? "new" : b) + " \u2192 " + a + (tb !== ta ? " \u00b7 Tier " + tb + " \u2192 " + ta : ""); },
    fxNote: function(fields){ return "Moved by the agent's writes: " + fields + "."; },
    /* The account's score at quarter close, when it differs from the agent's last move: the last change, and what
       came in to cause it, said from the input's own lines. */
    fxNow: function(score, tier, when, L){
      var who = function(rec){ var m = /^Contact ([^,(]+)/.exec(rec || ""); return m ? m[1].trim() : ""; };
      var what, src = L["Source"] || "";
      if (src === "Salesforce field history")
        what = L["Changed to"] === "blank"
          ? L["Changed by"] + " cleared " + L["Field"] + " on " + who(L["Record"])
          : L["Changed by"] + " changed " + L["Field"] + " on " + who(L["Record"]) + " to " + L["Changed to"];
      else if (src === "Salesforce, new opportunity") what = L["Created by"] + " opened a new opportunity";
      else if (src === "Sequencer") what = L["Reply received today"] ? "a reply to " + L["From"] + "'s email" : "an email from " + L["From"];
      else if (src === "Calendar") what = L["Organizer"] + " held the meeting " + L["Meeting"];
      else if (src === "Dialer") what = "a call by " + L["Call by"];
      else what = src;
      return "Now " + score + ", Tier " + tier + ": " + when.charAt(0).toLowerCase() + when.slice(1) + ", " + what + ".";
    },
    evidence: "Evidence",
    seeInput: "See the input →",
    logSent: "Sent",
    logReplied: "Replied",
    logDone: "Done",
    logMissed: "Missed",
    logNoReply: "No reply needed",
    logSeeInput: "See the input that sent it →",
    loading: "Loading the CRM"
  },

  /* ---- inside The agent's work ---- */
  workView: {
    cols: ["When", "Account", "Decision", "Named action", "Tool calls", "Sent back"],
    /* the input: these lines move under the details, set apart, as the words someone wrote */
    quoteKeys: ["Rep's note", "Text", "Form comment", "Detail", "Comment"],
    written: "Wrote to the CRM",
    seeWritten: "See them in the CRM \u2192",
    nothingWritten: "Nothing written: the decision needed no change to the CRM.",
    fieldOn: function(field, who, value){ return field + " on " + who + ": " + value; },
    moved: function(b, a, tb, ta){ return "The account's score " + (b == null ? "started at" : b + " \u2192") + " " + a + (tb !== ta ? " \u00b7 Tier " + tb + " \u2192 " + ta : ""); },
    sent: "Sent to the rep",
    sentLine: function(action, to){ return action + " \u2192 " + to; },
    notSent: "No action sent",
    ownWords: "In its own words",
    accepted: "Accepted",
    rejected: "Sent back",
    showAnswer: "What came back",
    hideAnswer: "Hide",
    asked: "Asked",
    loading: "Loading the agent's work",
    tools: {
      get_account: {name: "Get account",
        tip: "Reads one account from the CRM: the company, its contacts, open deals, signals, recent activity and field history."},
      score: {name: "Score",
        tip: "Returns the account's score and the points behind each letter. Given changes the agent plans to make, it scores them first, so the agent sees the effect before writing anything."},
      get_the_log: {name: "Get the log",
        tip: "Reads the actions already sent on this account and where each one stands."},
      submit_decision: {name: "Submit decision",
        tip: "Hands in the decision. A format check reads it first and sends it back once, with the reason, if it breaks a rule."}
    },
    sum: {
      account: function(name, c, o, a){ return name + ": " + c + (c === 1 ? " contact, " : " contacts, ") + o +
        (o === 1 ? " open deal, " : " open deals, ") + a + (a === 1 ? " activity" : " activities"); },
      score: function(total, tier){ return total + " \u00b7 Tier " + tier; },
      scoreMove: function(b, a, tier){ return b + " \u2192 " + a + " with this input \u00b7 Tier " + tier; },
      planned: function(list){ return "Planned: " + list; },
      plannedItem: function(field, who, value){ return field + " on " + who + ": " + value; },
      after: function(total, tier, diff){ return "\u2192 " + total + ", Tier " + tier + (diff ? " (" + (diff > 0 ? "+" : "") + diff + ")" : ", no change"); },
      afterNew: function(total, tier){ return "\u2192 " + total + ", Tier " + tier; },
      disqualified: function(reasons){ return "Disqualified: " + reasons; },
      noLog: "No actions on file",
      log: function(n, list){ return n + (n === 1 ? " action on file: " : " actions on file: ") + list; },
      decision: function(d, a){ return d + (a && a !== "None" ? " \u00b7 " + a : ", no named action"); }
    },
    none: "None",
    join: function(parts){ return parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] : parts[0]; },
    readAll: "Read the account, the score and the log",
    stepNames: {
      get_account: "read the account",
      score: "read the score",
      scoreTest: "tested a change before making it",
      get_the_log: "read the log"
    }
  },

  /* ---- the main area ---- */
  dash: {
    title: "Resonance AI · Account Scoring Dashboard",   /* not shown on the page; kept for the tab and the tour */

    /* The "?" cards (Javier, 16 December 2026). Each is a title and its paragraphs; **x** is bold. */
    q: {
      week: ["Week",
        "Move through the quarter one week at a time. The dashboard shows everything up to Friday of the week you pick. Anything that happens over a weekend shows up the following week.",
        "This week shows only that week. Quarter so far shows every week up to it. Move past week 13 to see the quarter closed."],
      people: ["People",
        "Pick a rep to see the accounts they own and every action sent to them. Pick a manager to see their whole team's accounts. Alex Morgan in Revenue Operations covers the accounts no rep owns, plus the actions sent to her."],
      decision: ["Decision",
        "Every input ends in one of six decisions.",
        "**Score moved:** the input changed the score or the tier.",
        "**Score held:** it changed neither.",
        "**Rule met:** a score check fired a rule in the model.",
        "**Data flag:** data is missing or contradicts itself, and someone has to fix it.",
        "**Logged:** a reply to the agent, recorded.",
        "**Noise:** nothing in it counts toward the score."],
      action: ["Action",
        "The 20 actions the agent can send, from the ICP and Persona Playbook. Each one has a fixed colour: green is good news, amber needs attention, red is a risk."],
      status: ["Action status",
        "Where each action stands as of the week you're viewing.",
        "**Done:** the CRM shows the work was done.",
        "**Replied:** the person answered in Slack, but the CRM doesn't show it done.",
        "**Missed:** the follow-up came after the signal had already faded.",
        "**No reply needed:** good news, nothing to do.",
        "**No response yet:** none of the above, so far."],
      inputs: ["Inputs",
        "One data point, exactly as the system it comes from delivers it: a call, an email, a meeting, a form, a vendor signal, a CRM change or a weekly score check. The pill on each card says which kind it is. Nothing on the card is worked out by the dashboard."],
      audit: ["Audit trail",
        "The decision on each input, and who made it. Code settles the routine ones with a fixed rule and never calls the model. The agent decides the ones that need judgment, in its own words. The circles show where the account stands after the input, with the points that moved."],
      actions: ["Actions",
        "What the agent set off when there was something worth doing: what to do, who it went to, and whether it got done. One input sets off at most one action. A row with nothing here means the decision needed none."]
    },
    /* Javier, 16 December 2026 */
    weekSwitch: ["This week", "Quarter so far"],
    clearFilters: "Clear filters",
    /* Javier, 22 December 2026: added to the empty message when Score down, the filter or the tile part, leaves no cards */
    emptyDown: "No input lowered a score here. Points can also expire without crossing a tier line or firing a rule, and those drops make no card.",   /* Javier, 22 December 2026: the headings line's link, and in the empty message */
    empty: function(sofar){ return "Nothing matches these filters " + (sofar ? "so far" : "this week") + ". Change a filter or pick another week."; },

    /* ---- the filters: the picklists' first lines and labels ---- */
    /* ---- the phone page (Javier, 18 December 2026) ---- */
    phone: {
      title: "Account Scoring Simulator", by: "Javier J. Hernandez",
      laptop: "The full simulator runs a quarter week by week on a laptop-size screen. This is the brief version: the agent at the centre of it, and the scoring model it runs on. It all happens inside Resonance AI, a fictional SaaS company.",
      agentH: "The agent",
      agent: "I built an AI agent that keeps account scores honest. When something happens on an account, a call, a meeting, a form, a field that changes, code works out what it does to the score, and anything that needs judgment goes to the agent.",
      steps: [
        ["An input comes in", "One data point, exactly as the system it comes from delivers it."],
        ["The agent thinks it through", "It works from the Agent Guide's rules, with four tools: read the account, run the score engine, check what it already sent, submit its decision. The engine does the arithmetic; the agent does the judgment. Code checks every answer before anything changes."],
        ["It sets off an action", "One action from the twenty its guide defines, such as a hand-off to an AE, a warning before a signal fades or a data fix for Revenue Operations, sent to whoever owns the work."]],
      briefH: "BRIEF",
      brief: "I also built the account scoring model the agent runs on and named it BRIEF, for Buying group, Reachability, Intent, Engagement and Fit. Seven-plus years in revenue operations taught me one thing: companies don't buy from companies. We sell to people, and only to the people we can actually reach. A deal backed by several people survives a reorg, a budget review and a champion moving on. A deal resting on one person rarely does.",
      letters: {
        B: ["Buying group", "The deals we win involve several people across the buying group."],
        R: ["Reachability", "A great account we can't get through to isn't worth working this quarter."],
        I: ["Intent", "A proxy, often one person reading. Good for timing, weaker as proof, so it carries the least."],
        E: ["Engagement", "First-hand evidence, including pain heard from the people who own it."],
        F: ["Fit", "The biggest share, but it only tells us where to look. An account reaches the top once we know the people there."]},
      points: function(n){ return n + " points"; },
      close: "Open it on a laptop-size screen to watch the agent work through a full quarter, 150 inputs, week by week.",
      linkedin: "LinkedIn", resume: "Download my resume",
      example: {id: "INP-130", week: 12}   /* Cindervale Security, week 12: Javier's pick */
    },
    /* The quarter close view. The verdict, why and watch list are the agent's own
       words; the numbers, the approval text and the back-test are code's. */
    close: {
      pillClose: "Quarter close", pillRec: "Recalibration recommendation", to: "To Revenue Operations",
      move: function(n, from, to){ return "Move " + n + " points of weight from " + from + " to " + to; },
      watch: "Watch list", watchSub: "What the agent flagged for next quarter",
      says: "What the quarter says", saysSub: "The evidence the agent picked",
      champ: "Deals with the champion on them", surge: "Deals opened off an intent surge, champion not on them",
      wonOf: function(a, b){ return a + " of " + b + " won"; },
      history: function(w, wo){ return "The history agrees: with a champion on the deal, " + w + "% won; without one, " + wo + "%."; },
      surgeA: function(a, n){ return a + " of those " + n + " intent-surge deals opened at Tier A."; },
      wonDeals: "Won deals", lostDeals: "Lost deals", pointsNote: "Average points on the day each deal opened",
      back: "The back-test", backSub: function(n){ return "The " + n + " closed deals rescored under the trial weights"; },
      avgHead: "Average score on the day each deal opened", tierHead: "Win rate by the tier each deal opened at",
      today: "Today", trialCol: "Trial", gap: "Gap",
      tier: function(t){ return "Tier " + t; },
      ofPct: function(a, b, p){ return a + " of " + b + " (" + p + "%)"; },
      background: "The trial scores every account in the background: it never routes an account or sends an action.",
      results: function(r){ var $ = function(n){ return "$" + Math.round(n).toLocaleString("en-CA"); };
        return "The quarter: " + r.won + " deals won, " + r.lost + " lost, " + r.pushed + " pushed to next quarter (" + $(r.pushed_amt) + ") \u00b7 " +
          r.renewed + " renewals, " + r.churned + " churned \u00b7 " + r.open_n + " open deals going into next quarter, " + $(r.open_amt); }
    },
    weekName: function(w){ return w >= 14 ? "Quarter closed" : "Week " + w; },
    /* the Week card's value: one week, or the range with Quarter so far; the quarter close never reads week 14 */
    weekValue: function(w, sofar){ return w >= 14 ? "Quarter closed" : sofar && w > 1 ? "Week 1 to " + w : "Week " + w; },
    statusOpt: function(s){ return "Status: " + s; },
    all: {account: "All accounts", tier: "All tiers", people: "Everyone", decision: "All decisions",
          scorechg: "Any score", action: "All actions", status: "All statuses"},
    accountOpt: function(name, tier, n){ return name + " · " + tier + " · " + n + (n === 1 ? " input" : " inputs"); },
    tierName: function(t){ return t === "Disqualified" ? t : "Tier " + t; },
    scoreChanges: [["up", "Score up"], ["down", "Score down"], ["any", "Any change"], ["none", "No change"]],
    statuses: ["Done", "Replied", "No response yet", "Missed", "No reply needed"],
    personOpt: function(name, title){ return name + " · " + title; },
    headings: ["Inputs", "Audit trail", "Actions"],

    /* ---- the BAN tiles and their hovers ---- */
    tiles: {
      inputs: "Inputs handled", actions: "Actions sent", needs: "Needs a look",
      tier: "Tier changes", score: "Score changes", cost: function(sofar){ return sofar ? "Cost this quarter" : "Cost this week"; }
    },
    byAgent: "By the agent", byCode: "By code",
    accountsN: function(n){ return n + (n === 1 ? " account" : " accounts"); },
    statusShort: {"Done": "Done", "Replied": "Replied", "No response yet": "No response yet", "Missed": "Missed", "No reply needed": "No reply needed"},
    accountsInView: function(n){ return n + (n === 1 ? " account in view" : " accounts in view"); },
    fromReps: "From reps", forRO: "For RevOps",   /* the Needs a look legend only (Javier, 17 December 2026) */
    tickCap: function(from){ return from === 1 ? "Tick = start of the quarter" : "Tick = end of week " + (from - 1); },
    up: "Up", down: "Down", unchanged: "Unchanged",
    movedCap: function(n){ return n + " moved by the agent's writes"; },
    costCap: function(c, back, err){ return c + " a decision · " + back + " sent back · " + err + " errors"; },
    period: function(from, to){ return from === to ? (to >= 14 ? "The quarter close" : "Week " + to) : "Week 1 to " + (to >= 14 ? "the quarter close" : "week " + to); },
    hInputs: {
      title: function(n){ return n + (n === 1 ? " input" : " inputs"); },
      vd: function(code, agent){ return code + " settled by code, " + agent + " by the agent"; },
      code: "Settled by code",
      note: "Code settles routine inputs with a fixed rule and never calls the model. The agent gets only the ones that need judgment."
    },
    hActions: {
      title: function(n){ return n + (n === 1 ? " action sent" : " actions sent"); },
      colours: function(r, a, g){ return r + " red, " + a + " amber, " + g + " green"; },
      red: "Risk", amber: "Needs attention", green: "Good news",
      amberShort: "Attention",   /* the tile's column name on screens under 1420px; the hover keeps the full name */
      part: function(n, status){ return n + " " + status.toLowerCase(); },
      noneSent: "none sent",
      note: "Each action keeps the colour the Agent Guide gives it. Missed means the follow-up came after the signal had already faded."
    },
    hNeeds: {
      title: function(n){ return n + (n === 1 ? " needs a look" : " need a look"); },
      dispute: function(who){ return who + " disputed the score"; },
      dismissed: function(who, contact){ return who + " dismissed the agent's champion suggestion" + (contact ? ", " + contact : ""); },
      removed: function(who, contact){ return who + " removed a pain the agent recorded" + (contact ? ", " + contact : ""); },
      toRO: function(action){ return action + ", sent to Revenue Operations"; },
      none: "Nothing needed a person's judgment.",
      see: "See the input →",
      note: "Where a person had to step in: a rep disputed a score or undid something the agent wrote, or the agent passed a decision to Revenue Operations."
    },
    hTier: {
      title: function(n){ return n + (n === 1 ? " account changed tier" : " accounts changed tier"); },
      upDown: function(u, d){ return "▲ " + u + " up · ▼ " + d + " down"; },
      nUp: function(n){ return n + " up"; }, nDown: function(n){ return n + " down"; },
      upLine: function(n){ return n + (n === 1 ? " account went up a tier" : " accounts went up a tier"); },
      downLine: function(n){ return n + " dropped a tier"; },
      signed: function(n){ return n > 0 ? "+" + n : n < 0 ? "\u2212" + Math.abs(n) : "0"; },
      noChange: "no change",
      note: function(from){ return "Each tier shows what it gained and what it lost, so an account that moved counts on both tiers. The bar is the tier's size now; the tick marks where it stood " + (from === 1 ? "when the quarter started." : "at the end of week " + (from - 1) + "."); },
      from: function(n, t){ return n + " from " + (t === "Disqualified" ? "Disqualified" : t); },
      to: function(n, t){ return n + " to " + (t === "Disqualified" ? "Disqualified" : t); },
      newAcc: function(n){ return n + " new"; }
    },
    hScore: {
      title: function(n){ return n + (n === 1 ? " account changed score" : " accounts changed score"); },
      vd: function(u, d, n){ return u + " up, " + d + " down, of " + n + " accounts in view"; },
      fresh: "New this period",
      rise: "Biggest rise", fall: "Biggest fall", none: "none",
      letters: "Where the points moved: lost and gained, by BRIEF letter",
      lettersNote: "Intent and Engagement expire unless renewed; Fit changes only when the data does.",
      agentShare: function(n, of){ return n + " of these " + of + " moved through the agent's writes"; },
      moved: "Moved by the agent's writes",
      note: "Most moves come from code: the score engine recalculates after every input. The agent moves a score only through what it writes to the CRM."
    },
    hCost: {
      title: function(c){ return c; },
      vd: function(n, code){ return n + (n === 1 ? " decision by the agent" : " decisions by the agent") + "; the " + code + " settled by code cost nothing."; },
      perDecision: "Per decision", cost: "Cost", time: "Time",
      avgMax: function(avg, max){ return avg + " (max " + max + ")"; },
      tokens: "Tokens", read: "Read from the cache", fresh: "Fresh input", output: "Output",
      back: "Sent back by the format check", errors: "Errors",
      byWeek: "By week", closeShort: "Close", thWeek: "By week", thCost: "Cost", thDec: "Decisions",
      week: function(w, cost, n){ return [(w >= 14 ? "Close" : "Week " + w), cost + " \u00b7 " + n]; },
      note: "Most of what the agent reads is the same every time, its instructions, so it comes from the cache at a tenth of the price."
    },

    /* ---- the cards ---- */
    source: function(s){ return "Source: " + s; },
    settledBy: function(agent){ return agent ? "Settled by the agent" : "Settled by code"; },
    scorePill: function(s){
      var m = /^(\d+) to (\d+)$/.exec(s || "");
      if (m) return m[1] === m[2] ? "Score holds at " + m[1] : "Score " + m[1] + " → " + m[2];
      if (/^New, /.test(s)) return "New, score " + s.slice(5);
      return s || "";
    },
    tierPill: function(t){
      var m = /^([A-D]|Disqualified) to ([A-D]|Disqualified)$/.exec(t || "");
      if (m) return "Tier " + m[1] + " → " + m[2];
      m = /^([A-D]) holds$/.exec(t || ""); if (m) return "Tier " + m[1];
      if (/^New, /.test(t)) return "Tier " + t.slice(5);
      return t || "";
    },
    riskOpen: function(parts, by){ return "At risk: " + parts + " by " + by; },
    riskPart: function(n, first, name, k){ return n + (first ? " points" : "") + " in " + name + " (" + k + ")"; },
    riskCleared: function(by){ return "Risk cleared: the follow-up came before " + by; },
    riskHappened: function(by){ return "The risk happened: nothing followed before " + by; },
    closes: "Closes: ",
    more: "Show more", less: "Show less",
    noAction: "No action",
    sentTo: "Sent to: ", carriedBy: "Carried out by: ", routed: "Routed: ", statusLbl: "Status: ",
    status: {
      done: function(d){ return "Done, " + d; }, replied: function(d){ return "Replied, " + d; },
      missed: function(d){ return "Missed: the signal faded " + d; }, info: "No reply needed", none: "No response yet"
    },
    dayName: function(n){ var D = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      if (n >= 91) return "the quarter close";   /* week 14 never shows */
      return "week " + (Math.floor(n / 7) + 1) + ", " + D[n % 7]; },
    hInput: {brief: function(t){ return "BRIEF as the input arrives: " + t; }},
    hAudit: {
      settled: "Settled by", agent: "The agent", code: "Code", score: "Score", tier: "Tier", held: "Held", rule: "Rule",
      wrote: "Wrote to the CRM", routedTo: "Routed",
      brief: function(t){ return "BRIEF after the decision: " + t; }
    },
    hAction: {
      sentTo: "Sent to", carriedBy: "Carried out by", sent: "Sent", replied: "Replied", done: "Done", missed: "Missed",
      noneYet: "No response yet", info: "No reply needed", faded: function(d){ return "the signal faded " + d; },
      sentWhen: "Sent when", doneWhen: "Done when"   /* their text comes from the Agent Guide, in the data file */
    },
    letters: {B: "Buying group", R: "Reachability", I: "Intent", E: "Engagement", F: "Fit"},

    /* ---- the account chart ---- */
    chart: {
      right: function(tier, n){ return tier + " · " + n + (n === 1 ? " input" : " inputs") + " so far"; },
      flat: function(score, tier, n){ return "Score held at " + score + ", " + tier + ", all quarter · " + n + (n === 1 ? " input" : " inputs"); },
      tierLine: function(t, v){ return "Tier " + t + " " + v; },
      legendAgent: "The agent decided, the colour of the action it sent, blue when it sent none",
      legendCode: "Code settled it",
      point: function(w, s, t){ return "Week " + w + " · " + s + " · " + t; },
      seeInput: "See the input →"
    }
  },

  /* ---- How did I build this? (Javier, 20 and 21 December 2026). The opening is the
     Comp Plan's lede, then six click-to-open sections and the closing line. [text](key) is a link from links and **text** is bold; every
     link opens a new tab, as on the Comp Plan's build page. ---- */
  buildPage: {
    "lede": [
      "Every go-to-market team I have worked with says the same thing: we sell to people, not companies. We talk to people, we build relationships with people, and when a deal is won it is because the right people wanted it. We even buy tools to prove it. One tells us the moment a champion changes jobs. Another tells us which numbers connect and which emails bounce.",
      "Then we build an account score, and the people disappear. Most scores still run on firmographics, intent data and website visits. They measure the company and ignore the people inside it. So the top of the list fills with accounts nobody on the team can get through to, while the account where we already have a champion and three people talking to us sits in the middle, waiting for someone to notice.",
      "So I built an account scoring model with the people we can actually reach at the centre of it, and named it BRIEF: Buying group, Reachability, Intent, Engagement and Fit. Then I put an AI agent in charge of keeping it honest. When something happens on an account, a call, a meeting, a form, an intent spike, a field that changes, code works out what it does to the score, and anything that needs judgment goes to the agent. The agent reads the account, decides what the input means and tells the right person what to do next.",
      "Nothing in the quarter you are watching was written by hand. It is a real agent's quarter, every decision made through the API, recorded and replayed exactly as it happened."
    ],
    "secs": [
      {
        "t": "Where this came from",
        "p": [
          "In seven-plus years of revenue operations, I have watched account scoring models fail the same way: they scored the company and forgot the people in it, and the team kept chasing accounts it could never get into. So I started this one with research. Six guides on account scoring for B2B SaaS, and the people problem runs through all of them. One warns that equal points per interaction let ten intern email opens outscore one VP demo. Another treats several contacts from one account in the same week as the real buying signal, because buying is done by committees. But not one of the six scores reachability, whether we can actually get through to those people, as a component of its own. That gap is where BRIEF started.",
          "Then I wrote the rules down, the way a real company would have them, before anything was built: who we sell to, how BRIEF scores them, what the agent may and may not do, who can change any of it, and where every number lives. Those are Resonance AI's five documents, every one open in the library on the dashboard, and together they set every rule the score and the agent follow. The reading and the documents went into Claude before a line was built, so it worked from material I had read and vetted, not from whatever it half-remembered.",
          "Three teams feed the model. Sales brings the champion, the economic buyer and the pain. Marketing brings intent and engagement. Customer Success brings what most scores never ask for: which customers stayed, and why the others left."
        ]
      },
      {
        "t": "How the agent works",
        "p": [
          "The agent runs on Claude Sonnet 5.5, working from the Agent Guide's rules, with four tools to look things up. One reads the account: its owner, contacts, open deals and recent history. One runs the score engine and shows what the input changes and what is at risk. One checks the actions already sent, so it never repeats itself. One submits its decision.",
          "The split between code and the agent is the whole design. Code does everything with one correct answer: the points, the tiers, the decay, the routing. The agent does what needs judgment: whether a pain is real and ours to solve, whether someone is acting like a champion, what a reply actually means, and which of the twenty actions, if any, the account needs. It never writes a number.",
          "Nothing it proposes touches the CRM until code has checked the answer, and an answer that breaks the rules goes back to it with the reason. It suggests a champion; the rep confirms. If a rep changes what the agent wrote, the rep's value stands. And it can recommend a change to the model, but never make one.",
          "Its instructions are [linked here](instructions) exactly as it reads them. A few rules in them, like working only in English, are Resonance AI's own policies; a company adopting the agent would set its own."
        ]
      },
      {
        "t": "Testing before it went live",
        "p": [
          "Before the agent saw a single real input, it had to pass a test bench built to break it: every agent input in the quarter, graded against an answer key; 24 near-miss pains, each run three times, because a model can answer differently from run to run and a pass has to hold every time; reps saying no; and traps, each aimed at one rule. It ran inside my Claude subscription, not the paid API, so every fix could be retested without paying per call. I also tried Claude Haiku 5.5 to bring the running cost down, but it missed the judgment calls the agent exists to make.",
          "The bench also had an open text box for inputs the quarter would never produce: an input with no account, a reply in another language, a conversation that belongs to another company. A real CRM sends all of those, so anything that broke the agent became a rule. The aim was an agent built for real CRM traffic, not one that only passes its own script, though any company adopting it would still need its own rules and its own tests.",
          "The first few runs missed often, and most misses were not the agent's: they were gaps in my own rules, wording that allowed two readings, tools that left out something it needed. Each fix went into the Guide and the reruns tightened, until the final run passed everything: all 74 quarter inputs, all 72 near-miss runs, all 14 rep's-no steps and all 18 traps, without once doing something the Guide forbids."
        ]
      },
      {
        "t": "The quarter it ran",
        "p": [
          "Once the bench passed, the agent ran the whole simulated quarter live. I ran it on my own n8n, with a Google sheet standing in as the CRM and Claude Sonnet 5.5 answering through the paid API: every input of the quarter, start to finish, in 54 minutes. The dashboard replays that recording exactly as it happened. Nothing was rerun, edited or written by hand afterwards.",
          "The result that matters is not that it got every call right. It is that production behaved like the tests. Every time the agent looked something up, the live sheet returned what the bench had shown it, and it made the same call the bench had graded: all 74 of its decisions matched the answer key, 79 of 79 counting a five-input pilot run first. Six answers broke a format rule, went back with the reason and passed on the second try. That is the safety net doing its job.",
          "The whole quarter cost under five dollars, about six cents an input, because the agent's instructions are stored once and reused rather than paid for on every call. At that price, a cheaper model would save almost nothing.",
          "At every quarter close, the agent reads the whole quarter against the model and decides whether BRIEF still separates the deals we win from the deals we lose: keep it as it is, change it, or test a change first. This quarter, it recommended moving weight between two of BRIEF's letters and a trial next quarter, run beside the live model. It could only recommend the change. Making it is a person's decision."
        ]
      },
      {
        "t": "What BRIEF scores, and why",
        "p": [
          "BRIEF starts from the line every go-to-market team already says: we sell to people, not companies. A deal backed by several people across the buying group survives a reorg, a budget review and a champion moving on. A deal resting on one person rarely does. So each letter is a question a rep asks about an account. **Buying group**: who do we know there, and is anyone on our side? **Reachability**: if we reach out tomorrow, will we get through? **Intent**: is the account in the market right now? **Engagement**: what have they done with us, and what have they told us? **Fit**: is this the kind of company that buys from us and stays? What a rep reads before working an account is a brief, which is where the name comes from.",
          "The weights say what I believe. Buying group and Reachability carry 40 of the 100 points between them: the people we know, and whether we can reach them. Intent carries 10, the least, because third-party intent is a proxy, often one person reading an article. It helps time the outreach but proves little. Fit carries 30, the most of any letter, and stops there, so an account nobody has spoken to starts as worth working and reaches the top only once the team earns it.",
          "The strongest evidence is pain heard first-hand: not a click or a visit, but someone telling a rep what is broken. The agent decides whether that pain is real and whether it is ours to solve.",
          "Two rules keep the score honest. No account reaches Tier A without strong Fit, because interest without fit is how you win customers who leave. And once the team has run a full cycle of outreach to everyone in the buying group with no answer, the account drops to Tier C and the SDR stops. The points stay, because what we know about the account is still true."
        ]
      },
      {
        "t": "Putting it all together",
        "p": [
          "Three tools, each with its own job. The thinking happened in the Claude desktop app: the research, the rules, the score engine, the agent and the test bench that held it to them. The live run used n8n, two private Google Sheets standing in for the CRM, and Claude Sonnet 5.5 through the API. Claude Code built this site from the specification.",
          "Everything was written down and approved before any of it was coded, so the build had nothing left to settle: not a point in BRIEF, not a rule the agent follows. That way of working came partly from building my [Comp Plan Simulator](compplan).",
          "Behind the dashboard, two views open up the machinery. Resonance AI's CRM is an exact copy of the sheets the agent worked in, so every change it made traces back to the input that caused it. The agent's work shows, for every input, the tools it used, what each returned, the changes it tested first and any answer the format check sent back. The library on the right holds the five documents behind every rule it follows, open for anyone to read."
        ]
      }
    ],
    "close": "If any of this is worth a conversation, [download my resume](resume) or [find me on LinkedIn](linkedin).",
    "links": {
      "instructions": "docs/Account Scoring Agent - Instructions.txt",
      "compplan": "https://javierjotah.github.io/comp-plan-simulator/",
      "resume": "docs/Javier_J_Hernandez_Resume_2026.pdf",
      "linkedin": "https://www.linkedin.com/in/javierjotah"
    }
  },

  /* ---- Take the tour (Javier, 21 December 2026). Thirteen steps, the Comp
     Plan's tour in everything but its words. Each body is its paragraphs; [?] is drawn as the real round icon and **x** is bold: every name on screen is bold, in its own spelling, never in capitals (Javier, 21 December 2026). ---- */
  tutorial: {
    "steps": [
      {
        "id": "welcome",
        "title": "Welcome to the Account Scoring Dashboard",
        "body": [
          "This is Resonance AI, a fictional SaaS company. It sells conversation intelligence to mid-market SaaS companies. This is the dashboard its RevOps team runs to keep an eye on BRIEF, its in-house account scoring model, and the AI agent that applies it: what came in, what the agent decided and what it sent. Give me a few minutes and I will show you around, starting with what sits behind the dashboard."
        ]
      },
      {
        "id": "behind",
        "title": "Behind the dashboard",
        "body": [
          "An account scoring dashboard would not show you these two. I opened up what sits behind it so you can see what the agent actually works with.",
          "**Resonance AI's CRM** is an exact copy of the private Google Sheets the agent worked in: the CRM and the log of every action it sent, the whole quarter at once. Click **Show the agent's changes** to see only the rows it touched, or search for one account in the account filter.",
          "**The agent's work** shows how it reached each decision: the tools it used in order, what each one gave back, and the changes it tested before making them. Click any input to open its breakdown. Next, I want to show you Resonance AI's library."
        ]
      },
      {
        "id": "library",
        "title": "Resonance AI's library",
        "body": [
          "Five documents, written the way a real company would keep them. Together they set every rule the score and the agent follow, and you can download any of them with a click.",
          "The **Account Scoring Model** is the rulebook for the score: its five letters and every rule.",
          "The **ICP Playbook** says who Resonance AI sells to, the pains it solves and what to do with each action.",
          "The **CRM Data Dictionary** lists every field the score reads and who may change it.",
          "The **Agent Guide** is the agent's manual: what it reads, what it decides and what it never does.",
          "**Model Governance** says who can change the model, and how.",
          "Now let me show you the dashboard itself."
        ]
      },
      {
        "id": "dash",
        "title": "Here is the dashboard",
        "body": [
          "A full quarter has already run: every input that came in, every decision the agent made and every action it sent. This is the default screen, week 1. There are a few things I want to show you here, starting with time."
        ]
      },
      {
        "id": "week",
        "title": "Move through the quarter",
        "body": [
          "Drag **Week** and the quarter plays out a week at a time: inputs arrive, the agent decides, actions go out. **This week** shows only the week you are on, so you see exactly what the agent dealt with that week. **Quarter so far** adds up every week to it, so you see where the quarter is heading. Drag past week 13 for **Quarter closed**, where the agent reads the whole quarter and makes its recommendation on the model. Now the headline numbers."
        ]
      },
      {
        "id": "tiles",
        "title": "The headline numbers",
        "body": [
          "Six numbers for the week you are on: the inputs the agent handled, the actions it sent, what needs a look, and how tiers, scores and cost moved. Hover over any of them for the detail behind it, like this one, which splits the inputs between what code settled and what the agent decided. Click a tile, or one part of it, to filter the dashboard to it for the quarter so far, and click again to clear it. Next, the filters."
        ]
      },
      {
        "id": "filters",
        "title": "Narrow it down",
        "body": [
          "Pick an account, a tier, a rep or a manager, a score change, a decision, an action or where each action stands, and everything below follows, the numbers and the cards. Wherever you see a [?], it explains what sits next to it. Alright, let me show you the agent at work, starting with what comes in."
        ]
      },
      {
        "id": "inputs",
        "title": "What comes in",
        "body": [
          "Every card in this column is one input, exactly as the system it comes from delivered it: a call, an email, a meeting, a form, a vendor signal, a CRM change or the weekly score check. The five circles are BRIEF, **Buying group**, **Reachability**, **Intent**, **Engagement** and **Fit**: where the account stood when the input arrived. Hover over a card for the record behind it. Next, what happened to it."
        ]
      },
      {
        "id": "audit",
        "title": "What was decided",
        "body": [
          "Each input ends here, with its decision and who made it. Code settles the routine ones with a fixed rule. The agent decides the ones that need judgment, and the words on those cards are its own, from a real run recorded through the API and replayed exactly as it happened. The circles show where the account stands after the input. Click **Behind this decision →** on any card to see how the agent got there. Next, the actions that followed."
        ]
      },
      {
        "id": "actions",
        "title": "The actions",
        "body": [
          "When a decision calls for something, it lands here: one of the 20 actions, sent to whoever owns the work, or a CRM update the agent made itself. Green is good news, amber needs attention, red is a risk. Each action shows whether it got done, and its hover says what done looks like. Before you explore, there are two more things I want to show you."
        ]
      },
      {
        "id": "resume",
        "title": "My resume",
        "body": [
          "My resume and contact details are right here, and they open in a new tab. Then one last thing, the part I most want you to see."
        ]
      },
      {
        "id": "build",
        "title": "The one I want you to read",
        "body": [
          "Why an account score should be built around the people we can actually reach, how the agent was tested before it ran a quarter, and what I used to put it all together. Each section opens on its own, so read one or all six. If something in it is worth a conversation, I would love to have it."
        ]
      },
      {
        "id": "finish",
        "title": "That's the tour",
        "body": [
          "Thanks for taking it. You can start it again any time from **Take the tour** up here, and the quarter is yours to explore."
        ]
      }
    ],
    "confirm": {
      "title": "Leaving already?",
      "body": "There is a lot I would like to show you, and it only takes a few minutes.",
      "leave": "Skip the tour",
      "stay": "Keep going"
    },
    "done": "The tour is always up top, under **Take the tour**.",
    "back": "Back",
    "next": "Next",
    "finish": "Finish"
  }
};
