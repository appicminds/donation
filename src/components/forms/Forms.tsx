"use client";

import { useEffect } from "react";
import { memoriesPage } from "@/content/copy";
import { submitContact, submitMemory, submitPhoto } from "@/lib/submissions/actions";
import { CONTACT_TOPICS, LIMITS, RELATIONSHIPS, TOPIC_LABELS } from "@/lib/submissions/validation";
import { CheckboxField, FileField, SelectField, TextArea, TextField } from "./fields";
import { SubmissionForm } from "./SubmissionForm";

const PHOTO_HINT = "JPEG, PNG or WebP, up to 4 MB. Location data and other hidden details are removed automatically.";

/**
 * Fills the memory form with the name and message started on the home page
 * ("Leave a message" sends them here as ?name=…&message=…). The native value
 * setter plus an input event keeps React's character count in step.
 */
function usePrefillFromQuery(labelledBy: string) {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const form = document.querySelector<HTMLFormElement>(`form[aria-labelledby="${labelledBy}"]`);
    if (!form) return;
    for (const key of ["name", "country", "relationship", "message"] as const) {
      const value = params.get(key)?.trim();
      const el = form.elements.namedItem(key);
      if (!value || !el || el instanceof RadioNodeList || !("value" in el) || el.value) continue;
      const max = "maxLength" in el ? Number(el.maxLength) : 0;
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")?.set;
      setter?.call(el, value.slice(0, max > 0 ? max : undefined));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    // The home page card's "Remain anonymous" box: "off" when the visitor unticked it.
    if (params.get("anonymous") === "off") {
      const box = form.querySelector<HTMLInputElement>('input[type="checkbox"][name="anonymous"]');
      if (box?.checked) box.click();
    }
  }, [labelledBy]);
}

/** Memory submission (PRD §11.1). Public display is opt-in and unticked by default. */
export function MemoryForm({
  photosEnabled,
  labelledBy = "share-title",
}: {
  photosEnabled: boolean;
  /** Id of the heading that names the form. */
  labelledBy?: string;
}) {
  usePrefillFromQuery(labelledBy);
  return (
    <SubmissionForm
      action={submitMemory}
      labelledBy={labelledBy}
      submitLabel="Submit Memory"
      successTitle="Thank you"
      successBody="Thank you for sharing your memory of Comfort Kwaw. Your message has been received and will appear after review, if approved."
    >
      {({ errors = {}, values = {} }) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
            <TextField
              name="name"
              label="Full Name"
              autoComplete="name"
              placeholder="Your full name"
              showOptional={false}
              defaultValue={values.name}
              error={errors.name}
              maxLength={LIMITS.name}
            />
            <TextField
              name="country"
              label="Country"
              autoComplete="country-name"
              placeholder="Where you live"
              showOptional={false}
              defaultValue={values.country}
              error={errors.country}
              maxLength={LIMITS.country}
            />
          </div>
          <SelectField
            name="relationship"
            label="Relationship to Comfort Kwaw"
            placeholder="Select your relationship"
            showOptional={false}
            defaultValue={values.relationship}
            error={errors.relationship}
            options={RELATIONSHIPS.map((r) => ({ value: r, label: r }))}
          />
          <TextArea
            name="message"
            label="Your Tribute or Memory"
            required
            placeholder="Share a conversation, a lesson or a moment you remember..."
            defaultValue={values.message}
            error={errors.message}
            maxLength={LIMITS.memory}
          />
          {photosEnabled && (
            <div className="space-y-4">
              <FileField name="photo" label="Upload a Photograph" error={errors.photo} hint={PHOTO_HINT} />
              <CheckboxField
                name="photoRights"
                label="I have permission to share this photograph."
                defaultChecked={values.photoRights === "on"}
                error={errors.photoRights}
              />
            </div>
          )}
          <TextField
            name="email"
            type="email"
            label="Your email"
            autoComplete="email"
            defaultValue={values.email}
            error={errors.email}
            hint="Only used to confirm we received your message. Never shown publicly."
          />
          <div className="space-y-4">
            <CheckboxField
              name="publicConsent"
              label="I give permission for my message to appear publicly after family review."
              defaultChecked={values.publicConsent === "on"}
              error={errors.publicConsent}
            />
            <CheckboxField
              name="anonymous"
              label="Remain Anonymous Publicly"
              defaultChecked={values.anonymous !== "off"}
              hint="Untick to show your name, relationship and country with your message."
            />
            {/* Sent only when the box above is unticked: FormData.get returns the first value. */}
            <input type="hidden" name="anonymous" value="off" />
          </div>
          <p className="text-sm text-ink/75">{memoriesPage.moderation}</p>
        </>
      )}
    </SubmissionForm>
  );
}

/** Standalone photo sharing for the gallery (PRD §11.3). Private until approved. */
export function PhotoForm() {
  return (
    <SubmissionForm
      action={submitPhoto}
      labelledBy="share-photo-title"
      submitLabel="Share a Photograph"
      successTitle="Thank you"
      successBody="Your photograph has been received and will be reviewed by the family before it appears, if approved."
    >
      {({ errors = {}, values = {} }) => (
        <>
          <FileField name="photo" label="Photograph" required error={errors.photo} hint={PHOTO_HINT} />
          <TextField
            name="caption"
            label="About this photograph"
            defaultValue={values.caption}
            error={errors.caption}
            maxLength={LIMITS.caption}
            hint="Who is pictured, and when or where, if you know. The family will check captions before publishing."
          />
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              name="name"
              label="Your name"
              autoComplete="name"
              defaultValue={values.name}
              error={errors.name}
            />
            <TextField
              name="email"
              type="email"
              label="Your email"
              autoComplete="email"
              defaultValue={values.email}
              error={errors.email}
              hint="Never shown publicly."
            />
          </div>
          <div className="space-y-4">
            <CheckboxField
              name="rightsAttested"
              label="I have permission to share this photograph, including from anyone pictured where needed."
              defaultChecked={values.rightsAttested === "on"}
              error={errors.rightsAttested}
            />
            <CheckboxField
              name="publicConsent"
              label="I give permission for this photograph to appear publicly after family review."
              defaultChecked={values.publicConsent === "on"}
            />
          </div>
        </>
      )}
    </SubmissionForm>
  );
}

/** Contact form (PRD §8.3). */
export function ContactForm() {
  return (
    <SubmissionForm
      action={submitContact}
      labelledBy="contact-form-title"
      submitLabel="Send Message"
      successTitle="Message received"
      successBody="Thank you for reaching out. Your message has been received. We will respond as soon as we can."
    >
      {({ errors = {}, values = {} }) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              name="name"
              label="Full name"
              autoComplete="name"
              defaultValue={values.name}
              error={errors.name}
            />
            <TextField
              name="email"
              type="email"
              label="Email address"
              required
              autoComplete="email"
              defaultValue={values.email}
              error={errors.email}
            />
          </div>
          <SelectField
            name="topic"
            label="Topic"
            required
            defaultValue={values.topic}
            error={errors.topic}
            options={CONTACT_TOPICS.map((t) => ({ value: t, label: TOPIC_LABELS[t] }))}
          />
          <TextArea
            name="message"
            label="Your message"
            required
            defaultValue={values.message}
            error={errors.message}
            maxLength={LIMITS.contact}
          />
        </>
      )}
    </SubmissionForm>
  );
}
