import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.label}>GymPioneer</Text>
        </View>
        <View style={styles.main}>
          <Text
            accessibilityRole="header"
            adjustsFontSizeToFit
            numberOfLines={1}
            style={styles.title}
          >
            GymPioneer
          </Text>
        </View>
        <View style={styles.footer}>
          <Pressable
            accessibilityRole="link"
            onPress={() =>
              Linking.openURL('https://github.com/GymPioneer/GymPioneer')
            }
            style={styles.link}
          >
            <Text style={styles.label}>Source on GitHub</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fafafa' },
  header: {
    paddingHorizontal: 20,
    minHeight: 56,
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: '#ccc',
  },
  main: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 60,
    fontWeight: '600',
    letterSpacing: -3,
    color: '#171717',
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: '#ccc',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
  },
  link: { minHeight: 48, justifyContent: 'center' },
  label: { color: '#171717' },
})
