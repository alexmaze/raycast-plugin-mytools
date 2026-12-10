import { Color, List } from "@raycast/api";
import { CopyPasteActions } from "./actions";

export function ResultItem({ title, value }: { title: string; value: string }) {
  const failed = value === "<FAILED>";
  return (
    <List.Item
      title={title}
      accessories={[
        {
          tooltip: value,
          text: failed ? { value: "无法转换", color: Color.SecondaryText } : value,
        },
      ]}
      actions={failed ? undefined : <CopyPasteActions content={value} />}
    />
  );
}
