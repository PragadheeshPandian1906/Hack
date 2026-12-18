import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { supabase, isSupabaseConfigured } from '../../services/supabase';
import { ensureStudentProfile } from '../../services/auth.service';

export default function RegisterScreen() {
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [loading,setLoading] = useState(false);

  async function register() {
    if (!name || !email || password.length < 6) return Alert.alert('Check details','Name is required and password must have at least 6 characters.');
    setLoading(true);
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      Alert.alert('Configuration required','Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
      return;
    }
    const { data,error } = await supabase.auth.signUp({email,password,options:{data:{full_name:name,role:'student'}}});
    setLoading(false);
    if (error) {
      const message = /rate limit|email rate limit/i.test(error.message)
        ? 'Supabase has temporarily limited registration emails. Wait a few minutes, then retry. If email confirmation is not required, an administrator can disable email confirmation in Supabase Auth settings.'
        : /already registered|already been registered|user already exists/i.test(error.message)
          ? 'An account already exists with this email. Use Sign in or Forgot password.'
          : error.message;
      Alert.alert('Registration failed', message);
    }
    else if (data.session && data.user) {
      try {
        await ensureStudentProfile(data.user.id, name.trim(), email.trim());
        router.replace('/(student)');
      } catch (profileError: any) {
        Alert.alert('Profile setup incomplete','Your account was created, but profile setup failed. Sign in and retry.',[
          {text:'Sign in',onPress:()=>router.replace('/(auth)/login')}
        ]);
      }
    }
    else Alert.alert('Verify your email','Check your inbox before signing in.');
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.subtitle}>Build your scholarship profile</Text>
      <TextInput style={styles.input} placeholder="Full name" value={name} onChangeText={setName}/>
      <TextInput style={styles.input} placeholder="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/>
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry/>
      <Pressable style={styles.primary} onPress={register}><Text style={styles.primaryText}>{loading?'Creating...':'Create student account'}</Text></Pressable>
      <Pressable onPress={()=>router.back()}><Text style={styles.link}>Already registered? Sign in</Text></Pressable>
    </ScrollView>
  );
}
const styles=StyleSheet.create({
  container:{flexGrow:1,backgroundColor:'#F7F8FC',justifyContent:'center',padding:24},
  title:{fontSize:30,fontWeight:'800',color:'#172033',textAlign:'center'},subtitle:{fontSize:15,color:'#70798C',textAlign:'center',marginTop:6,marginBottom:28},
  input:{height:56,borderRadius:16,borderWidth:1,borderColor:'#E4E7EF',backgroundColor:'#fff',paddingHorizontal:16,marginBottom:12,fontSize:16},
  primary:{height:56,borderRadius:16,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',marginTop:6},primaryText:{color:'#fff',fontSize:16,fontWeight:'700'},
  link:{color:'#4F46E5',fontWeight:'700',textAlign:'center',marginTop:20},
});
