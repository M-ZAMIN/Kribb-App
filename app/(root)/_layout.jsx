import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { useAuth } from '@clerk/expo'
import { Redirect, Slot } from 'expo-router';

const RootLayout = () => {
   const {isSignedIn, isLoaded} = useAuth();

   // sync Clerk user -> supbase (we'll build this later)

   if(!isLoaded) return null;
   if(!isSignedIn) return <Redirect href="/sign-in"/>;

   return <Slot />;
}

export default RootLayout
