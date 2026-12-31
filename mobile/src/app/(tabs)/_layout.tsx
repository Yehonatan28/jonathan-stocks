import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '../../components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={({ state }) => <TabBar state={state} />}>
      {['index', 'mine', 'ai', 'learn', 'tools', 'company', 'compare', 'screener', 'compound', 'sizer', 'lesson'].map((name) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
