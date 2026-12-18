import { Stack } from 'expo-router';
import { Redirect } from 'expo-router';
import { ActivityIndicator,View } from 'react-native';
import { useSession } from '../../hooks/useSession';

export default function AdminLayout(){
 const {loading,authenticated,profile}=useSession();
 if (loading) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#F7F8FC'}}><ActivityIndicator color="#4F46E5"/></View>;
 if (!authenticated) return <Redirect href="/(auth)/admin-login"/>;
 if (profile?.role !== 'admin') return <Redirect href="/(auth)/login"/>;
 return <Stack screenOptions={{headerShown:false}}/>
}
