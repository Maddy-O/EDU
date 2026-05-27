import React from 'react';
import { View, Text, ScrollView, Pressable, Alert, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const C_NAVY = '#1D1A39';
const C_PURPLE = '#451952';
const C_PLUM = '#662549';
const C_ROSE = '#AE445A';
const C_ORANGE = '#F39F5A';
const C_BEIGE = '#E8BCB9';

const { width } = Dimensions.get('window');

function Header() {
  return (
    <View className="flex-row items-center justify-between mt-4 mb-8">
      <View className="flex-row items-center flex-1">
        <Image
          source={{ uri: 'https://i.pravatar.cc/150?img=11' }}
          className="rounded-full mr-4"
          style={{ width: 64, height: 64 }}
        />
        <View className="flex-1">
          <Text className="text-lg font-semibold" style={{ color: C_NAVY }}>
            Hey 👋
          </Text>
          <Text className="text-3xl font-extrabold" style={{ color: C_NAVY }}>
            Girish
          </Text>
        </View>
      </View>
      <Pressable
        onPress={() => Alert.alert('Search')}
        className="rounded-full items-center justify-center p-4"
        style={{ backgroundColor: C_BEIGE }}
      >
        <Ionicons name="search" size={26} color={C_NAVY} />
      </Pressable>
    </View>
  );
}

function HeroAceCard() {
  return (
    <Pressable
      className="rounded-[32px] mb-8 overflow-hidden"
      style={{ backgroundColor: C_PURPLE }}
    >
      <View className="flex-row pt-8 pb-10 pl-8 pr-2">
        <View className="flex-1 pr-2 mt-2">
          <Text className="text-white text-3xl font-extrabold leading-8 mb-2">
            Ace Your Exams
          </Text>
          <Text className="text-white/80 text-base mt-2 leading-5">
            Generate custom papers that target your weakness!
          </Text>

          <View
            className="rounded-full px-6 py-3 flex-row items-center self-start mt-8"
            style={{ backgroundColor: C_ORANGE }}
          >
            <Text className="text-base font-bold mr-2" style={{ color: C_NAVY }}>
              Try it now
            </Text>
            <Ionicons name="arrow-forward" size={20} color={C_NAVY} />
          </View>
        </View>

        <View className="items-center justify-center" style={{ width: 130 }}>
          <View style={{ position: 'absolute', top: 5, right: 15 }}>
            <Ionicons name="color-wand" size={28} color={C_ORANGE} />
          </View>
          <View
            style={{
              width: 70,
              height: 100,
              backgroundColor: '#FFF',
              borderRadius: 12,
              transform: [{ rotate: '12deg' }],
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 6, elevation: 4
            }}
          >
            <Text style={{ color: C_ROSE, fontWeight: '900', fontSize: 32 }}>A+</Text>
            <View style={{ width: 40, height: 6, backgroundColor: C_BEIGE, marginTop: 8, borderRadius: 3 }} />
            <View style={{ width: 30, height: 6, backgroundColor: C_BEIGE, marginTop: 6, borderRadius: 3 }} />
          </View>
          <View
            style={{
              position: 'absolute',
              width: 70,
              height: 100,
              backgroundColor: C_PLUM,
              borderRadius: 12,
              transform: [{ rotate: '-8deg' }, { translateX: -15 }, { translateY: 5 }],
              zIndex: -1
            }}
          />
        </View>
      </View>
    </Pressable>
  );
}

function OffersSection() {
  return (
    <View className="mb-8 mt-2">
      <Text className="text-2xl font-black mb-4 pl-1" style={{ color: C_NAVY }}>Special Offers</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible">
        {/* Offer 1 */}
        <Pressable 
          className="rounded-[32px] p-6 mr-4 flex-row overflow-hidden relative" 
          style={{ width: width * 0.8, height: 180, backgroundColor: C_PLUM }}
        >
          <View className="flex-1 justify-center z-10">
            <Text className="text-white font-black text-2xl mb-2">50% OFF</Text>
            <Text className="text-white/80 font-medium text-sm mb-4">On all Premium Mock Tests</Text>
            <View className="self-start rounded-full px-4 py-2" style={{ backgroundColor: C_ORANGE }}>
              <Text className="font-bold" style={{ color: C_NAVY }}>Claim Now</Text>
            </View>
          </View>
          <View className="absolute -right-8 -bottom-8 opacity-40">
            <Ionicons name="gift" size={160} color={C_ROSE} />
          </View>
        </Pressable>
        
        {/* Offer 2 */}
        <Pressable 
          className="rounded-[32px] p-6 mr-4 flex-row overflow-hidden relative" 
          style={{ width: width * 0.8, height: 180, backgroundColor: C_ROSE }}
        >
          <View className="flex-1 justify-center z-10">
            <Text className="text-white font-black text-2xl mb-2">Free Trial</Text>
            <Text className="text-white/80 font-medium text-sm mb-4">7 Days of AI Tutoring</Text>
            <View className="self-start rounded-full px-4 py-2" style={{ backgroundColor: C_NAVY }}>
              <Text className="font-bold text-white">Start Trial</Text>
            </View>
          </View>
          <View className="absolute -right-4 -bottom-4 opacity-40">
            <Ionicons name="rocket" size={140} color={C_ORANGE} />
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function Categories() {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="mb-8"
    >
      <Pressable className="flex-row items-center px-6 py-4 mr-4 rounded-full" style={{ backgroundColor: C_BEIGE }}>
        <Text style={{ fontSize: 24, marginRight: 8 }}>🌍</Text>
        <Text className="font-bold text-lg" style={{ color: C_NAVY }}>Global</Text>
      </Pressable>
      <Pressable className="flex-row items-center px-6 py-4 mr-4 rounded-full bg-white" style={{ shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 4 }}>
        <Text style={{ fontSize: 24, marginRight: 8 }}>🗂</Text>
        <Text className="font-bold text-lg" style={{ color: C_NAVY }}>Accountant</Text>
      </Pressable>
      <Pressable className="flex-row items-center px-6 py-4 mr-4 rounded-full" style={{ backgroundColor: C_BEIGE }}>
        <Text style={{ fontSize: 24, marginRight: 8 }}>💻</Text>
        <Text className="font-bold text-lg" style={{ color: C_NAVY }}>IT</Text>
      </Pressable>
    </ScrollView>
  );
}

function GmatCard() {
  return (
    <View style={{ marginTop: 10 }}>
      <View
        className="rounded-[40px] p-8 relative overflow-hidden"
        style={{ backgroundColor: C_BEIGE, paddingBottom: 32, paddingTop: 48 }}
      >
        <View style={{ position: 'absolute', top: -10, left: 24, zIndex: 10 }}>
          <Text style={{ fontSize: 90, transform: [{rotate: '-5deg'}] }}>📚</Text>
        </View>

        <View style={{ position: 'absolute', top: 24, right: 28 }}>
          <Pressable className="rounded-full items-center justify-center bg-white" style={{ width: 56, height: 40 }}>
            <Ionicons name="ellipsis-horizontal" size={24} color={C_NAVY} />
          </Pressable>
        </View>

        <View className="flex-row justify-between items-end mt-20 pb-8" style={{ borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.08)' }}>
          <View>
            <Text className="text-5xl font-black mb-2" style={{ color: C_NAVY }}>GMAT</Text>
            <Text className="text-sm font-bold" style={{ color: C_PLUM }}>142 lectures</Text>
            <Text className="text-sm font-bold mt-1" style={{ color: C_PLUM }}>201 papers</Text>
          </View>
          
          <View className="gap-3 pb-2">
            <Pressable className="flex-row items-center rounded-3xl px-5 py-3 border" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
              <Ionicons name="pulse" size={20} color={C_NAVY} style={{ marginRight: 8 }} />
              <Text className="font-bold text-sm" style={{ color: C_NAVY }}>Progress</Text>
            </Pressable>
            <Pressable className="flex-row items-center rounded-3xl px-5 py-3 border" style={{ borderColor: 'rgba(0,0,0,0.1)' }}>
              <Ionicons name="document-text-outline" size={20} color={C_NAVY} style={{ marginRight: 8 }} />
              <Text className="font-bold text-sm" style={{ color: C_NAVY }}>Tasks</Text>
            </Pressable>
          </View>
        </View>

        <View className="flex-row justify-between items-center mt-8 z-10" style={{ paddingRight: 80 }}>
          <View>
            <Text className="text-xs font-black mb-3 uppercase tracking-wider" style={{ color: C_NAVY }}>47% complete</Text>
            <View className="rounded-full w-28 h-3 bg-white">
              <View className="rounded-full h-3 w-14" style={{ backgroundColor: C_PURPLE }} />
            </View>
          </View>

          <View className="flex-row items-center pt-2">
            <View className="flex-row mr-3">
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=12' }} style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: C_BEIGE }} />
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=32' }} style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: C_BEIGE, marginLeft: -12 }} />
              <Image source={{ uri: 'https://i.pravatar.cc/150?img=52' }} style={{ width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: C_BEIGE, marginLeft: -12 }} />
            </View>
            <Text className="text-base font-black" style={{ color: C_NAVY }}>+6</Text>
          </View>
        </View>

        {/* Bottom-right interactive corner */}
        <Pressable className="absolute bottom-0 right-0 rounded-tl-[40px] items-center justify-center" style={{ width: 100, height: 80, backgroundColor: C_NAVY, zIndex: 0 }}>
          <View style={{ width: 36, height: 3, backgroundColor: C_ORANGE }} />
          <View style={{ position: 'absolute', right: 30 }}>
            <Ionicons name="chevron-forward" size={28} color="white" />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 12,
          paddingBottom: 140,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Header />
        <HeroAceCard />
        <OffersSection />
        <Categories />
        <GmatCard />
      </ScrollView>
    </SafeAreaView>
  );
}
