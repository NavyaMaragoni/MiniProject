import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import SkeletonRow from "./SkeletonRow";
import ErrorMsg from "./ErrorMsg";

interface Props {
  title: string;
  emoji: string;
  loading: boolean;
  error: string | null;
  children: React.ReactNode;
  styles: Record<string, any>; // styles object
}

export default function Section({ title, emoji, loading, error, children, styles: s }: Props) {
  return (
    <View style={s.section}>
      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>
          {emoji} {title}
        </Text>
        <TouchableOpacity style={s.seeAll}>
          <Text>See all →</Text>
        </TouchableOpacity>
      </View>
      {loading ? <SkeletonRow styles={s} /> : error ? <ErrorMsg msg={error} styles={s} /> : children}
    </View>
  );
}