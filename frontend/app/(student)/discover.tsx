import { useEffect,useMemo,useState } from 'react';
import { Alert,ActivityIndicator,Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Search,SlidersHorizontal,Clock3,Sparkles } from 'lucide-react-native';
import { supabase } from '../../services/supabase';
import { useSession } from '../../hooks/useSession';
import type { Scholarship } from '../../constants/data';
import { checkEligibility } from '../../services/eligibility';
import { router } from 'expo-router';

export default function Discover(){
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('All');
 const [scholarships,setScholarships]=useState<Scholarship[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const {details,profile}=useSession();
 useEffect(()=>{
  void loadScholarships();
 },[]);
 async function loadScholarships(){
  setLoading(true);setError('');
  if(!supabase){setLoading(false);setError('Supabase is not configured.');return;}
  const {data,error:dbError}=await supabase.from('scholarships').select('*').eq('is_active',true).order('deadline',{ascending:true, nullsFirst:false});
  if(dbError){setLoading(false);setError(dbError.message);return;}
  setScholarships((data||[]).map((row:any)=>({
   id:row.id,name:row.name,provider:row.provider,category:row.category||'General',
   awardAmount:Number(row.award_amount||0),deadline:row.deadline||'Date not verified',
   minimumCgpa:Number(row.minimum_cgpa||0),maximumIncome:Number(row.maximum_family_income||0),
   description:row.description||'',requiredDocuments:row.required_documents||[],
   genderEligibility:row.gender_eligibility||'All genders',
  })));
  setLoading(false);
 }
 const profileForEligibility={cgpa:details?.cgpa,annualIncome:details?.annual_family_income,gender:details?.gender};
 const filtered=useMemo(()=>scholarships.filter(s=>(category==='All'||s.category===category)&&s.name.toLowerCase().includes(query.toLowerCase()) ),[query,category,scholarships]);
 async function createApplication(scholarship:Scholarship){
  if(!supabase||!profile)return Alert.alert('Sign in required','Your application could not be created.');
  const eligibility=checkEligibility(profileForEligibility,scholarship);
  if(!eligibility.eligible)return Alert.alert('Not eligible','Complete your profile or review the eligibility conditions before applying.');
  const {data,error}=await supabase.from('applications').upsert({
   student_id:profile.id,
   scholarship_id:scholarship.id,
   status:'Draft',
   updated_at:new Date().toISOString(),
  },{onConflict:'student_id,scholarship_id'}).select('id').maybeSingle();
  if(error)return Alert.alert('Could not create application',error.message);
  Alert.alert('Draft created','Your application is ready to review.',[
   {text:'Continue',onPress:()=>router.push('/(student)/applications')},
  ]);
 }
 if(loading)return <View style={styles.center}><ActivityIndicator color="#4F46E5"/></View>;
 if(error)return <View style={styles.center}><Text style={styles.error}>{error}</Text><Pressable style={styles.retry} onPress={loadScholarships}><Text style={styles.applyText}>Retry</Text></Pressable></View>;
 return <View style={styles.page}><View style={styles.header}><Text style={styles.title}>Discover</Text><Pressable style={styles.filter}><SlidersHorizontal size={20} color="#4F46E5"/></Pressable></View>
 <View style={styles.search}><Search size={19} color="#969DAA"/><TextInput style={styles.searchInput} placeholder="Search scholarships" value={query} onChangeText={setQuery}/></View>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>{['All','Merit','Engineering','Sports'].map(c=><Pressable key={c} style={[styles.category,c===category&&styles.categoryActive]} onPress={()=>setCategory(c)}><Text style={[styles.categoryText,c===category&&styles.categoryTextActive]}>{c}</Text></Pressable>)}</ScrollView>
 <ScrollView contentContainerStyle={{paddingBottom:110}}>{filtered.map((s,i)=>{
 const result=checkEligibility(profileForEligibility,s);
 return <View key={s.id} style={styles.card}><View style={styles.top}><View style={[styles.match,result.eligible?styles.matchGood:styles.matchBad]}><Sparkles size={14} color={result.eligible?'#16803A':'#DC2626'} /><Text style={[styles.matchText,{color:result.eligible?'#16803A':'#DC2626'}]}>{result.eligible?92-i*4:58}% match</Text></View><Text style={[styles.status,result.eligible?styles.eligible:styles.notEligible]}>{result.eligible?'Eligible':'Not eligible'}</Text></View><Text style={styles.cardTitle}>{s.name}</Text><Text style={styles.provider}>{s.provider}</Text><Text style={styles.description}>{s.description}</Text><View style={styles.footer}><View style={styles.deadline}><Clock3 size={14} color="#70798C"/><Text style={styles.deadlineText}>{s.deadline}</Text></View><Pressable style={styles.apply} onPress={()=>createApplication(s)}><Text style={styles.applyText}>{result.eligible?'Create draft':'View details'}</Text></Pressable></View></View>
 })}</ScrollView></View>
}
const styles=StyleSheet.create({center:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F8FC',padding:24},error:{color:'#DC2626',textAlign:'center',marginBottom:12},retry:{height:40,borderRadius:12,backgroundColor:'#EEF2FF',paddingHorizontal:16,justifyContent:'center'},page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},header:{paddingTop:58,paddingBottom:14,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},title:{fontSize:28,fontWeight:'800',color:'#172033'},filter:{width:44,height:44,borderRadius:14,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},search:{height:52,borderRadius:16,backgroundColor:'#fff',flexDirection:'row',alignItems:'center',paddingHorizontal:16},searchInput:{flex:1,height:'100%',paddingHorizontal:10,fontSize:15},categories:{maxHeight:58,marginVertical:10},category:{height:38,borderRadius:19,paddingHorizontal:16,backgroundColor:'#ECEEF4',marginRight:8,justifyContent:'center'},categoryActive:{backgroundColor:'#4F46E5'},categoryText:{color:'#70798C',fontWeight:'700'},categoryTextActive:{color:'#fff'},card:{backgroundColor:'#fff',borderRadius:20,padding:16,marginBottom:12},top:{flexDirection:'row',justifyContent:'space-between'},match:{height:28,borderRadius:14,paddingHorizontal:8,flexDirection:'row',alignItems:'center',gap:5},matchGood:{backgroundColor:'#DCFCE7'},matchBad:{backgroundColor:'#FEE2E2'},matchText:{fontSize:12,fontWeight:'800'},status:{fontSize:12,fontWeight:'800',marginTop:7},eligible:{color:'#16803A'},notEligible:{color:'#DC2626'},cardTitle:{fontSize:17,fontWeight:'800',color:'#172033',marginTop:12},provider:{fontSize:13,color:'#70798C',marginTop:3},description:{fontSize:13,color:'#5E6677',lineHeight:19,marginTop:10},footer:{marginTop:14,paddingTop:12,borderTopWidth:1,borderTopColor:'#F0F1F4',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},deadline:{flexDirection:'row',alignItems:'center',gap:5},deadlineText:{fontSize:12,color:'#70798C'},apply:{height:38,borderRadius:12,backgroundColor:'#EEF2FF',paddingHorizontal:12,justifyContent:'center'},applyText:{color:'#4F46E5',fontWeight:'700',fontSize:12}});
