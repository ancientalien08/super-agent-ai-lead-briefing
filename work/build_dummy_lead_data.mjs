import fs from "node:fs/promises";
import { existsSync, rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = new URL("../outputs/", import.meta.url);
const workbookPath = new URL("ai_lead_briefing_dummy_data.xlsx", outputDir);
const dbPath = new URL("ai_lead_briefing_dummy_data.sqlite", outputDir);

const now = "2026-06-11 20:45 IST";

const leads = [
  {
    lead_id: "LD-1001",
    customer_name: "Sandip Kacharu Tarate",
    phone_masked: "+91 *****29230",
    email_masked: "sandip****@gmail.com",
    project: "Pardha Greenscape",
    requirement: "4 BHK",
    lead_source: "Organic",
    campaign_source: "Google Search - High Intent 4BHK",
    current_owner: "ATLURI SRIKANTH",
    status: "Final negotiation",
    motivation: "Family Upgrade",
    budget_confidence: "High",
    buying_timeline: "30 Days",
    decision_stage: "Negotiation",
    key_decision_maker: "Lead + Spouse",
    conversion_score: 78
  },
  {
    lead_id: "LD-1002",
    customer_name: "Swati Rao",
    phone_masked: "+91 *****57912",
    email_masked: "swati****@gmail.com",
    project: "Amara by Deevyashakthi",
    requirement: "3 BHK 2235 sqft",
    lead_source: "WhatsApp",
    campaign_source: "Genie Nurture - Read No Reply",
    current_owner: "Siah Exotel",
    status: "Interested",
    motivation: "Larger Home",
    budget_confidence: "Medium",
    buying_timeline: "45 Days",
    decision_stage: "Shortlisting",
    key_decision_maker: "Lead",
    conversion_score: 64
  },
  {
    lead_id: "LD-1003",
    customer_name: "M Sahjreddy",
    phone_masked: "+91 *****07113",
    email_masked: "sahj****@gmail.com",
    project: "Amara by Deevyashakthi",
    requirement: "2.5 BHK or 3 BHK",
    lead_source: "Genie Chat",
    campaign_source: "Amara Price Location Photos",
    current_owner: "Siah Exotel",
    status: "Qualified",
    motivation: "Family Upgrade",
    budget_confidence: "Medium",
    buying_timeline: "60 Days",
    decision_stage: "Budget Qualification",
    key_decision_maker: "Lead + Father",
    conversion_score: 59
  },
  {
    lead_id: "LD-1004",
    customer_name: "Bhanupriya A",
    phone_masked: "+91 *****54572",
    email_masked: "bhanu****@gmail.com",
    project: "The Akshara Valley Address",
    requirement: "3 BHK",
    lead_source: "Channel Partner",
    campaign_source: "CP Referral - Gurgaon Buyers",
    current_owner: "SHREYAS TANOJ",
    status: "Claimed",
    motivation: "First Home",
    budget_confidence: "Medium",
    buying_timeline: "60 Days",
    decision_stage: "Discovery",
    key_decision_maker: "Lead",
    conversion_score: 41
  },
  {
    lead_id: "LD-1005",
    customer_name: "Kavisha",
    phone_masked: "+91 *****08392",
    email_masked: "kav****@gmail.com",
    project: "Vanmaya - Agrante",
    requirement: "Premium Residences",
    lead_source: "99acres",
    campaign_source: "Digital Portal - Sector 106",
    current_owner: "Aman Kukreja",
    status: "Fresh",
    motivation: "Investment",
    budget_confidence: "Low",
    buying_timeline: "Unknown",
    decision_stage: "Fresh",
    key_decision_maker: "Lead",
    conversion_score: 34
  },
  {
    lead_id: "LD-1006",
    customer_name: "Poonam Chandel",
    phone_masked: "+91 *****22102",
    email_masked: "poonam****@gmail.com",
    project: "Runwal My City",
    requirement: "2 BHK",
    lead_source: "Organic",
    campaign_source: "Runwal Search - Ready Homes",
    current_owner: "Nagnath Gaikwad",
    status: "Interested",
    motivation: "Family Upgrade",
    budget_confidence: "Medium",
    buying_timeline: "45 Days",
    decision_stage: "Shortlisting",
    key_decision_maker: "Lead + Parent",
    conversion_score: 58
  },
  {
    lead_id: "LD-1007",
    customer_name: "Faishal Mansoori",
    phone_masked: "+91 *****44102",
    email_masked: "faishal****@gmail.com",
    project: "EP Kumar Park Residency",
    requirement: "2 BHK",
    lead_source: "Genie Call",
    campaign_source: "Missed Call Callback",
    current_owner: "Ruksar Shaikh",
    status: "Planned visit",
    motivation: "Near Workplace",
    budget_confidence: "High",
    buying_timeline: "30 Days",
    decision_stage: "Visit Planned",
    key_decision_maker: "Lead + Brother",
    conversion_score: 72
  },
  {
    lead_id: "LD-1008",
    customer_name: "Padma Nair",
    phone_masked: "+91 *****66440",
    email_masked: "padma****@gmail.com",
    project: "TH Lodha Amara",
    requirement: "3 BHK",
    lead_source: "WhatsApp",
    campaign_source: "Reactivation - Site Visit Pending",
    current_owner: "Aayush Rao",
    status: "Visit done",
    motivation: "School Proximity",
    budget_confidence: "High",
    buying_timeline: "30 Days",
    decision_stage: "Inventory Selection",
    key_decision_maker: "Lead + Spouse",
    conversion_score: 75
  },
  {
    lead_id: "LD-1009",
    customer_name: "Vasu Reddy",
    phone_masked: "+91 *****31876",
    email_masked: "vasu****@gmail.com",
    project: "Kumar Park Residency",
    requirement: "3 BHK",
    lead_source: "Call Center",
    campaign_source: "CC Requalification",
    current_owner: "Uttam Kumar",
    status: "In followup",
    motivation: "Rental Yield",
    budget_confidence: "Medium",
    buying_timeline: "90 Days",
    decision_stage: "Comparing Projects",
    key_decision_maker: "Lead",
    conversion_score: 52
  },
  {
    lead_id: "LD-1010",
    customer_name: "Sneha Garja",
    phone_masked: "+91 *****77219",
    email_masked: "sneha****@gmail.com",
    project: "DOM Runwal My City",
    requirement: "1.5 BHK",
    lead_source: "Instagram",
    campaign_source: "Social Lead Form - Affordable Homes",
    current_owner: "Syed Afnan Ahmed",
    status: "Qualified",
    motivation: "First Investment",
    budget_confidence: "Medium",
    buying_timeline: "60 Days",
    decision_stage: "Budget Qualification",
    key_decision_maker: "Lead + Mother",
    conversion_score: 48
  }
];

const projectFacts = {
  "Pardha Greenscape": {
    price: "4 BHK inventory from INR 2.8 Cr; premium view units above 24th floor",
    location: "Outer ring road access, premium lake and clubhouse views",
    photos: "Clubhouse, lake-view balcony, sample flat, tower lobby"
  },
  "Amara by Deevyashakthi": {
    price: "Prices start at INR 1.15 Cr; 2.5 BHK 1578-1588 sqft; 3 BHK 1810-2235 sqft",
    location: "Gaganpahad near Shamshabad, 500m from upcoming Metro Phase-2, 15 mins to RGIA Airport",
    photos: "Amenities photos available; no exact 3 BHK flat photos for 2235 sqft in collection"
  },
  "The Akshara Valley Address": {
    price: "3 BHK pricing starts around INR 1.35 Cr depending on tower and floor",
    location: "Sector corridor near daily retail and school access",
    photos: "Elevation, amenity deck, model apartment"
  },
  "Vanmaya - Agrante": {
    price: "Premium residences pricing available after configuration confirmation",
    location: "Sector 106, Gurgaon with expressway connectivity",
    photos: "Project walkthrough and lobby renders available"
  },
  "Runwal My City": {
    price: "2 BHK options around INR 95 L to 1.1 Cr based on tower",
    location: "Dombivli growth corridor with township amenities",
    photos: "Sample flat, township open spaces, clubhouse"
  },
  "EP Kumar Park Residency": {
    price: "2 BHK options from INR 88 L with limited launch benefits",
    location: "Eastern Pune connectivity with schools and retail nearby",
    photos: "Unit plan, entrance lobby, amenities"
  },
  "TH Lodha Amara": {
    price: "3 BHK options from INR 1.75 Cr; select ready units available",
    location: "Thane township near schools, parks, and retail",
    photos: "Ready flat, township greens, amenity areas"
  },
  "Kumar Park Residency": {
    price: "3 BHK options around INR 1.45 Cr depending on floor and view",
    location: "Central access with upcoming retail and metro convenience",
    photos: "Tower view, sample flat, amenities"
  },
  "DOM Runwal My City": {
    price: "1.5 BHK options around INR 62 L to 72 L",
    location: "Dombivli township with internal retail and school access",
    photos: "Sample unit, podium, open spaces"
  }
};

function iso(daysAgo, hour = 10, minute = 0) {
  const date = new Date(Date.UTC(2026, 5, 11 - daysAgo, hour - 5, minute - 30));
  return date.toISOString().replace(".000Z", "+05:30");
}

function rowId(prefix, index) {
  return `${prefix}-${String(index).padStart(4, "0")}`;
}

let id = 1;
const genieCallTranscripts = leads.map((lead, index) => ({
  transcript_id: rowId("GCT", ++id),
  lead_id: lead.lead_id,
  call_datetime: iso(index % 5, 10 + (index % 7), 15),
  call_direction: index % 2 === 0 ? "Outbound Genie AI" : "Inbound Genie AI",
  duration_seconds: 72 + index * 18,
  outcome: lead.conversion_score >= 65 ? "Qualified and routed to agent" : "Needs agent follow-up",
  transcript_text: `Genie greeted ${lead.customer_name}, confirmed interest in ${lead.requirement} at ${lead.project}, asked budget and timeline, and captured that motivation is ${lead.motivation.toLowerCase()}. Customer asked about ${projectFacts[lead.project].price}.`,
  intent_signal: lead.conversion_score >= 70 ? "High" : lead.conversion_score >= 50 ? "Medium" : "Low",
  objection_signal: lead.conversion_score < 50 ? "Needs qualification" : "Inventory or visit clarification"
}));

const genieChatConversations = [];
leads.forEach((lead, leadIndex) => {
  const facts = projectFacts[lead.project];
  const baseMinute = 20 + leadIndex;
  [
    ["Customer", "Prices", `Asked for pricing of ${lead.requirement}`],
    ["Genie", facts.price, "Shared project price details and asked for budget and preferred BHK type"],
    ["Customer", "Location", "Asked for location feasibility"],
    ["Genie", facts.location, "Shared location advantages and commute anchors"],
    ["Customer", "Photos", "Asked for photos"],
    ["Genie", facts.photos, "Shared photo availability and next best asset"]
  ].forEach(([speaker, message, intent], messageIndex) => {
    genieChatConversations.push({
      chat_id: rowId("GCH", genieChatConversations.length + 1),
      lead_id: lead.lead_id,
      chat_datetime: iso(leadIndex % 6, 21, baseMinute + messageIndex),
      channel: "WhatsApp",
      speaker,
      message,
      message_intent: intent,
      sentiment: speaker === "Customer" ? "Interested" : "Helpful",
      screenshot_pattern: leadIndex === 1 || leadIndex === 2 ? "Matches attached Genie chat examples: Prices | Location | Photos" : "Generated Genie-style chat"
    });
  });
});

const agentCalls = [];
leads.forEach((lead, index) => {
  agentCalls.push({
    call_id: rowId("AC", agentCalls.length + 1),
    lead_id: lead.lead_id,
    call_datetime: iso(index % 4, 18, 5 + index),
    agent_name: lead.current_owner,
    call_direction: "Outbound agent call",
    duration_seconds: lead.conversion_score >= 65 ? 320 + index * 12 : 85 + index * 10,
    connected: lead.conversion_score >= 40 ? "Yes" : "No",
    summary: lead.conversion_score >= 65
      ? `Discussed ${lead.requirement}, budget confidence ${lead.budget_confidence}, and next action around visit or inventory.`
      : "Attempted qualification call; customer requested details on WhatsApp first.",
    next_step: lead.conversion_score >= 70 ? "Push booking window" : "Confirm budget and visit intent"
  });
  if (index % 3 === 0) {
    agentCalls.push({
      call_id: rowId("AC", agentCalls.length + 1),
      lead_id: lead.lead_id,
      call_datetime: iso((index % 4) + 1, 19, 20 + index),
      agent_name: lead.current_owner,
      call_direction: "Incoming customer call",
      duration_seconds: 140 + index * 9,
      connected: "Yes",
      summary: `Customer called back asking for ${index % 2 === 0 ? "floor and facing" : "price and payment plan"} clarity.`,
      next_step: "Send shortlisted options"
    });
  }
});

const siteVisitEvents = leads.map((lead, index) => ({
  visit_id: rowId("SV", index + 1),
  lead_id: lead.lead_id,
  visit_datetime: lead.conversion_score >= 58 ? iso(2 + (index % 5), 15, 30 + index) : "",
  visit_status: lead.conversion_score >= 70 ? "Completed with family" : lead.conversion_score >= 58 ? "Completed" : lead.conversion_score >= 45 ? "Planned" : "Not planned",
  attendees: lead.key_decision_maker,
  site_feedback: lead.conversion_score >= 70
    ? "Liked amenities and premium view; asked for final availability."
    : lead.conversion_score >= 58
      ? "Interested but wants budget and commute confirmation."
      : "Visit not completed yet.",
  follow_up_required: "Yes"
}));

const leadActivityHistory = [];
leads.forEach((lead, index) => {
  [
    ["Lead Created", `${lead.lead_source} lead created for ${lead.project}`],
    ["Genie Chat", "Customer asked for price, location, or photos through Genie"],
    ["Genie Call", "Genie captured requirement, budget confidence, and timeline"],
    ["Agent Call", `Agent ${lead.current_owner} attempted qualification`],
    ["Disposition Updated", `${lead.status} stage updated in CRM`]
  ].forEach(([activity_type, description], activityIndex) => {
    leadActivityHistory.push({
      activity_id: rowId("ACT", leadActivityHistory.length + 1),
      lead_id: lead.lead_id,
      activity_datetime: iso((index + activityIndex) % 8, 9 + activityIndex, 10 + index),
      activity_type,
      description,
      created_by: activity_type.startsWith("Genie") ? "Genie AI" : lead.current_owner,
      source_system: activity_type.startsWith("Genie") ? "Genie" : "CRM"
    });
  });
});

const agentNotes = leads.map((lead, index) => ({
  note_id: rowId("AN", index + 1),
  lead_id: lead.lead_id,
  note_datetime: iso(index % 5, 19, 5 + index),
  agent_name: lead.current_owner,
  note_text: lead.conversion_score >= 70
    ? "Customer is close. Avoid too many new options; position scarcity, view, and decision timeline."
    : lead.conversion_score >= 50
      ? "Customer needs comparison help. Confirm budget and remove commute or inventory doubts."
      : "Lead needs basic qualification before inventory pitch.",
  tagged_signal: lead.conversion_score >= 70 ? "Purchase signal" : "Qualification signal"
}));

const ccNotes = leads.map((lead, index) => ({
  cc_note_id: rowId("CCN", index + 1),
  lead_id: lead.lead_id,
  note_datetime: iso((index + 1) % 6, 12, 20 + index),
  cc_agent: ["Ruksar Shaikh", "Chethan", "Uttam Kumar", "Aayush Rao"][index % 4],
  note_text: lead.conversion_score >= 60
    ? "Customer responds better after 6 PM. Keep WhatsApp summary short and action-oriented."
    : "Customer has not committed to a visit. Try one more callback and WhatsApp brochure.",
  follow_up_slot: index % 2 === 0 ? "Today 6:30 PM" : "Tomorrow 11:00 AM"
}));

const crmDispositions = leads.map((lead, index) => ({
  disposition_id: rowId("DSP", index + 1),
  lead_id: lead.lead_id,
  disposition_datetime: iso(index % 7, 17, 10 + index),
  disposition: lead.status,
  sub_disposition: lead.conversion_score >= 70 ? "Inventory negotiation" : lead.conversion_score >= 50 ? "Requirement active" : "Qualification pending",
  reason: lead.conversion_score >= 70
    ? "Unit-specific discussion with decision maker involved."
    : lead.conversion_score >= 50
      ? "Interested but needs budget or location clarity."
      : "No strong purchase signal yet.",
  next_action: lead.conversion_score >= 70 ? "Book decision call" : "Nurture and qualify"
}));

const inventoryInteractions = [];
leads.forEach((lead, index) => {
  const units = [
    [`${lead.project.slice(0, 3).toUpperCase()}-${2601 + index}`, lead.requirement, "Higher floor", index % 2 === 0 ? "West-facing" : "East-facing", "Available"],
    [`${lead.project.slice(0, 3).toUpperCase()}-${1702 + index}`, lead.requirement, "Mid floor", index % 2 === 0 ? "East-facing" : "Garden-facing", index % 3 === 0 ? "On hold" : "Available"]
  ];
  units.forEach(([unit_no, configuration, floor_band, facing, availability], unitIndex) => {
    inventoryInteractions.push({
      interaction_id: rowId("INV", inventoryInteractions.length + 1),
      lead_id: lead.lead_id,
      interaction_datetime: iso((index + unitIndex) % 6, 16, 15 + index + unitIndex),
      project: lead.project,
      unit_no,
      configuration,
      floor_band,
      facing,
      availability,
      interaction_type: unitIndex === 0 ? "Shortlisted" : "Viewed",
      fit_reason: lead.conversion_score >= 70
        ? "Matches most preferences; use scarcity and view positioning."
        : "Use for requirement discovery and comparison."
    });
  });
});

const tables = {
  leads,
  genie_call_transcripts: genieCallTranscripts,
  genie_chat_conversations: genieChatConversations,
  agent_calls: agentCalls,
  site_visit_events: siteVisitEvents,
  lead_activity_history: leadActivityHistory,
  agent_notes: agentNotes,
  cc_notes: ccNotes,
  crm_dispositions: crmDispositions,
  inventory_interactions: inventoryInteractions
};

const sheetNames = {
  leads: "Leads",
  genie_call_transcripts: "Genie_Call_Transcripts",
  genie_chat_conversations: "Genie_Chats",
  agent_calls: "Agent_Calls",
  site_visit_events: "Site_Visits",
  lead_activity_history: "Lead_Activity",
  agent_notes: "Agent_Notes",
  cc_notes: "CC_Notes",
  crm_dispositions: "CRM_Dispositions",
  inventory_interactions: "Inventory_Interactions"
};

function headersFor(rows) {
  return Object.keys(rows[0] || {});
}

function matrixFor(rows) {
  const headers = headersFor(rows);
  return [headers, ...rows.map((row) => headers.map((header) => row[header] ?? ""))];
}

function safeSqlValue(value) {
  if (typeof value === "number") return "REAL";
  return "TEXT";
}

async function writeDatabase() {
  if (existsSync(dbPath)) rmSync(dbPath);
  const db = new DatabaseSync(fileURLToPath(dbPath));
  db.exec("PRAGMA foreign_keys = ON;");

  for (const [tableName, rows] of Object.entries(tables)) {
    const headers = headersFor(rows);
    const primaryKey = headers[0];
    const columns = headers.map((header) => {
      const type = safeSqlValue(rows.find((row) => row[header] !== "" && row[header] != null)?.[header] ?? "");
      const primary = header === primaryKey ? " PRIMARY KEY" : "";
      const fk = header === "lead_id" && tableName !== "leads" ? " REFERENCES leads(lead_id)" : "";
      return `"${header}" ${type}${primary}${fk}`;
    });
    db.exec(`CREATE TABLE "${tableName}" (${columns.join(", ")});`);
    const placeholders = headers.map(() => "?").join(", ");
    const statement = db.prepare(`INSERT INTO "${tableName}" (${headers.map((h) => `"${h}"`).join(", ")}) VALUES (${placeholders});`);
    db.exec("BEGIN;");
    for (const row of rows) {
      statement.run(...headers.map((header) => row[header] ?? ""));
    }
    db.exec("COMMIT;");
  }

  db.exec(`
    CREATE VIEW v_source_counts AS
    SELECT 'leads' AS source_table, COUNT(*) AS row_count FROM leads
    UNION ALL SELECT 'genie_call_transcripts', COUNT(*) FROM genie_call_transcripts
    UNION ALL SELECT 'genie_chat_conversations', COUNT(*) FROM genie_chat_conversations
    UNION ALL SELECT 'agent_calls', COUNT(*) FROM agent_calls
    UNION ALL SELECT 'site_visit_events', COUNT(*) FROM site_visit_events
    UNION ALL SELECT 'lead_activity_history', COUNT(*) FROM lead_activity_history
    UNION ALL SELECT 'agent_notes', COUNT(*) FROM agent_notes
    UNION ALL SELECT 'cc_notes', COUNT(*) FROM cc_notes
    UNION ALL SELECT 'crm_dispositions', COUNT(*) FROM crm_dispositions
    UNION ALL SELECT 'inventory_interactions', COUNT(*) FROM inventory_interactions;

    CREATE VIEW v_lead_briefing_input AS
    SELECT
      l.lead_id,
      l.customer_name,
      l.project,
      l.requirement,
      l.conversion_score,
      COUNT(DISTINCT gct.transcript_id) AS genie_call_count,
      COUNT(DISTINCT gch.chat_id) AS genie_chat_message_count,
      COUNT(DISTINCT ac.call_id) AS agent_call_count,
      COUNT(DISTINCT sv.visit_id) AS site_visit_count,
      COUNT(DISTINCT inv.interaction_id) AS inventory_interaction_count
    FROM leads l
    LEFT JOIN genie_call_transcripts gct ON gct.lead_id = l.lead_id
    LEFT JOIN genie_chat_conversations gch ON gch.lead_id = l.lead_id
    LEFT JOIN agent_calls ac ON ac.lead_id = l.lead_id
    LEFT JOIN site_visit_events sv ON sv.lead_id = l.lead_id
    LEFT JOIN inventory_interactions inv ON inv.lead_id = l.lead_id
    GROUP BY l.lead_id;
  `);

  db.close();
}

function fileURLToPath(url) {
  return decodeURIComponent(url.pathname);
}

function colLetter(colIndex) {
  let dividend = colIndex;
  let columnName = "";
  while (dividend > 0) {
    const modulo = (dividend - 1) % 26;
    columnName = String.fromCharCode(65 + modulo) + columnName;
    dividend = Math.floor((dividend - modulo) / 26);
  }
  return columnName;
}

function applyHeaderFormat(sheet, colCount) {
  const headerRange = sheet.getRange(`A1:${colLetter(colCount)}1`);
  headerRange.format = {
    fill: "#443BB0",
    font: { color: "#FFFFFF", bold: true },
    horizontalAlignment: "center",
    verticalAlignment: "center",
    wrapText: true
  };
}

function applyTableFormat(sheet, rowCount, colCount) {
  const range = sheet.getRange(`A1:${colLetter(colCount)}${rowCount}`);
  range.format.borders = { preset: "all", style: "thin", color: "#E4E7EE" };
  range.format.wrapText = true;
  range.format.verticalAlignment = "top";
  sheet.freezePanes.freezeRows(1);
  applyHeaderFormat(sheet, colCount);
  sheet.getRange(`A:${colLetter(colCount)}`).format.columnWidthPx = 160;
  sheet.getRange("A:A").format.columnWidthPx = 110;
}

function addDataSheet(workbook, tableName, rows) {
  const sheet = workbook.worksheets.add(sheetNames[tableName]);
  const matrix = matrixFor(rows);
  const colCount = matrix[0].length;
  sheet.getRange(`A1:${colLetter(colCount)}${matrix.length}`).values = matrix;
  applyTableFormat(sheet, matrix.length, colCount);
  matrix[0].forEach((header, index) => {
    if (header.endsWith("_datetime")) {
      const col = colLetter(index + 1);
      sheet.getRange(`${col}:${col}`).format.numberFormat = "yyyy-mm-dd hh:mm";
      sheet.getRange(`${col}:${col}`).format.columnWidthPx = 150;
    }
  });
}

function addSummarySheet(workbook) {
  const sheet = workbook.worksheets.add("Summary");
  const summaryRows = [
    ["AI Lead Briefing Dummy Data Pack", "", "", ""],
    ["Generated At", now, "SQLite DB", "ai_lead_briefing_dummy_data.sqlite"],
    ["Workbook Purpose", "Excel-linked sample data for 10 leads across all AI briefing sources", "", ""],
    ["", "", "", ""],
    ["Source Table", "Excel Sheet", "Expected Rows", "Excel Row Count Formula"]
  ];
  for (const [tableName, rows] of Object.entries(tables)) {
    const sheetName = sheetNames[tableName];
    summaryRows.push([tableName, sheetName, rows.length, `=COUNTA('${sheetName}'!A:A)-1`]);
  }
  summaryRows.push(["", "", "", ""]);
  summaryRows.push(["Lead Count", "10", "All source tables include lead_id foreign keys", ""]);
  summaryRows.push(["Genie Chat Pattern", "Customer asks Prices, Location, Photos; Genie responds with project facts", "Based on attached screenshots", ""]);

  sheet.getRange(`A1:D${summaryRows.length}`).values = summaryRows;
  sheet.getRange("A1:D1").format = {
    fill: "#443BB0",
    font: { color: "#FFFFFF", bold: true, size: 16 },
    horizontalAlignment: "center"
  };
  sheet.getRange("A5:D5").format = {
    fill: "#EDEBFF",
    font: { bold: true, color: "#35308F" },
    horizontalAlignment: "center"
  };
  sheet.getRange(`A1:D${summaryRows.length}`).format.borders = { preset: "all", style: "thin", color: "#E4E7EE" };
  sheet.getRange("A:D").format.columnWidthPx = 220;
  sheet.getRange("D:D").format.columnWidthPx = 260;
  sheet.freezePanes.freezeRows(5);
}

function addDbLinkSheet(workbook) {
  const rows = [
    ["SQLite Database File", "ai_lead_briefing_dummy_data.sqlite"],
    ["Join Key", "lead_id"],
    ["Primary Parent Table", "leads"],
    ["Useful View", "v_lead_briefing_input"],
    ["", ""],
    ["Workbook Sheet", "SQLite Table", "Primary Key", "Foreign Key", "Description"],
    ["Leads", "leads", "lead_id", "", "Parent table with buyer profile, Lead DNA, and conversion score"],
    ["Genie_Call_Transcripts", "genie_call_transcripts", "transcript_id", "lead_id", "Genie AI call summary and transcript text"],
    ["Genie_Chats", "genie_chat_conversations", "chat_id", "lead_id", "WhatsApp-style Genie chat messages modelled on screenshots"],
    ["Agent_Calls", "agent_calls", "call_id", "lead_id", "Human agent call summaries"],
    ["Site_Visits", "site_visit_events", "visit_id", "lead_id", "Site visit status and feedback"],
    ["Lead_Activity", "lead_activity_history", "activity_id", "lead_id", "CRM timeline and activity history"],
    ["Agent_Notes", "agent_notes", "note_id", "lead_id", "Agent notes and tagged signals"],
    ["CC_Notes", "cc_notes", "cc_note_id", "lead_id", "Call center notes and follow-up slots"],
    ["CRM_Dispositions", "crm_dispositions", "disposition_id", "lead_id", "Stage, sub-disposition, and next action"],
    ["Inventory_Interactions", "inventory_interactions", "interaction_id", "lead_id", "Viewed and shortlisted units with availability"]
  ];
  const sheet = workbook.worksheets.add("DB_Link");
  sheet.getRange(`A1:E${rows.length}`).values = rows.map((row) => [...row, ...Array(Math.max(0, 5 - row.length)).fill("")]);
  sheet.getRange("A1:B4").format = { fill: "#F7F8FB", font: { bold: true }, borders: { preset: "all", style: "thin", color: "#E4E7EE" } };
  sheet.getRange("A6:E6").format = { fill: "#443BB0", font: { color: "#FFFFFF", bold: true }, horizontalAlignment: "center" };
  sheet.getRange(`A6:E${rows.length}`).format.borders = { preset: "all", style: "thin", color: "#E4E7EE" };
  sheet.getRange("A:E").format.columnWidthPx = 210;
  sheet.getRange("E:E").format.columnWidthPx = 360;
  sheet.freezePanes.freezeRows(6);
}

async function writeWorkbook() {
  const workbook = Workbook.create();
  addSummarySheet(workbook);
  addDbLinkSheet(workbook);
  for (const [tableName, rows] of Object.entries(tables)) {
    addDataSheet(workbook, tableName, rows);
  }

  const errors = await workbook.inspect({
    kind: "match",
    searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
    options: { useRegex: true, maxResults: 100 },
    summary: "formula error scan"
  });
  console.log(errors.ndjson);

  const summaryCheck = await workbook.inspect({
    kind: "table",
    range: "Summary!A1:D20",
    include: "values,formulas",
    tableMaxRows: 20,
    tableMaxCols: 4
  });
  console.log(summaryCheck.ndjson);

  for (const sheetName of ["Summary", "DB_Link", ...Object.values(sheetNames)]) {
    await workbook.render({ sheetName, range: "A1:J18", scale: 1 });
  }

  const output = await SpreadsheetFile.exportXlsx(workbook);
  await output.save(fileURLToPath(workbookPath));
}

await fs.mkdir(fileURLToPath(outputDir), { recursive: true });
await writeDatabase();
await writeWorkbook();

console.log(`Workbook: ${fileURLToPath(workbookPath)}`);
console.log(`Database: ${fileURLToPath(dbPath)}`);
