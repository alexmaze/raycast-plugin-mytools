import { Action, ActionPanel, Icon, launchCommand, LaunchType, List } from "@raycast/api";

const tools = [
  {
    command: "string",
    title: "字符串转换",
    subtitle: "大小写、下划线和编码",
    icon: Icon.Text,
  },
  {
    command: "time",
    title: "时间转换",
    subtitle: "时间戳和本地时间",
    icon: Icon.Clock,
  },
  {
    command: "otp",
    title: "验证码",
    subtitle: "读取本机 gauth 配置",
    icon: Icon.Key,
  },
];

export default function Command() {
  return (
    <List searchBarPlaceholder="搜索工具">
      {tools.map((tool) => (
        <List.Item
          key={tool.command}
          icon={tool.icon}
          title={tool.title}
          subtitle={tool.subtitle}
          actions={
            <ActionPanel>
              <Action
                title="Open Tool"
                icon={tool.icon}
                onAction={() => launchCommand({ name: tool.command, type: LaunchType.UserInitiated })}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}
