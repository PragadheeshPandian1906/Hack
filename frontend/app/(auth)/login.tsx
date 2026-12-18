import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { GraduationCap } from 'lucide-react-native';
import { supabase, isSupabaseConfigured } from '../../services/supabase';
import { fetchProfileAndRole } from '../../services/auth.service';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function login() {
    if (!email || !password) return Alert.alert('Required', 'Enter your email and password.');
    setLoading(true);
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      Alert.alert('Configuration required','Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
      return;
    }
    const { data,error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) Alert.alert('Login failed', error.message);
    else if (!data.user) Alert.alert('Login failed','No authenticated user was returned.');
    else {
      try {
        const profile = await fetchProfileAndRole(data.user.id);
        if (profile.role !== 'student') {
          await supabase.auth.signOut();
          Alert.alert('Wrong login','This account is registered as an administrator. Use Admin login.');
          return;
        }
        router.replace('/(student)');
      } catch (profileError: any) {
        await supabase.auth.signOut();
        Alert.alert('Profile unavailable', profileError?.message || 'Your student profile could not be loaded.');
      }
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.logo}><GraduationCap size={34} color="#fff" /></View>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Continue your scholarship journey</Text>
      <TextInput style={styles.input} placeholder="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable style={styles.primary} onPress={login} disabled={loading}><Text style={styles.primaryText}>{loading ? 'Signing in...' : 'Sign in'}</Text></Pressable>
      <Pressable onPress={() => router.push('/(auth)/register')}><Text style={styles.link}>New student? Create an account</Text></Pressable>
      <Pressable onPress={() => router.push('/(auth)/forgot-password')}><Text style={styles.smallLink}>Forgot password?</Text></Pressable>
      <Pressable onPress={() => router.push('/(auth)/admin-login')}><Text style={styles.smallLink}>Administrator login</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F7F8FC',justifyContent:'center',padding:24},
  logo:{width:64,height:64,borderRadius:20,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:18},
  title:{fontSize:30,fontWeight:'800',color:'#172033',textAlign:'center'},
  subtitle:{fontSize:15,color:'#70798C',textAlign:'center',marginTop:6,marginBottom:28},
  input:{height:56,borderRadius:16,borderWidth:1,borderColor:'#E4E7EF',backgroundColor:'#fff',paddingHorizontal:16,marginBottom:12,fontSize:16},
  primary:{height:56,borderRadius:16,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',marginTop:6},
  primaryText:{color:'#fff',fontSize:16,fontWeight:'700'},
  link:{color:'#4F46E5',fontWeight:'700',textAlign:'center',marginTop:20},
  smallLink:{color:'#70798C',textAlign:'center',marginTop:14},
});
