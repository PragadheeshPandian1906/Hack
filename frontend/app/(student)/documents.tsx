import { useEffect,useState } from 'react';
import { Alert,ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as Linking from 'expo-linking';
import { Upload,FileText,CheckCircle2,Trash2 } from 'lucide-react-native';
import { supabase } from '../../services/supabase';
import { useSession } from '../../hooks/useSession';

export default function Documents(){
 const [docs,setDocs]=useState<any[]>([]);
 const [loading,setLoading]=useState(true);
 const {profile}=useSession();
 useEffect(()=>{void load()},[profile?.id]);
 async function load(){
  if(!supabase||!profile){setLoading(false);return;}
  const {data,error}=await supabase.from('student_documents').select('*').eq('student_id',profile.id).order('uploaded_at',{ascending:false});
  if(error){setLoading(false);Alert.alert('Could not load documents',error.message);return;}
  setDocs(data||[]);setLoading(false);
 }
 async function pick(){
  const result=await DocumentPicker.getDocumentAsync({type:['application/pdf','image/jpeg','image/png'],copyToCacheDirectory:true});
  if(result.canceled) return;
  const file=result.assets[0];
  if(!supabase||!profile)return Alert.alert('Sign in required','Your document could not be uploaded.');
  setLoading(true);
  try{
   const response=await fetch(file.uri);
   const bytes=await response.arrayBuffer();
   const safeName=file.name.replace(/[^a-zA-Z0-9_.-]/g,'_');
   const storagePath=`${profile.id}/${Date.now()}-${safeName}`;
   const upload=await supabase.storage.from('student-documents').upload(storagePath,bytes,{
    contentType:file.mimeType||'application/octet-stream',upsert:false,
   });
   if(upload.error)throw upload.error;
   const metadata=await supabase.from('student_documents').insert({
    student_id:profile.id,
    document_type:'Other supporting document',
    file_name:file.name,
    storage_path:storagePath,
    verification_status:'Pending',
   });
   if(metadata.error)throw metadata.error;
   await load();
   Alert.alert('Document uploaded',`${file.name} is ready for review.`);
  }catch(error:any){
   setLoading(false);
   Alert.alert('Upload failed',error?.message||'The document could not be uploaded.');
  }
 }
 async function preview(document:any){
  if(!supabase)return;
  const signed=await supabase.storage.from('student-documents').createSignedUrl(document.storage_path,300);
  if(signed.error)return Alert.alert('Could not preview',signed.error.message);
  await Linking.openURL(signed.data.signedUrl);
 }
 async function remove(document:any){
  const client=supabase;
  if(!client)return;
  Alert.alert('Delete document','Remove this document from your account?',[
   {text:'Cancel',style:'cancel'},
   {text:'Delete',style:'destructive',onPress:async()=>{
    setLoading(true);
    await client.storage.from('student-documents').remove([document.storage_path]);
    const result=await client.from('student_documents').delete().eq('id',document.id);
    if(result.error)Alert.alert('Could not delete',result.error.message);
    await load();
   }},
  ]);
 }
 if(loading)return <View style={styles.loading}><ActivityIndicator color="#4F46E5"/></View>;
 return <View style={styles.page}><View style={styles.header}><Text style={styles.title}>Documents</Text><Pressable style={styles.upload} onPress={pick}><Upload size={18} color="#fff"/><Text style={styles.uploadText}>Upload</Text></Pressable></View><ScrollView contentContainerStyle={{paddingBottom:100}}>{docs.length===0?<View style={styles.empty}><Text style={styles.emptyTitle}>No documents uploaded</Text><Text style={styles.emptyText}>Upload PDF, JPG or PNG supporting documents.</Text></View>:docs.map((d)=>(
  <Pressable key={d.id} style={styles.card} onPress={()=>preview(d)}>
   <View style={styles.fileIcon}><FileText size={22} color="#4F46E5"/></View>
   <View style={{flex:1}}><Text style={styles.name}>{d.file_name}</Text><Text style={styles.meta}>{d.document_type}</Text></View>
   <View style={[styles.status,d.verification_status==='Verified'&&styles.verified]}><CheckCircle2 size={13} color={d.verification_status==='Verified'?'#16803A':'#4F46E5'} /><Text style={[styles.statusText,{color:d.verification_status==='Verified'?'#16803A':'#4F46E5'}]}>{d.verification_status}</Text></View>
   <Pressable style={styles.trash} onPress={()=>remove(d)}><Trash2 size={17} color="#DC2626"/></Pressable>
  </Pressable>
 ))}</ScrollView></View>
}
const styles=StyleSheet.create({loading:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F8FC'},empty:{alignItems:'center',marginTop:80},emptyTitle:{fontSize:18,fontWeight:'800',color:'#172033'},emptyText:{fontSize:13,color:'#70798C',marginTop:6,textAlign:'center'},page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},header:{paddingTop:58,paddingBottom:20,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},title:{fontSize:28,fontWeight:'800',color:'#172033'},upload:{height:44,borderRadius:14,backgroundColor:'#4F46E5',paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:7},uploadText:{color:'#fff',fontWeight:'700'},card:{height:78,backgroundColor:'#fff',borderRadius:18,padding:12,marginBottom:10,flexDirection:'row',alignItems:'center'},fileIcon:{width:48,height:48,borderRadius:14,backgroundColor:'#EEF2FF',alignItems:'center',justifyContent:'center',marginRight:12},name:{fontSize:15,fontWeight:'800',color:'#172033'},meta:{fontSize:12,color:'#70798C',marginTop:4},status:{height:28,borderRadius:14,backgroundColor:'#EEF2FF',paddingHorizontal:8,flexDirection:'row',alignItems:'center',gap:4},verified:{backgroundColor:'#DCFCE7'},statusText:{fontSize:10,fontWeight:'800'},trash:{width:36,height:36,borderRadius:18,alignItems:'center',justifyContent:'center',marginLeft:6}});
