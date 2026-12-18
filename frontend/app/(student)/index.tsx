import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEffect,useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, ChevronRight, Clock3, MessageCircle, Sparkles, Upload, UserRound } from 'lucide-react-native';
import { router } from 'expo-router';
import { useSession } from '../../hooks/useSession';
import { supabase } from '../../services/supabase';

export default function Dashboard(){
  const {profile,details}=useSession();
  const [loading,setLoading]=useState(true);
  const [recommendations,setRecommendations]=useState<any[]>([]);
  const [counts,setCounts]=useState({applications:0,pending:0,documents:0,saved:0});
  useEffect(()=>{void loadDashboard()},[profile?.id]);
  async function loadDashboard(){
   if(!supabase||!profile){setLoading(false);return;}
   const [applications,documents,saved]=await Promise.all([
    supabase.from('applications').select('status',{count:'exact'}).eq('student_id',profile.id),
    supabase.from('student_documents').select('id',{count:'exact',head:true}).eq('student_id',profile.id),
    supabase.from('saved_scholarships').select('id',{count:'exact',head:true}).eq('student_id',profile.id),
   ]);
   const applicationRows=applications.data||[];
   setCounts({
    applications:applications.count||0,
    pending:applicationRows.filter((row:any)=>['Submitted','Under Review','Documents Required'].includes(row.status)).length,
    documents:documents.count||0,
    saved:saved.count||0,
   });
   const session=await supabase.auth.getSession();
   const token=session.data.session?.access_token;
   if(token){
    try{
     const base=process.env.EXPO_PUBLIC_BACKEND_URL||'http://127.0.0.1:4000';
     const response=await fetch(`${base}/recommendations`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:'{}'});
     if(response.ok){
      const payload=await response.json();
      setRecommendations(payload.recommendations||[]);
     }
    }catch{}
   }
   setLoading(false);
  }
  const displayName=profile?.full_name?.trim() || 'Student';
  const profileFields=[profile?.full_name,profile?.phone,details?.institution,details?.degree,details?.cgpa,details?.annual_family_income];
  const completion=Math.round(profileFields.filter((value)=>value!==null&&value!==undefined&&String(value).trim()!=='').length/profileFields.length*100);
  return <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:110}}>
    <View style={styles.header}><View><Text style={styles.eyebrow}>STUDENT DASHBOARD</Text><Text style={styles.title}>Good morning, {displayName}</Text></View><Pressable style={styles.iconButton}><Bell size={20} color="#172033"/></Pressable></View>
    <LinearGradient colors={['#5B5BEF','#4338CA']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.hero}>
      <View style={{flex:1}}><Text style={styles.heroLabel}>PROFILE COMPLETION</Text><Text style={styles.heroValue}>{completion}%</Text><View style={styles.progressTrack}><View style={[styles.progress,{width:`${completion}%`}]}/></View></View>
      <Pressable style={styles.heroButton} onPress={()=>router.push('/(student)/profile')}><Text style={styles.heroButtonText}>Complete profile</Text><ChevronRight size={16} color="#4F46E5"/></Pressable>
    </LinearGradient>
    <View style={styles.stats}>
      <View style={styles.stat}><Text style={styles.statValue}>{recommendations.length}</Text><Text style={styles.statLabel}>Recommended</Text></View>
      <View style={styles.divider}/>
      <View style={styles.stat}><Text style={styles.statValue}>{counts.applications}</Text><Text style={styles.statLabel}>Applications</Text></View>
      <View style={styles.divider}/>
      <View style={styles.stat}><Text style={styles.statValue}>{counts.documents}</Text><Text style={styles.statLabel}>Documents</Text></View>
    </View>
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Top matches</Text><Pressable onPress={()=>router.push('/(student)/discover')}><Text style={styles.viewAll}>View all</Text></Pressable></View>
    {loading?<View style={styles.loadingCard}><ActivityIndicator color="#4F46E5"/></View>:recommendations.slice(0,3).map((item,index)=><Pressable key={item.id} style={styles.card} onPress={()=>router.push('/(student)/discover')}>
      <View style={[styles.match,{backgroundColor:index?'#DCFCE7':'#EEF2FF'}]}><Sparkles size={15} color={index?'#16803A':'#4F46E5'} /><Text style={[styles.matchText,{color:index?'#16803A':'#4F46E5'}]}>{item.match_score}% match</Text></View>
      <Text style={styles.cardTitle}>{item.name}</Text><Text style={styles.provider}>Explainable profile relevance score</Text>
      <View style={styles.cardFooter}><View style={styles.deadline}><Clock3 size={14} color="#70798C"/><Text style={styles.deadlineText}>Academic {item.factors.academic_relevance}% · Financial {item.factors.financial_relevance}%</Text></View></View>
    </Pressable>)}
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Quick actions</Text></View>
    <View style={styles.actions}>
      <Pressable style={styles.action} onPress={()=>router.push('/(student)/documents')}><View style={styles.actionIcon}><Upload size={20} color="#4F46E5"/></View><Text style={styles.actionText}>Upload document</Text></Pressable>
      <Pressable style={styles.action} onPress={()=>router.push('/(student)/profile')}><View style={[styles.actionIcon,{backgroundColor:'#FFF7ED'}]}><UserRound size={20} color="#EA580C"/></View><Text style={styles.actionText}>Update profile</Text></Pressable>
    </View>
    <Pressable style={styles.chatButton} onPress={()=>router.push('/(student)/chatbot')}>
      <MessageCircle size={24} color="#fff"/>
    </Pressable>
  </ScrollView>
}
const styles=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},
 header:{paddingTop:58,paddingBottom:20,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},eyebrow:{fontSize:11,fontWeight:'700',color:'#969DAA',letterSpacing:1.1},title:{fontSize:25,fontWeight:'800',color:'#172033',marginTop:4},iconButton:{width:44,height:44,borderRadius:22,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},
 hero:{minHeight:150,borderRadius:24,padding:20,flexDirection:'row',alignItems:'flex-end'},heroLabel:{color:'#D7D8FF',fontSize:11,fontWeight:'700',letterSpacing:.8},heroValue:{color:'#fff',fontSize:38,fontWeight:'800',marginTop:4},progressTrack:{height:7,borderRadius:4,backgroundColor:'#7777F0',width:150,marginTop:8},progress:{height:7,width:'72%',borderRadius:4,backgroundColor:'#fff'},heroButton:{height:44,borderRadius:14,backgroundColor:'#fff',paddingHorizontal:12,alignItems:'center',justifyContent:'center',flexDirection:'row'},
 heroButtonText:{color:'#4F46E5',fontWeight:'700',marginRight:2},
 stats:{height:82,backgroundColor:'#fff',borderRadius:20,marginTop:14,flexDirection:'row',alignItems:'center'},stat:{flex:1,alignItems:'center'},statValue:{fontSize:20,fontWeight:'800',color:'#172033'},statLabel:{fontSize:12,color:'#70798C',marginTop:4},divider:{width:1,height:38,backgroundColor:'#EAECEF'},
 sectionHeader:{marginTop:24,marginBottom:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},sectionTitle:{fontSize:18,fontWeight:'800',color:'#172033'},viewAll:{color:'#4F46E5',fontWeight:'700'},
 card:{backgroundColor:'#fff',borderRadius:20,padding:16,marginBottom:12},match:{alignSelf:'flex-start',height:28,borderRadius:14,paddingHorizontal:8,flexDirection:'row',alignItems:'center',gap:5},matchText:{fontSize:12,fontWeight:'800'},cardTitle:{fontSize:17,fontWeight:'800',color:'#172033',marginTop:12},provider:{fontSize:13,color:'#70798C',marginTop:3},cardFooter:{marginTop:14,paddingTop:12,borderTopWidth:1,borderTopColor:'#F0F1F4',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},deadline:{flexDirection:'row',alignItems:'center',gap:5},deadlineText:{fontSize:12,color:'#70798C'},amount:{fontSize:16,fontWeight:'800',color:'#172033'},
 actions:{flexDirection:'row',gap:12},action:{flex:1,height:82,backgroundColor:'#fff',borderRadius:18,padding:12,flexDirection:'row',alignItems:'center'},actionIcon:{width:42,height:42,borderRadius:14,backgroundColor:'#EEF2FF',alignItems:'center',justifyContent:'center',marginRight:8},actionText:{flex:1,fontSize:13,fontWeight:'700',color:'#172033'},
 loadingCard:{height:80,alignItems:'center',justifyContent:'center'},chatButton:{position:'absolute',right:20,bottom:20,width:56,height:56,borderRadius:28,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',shadowColor:'#4338CA',shadowOpacity:.25,shadowRadius:12,elevation:8}
});
