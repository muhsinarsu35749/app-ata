import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { io, type Socket } from "socket.io-client";

/**
 * Skeleton screen: pick a channel, read messages, post one, see others' messages live.
 * On a phone, localhost is the phone itself: set EXPO_PUBLIC_API_URL=http://<your-laptop-LAN-IP>:3000
 * in apps/mobile/.env (see README).
 */
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

type Channel = { id: string; name: string };
type Message = { messageId: string; author: string; text: string; occurredAt: string };

export default function App() {
  const [user, setUser] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channel, setChannel] = useState("general");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const socket = useRef<Socket | null>(null);

  useEffect(() => {
    fetch(`${API_URL}/channels`)
      .then((r) => r.json())
      .then(setChannels)
      .catch(() => setError(`Cannot reach API at ${API_URL}`));
    socket.current = io(API_URL);
    return () => {
      socket.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    const s = socket.current;
    if (!s) return;
    fetch(`${API_URL}/channels/${channel}/messages`)
      .then((r) => r.json())
      .then(setMessages)
      .catch(() => setError("Cannot load messages"));
    s.emit("join", channel);
    const onEvent = (event: { type: string; actor: string; occurredAt: string; payload: Message & { channelId: string } }) => {
      if (event.type !== "message.posted" || event.payload.channelId !== channel) return;
      setMessages((prev) =>
        prev.some((m) => m.messageId === event.payload.messageId)
          ? prev
          : [...prev, { ...event.payload, author: event.actor, occurredAt: event.occurredAt }],
      );
    };
    s.on("event", onEvent);
    return () => {
      s.emit("leave", channel);
      s.off("event", onEvent);
    };
  }, [channel]);

  async function send() {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const res = await fetch(`${API_URL}/channels/${channel}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-dev-user": user },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) setError(`Send failed (${res.status})`);
  }

  if (!loggedIn) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.title}>app-ata</Text>
        <Text style={styles.muted}>Dev login: your GitHub username</Text>
        <TextInput style={styles.input} value={user} onChangeText={setUser} autoCapitalize="none" placeholder="octocat" />
        <Pressable style={styles.button} onPress={() => user && setLoggedIn(true)}>
          <Text style={styles.buttonText}>Enter</Text>
        </Pressable>
        <StatusBar style="auto" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabs}>
        {channels.map((c) => (
          <Pressable key={c.id} onPress={() => setChannel(c.id)} style={[styles.tab, c.id === channel && styles.tabActive]}>
            <Text style={c.id === channel ? styles.tabTextActive : styles.tabText}>#{c.name}</Text>
          </Pressable>
        ))}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
      <FlatList
        style={styles.list}
        data={messages}
        keyExtractor={(m) => m.messageId}
        renderItem={({ item }) => (
          <View style={styles.message}>
            <Text style={styles.author}>{item.author}</Text>
            <Text>{item.text}</Text>
          </View>
        )}
      />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.composer}>
        <TextInput style={[styles.input, { flex: 1 }]} value={draft} onChangeText={setDraft} placeholder={`Message #${channel}`} onSubmitEditing={send} />
        <Pressable style={styles.button} onPress={send}>
          <Text style={styles.buttonText}>Send</Text>
        </Pressable>
      </KeyboardAvoidingView>
      <StatusBar style="auto" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FBFBF8" },
  center: { flex: 1, alignItems: "stretch", justifyContent: "center", padding: 24, gap: 12, backgroundColor: "#FBFBF8" },
  title: { fontSize: 32, fontWeight: "700", textAlign: "center" },
  muted: { color: "#5B6475", textAlign: "center" },
  tabs: { flexDirection: "row", gap: 8, padding: 12, paddingTop: 48 },
  tab: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, backgroundColor: "#ECEDE8" },
  tabActive: { backgroundColor: "#1F3A5F" },
  tabText: { color: "#1F3A5F" },
  tabTextActive: { color: "#FBFBF8", fontWeight: "600" },
  list: { flex: 1, paddingHorizontal: 12 },
  message: { paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: "#DDD" },
  author: { fontWeight: "700", marginBottom: 2 },
  composer: { flexDirection: "row", gap: 8, padding: 12 },
  input: { borderWidth: 1, borderColor: "#C9CCD3", borderRadius: 8, padding: 10, backgroundColor: "#FFF" },
  button: { backgroundColor: "#1F3A5F", borderRadius: 8, paddingVertical: 10, paddingHorizontal: 16, alignItems: "center" },
  buttonText: { color: "#FBFBF8", fontWeight: "600" },
  error: { color: "#B3261E", paddingHorizontal: 12 },
});
