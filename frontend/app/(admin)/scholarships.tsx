import { useEffect,useState } from 'react';
import { Alert,ActivityIndicator,Pressable,ScrollView,StyleSheet,Text,TextInput,View } from 'react-native';
import { ArrowLeft,Plus } from 'lucide-react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';

type Row = {
 id:string; name:string; provider:string; description:string; category:string|null;
 award_amount:number|null; minimum_cgpa:number|null; maximum_family_income:number|null;
 deadline:string|null; is_active:boolean; gender_eligibility:string;
 official_source_url:string|null; required_documents:any;
};

const emptyForm={
 name:'',provider:'',description:'',category:'',award_amount:'',
 minimum_cgpa:'',maximum_family_income:'',deadline:'',gender_eligibility:'All genders',
 official_source_url:'',required_documents:'',
};

export default function ScholarshipManagement(){
 const [rows,setRows]=useState<Row[]>([]);
 const [loading,setLoading]=useState(true);
 const [search,setSearch]=useState('');
 const [editing,setEditing]=useState<string|null>(null);
 const [form,setForm]=useState(emptyForm);

 useEffect(()=>{void load()},[]);
 async function load(){
  setLoading(true);
  if(!supabase){setLoading(false);return;}
  const {data,error}=await supabase.from('scholarships').select('*').order('name');
  if(error)Alert.alert('Could not load scholarships',error.message);
  setRows(data||[]);
  setLoading(false);
 }
 function openAdd(){setEditing(null);setForm(emptyForm);}
 function openEdit(row:Row){
  setEditing(row.id);
  setForm({
   name:row.name,provider:row.provider,description:row.description,category:row.category||'',
   award_amount:row.award_amount?.toString()||'',minimum_cgpa:row.minimum_cgpa?.toString()||'',
   maximum_family_income:row.maximum_family_income?.toString()||'',deadline:row.deadline||'',
   gender_eligibility:row.gender_eligibility||'All genders',
   official_source_url:row.official_source_url||'',
   required_documents:Array.isArray(row.required_documents)?row.required_documents.join(', '):'',
  });
 }
 async function save(){
  if(!form.name.trim()||!form.provider.trim()||!form.description.trim())return Alert.alert('Required','Name, provider and description are required.');
  if(!supabase)return;
  const payload={
   name:form.name.trim(),provider:form.provider.trim(),description:form.description.trim(),
   category:form.category.trim()||null,
   award_amount:form.award_amount?Number(form.award_amount):null,
   minimum_cgpa:form.minimum_cgpa?Number(form.minimum_cgpa):null,
   maximum_family_income:form.maximum_family_income?Number(form.maximum_family_income):null,
   deadline:form.deadline||null,
   gender_eligibility:form.gender_eligibility,
   official_source_url:form.official_source_url.trim()||null,
   official_application_url:form.official_source_url.trim()||null,
   required_documents:form.required_documents.split(',').map(v=>v.trim()).filter(Boolean),
   seed_record:false,
  };
  const result=editing
   ? await supabase.from('scholarships').update(payload).eq('id',editing)
   : await supabase.from('scholarships').insert(payload);
  if(result.error)return Alert.alert('Could not save scholarship',result.error.message);
  Alert.alert('Saved','Scholarship changes are live.');
  setEditing(null);setForm(emptyForm);await load();
 }
 async function toggle(row:Row){
  if(!supabase)return;
  const {error}=await supabase.from('scholarships').update({is_active:!row.is_active}).eq('id',row.id);
  if(error)return Alert.alert('Update failed',error.message);
  await load();
 }
 async function remove(row:Row){
  const client=supabase;
  if(!client)return;
  Alert.alert('Delete scholarship','Delete this scholarship if it has no application dependencies.',[
   {text:'Cancel',style:'cancel'},
   {text:'Delete',style:'destructive',onPress:async()=>{
    const {error}=await client.from('scholarships').delete().eq('id',row.id);
    if(error)return Alert.alert('Could not delete',error.message);
    await load();
   }},
  ]);
 }
 const visible=rows.filter(row=>row.name.toLowerCase().includes(search.toLowerCase())||row.provider.toLowerCase().includes(search.toLowerCase()));
 if(loading)return <View style={styles.center}><ActivityIndicator color="#4F46E5"/></View>;
 return <View style={styles.page}><View style={styles.header}><Pressable style={styles.back} onPress={()=>router.back()}><ArrowLeft size={20} color="#172033"/></Pressable><Text style={styles.title}>Scholarships</Text><Pressable style={styles.add} onPress={openAdd}><Plus size={18} color="#fff"/></Pressable></View>
 <TextInput style={styles.search} placeholder="Search scholarships" value={search} onChangeText={setSearch}/>
 {editing!==null||form.name?<View style={styles.form}>
  <Text style={styles.formTitle}>{editing?'Edit scholarship':'Add scholarship'}</Text>
  {([
   ['name','Scholarship name'],['provider','Provider'],['description','Description'],['category','Category'],
   ['award_amount','Award amount'],['minimum_cgpa','Minimum CGPA'],['maximum_family_income','Maximum family income'],
   ['deadline','Deadline YYYY-MM-DD'],['official_source_url','Official source URL'],['required_documents','Required documents, comma separated']
  ] as [keyof typeof form,string][]).map(([key,label])=><TextInput key={key} style={[styles.input,key==='description'&&styles.textArea]} placeholder={label} value={form[key]} onChangeText={v=>setForm(v===undefined?form:{...form,[key]:v})} multiline={key==='description'}/>)}
  <Text style={styles.label}>Gender eligibility</Text><View style={styles.genderRow}>{['All genders','Women only','Men only','Transgender-specific','Other officially defined eligibility'].map(g=><Pressable key={g} style={[styles.gender,g===form.gender_eligibility&&styles.genderActive]} onPress={()=>setForm({...form,gender_eligibility:g})}><Text style={[styles.genderText,g===form.gender_eligibility&&styles.genderTextActive]}>{g}</Text></Pressable>)}</View>
  <View style={styles.formActions}><Pressable style={styles.cancel} onPress={()=>{setEditing(null);setForm(emptyForm)}}><Text style={styles.cancelText}>Cancel</Text></Pressable><Pressable style={styles.save} onPress={save}><Text style={styles.saveText}>Save</Text></Pressable></View>
 </View>:null}
 <ScrollView contentContainerStyle={{paddingBottom:40}}>{visible.map(row=><View key={row.id} style={styles.card}><View style={styles.cardTop}><Text style={[styles.status,row.is_active?styles.active:styles.inactive]}>{row.is_active?'Active':'Inactive'}</Text></View><Text style={styles.cardTitle}>{row.name}</Text><Text style={styles.provider}>{row.provider}</Text><View style={styles.actions}><Pressable style={styles.action} onPress={()=>openEdit(row)}><Text style={styles.actionText}>Edit</Text></Pressable><Pressable style={styles.action} onPress={()=>toggle(row)}><Text style={styles.actionText}>{row.is_active?'Deactivate':'Activate'}</Text></Pressable><Pressable style={styles.delete} onPress={()=>remove(row)}><Text style={styles.deleteText}>Delete</Text></Pressable></View></View>)}</ScrollView></View>
}
const styles=StyleSheet.create({
 center:{flex:1,alignItems:'center',justifyContent:'center'},page:{flex:1,backgroundColor:'#F7F8FC',paddingHorizontal:20},
 header:{paddingTop:58,paddingBottom:14,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
 back:{width:42,height:42,borderRadius:21,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},title:{fontSize:24,fontWeight:'800',color:'#172033'},add:{width:42,height:42,borderRadius:21,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center'},
 search:{height:52,borderRadius:16,backgroundColor:'#fff',paddingHorizontal:16,marginBottom:10},
 form:{backgroundColor:'#fff',borderRadius:20,padding:14,marginBottom:12},formTitle:{fontSize:17,fontWeight:'800',color:'#172033',marginBottom:10},
 input:{height:48,borderRadius:12,borderWidth:1,borderColor:'#E4E7EF',paddingHorizontal:12,marginBottom:8},textArea:{height:76,paddingTop:12},
 label:{fontSize:13,fontWeight:'700',color:'#70798C',marginBottom:8},genderRow:{flexDirection:'row',flexWrap:'wrap',gap:6},
 gender:{height:32,borderRadius:16,paddingHorizontal:10,backgroundColor:'#ECEEF4',justifyContent:'center'},genderActive:{backgroundColor:'#4F46E5'},genderText:{fontSize:11,fontWeight:'700',color:'#70798C'},genderTextActive:{color:'#fff'},
 formActions:{flexDirection:'row',gap:8,marginTop:12},cancel:{flex:1,height:44,borderRadius:12,backgroundColor:'#ECEEF4',alignItems:'center',justifyContent:'center'},cancelText:{fontWeight:'700',color:'#70798C'},save:{flex:1,height:44,borderRadius:12,backgroundColor:'#4F46E5',alignItems:'center',justifyContent:'center'},saveText:{fontWeight:'700',color:'#fff'},
 card:{backgroundColor:'#fff',borderRadius:18,padding:14,marginBottom:10},cardTop:{flexDirection:'row'},status:{height:24,borderRadius:12,paddingHorizontal:8,paddingTop:5,fontSize:10,fontWeight:'800'},active:{backgroundColor:'#DCFCE7',color:'#16803A'},inactive:{backgroundColor:'#FEE2E2',color:'#DC2626'},
 cardTitle:{fontSize:16,fontWeight:'800',color:'#172033',marginTop:8},provider:{fontSize:12,color:'#70798C',marginTop:3},actions:{flexDirection:'row',gap:8,marginTop:12},action:{height:36,borderRadius:10,paddingHorizontal:12,backgroundColor:'#EEF2FF',justifyContent:'center'},actionText:{fontSize:12,fontWeight:'700',color:'#4F46E5'},delete:{height:36,borderRadius:10,paddingHorizontal:12,backgroundColor:'#FEE2E2',justifyContent:'center'},deleteText:{fontSize:12,fontWeight:'700',color:'#DC2626'},
});
