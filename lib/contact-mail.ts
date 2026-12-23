import type { ContactInquiry } from "@/lib/contact-inbox";

function inquiryText(item: ContactInquiry) {
  return [
    `Name: ${item.name}`,
    `PLZ Wohnort: ${item.place}`,
    `E-Mail: ${item.email}`,
    `Telefon: ${item.phone}`,
    `Beratung: ${item.mode}`,
    `Thema: ${item.topic}`,
    "",
    item.message,
  ].join("\n");
}

export async function sendContactMail(item: ContactInquiry) {
  const apiKey = process.env.RESEND_API_KEY ?? "";
  if (!apiKey) return false;
  const to = process.env.CONTACT_TO || "info@bildungsdoc.de";
  const from = process.env.CONTACT_FROM || "bildungsdoc Website <noreply@bildungsdoc.de>";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: item.email,
      subject: item.topic === "Katalog" ? "Katalogbestellung bildungsdoc" : "Beratungstermin bildungsdoc",
      text: inquiryText(item),
    }),
  });
  return response.ok;
}
