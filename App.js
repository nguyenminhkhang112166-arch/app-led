import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar, TextInput, Switch, Alert, ScrollView } from 'react-native';
import Slider from '@react-native-community/slider';

const MODES = [
  { id: 1, name: 'Audi', desc: 'Chạy xi-nhan Audi', icon: '⏩', color: '#00E5FF' },
  { id: 2, name: 'Rượt Đuổi', desc: 'Chasing effect', icon: '✨', color: '#9D4EDD' },
  { id: 3, name: 'Cảnh Sát', desc: 'Police strobe', icon: '🚨', color: '#3B82F6' },
  { id: 4, name: 'Sao Băng', desc: 'Meteor trail', icon: '☄️', color: '#F59E0B' },
  { id: 5, name: 'Nhịp Tim', desc: 'Pulse wave', icon: '💓', color: '#EF4444' },
  { id: 0, name: 'Tắt LED', desc: 'Power off', icon: '⏻', color: '#6B7280' },
];

const PRESET_COLORS = [
  { name: 'Xanh băng', hex: '#00E5FF', r: 0, g: 229, b: 255 },
  { name: 'Đỏ', hex: '#FF2A2A', r: 255, g: 42, b: 42 },
  { name: 'Vàng', hex: '#FFD60A', r: 255, g: 214, b: 10 },
  { name: 'Tím', hex: '#9D4EDD', r: 157, g: 78, b: 221 },
  { name: 'Trắng', hex: '#FFFFFF', r: 255, g: 255, b: 255 },
];

