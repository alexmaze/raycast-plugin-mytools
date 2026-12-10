import { List } from "@raycast/api";
import { useEffect, useState } from "react";
import { CopyPasteActions } from "./lib/actions";
import { formatTime, parseTimeInput } from "./lib/time";

export default function Command() {
  const [input, setInput] = useState("");
  const [now, setNow] = useState(() => new Date());
  const query = input.trim();

  useEffect(() => {
    if (query) {
      return;
    }
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, [query]);

  const time = query ? parseTimeInput(query) : now;
  const items = time ? formatTime(time) : [];

  return (
    <List filtering={false} searchText={input} onSearchTextChange={setInput} searchBarPlaceholder="时间戳或本地时间">
      {items.length === 0 ? (
        <List.EmptyView title="无法解析时间" description="支持 Unix 秒、Unix 毫秒，以及 YYYY-MM-DD HH:mm:ss" />
      ) : (
        items.map((item) => (
          <List.Item
            key={`${item.title}:${item.value}`}
            title={item.title}
            subtitle={item.value}
            actions={<CopyPasteActions content={item.value} />}
          />
        ))
      )}
    </List>
  );
}
