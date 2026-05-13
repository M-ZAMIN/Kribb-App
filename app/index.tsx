import { useAuth } from '@clerk/expo'
import { Redirect } from 'expo-router'

const index = () => {
  const {isSignedIn, isLoaded} = useAuth();

  if(!isLoaded) return null;

  // Redirect based on auth state

  if(isSignedIn) return <Redirect href="/(root)/(tabs)/home"/>;

  return <Redirect href="/sign-in" />

}

export default index
