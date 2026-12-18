import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Bell, ChevronRight, Clock3, MessageCircle, Sparkles, Upload, UserRound } from 'lucide-react-native';
import { router } from 'expo-router';
import { mockScholarships } from '../../constants/data';

export default function Dashboard(){
  return <ScrollView style={styles.page} contentContainerStyle={{paddingBottom:110}}>
    <View style={styles.header}><View><Text style={styles.eyebrow}>MONDAY, DEC 18</Text><Text style={styles.title}>Good morning, Arjun</Text></View><Pressable style={styles.iconButton}><Bell size={20} color="#172033"/></Pressable></View>
    <LinearGradient colors={['#5B5BEF','#4338CA']} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.hero}>
      <View style={{flex:1}}><Text style={styles.heroLabel}>PROFILE COMPLETION</Text><Text style={styles.heroValue}>72%</Text><View style={styles.progressTrack}><View style={styles.progress}/></View></View>
      <Pressable style={styles.heroButton} onPress={()=>router.push('/(student)/profile')}><Text style={styles.heroButtonText}>Complete profile</Text><ChevronRight size={16} color="#4F46E5"/></Pressable>
    </LinearGradient>
    <View style={styles.stats}>
      <View style={styles.stat}><Text style={styles.statValue}>12</Text><Text style={styles.statLabel}>Recommended</Text></View>
      <View style={styles.divider}/>
      <View style={styles.stat}><Text style={styles.statValue}>3</Text><Text style={styles.statLabel}>Applications</Text></View>
      <View style={styles.divider}/>
      <View style={styles.stat}><Text style={styles.statValue}>5</Text><Text style={styles.statLabel}>Documents</Text></View>
    </View>
    <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Top matches</Text><Pressable onPress={()=>router.push('/(student)/discover')}><Text style={styles.viewAll}>View all</Text></Pressable></View>
    {mockScholarships.slice(0,2).map((item,index)=><Pressable key={item.id} style={styles.card} onPress={()=>router.push('/(student)/discover')}>
      <View style={[styles.match,{backgroundColor:index?'#DCFCE7':'#EEF2FF'}]}><Sparkles size={15} color={index?'#16803A':'#4F46E5'} /><Text style={[styles.matchText,{color:index?'#16803A':'#4F46E5'}]}>{92-index*4}% match</Text></View>
      <Text style={styles.cardTitle}>{item.name}</Text><Text style={styles.provider}>{item.provider}</Text>
      <View style={styles.cardFooter}><View style={styles.deadline}><Clock3 size={14} color="#70798C"/><Text style={styles.deadlineText}>{item.deadline}</Text></View><Text style={styles.amount}>₹{item.awardAmount.toLocaleString('en-IN')}</Text></View>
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
 chatButton:{position:'absolute',right:20,bottom:20,width:56,height:56,borderRadius:28,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center',shadowColor:'#4338CA',shadowOpacity:.25,shadowRadius:12,elevation:8}
});
