import { useState } from 'react';
import { useEffect } from 'react';
import { ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,TextInput,View } from 'react-native';
import { ArrowLeft,Send } from 'lucide-react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

export default function Chatbot(){
 const [message,setMessage]=useState('');
 const [loading,setLoading]=useState(false);
 const [messages,setMessages]=useState<{role:'user'|'assistant',text:string}[]>([
  {role:'assistant',text:'Hi! I am ScholarAI Assistant. Ask me about eligibility, documents, deadlines or suitable scholarships.'}
 ]);
 useEffect(()=>{void loadHistory()},[]);
 async function authorizedRequest(path:string,options:RequestInit={}){
  if(!supabase)throw new Error('Supabase is not configured.');
  const {data}=await supabase.auth.getSession();
  const token=data.session?.access_token;
  if(!token)throw new Error('Please sign in again.');
  const base=process.env.EXPO_PUBLIC_BACKEND_URL||'http://127.0.0.1:4000';
  return fetch(`${base}${path}`,{...options,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`,...options.headers}});
 }
 async function loadHistory(){
  try{
   const response=await authorizedRequest('/chat/history');
   if(!response.ok)return;
   const history=await response.json();
   if(Array.isArray(history)&&history.length)setMessages(history.map((item:any)=>({role:item.role,text:item.message})));
  }catch{}
 }
 async function clearChat(){
  try{
   const response=await authorizedRequest('/chat/history',{method:'DELETE'});
   if(response.ok)setMessages([{role:'assistant',text:'Chat cleared. How can I help?'}]);
  }catch{}
 }
 async function send(){
  if(!message.trim()) return;
  const text=message.trim(); setMessages(v=>[...v,{role:'user',text}]); setMessage(''); setLoading(true);
  try{
   const response=await authorizedRequest('/chat',{method:'POST',body:JSON.stringify({message:text})});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error||'The assistant is unavailable.');
   setMessages(v=>[...v,{role:'assistant',text:payload.answer||'The answer is unavailable.'}]);
  }catch(error:any){
   setMessages(v=>[...v,{role:'assistant',text:error?.message||'The assistant could not answer this question.'}]);
  }finally{setLoading(false)}
 }
 return <View style={styles.page}> <View style={styles.header}><Pressable style={styles.back} onPress={()=>router.back()}><ArrowLeft size={20} color="#172033"/></Pressable><View style={{flex:1}}><Text style={styles.title}>ScholarAI Assistant</Text><Text style={styles.status}>RAG assistant</Text></View><Pressable onPress={clearChat}><Text style={{color:'#4F46E5',fontWeight:'700'}}>Clear</Text></Pressable></View>
 <ScrollView style={styles.messages} contentContainerStyle={{paddingBottom:18}}>{messages.map((m,i)=><View key={i} style={[styles.bubble,m.role==='user'?styles.userBubble:styles.assistantBubble]}><Text style={[styles.message,m.role==='user'&&styles.userMessage]}>{m.text}</Text></View>)}
 {loading&&<View style={styles.loading}><ActivityIndicator size="small" color="#4F46E5"/></View>}</ScrollView>
 <View style={styles.composer}><TextInput style={styles.input} placeholder="Ask about scholarships..." value={message} onChangeText={setMessage} onSubmitEditing={send}/><Pressable style={styles.send} onPress={send}><Send size={19} color="#fff"/></Pressable></View></View>
}
const styles=StyleSheet.create({page:{flex:1,backgroundColor:'#F7F8FC'},header:{height:108,paddingTop:48,paddingHorizontal:20,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#ECEEF4'},back:{width:40,height:40,borderRadius:20,backgroundColor:'#F4F5F8',alignItems:'center',justifyContent:'center',marginRight:10},title:{fontSize:17,fontWeight:'800',color:'#172033'},status:{fontSize:11,color:'#16803A',marginTop:2},messages:{flex:1,paddingHorizontal:16,paddingTop:16},bubble:{maxWidth:'82%',borderRadius:18,padding:14,marginBottom:10},assistantBubble:{backgroundColor:'#fff',borderBottomLeftRadius:4,alignSelf:'flex-start'},userBubble:{backgroundColor:'#4F46E5',borderBottomRightRadius:4,alignSelf:'flex-end'},message:{fontSize:14,color:'#172033',lineHeight:20},userMessage:{color:'#fff'},loading:{width:44,height:36,borderRadius:18,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},composer:{height:78,backgroundColor:'#fff',paddingHorizontal:12,paddingVertical:11,flexDirection:'row',alignItems:'center'},input:{flex:1,height:56,borderRadius:18,backgroundColor:'#F4F5F8',paddingHorizontal:16,fontSize:14},send:{width:56,height:56,borderRadius:28,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',marginLeft:8}});
