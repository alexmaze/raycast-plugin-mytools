import { List } from "@raycast/api";
import { useState } from "react";
import { CopyPasteActions } from "./lib/actions";
import { transformString } from "./lib/case";

export default function Command() {
  const [input, setInput] = useState("");
  const query = input.trim();
  const items = query ? transformString(query) : [];

  return (
    <List filtering={false} searchText={input} onSearchTextChange={setInput} searchBarPlaceholder="输入要转换的字符串">
      {items.length === 0 ? (
        <List.EmptyView title="输入字符串" description="按大小写、下划线和编码列出结果" />
      ) : (
        items.map((item) => (
          <List.Item
            key={item.title}
            title={item.title}
            subtitle={item.value}
            actions={<CopyPasteActions content={item.value} />}
          />
        ))
      )}
    </List>
  );
}
