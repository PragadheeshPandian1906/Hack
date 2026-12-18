import { useEffect,useState } from 'react';
import { Alert,Pressable,ScrollView,StyleSheet,Text,TextInput,View,ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';
import { useSession } from '../../hooks/useSession';

export default function Profile(){
 const {profile:sessionProfile,details,refreshProfile,signOut}=useSession();
 const [loading,setLoading]=useState(true);
 const [profile,setProfile]=useState({name:'',phone:'',institution:'',degree:'',cgpa:'',income:'',gender:''});
 const set=(key:string,value:string)=>setProfile(p=>({...p,[key]:value}));
 useEffect(()=>{
  setProfile({
   name:sessionProfile?.full_name || '',
   phone:sessionProfile?.phone || '',
   institution:details?.institution || '',
   degree:details?.degree || '',
   cgpa:details?.cgpa?.toString() || '',
   income:details?.annual_family_income?.toString() || '',
   gender:details?.gender || '',
  });
  setLoading(false);
 },[sessionProfile,details]);
 async function save(){
  if(!profile.name||!profile.institution||!profile.degree) return Alert.alert('Incomplete profile','Name, institution and degree are required.');
  if(!supabase||!sessionProfile) return Alert.alert('Not available','Sign in with a connected Supabase account.');
  setLoading(true);
  const profileUpdate=await supabase.from('profiles').update({
   full_name:profile.name.trim(),
   phone:profile.phone.trim()||null,
   updated_at:new Date().toISOString(),
  }).eq('id',sessionProfile.id);
  if(profileUpdate.error){setLoading(false);return Alert.alert('Could not save profile',profileUpdate.error.message);}
  const detailsUpdate=await supabase.from('student_details').upsert({
   student_id:sessionProfile.id,
   institution:profile.institution.trim(),
   degree:profile.degree.trim(),
   cgpa:profile.cgpa?Number(profile.cgpa):null,
   annual_family_income:profile.income?Number(profile.income):null,
   gender:profile.gender||null,
   updated_at:new Date().toISOString(),
  },{onConflict:'student_id'});
  setLoading(false);
  if(detailsUpdate.error)return Alert.alert('Could not save academic details',detailsUpdate.error.message);
  await refreshProfile();
  Alert.alert('Profile saved','Your student profile has been updated.');
 }
 async function logout(){
  await signOut();
  router.replace('/(auth)/login');
 }
 if(loading) return <View style={styles.loading}><ActivityIndicator color="#4F46E5"/></View>;
 return <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:110}}><Text style={styles.title}>Profile</Text><View style={styles.avatar}><Text style={styles.initial}>{profile.name?profile.name[0].toUpperCase():'S'}</Text></View>
 <Text style={styles.section}>Personal information</Text><TextInput style={styles.input} placeholder="Full name" value={profile.name} onChangeText={v=>set('name',v)}/><TextInput style={styles.input} placeholder="Phone number" keyboardType="phone-pad" value={profile.phone} onChangeText={v=>set('phone',v)}/>
 <Text style={styles.section}>Gender</Text><View style={styles.genderRow}>{['Female','Male','Transgender','Prefer not to say','Other'].map((gender)=><Pressable key={gender} style={[styles.genderOption,profile.gender===gender&&styles.genderActive]} onPress={()=>set('gender',gender)}><Text style={[styles.genderText,profile.gender===gender&&styles.genderTextActive]}>{gender}</Text></Pressable>)}</View>
 <Text style={styles.section}>Academic information</Text><TextInput style={styles.input} placeholder="Institution name" value={profile.institution} onChangeText={v=>set('institution',v)}/><TextInput style={styles.input} placeholder="Degree" value={profile.degree} onChangeText={v=>set('degree',v)}/><View style={styles.row}><TextInput style={[styles.input,styles.half]} placeholder="CGPA" keyboardType="decimal-pad" value={profile.cgpa} onChangeText={v=>set('cgpa',v)}/><TextInput style={[styles.input,styles.half]} placeholder="Annual income" keyboardType="number-pad" value={profile.income} onChangeText={v=>set('income',v)}/></View>
 <Pressable style={styles.save} onPress={save}><Text style={styles.saveText}>Save profile</Text></Pressable>
 <Pressable style={styles.logout} onPress={logout}><Text style={styles.logoutText}>Log out</Text></Pressable></ScrollView>
}
const styles=StyleSheet.create({loading:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F8FC'},page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},title:{fontSize:28,fontWeight:'800',color:'#172033',paddingTop:58,paddingBottom:12},avatar:{width:82,height:82,borderRadius:41,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:18},initial:{fontSize:34,fontWeight:'800',color:'#fff'},section:{fontSize:17,fontWeight:'800',color:'#172033',marginTop:12,marginBottom:10},genderRow:{flexDirection:'row',flexWrap:'wrap',gap:8},genderOption:{height:36,borderRadius:18,paddingHorizontal:12,backgroundColor:'#ECEEF4',justifyContent:'center'},genderActive:{backgroundColor:'#4F46E5'},genderText:{fontSize:12,fontWeight:'700',color:'#70798C'},genderTextActive:{color:'#fff'},input:{height:56,borderRadius:16,borderWidth:1,borderColor:'#E4E7EF',backgroundColor:'#fff',paddingHorizontal:16,marginBottom:10,fontSize:15},row:{flexDirection:'row',gap:10},half:{flex:1},save:{height:56,borderRadius:16,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',marginTop:8},saveText:{color:'#fff',fontSize:16,fontWeight:'700'},logout:{height:48,borderRadius:16,backgroundColor:'#FEE2E2',alignItems:'center',justifyContent:'center',marginTop:12},logoutText:{color:'#DC2626',fontSize:15,fontWeight:'700'}});
