import { Color, getPreferenceValues, List } from "@raycast/api";
import { useEffect, useState } from "react";
import { CopyPasteActions } from "./lib/actions";
import { currentCode, loadAccounts, type OtpAccount, resolveConfigPath, secondsRemaining } from "./lib/totp";

interface Preferences {
  configPath: string;
}

interface OtpState {
  accounts: OtpAccount[];
  error?: string;
}

export default function Command() {
  const { configPath } = getPreferenceValues<Preferences>();
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [state, setState] = useState<OtpState>({ accounts: [] });

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      setState({ accounts: loadAccounts(resolveConfigPath(configPath)) });
    } catch (error) {
      setState({
        accounts: [],
        error: error instanceof Error ? error.message : "无法读取配置",
      });
    }
  }, [configPath]);

  const needle = query.trim().toLowerCase();
  const accounts = state.accounts.filter((account) => account.name.toLowerCase().includes(needle));

  return (
    <List filtering={false} searchText={query} onSearchTextChange={setQuery} searchBarPlaceholder="搜索账号">
      {state.error ? (
        <List.EmptyView title="无法读取验证码" description={state.error} />
      ) : accounts.length === 0 ? (
        <List.EmptyView title={needle ? "没有匹配的账号" : "配置里没有账号"} />
      ) : (
        accounts.map((account, index) => {
          const code = codeFor(account, now);
          const remaining = secondsRemaining(account.period, now);
          return (
            <List.Item
              key={`${account.name}:${index}`}
              title={account.name}
              accessories={[
                {
                  tooltip: code,
                  text: code === "<FAILED>" ? { value: "无法生成", color: Color.SecondaryText } : code,
                },
                { tag: `${String(remaining).padStart(2, "0")}s` },
              ]}
              actions={code === "<FAILED>" ? undefined : <CopyPasteActions content={code} />}
            />
          );
        })
      )}
    </List>
  );
}

function codeFor(account: OtpAccount, now: number): string {
  try {
    return currentCode(account, now);
  } catch {
    return "<FAILED>";
  }
}
