import { useEffect,useState } from 'react';
import { Alert,ActivityIndicator,Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { supabase } from '../../services/supabase';
import { useSession } from '../../hooks/useSession';

export default function Applications(){
 const [filter,setFilter]=useState('All');
 const [applications,setApplications]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);
 const {profile}=useSession();
 useEffect(()=>{void load()},[profile?.id]);
 async function load(){
  if(!supabase||!profile){setLoading(false);return;}
  const {data,error}=await supabase.from('applications').select('id,status,submitted_at,created_at,updated_at,scholarships(name,award_amount)').eq('student_id',profile.id).order('updated_at',{ascending:false});
  if(error){setLoading(false);return;}
  setApplications((data||[]).map((row:any)=>({
   id:row.id,
   name:row.scholarships?.name||'Scholarship',
   status:row.status,
   date:row.updated_at?new Date(row.updated_at).toLocaleDateString():row.created_at?new Date(row.created_at).toLocaleDateString():'Unknown',
   amount:row.scholarships?.award_amount!=null?`₹${Number(row.scholarships.award_amount).toLocaleString('en-IN')}`:'Amount not verified',
  })));
  setLoading(false);
 }
  async function submitApplication(application:any){
   const client=supabase;
   if(!client)return;
   Alert.alert('Submit application','After submission, the application snapshot will be preserved.',[
    {text:'Cancel',style:'cancel'},
    {text:'Submit',onPress:async()=>{
     setLoading(true);
     const snapshot={name:application.name,submitted_at:new Date().toISOString()};
     const {error}=await client.from('applications').update({
      status:'Submitted',submitted_at:new Date().toISOString(),submitted_snapshot:snapshot,updated_at:new Date().toISOString(),
     }).eq('id',application.id);
     if(error)Alert.alert('Submission failed',error.message);
     await load();
    }},
   ]);
  }
 const visible=filter==='All'?applications:applications.filter(a=>a.status===filter);
 if(loading)return <View style={styles.loading}><ActivityIndicator color="#4F46E5"/></View>;
 return <View style={styles.page}><Text style={styles.title}>Applications</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>{['All','Draft','Submitted','Under Review','Approved','Rejected'].map(f=><Pressable key={f} style={[styles.filter,filter===f&&styles.filterActive]} onPress={()=>setFilter(f)}><Text style={[styles.filterText,filter===f&&styles.filterTextActive]}>{f}</Text></Pressable>)}</ScrollView>
 <ScrollView contentContainerStyle={{paddingBottom:100}}>
   {visible.length ? visible.map((a,i) => (
     <View key={i} style={styles.card}>
       <View style={styles.cardTop}><Text style={styles.status}>{a.status}</Text><Text style={styles.amount}>{a.amount}</Text></View>
       <Text style={styles.name}>{a.name}</Text>
       <Text style={styles.date}>Updated {a.date}</Text>
       <View style={styles.timeline}>
         <View style={[styles.step,styles.stepDone]}/>
         <View style={[styles.line,i===2&&styles.lineDraft]}/>
         <View style={[styles.step,i<2&&styles.stepDone]}/>
         <View style={styles.line}/>
         <View style={styles.step}/>
       </View>
       {a.status==='Draft'?<Pressable style={styles.submitButton} onPress={()=>submitApplication(a)}><Text style={styles.submitText}>Submit application</Text></Pressable>:null}
     </View>
   )) : (
     <View style={styles.empty}><Text style={styles.emptyTitle}>No applications</Text><Text style={styles.emptyText}>Applications matching this status will appear here.</Text></View>
   )}
 </ScrollView></View>
}
const styles=StyleSheet.create({submitButton:{height:42,borderRadius:12,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',marginTop:10},submitText:{color:'#fff',fontWeight:'700'},loading:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F8FC'},page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},title:{fontSize:28,fontWeight:'800',color:'#172033',paddingTop:58,paddingBottom:16},filters:{maxHeight:58},filter:{height:38,borderRadius:19,paddingHorizontal:15,backgroundColor:'#ECEEF4',marginRight:8,justifyContent:'center'},filterActive:{backgroundColor:'#4F46E5'},filterText:{fontSize:13,fontWeight:'700',color:'#70798C'},filterTextActive:{color:'#fff'},card:{backgroundColor:'#fff',borderRadius:20,padding:16,marginBottom:12},cardTop:{flexDirection:'row',justifyContent:'space-between'},status:{height:26,borderRadius:13,paddingHorizontal:9,paddingTop:6,backgroundColor:'#EEF2FF',color:'#4F46E5',fontSize:11,fontWeight:'800'},amount:{fontSize:16,fontWeight:'800',color:'#172033'},name:{fontSize:17,fontWeight:'800',color:'#172033',marginTop:12},date:{fontSize:12,color:'#70798C',marginTop:4},timeline:{height:28,marginTop:16,flexDirection:'row',alignItems:'center'},step:{width:14,height:14,borderRadius:7,borderWidth:2,borderColor:'#D7DBE5',backgroundColor:'#fff'},stepDone:{borderColor:'#4F46E5',backgroundColor:'#4F46E5'},line:{height:2,width:52,backgroundColor:'#D7DBE5'},lineDraft:{backgroundColor:'#E8EAF0'},empty:{alignItems:'center',marginTop:80},emptyTitle:{fontSize:18,fontWeight:'800',color:'#172033'},emptyText:{fontSize:13,color:'#70798C',marginTop:6}});
