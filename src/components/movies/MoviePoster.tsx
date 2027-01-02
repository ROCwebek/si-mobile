import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { Movie } from "@/types/movie";

type MoviePosterProps = {
  movie: Pick<Movie, "title" | "poster_url">;
  // Sets the width; the height follows
  style: StyleProp<ViewStyle>;
};

export function MoviePoster({ movie, style }: MoviePosterProps) {
  const theme = useTheme();

  return (
    <View
      style={[styles.poster, { backgroundColor: theme.backgroundSelected }, style]}
    >
      {movie.poster_url ? (
        <Image
          source={{ uri: movie.poster_url }}
          alt={`Plakat for ${movie.title}`}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <ThemedText type="small" themeColor="textSecondary" style={styles.missing}>
          Ingen plakat
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  poster: {
    aspectRatio: 2 / 3,
    justifyContent: "center",
    borderRadius: Spacing.two,
    overflow: "hidden",
  },
  missing: {
    padding: Spacing.one,
    textAlign: "center",
  },
});
