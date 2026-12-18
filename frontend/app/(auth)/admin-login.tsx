import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';
import { supabase, isSupabaseConfigured } from '../../services/supabase';
import { fetchProfileAndRole } from '../../services/auth.service';

export default function AdminLogin() {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [loading,setLoading]=useState(false);

  async function login() {
    if (!email || !password) return Alert.alert('Required','Enter the administrator email and password.');
    if (!isSupabaseConfigured || !supabase) return Alert.alert('Configuration required','Configure Supabase before signing in.');
    setLoading(true);
    const { data,error }=await supabase.auth.signInWithPassword({email,password});
    setLoading(false);
    if (error) return Alert.alert('Login failed',error.message);
    if (!data.user) return Alert.alert('Login failed','No authenticated user was returned.');
    try {
      const profile=await fetchProfileAndRole(data.user.id);
      if (profile.role !== 'admin') {
        await supabase.auth.signOut();
        return Alert.alert('Access denied','This account is not an administrator.');
      }
      router.replace('/(admin)/dashboard');
    } catch (profileError:any) {
      await supabase.auth.signOut();
      Alert.alert(
        'Profile unavailable',
        `${profileError?.message || 'The administrator profile could not be loaded.'}\n\nRequired: run migrations 001, 002, and 003, create the user in Supabase Auth, then update its profile role to admin.`,
      );
    }
  }

  return <View style={styles.container}>
    <View style={styles.logo}><ShieldCheck size={34} color="#fff"/></View>
    <Text style={styles.title}>Admin sign in</Text>
    <Text style={styles.subtitle}>Authorized scholarship administration</Text>
    <TextInput style={styles.input} placeholder="Admin email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"/>
    <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry/>
    <Pressable style={styles.primary} onPress={login} disabled={loading}><Text style={styles.primaryText}>{loading?'Signing in...':'Sign in as administrator'}</Text></Pressable>
    <Pressable onPress={()=>router.back()}><Text style={styles.link}>Back to student login</Text></Pressable>
  </View>;
}

const styles=StyleSheet.create({container:{flex:1,backgroundColor:'#F7F8FC',justifyContent:'center',padding:24},logo:{width:64,height:64,borderRadius:20,backgroundColor:'#172033',alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:18},title:{fontSize:30,fontWeight:'800',color:'#172033',textAlign:'center'},subtitle:{fontSize:15,color:'#70798C',textAlign:'center',marginTop:6,marginBottom:28},input:{height:56,borderRadius:16,borderWidth:1,borderColor:'#E4E7EF',backgroundColor:'#fff',paddingHorizontal:16,marginBottom:12,fontSize:16},primary:{height:56,borderRadius:16,backgroundColor:'#172033',alignItems:'center',justifyContent:'center',marginTop:6},primaryText:{color:'#fff',fontSize:16,fontWeight:'700'},link:{color:'#4F46E5',fontWeight:'700',textAlign:'center',marginTop:20}});
