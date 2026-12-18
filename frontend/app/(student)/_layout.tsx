import { Tabs } from 'expo-router';
import { Redirect } from 'expo-router';
import { ActivityIndicator,View } from 'react-native';
import { useSession } from '../../hooks/useSession';
import { House,Search,FileText,FolderOpen,User } from 'lucide-react-native';

export default function StudentLayout(){
  const {loading,authenticated,profile}=useSession();
  if (loading) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F8FC'}}><ActivityIndicator color="#4F46E5"/></View>;
  if (!authenticated) return <Redirect href="/(auth)/login"/>;
  if (profile?.role !== 'student') return <Redirect href="/(auth)/admin-login"/>;
  return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:'#4F46E5',tabBarStyle:{height:68,paddingBottom:8,paddingTop:8}}}>
    <Tabs.Screen name="index" options={{title:'Home',tabBarIcon:({color,size})=> <House size={size} color={color}/>}}/>
    <Tabs.Screen name="discover" options={{title:'Discover',tabBarIcon:({color,size})=> <Search size={size} color={color}/>}}/>
    <Tabs.Screen name="applications" options={{title:'Applications',tabBarIcon:({color,size})=> <FileText size={size} color={color}/>}}/>
    <Tabs.Screen name="documents" options={{title:'Documents',tabBarIcon:({color,size})=> <FolderOpen size={size} color={color}/>}}/>
    <Tabs.Screen name="profile" options={{title:'Profile',tabBarIcon:({color,size})=> <User size={size} color={color}/>}}/>
  </Tabs>
}
