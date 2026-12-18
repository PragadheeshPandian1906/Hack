import { useState } from 'react';
import { Alert,Pressable,ScrollView,StyleSheet,Text,TextInput,View } from 'react-native';

export default function Profile(){
 const [profile,setProfile]=useState({name:'',phone:'',institution:'',degree:'',cgpa:'',income:''});
 const set=(key:string,value:string)=>setProfile(p=>({...p,[key]:value}));
 function save(){
  if(!profile.name||!profile.institution||!profile.degree) return Alert.alert('Incomplete profile','Name, institution and degree are required.');
  Alert.alert('Profile saved','Your student profile has been updated.');
 }
 return <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:110}}><Text style={styles.title}>Profile</Text><View style={styles.avatar}><Text style={styles.initial}>{profile.name?profile.name[0].toUpperCase():'S'}</Text></View>
 <Text style={styles.section}>Personal information</Text><TextInput style={styles.input} placeholder="Full name" value={profile.name} onChangeText={v=>set('name',v)}/><TextInput style={styles.input} placeholder="Phone number" keyboardType="phone-pad" value={profile.phone} onChangeText={v=>set('phone',v)}/>
 <Text style={styles.section}>Academic information</Text><TextInput style={styles.input} placeholder="Institution name" value={profile.institution} onChangeText={v=>set('institution',v)}/><TextInput style={styles.input} placeholder="Degree" value={profile.degree} onChangeText={v=>set('degree',v)}/><View style={styles.row}><TextInput style={[styles.input,styles.half]} placeholder="CGPA" keyboardType="decimal-pad" value={profile.cgpa} onChangeText={v=>set('cgpa',v)}/><TextInput style={[styles.input,styles.half]} placeholder="Annual income" keyboardType="number-pad" value={profile.income} onChangeText={v=>set('income',v)}/></View>
 <Pressable style={styles.save} onPress={save}><Text style={styles.saveText}>Save profile</Text></Pressable></ScrollView>
}
const styles=StyleSheet.create({page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},title:{fontSize:28,fontWeight:'800',color:'#172033',paddingTop:58,paddingBottom:12},avatar:{width:82,height:82,borderRadius:41,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:18},initial:{fontSize:34,fontWeight:'800',color:'#fff'},section:{fontSize:17,fontWeight:'800',color:'#172033',marginTop:12,marginBottom:10},input:{height:56,borderRadius:16,borderWidth:1,borderColor:'#E4E7EF',backgroundColor:'#fff',paddingHorizontal:16,marginBottom:10,fontSize:15},row:{flexDirection:'row',gap:10},half:{flex:1},save:{height:56,borderRadius:16,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',marginTop:8},saveText:{color:'#fff',fontSize:16,fontWeight:'700'}});
