import { useEffect,useState } from 'react';
import { Alert,ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,View } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

export default function AdminApplications(){
 const [rows,setRows]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{void load()},[]);
 async function load(){
  if(!supabase){setLoading(false);return;}
  const {data,error}=await supabase
   .from('applications')
   .select('id,status,submitted_at,admin_comments,rejection_reason,student_id,scholarships(name),profiles(full_name,email)')
   .order('updated_at',{ascending:false});
  if(error)Alert.alert('Could not load applications',error.message);
  setRows(data||[]);setLoading(false);
 }
 async function updateStatus(row:any,status:string){
  if(!supabase)return;
  const rejection=status==='Rejected'?await requestReason():null;
  if(status==='Rejected'&&rejection===null)return;
  const {error}=await supabase.from('applications').update({
   status,
   rejection_reason:status==='Rejected'?rejection:null,
   admin_comments:status==='Approved'?'Application approved.':status==='Documents Required'?'Additional documents are required.':'',
   updated_at:new Date().toISOString(),
  }).eq('id',row.id);
  if(error)return Alert.alert('Update failed',error.message);
  await load();
 }
 function requestReason():Promise<string|null>{
  return new Promise((resolve)=>{
   Alert.prompt
    ? Alert.prompt('Rejection reason','Enter a reason for the applicant.',[
       {text:'Cancel',style:'cancel',onPress:()=>resolve(null)},
       {text:'Reject',style:'destructive',onPress:(value)=>resolve(value?.trim()||'No reason provided')},
      ],'plain-text')
    : resolve('No reason provided');
  });
 }
 if(loading)return <View style={styles.loading}><ActivityIndicator color="#4F46E5"/></View>;
 return <View style={styles.page}><View style={styles.header}><Pressable style={styles.back} onPress={()=>router.back()}><ArrowLeft size={20} color="#172033"/></Pressable><Text style={styles.title}>Applications</Text></View>
 <ScrollView contentContainerStyle={{paddingBottom:40}}>{rows.map(row=><View key={row.id} style={styles.card}>
  <Text style={styles.status}>{row.status}</Text>
  <Text style={styles.name}>{row.profiles?.full_name||'Student profile unavailable'}</Text>
  <Text style={styles.meta}>{row.profiles?.email||''}</Text>
  <Text style={styles.scholarship}>{row.scholarships?.name||'Scholarship unavailable'}</Text>
  <View style={styles.actions}>
   <Pressable style={styles.action} onPress={()=>updateStatus(row,'Documents Required')}><Text style={styles.actionText}>Request docs</Text></Pressable>
   <Pressable style={styles.approve} onPress={()=>updateStatus(row,'Approved')}><Text style={styles.approveText}>Approve</Text></Pressable>
   <Pressable style={styles.reject} onPress={()=>updateStatus(row,'Rejected')}><Text style={styles.rejectText}>Reject</Text></Pressable>
  </View>
 </View>)}</ScrollView></View>
}
const styles=StyleSheet.create({loading:{flex:1,alignItems:'center',justifyContent:'center'},page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},header:{paddingTop:58,paddingBottom:16,flexDirection:'row',alignItems:'center',gap:12},back:{width:42,height:42,borderRadius:21,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},title:{fontSize:24,fontWeight:'800',color:'#172033'},card:{backgroundColor:'#fff',borderRadius:18,padding:14,marginBottom:10},status:{alignSelf:'flex-start',height:24,borderRadius:12,paddingHorizontal:8,paddingTop:5,backgroundColor:'#EEF2FF',color:'#4F46E5',fontSize:10,fontWeight:'800'},name:{fontSize:16,fontWeight:'800',color:'#172033',marginTop:8},meta:{fontSize:12,color:'#70798C',marginTop:2},scholarship:{fontSize:14,fontWeight:'700',color:'#4F46E5',marginTop:10},actions:{flexDirection:'row',gap:7,marginTop:12},action:{flex:1,height:38,borderRadius:10,backgroundColor:'#FFF7ED',alignItems:'center',justifyContent:'center'},actionText:{fontSize:11,fontWeight:'700',color:'#EA580C'},approve:{flex:1,height:38,borderRadius:10,backgroundColor:'#DCFCE7',alignItems:'center',justifyContent:'center'},approveText:{fontSize:11,fontWeight:'700',color:'#16803A'},reject:{flex:1,height:38,borderRadius:10,backgroundColor:'#FEE2E2',alignItems:'center',justifyContent:'center'},rejectText:{fontSize:11,fontWeight:'700',color:'#DC2626'}});
