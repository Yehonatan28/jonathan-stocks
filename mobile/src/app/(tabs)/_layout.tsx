import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '../../components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state }) => <TabBar state={state} />}>
      {['index', 'company', 'ai', 'learn', 'mine', 'compare'].map((name) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
