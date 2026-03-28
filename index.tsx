import React, { useState, useRef, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons, Feather } from '@expo/vector-icons';
import { Image } from 'react-native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Animated,
  StatusBar,
  Platform,
} from 'react-native';

// ─── Brand colour (single source of truth) ───────────────────────────────────
const BLUE = '#2fa2fe';

// ─── Sample transcript text ──────────────────────────────────────────────────
const TRANSCRIPT_PLACEHOLDER =
  'ტრანსპრიფციის სერვისი ხმას ტექსტად გარდაქმნის სწრაფად და მარტივად. მომხმარეგელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს წასაკითხი ტექსტი.' +
  'ტრანსპრიფციის სერვისი ხმას ტექსტად გარდაქმნის სწრაფად და მარტივად. მომხმარეგელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს წასაკითხი ტექსტი ' +
  'ტრანსპრიფციის სერვისი ხმას ტექსტად გარდაქმნის სწრაფად და მარტივად. მომხმარებელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს წასაკითხი ტექსტი.' +
  'ტრანსპრიფციის სერვისი ხმას ტექსტად გარდაქმნის სწრაფად და მარტივად. მომხმარებელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს წასაკითხი ტექსტი.' +
  'ტრანსპრიფციის სერვისი ხმას ტექსტად გარდაქმნის სწრაფად და მარტივად. მომხმარეგელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს წასაკითხი ტექსტი.' +
  'ტრანსპრიფციის სერვისი ხმას ტექსტად გარდაქმნის სწრაფად და მარტივად მომხმარებელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს წასაკითხი ტექსტი ' +
  'ტრანსპრიფციის სერვისი ხმას თექსიად გარდაქმნის სწრაფად და მარტივად. მომხმარებელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს წასაკითხი ტექსტი ' +
  'ტრანსპრიფციის სერვისი ხმას ტექსტად გარდაქმნის სწრაფად და მარტივად. მომხმარებელს შეუძლია ჩაწეროს საუბარი და რამდენიმე წამში მიიღოს';

// ─── Mock history data ────────────────────────────────────────────────────────
const HISTORY_DATA = [
  {
    date: 'დღეს',
    items: [
      { id: '1', text: TRANSCRIPT_PLACEHOLDER },
      { id: '2', text: TRANSCRIPT_PLACEHOLDER },
    ],
  },
  {
    date: 'გუშინ',
    items: [
      { id: '3', text: TRANSCRIPT_PLACEHOLDER },
      { id: '4', text: TRANSCRIPT_PLACEHOLDER },
    ],
  },
  {
    date: '11 მარტი',
    items: [
      { id: '5', text: TRANSCRIPT_PLACEHOLDER },
      { id: '6', text: TRANSCRIPT_PLACEHOLDER },
    ],
  },
];

const LANGUAGES  = ['ქართული', 'რუსული', 'ინგლისური', 'გერმანული', 'ფრანგული', 'იაპონური', 'არაბული', 'ბერძნული', 'შვედური', 'ნიდერლანდური', 'პოლონური', 'პორტუგალიური', 'იტალიური', 'ჩინური', 'კორეული'];
const STT_MODELS  = ['STT1', 'STT2', 'STT3'];
const MICROPHONES = ['მიკროფონი', 'სისტემის ხმა'];

// ─── Inline icon components ───────────────────────────────────────────────────

const StopIcon = ({ size = 24, color = '#fff' }) => (
  <View style={{ width: size * 0.55, height: size * 0.55, backgroundColor: color, borderRadius: 3 }} />
);

/** Triangle pointing right */
const PlayIcon = ({ size = 24, color = BLUE }) => (
  <View style={{
    width: 0, height: 0,
    borderTopWidth: size * 0.3, borderBottomWidth: size * 0.3,
    borderLeftWidth: size * 0.5,
    borderTopColor: 'transparent', borderBottomColor: 'transparent',
    borderLeftColor: color,
    marginLeft: 3,
  }} />
);

