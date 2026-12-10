import { Action, ActionPanel } from "@raycast/api";

export function CopyPasteActions({ content }: { content: string }) {
  return (
    <ActionPanel>
      <Action.CopyToClipboard title="Copy to Clipboard" content={content} />
      <Action.Paste title="Paste in Active App" content={content} />
    </ActionPanel>
  );
}
