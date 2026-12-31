"use client";

import { useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { useMediaConsent } from "@/components/cookie-banner";
import { parseEmbed } from "@/lib/cms/embed";
import { textHasUnapprovedEmbed } from "@/lib/cms/gdpr";

function withHost(template: string, host: string) {
  return template.replaceAll("{host}", host);
}

export function EmbedConsent({
  href,
  approved,
  title,
}: {
  href: string;
  approved: string[];
  title?: string;
}) {
  const cms = useCmsOptional();
  const parsed = parseEmbed(href);
  const mediaConsent = useMediaConsent();
  const [consented, setConsented] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const showFrame = allowed || (mediaConsent && parsed?.provider === "youtube");
  const unapproved = href ? textHasUnapprovedEmbed(href, approved) : false;
  const gdpr =
    cms?.text(
      "embed.gdpr",
      "DSGVO-Hinweis: Diese Einbettung ({host}) ist noch nicht freigegeben. Bitte nur freigegebene Dienste verwenden.",
    ) ?? "DSGVO-Hinweis: Diese Einbettung ({host}) ist noch nicht freigegeben. Bitte nur freigegebene Dienste verwenden.";
  const notice =
    cms?.text("embed.notice", "Dieser Inhalt kommt von {host}. Beim Laden wird Ihre IP-Adresse an den Anbieter übermittelt.") ??
    "Dieser Inhalt kommt von {host}. Beim Laden wird Ihre IP-Adresse an den Anbieter übermittelt.";
  const consent =
    cms?.text("embed.consent", "Ich bin einverstanden, dass Inhalte von {host} geladen werden.") ??
    "Ich bin einverstanden, dass Inhalte von {host} geladen werden.";
  const load = cms?.text("embed.load", "Inhalt laden") ?? "Inhalt laden";

  if (!href) {
    return (
      <EditableText cmsKey="embed.empty" value="Noch keine Einbettungsadresse." label="Einbettung leer" as="p" className="rounded-2xl bg-secondary px-4 py-3 text-sm text-muted-foreground" />
    );
  }
  if (!parsed) {
    return (
      <EditableText
        cmsKey="embed.invalid"
        value="Diese Adresse kann nicht eingebettet werden. Erlaubt sind YouTube, Vimeo und OpenStreetMap."
        label="Einbettung ungültig"
        as="p"
        multiline
        className="rounded-2xl border border-border bg-secondary px-4 py-3 text-sm"
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-border">
      {unapproved ? (
        <p className="border-b border-border bg-secondary px-4 py-3 text-sm">
          {cms?.editMode ? (
            <EditableText
              cmsKey="embed.gdpr"
              value="DSGVO-Hinweis: Diese Einbettung ({host}) ist noch nicht freigegeben. Bitte nur freigegebene Dienste verwenden."
              label="Einbettung DSGVO"
              as="span"
              multiline
            />
          ) : (
            withHost(gdpr, parsed.host)
          )}
        </p>
      ) : null}
      {showFrame ? (
        <iframe
          title={title || parsed.title}
          src={parsed.src}
          className="aspect-video h-auto min-h-64 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="flex min-h-40 flex-col items-start justify-center gap-3 bg-secondary px-5 py-5">
          {cms?.editMode ? (
            <EditableText
              cmsKey="embed.notice"
              value="Dieser Inhalt kommt von {host}. Beim Laden wird Ihre IP-Adresse an den Anbieter übermittelt."
              label="Einbettung Hinweis"
              as="p"
              multiline
              className="text-sm leading-relaxed"
            />
          ) : (
            <p className="text-sm leading-relaxed">{withHost(notice, parsed.host)}</p>
          )}
          <label className="flex items-start gap-2 text-sm leading-relaxed">
            <input
              type="checkbox"
              className="form-check mt-1"
              checked={consented}
              onChange={(event) => setConsented(event.target.checked)}
            />
            {cms?.editMode ? (
              <EditableText
                cmsKey="embed.consent"
                value="Ich bin einverstanden, dass Inhalte von {host} geladen werden."
                label="Einbettung Einwilligung"
                as="span"
              />
            ) : (
              withHost(consent, parsed.host)
            )}
          </label>
          {cms?.editMode ? (
            <EditableText cmsKey="embed.load" value="Inhalt laden" label="Einbettung laden" as="span" className="btn btn-solid" />
          ) : (
            <button
              type="button"
              className="btn btn-solid"
              disabled={!consented}
              onClick={() => {
                if (!consented) return;
                setAllowed(true);
              }}
            >
              {load}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