export default function App() {
  const [screen, setScreen] = useState('main');
  const [activeMode, setActiveMode] = useState(0);
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [brightness, setBrightness] = useState(85);
  const [boardIp, setBoardIp] = useState('192.168.4.1');
  const [autoConnect, setAutoConnect] = useState(true);
  const [isConnected, setIsConnected] = useState(false);

  const sendCommand = async (query) => {
    try {
      const res = await fetch(`http://${boardIp}/cmd?${query}`);
      if (res.ok) setIsConnected(true);
    } catch (e) { setIsConnected(false); }
  };

  const checkConnection = async (showAlert = false) => {
    try {
      const res = await fetch(`http://${boardIp}/ping`);
      if (res.ok) {
        setIsConnected(true);
        if (showAlert) Alert.alert('Thành công', `Đã kết nối ESP32-C3 (${boardIp})`);
      }
    } catch (e) {
      setIsConnected(false);
      if (showAlert) Alert.alert('Chưa kết nối', 'Hãy bật Wi-Fi của mạch ESP32-C3 rồi thử lại.');
    }
  };

  useEffect(() => {
    checkConnection();
    const timer = setInterval(() => { if (autoConnect) checkConnection(); }, 4000);
    return () => clearInterval(timer);
  }, [boardIp, autoConnect]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0D1117" />
      {screen === 'main' ? (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Text style={styles.title}>ĐIỀU KHIỂN LED</Text>
            <View style={styles.statusBadge}>
              <View style={[styles.dot, { backgroundColor: isConnected ? '#2EA043' : '#F59E0B' }]} />
              <Text style={styles.statusText}>{isConnected ? 'ĐÃ KẾT NỐI • ESP32-C3' : 'CHỜ KẾT NỐI MẠCH'}</Text>
            </View>
            <TouchableOpacity style={[styles.iconBtn, { right: 16 }]} onPress={() => setScreen('settings')}>
              <Text style={styles.iconBtnText}>⚙️</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.grid}>
            {MODES.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                onPress={() => { setActiveMode(item.id); sendCommand(`mode=${item.id}`); }}
                style={[styles.card, activeMode === item.id && { borderColor: item.color, backgroundColor: 'rgba(0, 229, 255, 0.08)' }]}
              >
                <Text style={styles.cardIcon}>{item.icon}</Text>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardDesc}>{item.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.hint}>Nhấn biểu tượng ⚙️ để cài đặt Màu sắc & Kết nối</Text>
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <TouchableOpacity style={[styles.iconBtn, { left: 16 }]} onPress={() => setScreen('main')}>
              <Text style={styles.iconBtnText}>❮</Text>
            </TouchableOpacity>
            <Text style={styles.title}>CÀI ĐẶT</Text>
            <View style={styles.statusBadge}><Text style={styles.statusText}>• ESP32-C3 SUPER MINI •</Text></View>
          </View>

          <View style={styles.panel}>
            <Text style={styles.panelTitle}>CHỈNH MÀU & HIỆU ỨNG</Text>
            <View style={styles.colorRow}>
              {PRESET_COLORS.map((c) => (
                <TouchableOpacity key={c.name} onPress={() => { setSelectedColor(c); sendCommand(`r=${c.r}&g=${c.g}&b=${c.b}`); }} style={styles.colorItem}>
                  <View style={[styles.colorCircle, { backgroundColor: c.hex }, selectedColor.name === c.name && styles.colorSelected]} />
                  <Text style={styles.colorLabel}>{c.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>☀️ Độ sáng</Text>
              <Text style={styles.valueText}>{brightness}%</Text>
            </View>
            <Slider
              style={{ width: '100%', height: 40 }}
              minimumValue={5}
              maximumValue={100}
              value={brightness}
              minimumTrackTintColor="#00E5FF"
              maximumTrackTintColor="#30363D"
              thumbTintColor="#FFFFFF"
              onSlidingComplete={(val) => { const r = Math.round(val); setBrightness(r); sendCommand(`bri=${Math.round((r / 100) * 255)}`); }}
            />
          </View>

          <View style={styles.panel}>
            <Text style={styles.panelTitle}>KẾT NỐI MẠCH ESP32-C3</Text>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Trạng thái</Text>
              <Text style={{ color: isConnected ? '#2EA043' : '#F59E0B', fontWeight: '600' }}>{isConnected ? `Đã kết nối (${boardIp})` : 'Chưa kết nối mạch'}</Text>
            </View>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Tự động kết nối lại</Text>
              <Switch value={autoConnect} onValueChange={setAutoConnect} trackColor={{ false: '#30363D', true: '#00E5FF' }} />
            </View>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Địa chỉ IP mạch</Text>
              <TextInput style={styles.ipInput} value={boardIp} onChangeText={setBoardIp} keyboardType="numeric" />
            </View>
            <TouchableOpacity style={styles.connectBtn} onPress={() => checkConnection(true)}>
              <Text style={styles.connectBtnText}>📡 QUÉT & KẾT NỐI MẠCH</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>Nhấn mũi tên ❮ để quay lại bảng điều khiển LED</Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117' },
  scroll: { padding: 16, paddingBottom: 40 },
  header: { backgroundColor: '#161B22', borderWidth: 1.5, borderColor: '#30363D', borderRadius: 20, padding: 18, alignItems: 'center', marginBottom: 18, position: 'relative' },
  title: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', letterSpacing: 1, marginBottom: 8 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  statusText: { color: '#8B949E', fontSize: 12, fontWeight: '600' },
  iconBtn: { position: 'absolute', top: 18, width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: '#30363D', alignItems: 'center', justifyContent: 'center' },
  iconBtnText: { color: '#FFF', fontSize: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', backgroundColor: '#161B22', borderWidth: 1.5, borderColor: '#30363D', borderRadius: 22, paddingVertical: 22, paddingHorizontal: 10, alignItems: 'center', marginBottom: 14 },
  cardIcon: { fontSize: 32, marginBottom: 10 },
  cardTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  cardDesc: { color: '#8B949E', fontSize: 11 },
  panel: { backgroundColor: '#161B22', borderWidth: 1.5, borderColor: '#30363D', borderRadius: 22, padding: 18, marginBottom: 16 },
  panelTitle: { color: '#8B949E', fontSize: 13, fontWeight: 'bold', marginBottom: 16 },
  colorRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  colorItem: { alignItems: 'center' },
  colorCircle: { width: 40, height: 40, borderRadius: 20, marginBottom: 6, borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)' },
  colorSelected: { borderColor: '#FFFFFF', borderWidth: 3 },
  colorLabel: { color: '#8B949E', fontSize: 11 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#21262D' },
  label: { color: '#E6EDF3', fontSize: 14 },
  valueText: { color: '#00E5FF', fontSize: 14, fontWeight: 'bold' },
  ipInput: { color: '#00E5FF', backgroundColor: '#0D1117', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#30363D', fontSize: 14, minWidth: 120, textAlign: 'right' },
  connectBtn: { backgroundColor: '#00B4D8', paddingVertical: 14, borderRadius: 14, alignItems: 'center', marginTop: 16 },
  connectBtnText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 15 },
  hint: { textAlign: 'center', color: '#8B949E', fontSize: 12, marginTop: 10 }
});
