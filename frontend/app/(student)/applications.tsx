import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function Applications(){
 const [filter,setFilter]=useState('All');
 const applications=[
  {name:'National Merit Scholarship',status:'Under Review',date:'Dec 12, 2026',amount:'₹50,000'},
  {name:'Women in Engineering Grant',status:'Submitted',date:'Dec 08, 2026',amount:'₹75,000'},
  {name:'State Sports Excellence Award',status:'Draft',date:'Dec 03, 2026',amount:'₹40,000'},
 ];
 const visible=filter==='All'?applications:applications.filter(a=>a.status===filter);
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
     </View>
   )) : (
     <View style={styles.empty}><Text style={styles.emptyTitle}>No applications</Text><Text style={styles.emptyText}>Applications matching this status will appear here.</Text></View>
   )}
 </ScrollView></View>
}
const styles=StyleSheet.create({page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},title:{fontSize:28,fontWeight:'800',color:'#172033',paddingTop:58,paddingBottom:16},filters:{maxHeight:58},filter:{height:38,borderRadius:19,paddingHorizontal:15,backgroundColor:'#ECEEF4',marginRight:8,justifyContent:'center'},filterActive:{backgroundColor:'#4F46E5'},filterText:{fontSize:13,fontWeight:'700',color:'#70798C'},filterTextActive:{color:'#fff'},card:{backgroundColor:'#fff',borderRadius:20,padding:16,marginBottom:12},cardTop:{flexDirection:'row',justifyContent:'space-between'},status:{height:26,borderRadius:13,paddingHorizontal:9,paddingTop:6,backgroundColor:'#EEF2FF',color:'#4F46E5',fontSize:11,fontWeight:'800'},amount:{fontSize:16,fontWeight:'800',color:'#172033'},name:{fontSize:17,fontWeight:'800',color:'#172033',marginTop:12},date:{fontSize:12,color:'#70798C',marginTop:4},timeline:{height:28,marginTop:16,flexDirection:'row',alignItems:'center'},step:{width:14,height:14,borderRadius:7,borderWidth:2,borderColor:'#D7DBE5',backgroundColor:'#fff'},stepDone:{borderColor:'#4F46E5',backgroundColor:'#4F46E5'},line:{height:2,width:52,backgroundColor:'#D7DBE5'},lineDraft:{backgroundColor:'#E8EAF0'},empty:{alignItems:'center',marginTop:80},emptyTitle:{fontSize:18,fontWeight:'800',color:'#172033'},emptyText:{fontSize:13,color:'#70798C',marginTop:6}});
