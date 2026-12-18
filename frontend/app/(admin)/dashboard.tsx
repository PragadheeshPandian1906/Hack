import { useEffect,useState } from 'react';
import { ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,View } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

export default function AdminDashboard(){
 const [stats,setStats]=useState([['Students','0'],['Scholarships','0'],['Applications','0'],['Pending','0']]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{void loadStats()},[]);
 async function loadStats(){
  if(!supabase){setLoading(false);return;}
  const [profiles,scholarships,applications]=await Promise.all([
   supabase.from('profiles').select('id',{count:'exact',head:true}),
   supabase.from('scholarships').select('id',{count:'exact',head:true}),
   supabase.from('applications').select('status',{count:'exact'}),
  ]);
  const rows=applications.data||[];
  setStats([
   ['Students',String(profiles.count||0)],['Scholarships',String(scholarships.count||0)],
   ['Applications',String(applications.count||0)],
   ['Pending',String(rows.filter((row:any)=>['Submitted','Under Review','Documents Required'].includes(row.status)).length)],
  ]);
  setLoading(false);
 }
 if(loading)return <View style={styles.loading}><ActivityIndicator color="#4F46E5"/></View>;
 return <ScrollView style={styles.page}><View style={styles.header}><Text style={styles.title}>Admin dashboard</Text><Pressable style={styles.manage} onPress={()=>router.push('/(admin)/scholarships')}><Text style={styles.manageText}>Manage</Text></Pressable></View><View style={styles.grid}>{stats.map(([label,value])=><View key={label} style={styles.card}><Text style={styles.value}>{value}</Text><Text style={styles.label}>{label}</Text></View>)}</View><Text style={styles.section}>Quick actions</Text><Pressable style={styles.action} onPress={()=>router.push('/(admin)/scholarships')}><View style={{flex:1}}><Text style={styles.name}>Scholarship management</Text><Text style={styles.meta}>Add, edit, deactivate or delete scholarships</Text></View><Text style={styles.status}>Open</Text></Pressable><Pressable style={styles.action} onPress={()=>router.push('/(admin)/applications')}><View style={{flex:1}}><Text style={styles.name}>Application review</Text><Text style={styles.meta}>Approve or reject submitted applications</Text></View><Text style={styles.status}>Review</Text></Pressable></ScrollView>
}
const styles=StyleSheet.create({loading:{flex:1,alignItems:'center',justifyContent:'center'},page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},header:{paddingTop:58,paddingBottom:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},title:{fontSize:28,fontWeight:'800',color:'#172033'},manage:{height:42,borderRadius:14,backgroundColor:'#172033',paddingHorizontal:14,justifyContent:'center'},manageText:{color:'#fff',fontWeight:'700'},grid:{flexDirection:'row',flexWrap:'wrap',gap:12},card:{width:'48%',height:108,borderRadius:20,backgroundColor:'#fff',padding:16,justifyContent:'center'},value:{fontSize:26,fontWeight:'800',color:'#4F46E5'},label:{fontSize:13,color:'#70798C',marginTop:5},section:{fontSize:18,fontWeight:'800',color:'#172033',marginTop:24,marginBottom:10},action:{height:76,borderRadius:18,backgroundColor:'#fff',padding:14,flexDirection:'row',alignItems:'center',marginBottom:8},name:{fontSize:14,fontWeight:'800',color:'#172033'},meta:{fontSize:12,color:'#70798C',marginTop:3},status:{height:32,borderRadius:16,paddingHorizontal:11,paddingTop:8,backgroundColor:'#EEF2FF',color:'#4F46E5',fontSize:11,fontWeight:'800'}});
