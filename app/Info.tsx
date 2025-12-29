import { InfoPanel } from "@/components/InfoPanel";
import { BackIcon } from "@/components/TopBar";
import { screenStyles, useStyles } from "@/hooks/styles";
import { ScrollView, View } from "react-native";

export default function Info() {
  const S_screen = useStyles(screenStyles);
  return (
    <View style={S_screen.screen_container}>
      <BackIcon />
      <ScrollView>
        <InfoPanel />
      </ScrollView>
    </View>
  );
}