/** Two vertical bars */
const PauseIcon = ({ size = 24, color = BLUE }) => (
  <View style={{ flexDirection: 'row', gap: 3 }}>
    <View style={{ width: size * 0.18, height: size * 0.55, backgroundColor: color, borderRadius: 2 }} />
    <View style={{ width: size * 0.18, height: size * 0.55, backgroundColor: color, borderRadius: 2 }} />
  </View>
);

/** Plus cross */
const PlusIcon = ({ size = 14, color = '#fff' }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <View style={{ position: 'absolute', width: size, height: 2, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ position: 'absolute', width: 2, height: size, backgroundColor: color, borderRadius: 1 }} />
  </View>
);

/** Hamburger menu */
const MenuIcon = ({ size = 22, color = '#374151' }) => (
  <View style={{ gap: 4 }}>
    {[0, 1, 2].map(i => (
      <View key={i} style={{ width: size, height: 2, backgroundColor: color, borderRadius: 1 }} />
    ))}
  </View>
);

/** Dropdown chevron — flips when open */
const ChevronIcon = ({ size = 16, color = '#6B7280', up = false }) => (
  <View style={{ transform: [{ rotate: up ? '180deg' : '0deg' }] }}>
    <View style={{
      width: size * 0.6, height: size * 0.6,
      borderRightWidth: 2, borderBottomWidth: 2,
      borderColor: color,
      transform: [{ rotate: '45deg' }],
      marginTop: -size * 0.15,
    }} />
  </View>
);

/** Magnifying glass */
const SearchIcon = ({ size = 16, color = '#9CA3AF' }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <View style={{ width: size * 0.65, height: size * 0.65, borderRadius: size * 0.32, borderWidth: 1.5, borderColor: color }} />
    <View style={{
      position: 'absolute', bottom: 0, right: 0,
      width: size * 0.35, height: 1.5,
      backgroundColor: color,
      transform: [{ rotate: '45deg' }],
    }} />
  </View>
);

/** Left-pointing arrow for back navigation */
const BackIcon = ({ size = 20, color = '#374151' }) => (
  <View style={{
    width: size * 0.5, height: size * 0.5,
    borderLeftWidth: 2, borderBottomWidth: 2,
    borderColor: color,
    transform: [{ rotate: '45deg' }],
  }} />
);

/** Red YouTube play button */
const YoutubeIcon = ({ size = 24 }) => (
  <View style={{ width: size, height: size * 0.7, backgroundColor: '#FF0000', borderRadius: 4, alignItems: 'center', justifyContent: 'center' }}>
    <View style={{
      width: 0, height: 0,
      borderTopWidth: size * 0.2, borderBottomWidth: size * 0.2,
      borderLeftWidth: size * 0.3,
      borderTopColor: 'transparent', borderBottomColor: 'transparent',
      borderLeftColor: '#fff',
      marginLeft: 3,
    }} />
  </View>
);

