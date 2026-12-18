import { useState } from 'react';
import { Alert,Pressable,ScrollView,StyleSheet,Text,View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Upload,FileText,CheckCircle2 } from 'lucide-react-native';

export default function Documents(){
 const [docs,setDocs]=useState<{name:string,type:string,status:string}[]>([
  {name:'Income Certificate',type:'PDF',status:'Verified'},
  {name:'Academic Marksheet',type:'PDF',status:'Verified'},
 ]);
 async function pick(){
  const result=await DocumentPicker.getDocumentAsync({type:['application/pdf','image/jpeg','image/png'],copyToCacheDirectory:true});
  if(result.canceled) return;
  const file=result.assets[0];
  setDocs(v=>[{name:file.name,type:file.mimeType?.includes('pdf')?'PDF':'Image',status:'Uploaded'},...v]);
  Alert.alert('Document uploaded',`${file.name} is ready for review.`);
 }
 return <View style={styles.page}><View style={styles.header}><Text style={styles.title}>Documents</Text><Pressable style={styles.upload} onPress={pick}><Upload size={18} color="#fff"/><Text style={styles.uploadText}>Upload</Text></Pressable></View><ScrollView contentContainerStyle={{paddingBottom:100}}>{docs.map((d,i)=><View key={i} style={styles.card}><View style={styles.fileIcon}><FileText size={22} color="#4F46E5"/></View><View style={{flex:1}}><Text style={styles.name}>{d.name}</Text><Text style={styles.meta}>{d.type} document</Text></View><View style={[styles.status,d.status==='Verified'&&styles.verified]}><CheckCircle2 size={13} color={d.status==='Verified'?'#16803A':'#4F46E5'} /><Text style={[styles.statusText,{color:d.status==='Verified'?'#16803A':'#4F46E5'}]}>{d.status}</Text></View></View>)}</ScrollView></View>
}
const styles=StyleSheet.create({page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},header:{paddingTop:58,paddingBottom:20,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},title:{fontSize:28,fontWeight:'800',color:'#172033'},upload:{height:44,borderRadius:14,backgroundColor:'#4F46E5',paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:7},uploadText:{color:'#fff',fontWeight:'700'},card:{height:78,backgroundColor:'#fff',borderRadius:18,padding:12,marginBottom:10,flexDirection:'row',alignItems:'center'},fileIcon:{width:48,height:48,borderRadius:14,backgroundColor:'#EEF2FF',alignItems:'center',justifyContent:'center',marginRight:12},name:{fontSize:15,fontWeight:'800',color:'#172033'},meta:{fontSize:12,color:'#70798C',marginTop:4},status:{height:28,borderRadius:14,backgroundColor:'#EEF2FF',paddingHorizontal:8,flexDirection:'row',alignItems:'center',gap:4},verified:{backgroundColor:'#DCFCE7'},statusText:{fontSize:10,fontWeight:'800'}});
