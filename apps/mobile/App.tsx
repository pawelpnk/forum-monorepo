import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getApiBaseUrl } from './src/config/apiBaseUrl';

export default function App() {
  const [text, setText] = useState('Loading...');

  useEffect(() => {
    const url = `${getApiBaseUrl()}/status`;
    fetch(url)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json) => setText(JSON.stringify(json)))
      .catch((e) => setText(String(e)));
  }, []);

  return (
    <View style={styles.container}>
      <Text>Open up App.tsx to start working on your app!</Text>
      <Text style={{ fontSize: 18, fontWeight: '600' }}>Mobile (Expo)</Text>
      <Text style={{ marginTop: 12 }}>{text}</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