// ─── RecorderScreen ───────────────────────────────────────────────────────────
const RecorderScreen = ({ onOpenHistory, onOpenParams }) => {
  // 'idle' | 'recording' | 'transcribed'
  const [recordingState, setRecordingState] = useState('idle');
  const [elapsed, setElapsed]               = useState(0);
  const [isPlaying, setIsPlaying]           = useState(false);

  const timerRef  = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Start/stop the timer and pulse animation based on recording state
  useEffect(() => {
    if (recordingState === 'recording') {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.15, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else {
      clearInterval(timerRef.current);
      pulseAnim.stopAnimation();
      Animated.timing(pulseAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    }
    return () => clearInterval(timerRef.current);
  }, [recordingState]);

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleMicPress = () => {
    if (recordingState === 'idle') {
      setElapsed(0);
      setRecordingState('recording');
    } else if (recordingState === 'recording') {
      setRecordingState('transcribed');
    }
  };

  const handleNewSession = () => {
    setRecordingState('idle');
    setElapsed(0);
    setIsPlaying(false);
  };

  // ── Bottom tab bar ──
  const renderBottomBar = () => (
    <View style={styles.bottomBar}>

      {/* Audio file upload */}
      <TouchableOpacity style={styles.bottomBarItem}>
        <Feather name="file-plus" size={40} color="#999" />
        <Text style={styles.bottomBarLabel}>აუდიო ფაილი</Text>
      </TouchableOpacity>

      {/* Mic / Stop button — pulses while recording */}
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={[styles.micButton, recordingState === 'recording' && styles.micButtonRecording]}
          onPress={handleMicPress}
          activeOpacity={0.85}
        >
          {recordingState === 'recording'
            ? <StopIcon size={28} color="#fff" />
            : <MaterialIcons name="mic" size={40} color="white" />
          }
        </TouchableOpacity>
        <Text style={styles.bottomBarLabel}>ჩაწერა</Text>
      </Animated.View>

      {/* YouTube link */}
      <TouchableOpacity style={styles.bottomBarItem}>
        <YoutubeIcon size={28} />
        <Text style={styles.bottomBarLabel}>YouTube Link</Text>
      </TouchableOpacity>

    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <Text style={styles.headerTitleText}>ხმა </Text>
          <Text style={styles.headerArrow}>⇄</Text>
          <Text style={styles.headerTitleText}> ტექსტი</Text>
        </View>
        <TouchableOpacity onPress={onOpenHistory} style={styles.menuBtn}>
          <MenuIcon />
        </TouchableOpacity>
      </View>

      {/* ── Action row: new session + parameters ── */}
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.newSessionBtn} onPress={handleNewSession}>
          <PlusIcon size={13} color="#fff" />
          <Text style={styles.newSessionText}> ახლის გახსნა</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onOpenParams} style={styles.paramsBtn}>
          <Feather name="settings" size={16} color="#2F5D7C" />
          <Text style={styles.paramsBtnText}> პარამეტრები</Text>
        </TouchableOpacity>
      </View>

      {/* ── Main content area ── */}
      <View style={styles.contentArea}>

        {/* Idle placeholder */}
        {recordingState === 'idle' && (
          <View style={styles.placeholderRow}>
            <MaterialIcons name="mic" size={40} color={BLUE} />
            <Text style={styles.placeholderText}>  დაიწყე ჩაწერა...</Text>
          </View>
        )}

        {/* Transcribed text — scrollable */}
        <ScrollView>
          {recordingState === 'transcribed' && (
            <Text>{TRANSCRIPT_PLACEHOLDER}</Text>
          )}
        </ScrollView>

        {/* Playback bar — only visible after transcription */}
        {recordingState === 'transcribed' && (
          <View style={styles.playbackContainer}>

            {/* Circular play/pause button + elapsed time below */}
            <View style={styles.playSection}>
              <TouchableOpacity
                style={styles.playBtn}
                onPress={() => setIsPlaying(p => !p)}
              >
                {isPlaying
                  ? <PauseIcon size={22} color="#fff" />
                  : <PlayIcon  size={22} color="#fff" />
                }
              </TouchableOpacity>
              <Text style={styles.playbackTime}>{formatTime(elapsed)}</Text>
            </View>

            {/* Progress track with circle thumb at current position */}
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarFill} />
              <View style={styles.progressThumb} />
            </View>

          </View>
        )}

      </View>

      {renderBottomBar()}
    </SafeAreaView>
  );
};

