import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SessionProvider } from '../hooks/useSession';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <SessionProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </SessionProvider>
    </>
  );
}
