import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { Tabs } from "expo-router";
import  Entypo from '@expo/vector-icons/Entypo';
import Ionicons from '@expo/vector-icons/Ionicons';
import FontAwesome from '@expo/vector-icons/FontAwesome';

const TabLayout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#037dff",
        tabBarInactiveTintColor: "#000",
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#faf8f5",
          height: 70,
          paddingTop: 10,
          margin: 8,
          borderRadius: 50,
        },
      }}
    >
      <Tabs.Screen name="home" 
        options={{
            tabBarLabel:"Home",
            tabBarIcon:({color}) => <Ionicons name="home" size={28} color={color} />
        }}
      />

    <Tabs.Screen name="search" 
      options={{
        tabBarLabel:"Search",
        tabBarIcon:({color}) => <FontAwesome name="search" size={28} color={color} />
      }} />

      <Tabs.Screen name="saved"
      options={{
        tabBarLabel:"saved",
        tabBarIcon:({color}) => <FontAwesome name="heart" size={28} color={color} />
      }}/>

    <Tabs.Screen name="profile" 
      options={{
            tabBarLabel:"Profile",
            tabBarIcon:({color}) => <Ionicons name="people" size={32} color={color} />
      }}/>

    </Tabs>
  );
};

export default TabLayout;

const styles = StyleSheet.create({});
