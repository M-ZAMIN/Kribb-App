import { StatusBar, StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

const Home = () => {
  return (
    <SafeAreaView>
    <View>
      <Text>Home</Text>
    </View>
    <StatusBar />
    </SafeAreaView>
  )
}

export default Home

const styles = StyleSheet.create({})