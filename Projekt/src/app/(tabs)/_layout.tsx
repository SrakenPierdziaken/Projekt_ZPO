import { NativeTabs } from 'expo-router/native-tabs';

export default function TabLayout() {
  return (
    <NativeTabs tintColor="#ffd33d" backgroundColor="#25292e">

      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          md="home"
        />

      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="about">
        <NativeTabs.Trigger.Label>About</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'info.circle', selected: 'info.circle.fill' }}
          md="info"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="logger">
        <NativeTabs.Trigger.Label>logger</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
          sf={{ default: 'info', selected: 'house.fill' }}
          md="home"
        />
      </NativeTabs.Trigger>

        <NativeTabs.Trigger name="galeria">
        <NativeTabs.Trigger.Label>Galeria</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
          sf={{ default: 'info', selected: 'house.fill' }}
          md="home"
        />


      </NativeTabs.Trigger>
    </NativeTabs>
  );
}