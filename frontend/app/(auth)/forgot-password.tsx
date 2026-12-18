import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { supabase, isSupabaseConfigured } from '../../services/supabase';

export default function ForgotPassword() {
  const [email,setEmail]=useState('');
  async function reset(){
    if(!email) return Alert.alert('Required','Enter your email address.');
    if(!isSupabaseConfigured || !supabase) return Alert.alert('Configuration required','Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.');
    const {error}=await supabase!.auth.resetPasswordForEmail(email);
    if(error) Alert.alert('Could not send reset',error.message);
    else Alert.alert('Email sent','Check your inbox for the password reset link.');
  }
  return <View style={styles.container}>
    <Text style={styles.title}>Reset password</Text>
    <Text style={styles.subtitle}>We will send a secure reset link to your email.</Text>
    <TextInput style={styles.input} placeholder="Email address" value={email} onChangeText={setEmail} autoCapitalize="none"/>
    <Pressable style={styles.primary} onPress={reset}><Text style={styles.primaryText}>Send reset link</Text></Pressable>
    <Pressable onPress={()=>router.back()}><Text style={styles.link}>Back to sign in</Text></Pressable>
  </View>;
}
const styles=StyleSheet.create({container:{flex:1,backgroundColor:'#F7F8FC',justifyContent:'center',padding:24},title:{fontSize:30,fontWeight:'800',color:'#172033',textAlign:'center'},subtitle:{fontSize:15,color:'#70798C',textAlign:'center',marginVertical:8,marginBottom:24},input:{height:56,borderRadius:16,borderWidth:1,borderColor:'#E4E7EF',backgroundColor:'#fff',paddingHorizontal:16,marginBottom:12},primary:{height:56,borderRadius:16,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center'},primaryText:{color:'#fff',fontSize:16,fontWeight:'700'},link:{color:'#4F46E5',fontWeight:'700',textAlign:'center',marginTop:20}});
