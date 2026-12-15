import { useEffect, useMemo, useState } from "react";
import type { FieldAppSDK } from "@contentful/app-sdk";
import { useSDK, useAutoResizer } from "@contentful/react-apps-toolkit";
import { Flex, Note, TextInput, Textarea } from "@contentful/f36-components";

// Per-field configuration, set as App Definition instance parameters when the
// app is assigned to a field.
type InstanceParams = {
  controllingField?: string; // field ID that gates this one (or, in autotitle mode, the Asset field to read)
  enableWhenValue?: string; // comma-separated values that ENABLE this field
  disableWhenValue?: string; // comma-separated values that DISABLE this field
  mode?: string; // "disable" (default) | "hide" | "autotitle"
};

function parseList(raw?: string): string[] {
  return (raw ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function normalise(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "boolean") return String(value);
  return String(value);
}

/**
 * Auto-title mode: fill this (short-text) field from a linked Asset's name so
 * the entry titles itself. `controllingField` is the Asset field's ID (e.g.
 * "asset"). We only auto-fill when the title is empty, so an editor can still
 * type a custom name; clearing it re-derives from the asset.
 */
function AutoTitleField({ assetFieldId }: { assetFieldId: string }) {
  const sdk = useSDK<FieldAppSDK>();
  useAutoResizer();
  const locale = sdk.field.locale || sdk.locales.default;

  const [value, setValue] = useState<string>(() =>
    normalise(sdk.field.getValue()),
  );
  const [auto, setAuto] = useState(false);

  // Keep local state in step with the field's value (e.g. edits elsewhere).
  useEffect(() => {
    const detach = sdk.field.onValueChanged((v) => setValue(normalise(v)));
    return () => detach();
  }, [sdk.field]);

  // Watch the asset field; when it points at an asset and this title is empty,
  // set the title to the asset's name (its title, else the uploaded filename).
  useEffect(() => {
    const assetField = assetFieldId
      ? sdk.entry.fields[assetFieldId]
      : undefined;
    if (!assetField) return;

    let cancelled = false;

    const deriveFromAsset = async (link: unknown) => {
      // Only auto-name when this title is still empty.
      if (normalise(sdk.field.getValue())) return;
      const assetId = (link as { sys?: { id?: string } })?.sys?.id;
      if (!assetId) return;
      try {
        const asset = await sdk.cma.asset.get({ assetId });
        const fields = asset.fields as {
          title?: Record<string, string>;
          file?: Record<string, { fileName?: string }>;
        };
        const name =
          fields.title?.[locale] ||
          fields.title?.[sdk.locales.default] ||
          fields.file?.[locale]?.fileName ||
          fields.file?.[sdk.locales.default]?.fileName ||
          "";
        if (!cancelled && name) {
          await sdk.field.setValue(name);
          setAuto(true);
        }
      } catch {
        /* asset not found / not readable — leave the title as-is */
      }
    };

    deriveFromAsset(assetField.getValue());
    const detach = assetField.onValueChanged((link) => deriveFromAsset(link));
    return () => {
      cancelled = true;
      detach();
    };
  }, [assetFieldId, sdk.entry.fields, sdk.field, sdk.cma, locale, sdk.locales.default]);

  const handleChange = (next: string) => {
    setAuto(false);
    setValue(next);
    if (next) sdk.field.setValue(next);
    else sdk.field.removeValue();
  };

  return (
    <Flex flexDirection="column" gap="spacingXs">
      <TextInput
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Auto-filled from the image — or type a name"
      />
      <Note variant="neutral">
        {auto || value
          ? "Named from the image automatically. Edit to override, or clear it to re-derive."
          : "Add an image and this names itself from the file. You can also type a name."}
      </Note>
    </Flex>
  );
}

/** Conditional mode: grey out (or hide) this field based on another field. */
function ConditionalField() {
  const sdk = useSDK<FieldAppSDK>();
  useAutoResizer();

  const params = sdk.parameters.instance as InstanceParams;
  const controllingFieldId = params.controllingField?.trim() || "";
  const enableValues = useMemo(
    () => parseList(params.enableWhenValue),
    [params.enableWhenValue],
  );
  const disableValues = useMemo(
    () => parseList(params.disableWhenValue),
    [params.disableWhenValue],
  );
  const mode = params.mode === "hide" ? "hide" : "disable";
  const isLong = sdk.field.type === "Text";

  // This field's own value.
  const [value, setValue] = useState<string>(() => normalise(sdk.field.getValue()));
  useEffect(() => {
    const detach = sdk.field.onValueChanged((v) => setValue(normalise(v)));
    return () => detach();
  }, [sdk.field]);

  // The controlling field's value (live).
  const [controlValue, setControlValue] = useState<unknown>(undefined);
  useEffect(() => {
    if (!controllingFieldId) return;
    const cf = sdk.entry.fields[controllingFieldId];
    if (!cf) return;
    setControlValue(cf.getValue());
    const detach = cf.onValueChanged((v) => setControlValue(v));
    return () => detach();
  }, [controllingFieldId, sdk.entry.fields]);

  // If misconfigured (no controlling field, or it doesn't exist) we never block
  // editing — fail open, so a bad config can't lock out an editor.
  const enabled = useMemo(() => {
    if (!controllingFieldId || !sdk.entry.fields[controllingFieldId]) return true;
    const cv = normalise(controlValue);
    if (disableValues.length) return !disableValues.includes(cv);
    if (enableValues.length) return enableValues.includes(cv);
    return true;
  }, [controllingFieldId, controlValue, disableValues, enableValues, sdk.entry.fields]);

  const handleChange = (next: string) => {
    setValue(next);
    if (next) sdk.field.setValue(next);
    else sdk.field.removeValue();
  };

  // "hide" mode: collapse the input entirely when not applicable. (The field's
  // label is drawn by Contentful outside this app, so it still shows.)
  if (!enabled && mode === "hide") return null;

  const reason = disableValues.length
    ? `“${controllingFieldId}” is ${disableValues.map((v) => `“${v}”`).join(" or ")}`
    : enableValues.length
      ? `“${controllingFieldId}” is not ${enableValues.map((v) => `“${v}”`).join(" or ")}`
      : "";

  return (
    <Flex flexDirection="column" gap="spacingXs">
      {isLong ? (
        <Textarea
          value={value}
          isDisabled={!enabled}
          onChange={(e) => handleChange(e.target.value)}
          resize="vertical"
          rows={3}
        />
      ) : (
        <TextInput
          value={value}
          isDisabled={!enabled}
          onChange={(e) => handleChange(e.target.value)}
        />
      )}
      {!enabled && (
        <Note variant="neutral">
          Greyed out{reason ? ` because ${reason}` : ""}. The value is kept and applies again
          when the condition changes.
        </Note>
      )}
    </Flex>
  );
}

// One app, two behaviours. `mode = autotitle` turns a short-text field into a
// self-naming title derived from a linked asset; otherwise it's the original
// conditional (grey-out / hide) editor.
export default function Field() {
  const sdk = useSDK<FieldAppSDK>();
  const params = sdk.parameters.instance as InstanceParams;
  if (params.mode === "autotitle") {
    return <AutoTitleField assetFieldId={params.controllingField?.trim() || ""} />;
  }
  return <ConditionalField />;
}
