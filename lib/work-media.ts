export type Screenshot = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};

function screenshot(name: string, alt: string, caption: string, width = 1440, height = 920): Screenshot {
  return { src: `/tools/${name}.webp`, alt, caption, width, height };
}

export const projectScreenshots: ReadonlyMap<string, readonly Screenshot[]> = new Map([
  ["glucotwin", [
    screenshot("glucotwin-demo-workspace", "GlucoTwin DEMO-001 workspace showing the synthetic patient's glucose chart and recorded meal", "DEMO-001: glucose history and the recorded meal in the patient workspace."),
    screenshot("glucotwin-demo-overview", "GlucoTwin dashboard overview with the interactive anatomy explorer", "The dashboard overview and its interactive anatomy explorer."),
    screenshot("glucotwin-demo-evidence", "GlucoTwin Evidence page showing the test set, prediction target, and model limitations", "Evidence and method: how the event model was evaluated and where its limits are."),
  ]],
  ["raktsetu", [
    screenshot("raktsetu-home", "RaktSetu donor walkthrough showing the registration step and ten journey stages", "Public demo: a step-by-step walkthrough of the donor journey."),
    screenshot("raktsetu-institutions", "RaktSetu institutional access screen with separate hospital and district options", "Institutional access for hospital and district teams. No real credentials were entered."),
  ]],
  ["nyc-mobility-atlas", [
    screenshot("nyc-mobility-atlas-map", "NYC Mobility Atlas pickup zone map with borough and date filters and a ranked list of busy zones", "Pickup volumes by taxi zone, with date and borough filters."),
    screenshot("nyc-mobility-atlas-air", "NYC Mobility Atlas charts showing station pollutant readings and matched taxi pickup counts", "Compare observed air readings with pickups in the same zone."),
  ]],
  ["paridhi", [
    screenshot("paridhi-overview", "Paridhi dashboard showing the fictional Checkout case and the dependency path from PillarPay through the payment system to Checkout", "The synthetic Checkout case connects a supplier warning to the affected business service."),
    screenshot("paridhi-checkout-evidence", "Paridhi evidence drawer showing the recorded gateway version, supplier advisory, and Payments SRE as the owner", "The evidence drawer shows why the warning applies to gateway 3.1.9 and which team owns the fix."),
  ]],
  ["chit-chat-with-food", [
    screenshot("cravenchat-explore", "CraveNChat Explore page with canteen pickup options and nearby outlets", "Live preview: find pickup outlets near campus."),
    screenshot("cravenchat-menu", "CraveNChat Campus Canteen menu with sample items and pickup information", "Live preview: the Campus Canteen menu."),
    screenshot("cravenchat-campus-chat", "CraveNChat campus chat walkthrough populated with sample messages", "Live preview: campus chat with sample conversations."),
  ]],
  ["store-intelligence", [
    screenshot("aislemetry-video", "Aislemetry video-analysis demo with a sample store aisle and the session results panel", "Live Aislemetry demo: sample footage, video controls, and the session results panel."),
  ]],
  ["cognipath", [
    screenshot("cognipath-queue", "CogniPath review queue with stage counts and fictional cases sorted by priority", "The fictional review queue groups open referrals by stage and sorts them by priority."),
    screenshot("cognipath-audit", "CogniPath audit log with the documented decision and evidence for fictional case CP-1051", "The completed CP-1051 example shows the order of findings and decisions."),
  ]],
]);

export const desktopToolScreenshots: ReadonlyMap<string, readonly Screenshot[]> = new Map([
  ["quiet-desktop", [
    screenshot("quiet-desktop-studio", "Quiet Desktop Studio with board widths, theme settings, and accent swatches", "Studio: switch board widths, themes, and saved layouts.", 280, 680),
  ]],
  ["sidecar", [
    screenshot("sidecar-dock", "Sidecar dock showing a sample Telegram link and note", "Sidecar in preview mode with a sample inbox.", 418, 678),
  ]],
]);

export const phonePreviews: ReadonlyMap<string, Screenshot> = new Map([
  ["project:glucotwin", screenshot("glucotwin-demo-phone", "GlucoTwin DEMO-001 patient workspace and glucose chart on a phone", "DEMO-001 patient workspace on mobile.", 690, 1493)],
  ["project:raktsetu", screenshot("raktsetu-canvas-phone", "RaktSetu donor walkthrough on a phone", "RaktSetu on mobile", 690, 1493)],
  ["project:nyc-mobility-atlas", screenshot("nyc-mobility-atlas-phone", "NYC Mobility Atlas pickup zone map on a phone", "NYC Mobility Atlas on mobile", 690, 1493)],
  ["project:paridhi", screenshot("paridhi-phone", "Paridhi's fictional Checkout review and evidence button on a phone", "Paridhi's Checkout walkthrough on mobile.", 690, 1493)],
  ["project:chit-chat-with-food", screenshot("cravenchat-canvas-phone", "CraveNChat's campus food pickup page on a phone", "CraveNChat on mobile", 690, 1493)],
  ["project:store-intelligence", screenshot("aislemetry-canvas-phone", "Aislemetry's video analysis workspace on a phone", "Aislemetry on mobile", 690, 1493)],
  ["project:cognipath", screenshot("cognipath-phone", "CogniPath review queue with stage counts on a phone", "The fictional review queue on mobile.", 690, 1493)],
  ["project:piksy", screenshot("piksy-canvas-phone", "Piksy's message composer on a phone", "Piksy on mobile", 690, 1493)],
]);

export const desktopDownloads = new Map([
  ["quiet-desktop", {
    url: "https://github.com/devyflow/quiet-desktop/releases/download/v5.0.0/QuietDesktop-Public-Setup.exe",
    label: "Download Windows installer (.exe)",
    note: "Windows 10/11 x64. Public edition, v5.0.0. Unsigned.",
  }],
  ["sidecar", {
    url: "https://github.com/devyflow/sidecar/releases/download/v1.0.0/Sidecar-1.0.0-Windows-x64.exe",
    label: "Download Windows portable (.exe)",
    note: "Windows x64. Portable, 114 MiB, unsigned. First run needs your own Telegram API ID and hash.",
  }],
]);
