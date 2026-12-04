import { type TabsProps } from "./Tabs.types";
import { TabButton } from "./Tabs.styles";

export function Tabs<T extends string>({
  tabs,
  activeID,
  onChange,
}: TabsProps<T>) {
  const active = tabs.find((tab) => tab.id === activeID);

  return (
    <div>
      <div role="tablist">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeID}
            data-active={tab.id === activeID}
            onClick={() => onChange(tab.id)}
          >
            {tab.icon}
            {tab.name}
          </TabButton>
        ))}
      </div>
      <div role="tabpanel">{active?.content}</div>
    </div>
  );
}
