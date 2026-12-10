import { List } from "@raycast/api";
import { useState } from "react";
import { transformString } from "./lib/case";
import { ResultItem } from "./lib/result-item";

const sections = ["命名", "编码"] as const;

export default function Command() {
  const [input, setInput] = useState("");
  const query = input.trim();
  const items = query ? transformString(query) : [];

  return (
    <List filtering={false} searchText={input} onSearchTextChange={setInput} searchBarPlaceholder="输入要转换的字符串">
      {items.length === 0 ? (
        <List.EmptyView title="输入字符串" description="按大小写、下划线和编码列出结果" />
      ) : (
        sections.map((section) => (
          <List.Section key={section} title={section}>
            {items
              .filter((item) => item.section === section)
              .map((item) => (
                <ResultItem key={item.title} title={item.title} value={item.value} />
              ))}
          </List.Section>
        ))
      )}
    </List>
  );
}