// ─── HistoryScreen ────────────────────────────────────────────────────────────
const HistoryScreen = ({ onBack }) => (
  <SafeAreaView style={styles.screenHistory}>

    {/* Header with user profile info */}
    <View style={styles.header}>
      <View style={styles.historyHeader}>

        <TouchableOpacity onPress={onBack} style={styles.historyBackBtn}>
          <BackIcon />
        </TouchableOpacity>

        {/* Avatar + email + premium badge */}
        <View style={styles.historyCenterSection}>
          <View style={styles.historyAvatar}>
            <Text style={styles.historyAvatarText}>A</Text>
          </View>
          <View style={styles.historyTextWrapper}>
            <Text style={styles.historyEmail}>achi.teruashvili777@gmail.com</Text>
            <View style={styles.historyBadge}>
              <Text style={styles.historyBadgeText}>პრემიუმი ✨</Text>
            </View>
          </View>
        </View>

        {/* Country flag + dropdown arrow */}
        <View style={styles.historyRightSection}>
          <Image source={require('./georgia.jpg')} style={styles.historyFlagImage} />
          <TouchableOpacity style={styles.historyMenuBtn}>
            <Text style={styles.historyDropdownArrow}>⌄</Text>
          </TouchableOpacity>
        </View>

      </View>
    </View>

    {/* Past recordings grouped by date */}
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 32 }}>
      {HISTORY_DATA.map((group) => (
        <View key={group.date}>
          <Text style={styles.historyDateLabel}>{group.date}</Text>
          {group.items.map((item) => (
            <View key={item.id} style={styles.historyItem}>
              <TouchableOpacity style={styles.historyEditBtn}>
                <Feather name="edit-2" size={24} color="#49aefe" />
              </TouchableOpacity>
              <Text style={styles.historyItemText} numberOfLines={2}>{item.text}</Text>
              <TouchableOpacity style={styles.historyDeleteBtn}>
                <Feather name="trash-2" size={18} color="#6B7280" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ))}
    </ScrollView>

  </SafeAreaView>
);

// ─── ParametersModal ──────────────────────────────────────────────────────────
const ParametersModal = ({ visible, onClose }) => {
  const [language,      setLanguage]      = useState('ქართული');
  const [listeningMode, setListeningMode] = useState(null);
  const [sttModel,      setSttModel]      = useState('STT1');
  const [microphone,    setMicrophone]    = useState('მიკროფონი');
  const [punctuation,   setPunctuation]   = useState('punctuation');

  const [langOpen,      setLangOpen]      = useState(false);
  const [langSearch,    setLangSearch]    = useState('');
  const [listeningOpen, setListeningOpen] = useState(false);
  const [sttOpen,       setSttOpen]       = useState(false);
  const [micOpen,       setMicOpen]       = useState(false);

  const slideAnim = useRef(new Animated.Value(400)).current;

  // Slide sheet up on open, down on close
  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
    } else {
      Animated.timing(slideAnim, { toValue: 400, duration: 250, useNativeDriver: true }).start();
    }
  }, [visible]);

  const filteredLangs = LANGUAGES.filter(l =>
    l.toLowerCase().includes(langSearch.toLowerCase())
  );

  // Reusable dropdown component
  const Dropdown = ({ label, value, open, onToggle, children }) => (
    <View style={styles.dropdownWrapper}>
      <TouchableOpacity style={styles.dropdownTrigger} onPress={onToggle}>
        <Text style={styles.dropdownValue}>{value || label}</Text>
        <ChevronIcon up={open} />
      </TouchableOpacity>
      {open && <View style={styles.dropdownList}>{children}</View>}
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>

      {/* Dimmed backdrop — tapping it closes the modal */}
      <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={onClose} />

      <Animated.View style={[styles.paramsSheet, { transform: [{ translateY: slideAnim }] }]}>

        {/* Language selector with search */}
        <Dropdown
          label="ქართული" value={language} open={langOpen}
          onToggle={() => { setLangOpen(o => !o); setListeningOpen(false); setSttOpen(false); setMicOpen(false); }}
        >
          <View style={styles.searchBox}>
            <SearchIcon />
            <TextInput
              style={styles.searchInput}
              placeholder="ძებნა"
              value={langSearch}
              onChangeText={setLangSearch}
              placeholderTextColor="#9CA3AF"
            />
          </View>
          <View style={styles.dropdownScrollBox}>
            <ScrollView showsVerticalScrollIndicator>
              {filteredLangs.map(l => (
                <TouchableOpacity
                  key={l} style={styles.dropdownOption}
                  onPress={() => { setLanguage(l); setLangOpen(false); setLangSearch(''); }}
                >
                  <Text style={[styles.dropdownOptionText, language === l && styles.dropdownOptionActive]}>{l}</Text>
                  {language === l && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </Dropdown>

        {/* Speaker separation */}
        <Dropdown
          label="მოსაუბრის გამოყოფა" value={listeningMode} open={listeningOpen}
          onToggle={() => { setListeningOpen(o => !o); setLangOpen(false); setSttOpen(false); setMicOpen(false); }}
        >
          {['მოსაუბრის არ გამოყოფა'].map(opt => (
            <TouchableOpacity key={opt} style={styles.dropdownOption} onPress={() => { setListeningMode(opt); setListeningOpen(false); }}>
              <Text style={styles.dropdownOptionText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </Dropdown>

        {/* STT model selection */}
        <Dropdown
          label="STT1" value={sttModel} open={sttOpen}
          onToggle={() => { setSttOpen(o => !o); setLangOpen(false); setListeningOpen(false); setMicOpen(false); }}
        >
          {STT_MODELS.map(m => (
            <TouchableOpacity key={m} style={styles.dropdownOption} onPress={() => { setSttModel(m); setSttOpen(false); }}>
              <Text style={[styles.dropdownOptionText, sttModel === m && styles.dropdownOptionActive]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </Dropdown>

        {/* Microphone source */}
        <Dropdown
          label="მიკროფონი" value={microphone} open={micOpen}
          onToggle={() => { setMicOpen(o => !o); setLangOpen(false); setListeningOpen(false); setSttOpen(false); }}
        >
          {MICROPHONES.map(m => (
            <TouchableOpacity key={m} style={styles.dropdownOption} onPress={() => { setMicrophone(m); setMicOpen(false); }}>
              <Text style={[styles.dropdownOptionText, microphone === m && styles.dropdownOptionActive]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </Dropdown>

        {/* Punctuation / auto-correction toggle */}
        <View style={styles.radioRow}>
          {[
            { key: 'punctuation', label: 'პუნქტუაცია' },
            { key: 'auto',        label: 'ავტოკორექტი' },
          ].map(({ key, label }) => (
            <TouchableOpacity key={key} onPress={() => setPunctuation(key)}>
              <View style={[styles.radioCircle, punctuation === key && styles.radioCircleActive]}>
                {punctuation === key && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.radioLabel}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Cancel / Save */}
        <View style={styles.paramsBtnsRow}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>გაუქმება</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={onClose}>
            <Text style={styles.saveBtnText}>დამახსოვრება</Text>
          </TouchableOpacity>
        </View>

      </Animated.View>
    </Modal>
  );
};

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen,        setScreen]        = useState('recorder');
  const [paramsVisible, setParamsVisible] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: '#F9FAFB' }}>
      {screen === 'recorder' && (
        <RecorderScreen
          onOpenHistory={() => setScreen('history')}
          onOpenParams={() => setParamsVisible(true)}
        />
      )}
      {screen === 'history' && (
        <HistoryScreen onBack={() => setScreen('recorder')} />
      )}
      <ParametersModal visible={paramsVisible} onClose={() => setParamsVisible(false)} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({

  // ── Screens ──────────────────────────────────────────────────────────────────
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  screenHistory: {
    flex: 1,
    backgroundColor: '#f0f0f0',
  },

  // ── Shared header ─────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  headerArrow: {
    fontSize: 20,
    fontWeight: '600',
    color: 'black',
  },
  menuBtn: {
    padding: 4,
  },

  // ── Action row (new session + params button) ──────────────────────────────────
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  newSessionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BLUE,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  newSessionText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  paramsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2F5D7C',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  paramsBtnText: {
    color: '#2F5D7C',
    fontSize: 14,
    fontWeight: '900',
    marginLeft: 6,
  },

  // ── Content area ──────────────────────────────────────────────────────────────
  contentArea: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  placeholderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 4,
  },
  placeholderText: {
    color: '#000000',
    fontSize: 15,
  },

  // ── Playback bar ──────────────────────────────────────────────────────────────
  playbackContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  playSection: {
    alignItems: 'center',
    marginRight: 12,
  },
  playBtn: {
    width: 42,
    height: 42,
    marginTop: 8,
    borderRadius: 21,         // perfect circle (half of width/height)
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playbackTime: {
    marginTop: 4,
    fontSize: 12,
    color: '#6B7280',
  },
  progressBarContainer: {
    flex: 1,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    // overflow must be visible so the thumb circle can render above the track
    overflow: 'visible',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#d9d9d9',
    borderRadius: 2,
  },
  // Circle thumb sitting on top of the progress bar at the current position
  progressThumb: {
    position: 'absolute',
    left: 0,                // moves with playback progress — set left dynamically when wired up
    top: -6,               // centres the 16px circle vertically on the 4px track
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: BLUE,
  },

  // ── Bottom tab bar ────────────────────────────────────────────────────────────
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    borderTopWidth: 1,
    borderTopColor: '#ffffff',
    backgroundColor: '#fff',
    height: 70,
  },
  bottomBarItem: {
    alignItems: 'center',
    gap: 4,
  },
  bottomBarLabel: {
    marginLeft: 10,
    fontSize: 11,
    color: '#878787',
    marginTop: 2,
  },
  micButton: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: BLUE,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  micButtonRecording: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
  },

  // ── History screen ────────────────────────────────────────────────────────────
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  historyBackBtn: {
    padding: 6,
    marginRight: 6,
  },
  historyCenterSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  historyAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ebeb80',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  historyAvatarText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 13,
  },
  historyTextWrapper: {
    flex: 1,
  },
  historyEmail: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  historyBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    marginTop: 2,
  },
  historyBadgeText: {
    fontSize: 11,
    color: '#059669',
    fontWeight: '600',
  },
  historyRightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  historyFlagImage: {
    width: 26,
    height: 26,
    borderRadius: 10,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  historyMenuBtn: {
    padding: 6,
  },
  historyDropdownArrow: {
    fontSize: 18,
    color: '#111827',
  },
  historyDateLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#47acfc',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  historyEditBtn: {
    padding: 4,
    marginRight: 8,
  },
  historyItemText: {
    fontWeight: '600',
    flex: 1,
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  historyDeleteBtn: {
    padding: 4,
    marginLeft: 8,
  },

  // ── Parameters modal ──────────────────────────────────────────────────────────
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  paramsSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },

  // ── Dropdown ──────────────────────────────────────────────────────────────────
  dropdownWrapper: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    overflow: 'visible',
    backgroundColor: '#fff',
    zIndex: 10,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  dropdownValue: {
    fontSize: 14,
    color: '#374151',
  },
  dropdownList: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    maxHeight: 180,
  },
  // Scrollable list inside the language dropdown
  dropdownScrollBox: {
    maxHeight: 200,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  dropdownOptionText: {
    fontSize: 14,
    color: '#374151',
  },
  dropdownOptionActive: {
    color: BLUE,
    fontWeight: '600',
  },

  // ── Search box (inside language dropdown) ─────────────────────────────────────
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
    padding: 0,
  },

  // ── Radio / checkbox row ──────────────────────────────────────────────────────
  radioRow: {
    flexDirection: 'row',
    gap: 24,
    paddingVertical: 4,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: '#bfbfbf',
    borderColor: '#bfbfbf',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  radioLabel: {
    fontSize: 14,
    color: '#374151',
  },

  // ── Modal action buttons ──────────────────────────────────────────────────────
  paramsBtnsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0f1ff',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#e0f1ff',
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: BLUE,
  },
  saveBtn: {
    flex: 1,
    backgroundColor: BLUE,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
