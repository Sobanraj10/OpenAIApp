import { StatusBar, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Home from './src/Home';

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="light-content"   
        backgroundColor="#000"    
        translucent={false}
      />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <Home />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000',  
  },
});

export default App;