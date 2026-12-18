import { useState } from 'react';
import { ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,TextInput,View } from 'react-native';
import { ArrowLeft,Send } from 'lucide-react-native';
import { router } from 'expo-router';

export default function Chatbot(){
 const [message,setMessage]=useState('');
 const [loading,setLoading]=useState(false);
 const [messages,setMessages]=useState<{role:'user'|'assistant',text:string}[]>([
  {role:'assistant',text:'Hi! I am ScholarAI Assistant. Ask me about eligibility, documents, deadlines or suitable scholarships.'}
 ]);
 async function send(){
  if(!message.trim()) return;
  const text=message.trim(); setMessages(v=>[...v,{role:'user',text}]); setMessage(''); setLoading(true);
  await new Promise(r=>setTimeout(r,650));
  const answer=text.toLowerCase().includes('document')?'The typical required documents are academic marksheets, income certificate, identity proof and bonafide certificate. Required documents vary by scholarship.':
    text.toLowerCase().includes('deadline')?'The National Merit Scholarship deadline is January 31, 2027. The Women in Engineering Grant deadline is February 15, 2027.':
    'Based on the available scholarship records, I recommend starting with National Merit Scholarship and checking its CGPA and income conditions. I can explain each condition in detail.';
  setMessages(v=>[...v,{role:'assistant',text:answer}]); setLoading(false);
 }
 return <View style={styles.page}><View style={styles.header}><Pressable style={styles.back} onPress={()=>router.back()}><ArrowLeft size={20} color="#172033"/></Pressable><View><Text style={styles.title}>ScholarAI Assistant</Text><Text style={styles.status}>Online</Text></View></View>
 <ScrollView style={styles.messages} contentContainerStyle={{paddingBottom:18}}>{messages.map((m,i)=><View key={i} style={[styles.bubble,m.role==='user'?styles.userBubble:styles.assistantBubble]}><Text style={[styles.message,m.role==='user'&&styles.userMessage]}>{m.text}</Text></View>)}
 {loading&&<View style={styles.loading}><ActivityIndicator size="small" color="#4F46E5"/></View>}</ScrollView>
 <View style={styles.composer}><TextInput style={styles.input} placeholder="Ask about scholarships..." value={message} onChangeText={setMessage} onSubmitEditing={send}/><Pressable style={styles.send} onPress={send}><Send size={19} color="#fff"/></Pressable></View></View>
}
const styles=StyleSheet.create({page:{flex:1,backgroundColor:'#F7F8FC'},header:{height:108,paddingTop:48,paddingHorizontal:20,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:'#ECEEF4'},back:{width:40,height:40,borderRadius:20,backgroundColor:'#F4F5F8',alignItems:'center',justifyContent:'center',marginRight:10},title:{fontSize:17,fontWeight:'800',color:'#172033'},status:{fontSize:11,color:'#16803A',marginTop:2},messages:{flex:1,paddingHorizontal:16,paddingTop:16},bubble:{maxWidth:'82%',borderRadius:18,padding:14,marginBottom:10},assistantBubble:{backgroundColor:'#fff',borderBottomLeftRadius:4,alignSelf:'flex-start'},userBubble:{backgroundColor:'#4F46E5',borderBottomRightRadius:4,alignSelf:'flex-end'},message:{fontSize:14,color:'#172033',lineHeight:20},userMessage:{color:'#fff'},loading:{width:44,height:36,borderRadius:18,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},composer:{height:78,backgroundColor:'#fff',paddingHorizontal:12,paddingVertical:11,flexDirection:'row',alignItems:'center'},input:{flex:1,height:56,borderRadius:18,backgroundColor:'#F4F5F8',paddingHorizontal:16,fontSize:14},send:{width:56,height:56,borderRadius:28,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',marginLeft:8}});
