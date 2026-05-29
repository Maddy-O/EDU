import React from 'react';
import { Stack } from 'expo-router';

// A Stack nested inside the (tabs) layout so the bottom tab bar stays
// visible across the entire mock-test flow (picker → take → result).
export default function MockStackLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
