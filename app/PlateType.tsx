import { SetStateAction, useCallback, useEffect, useState } from "react";

import { View, Text } from "react-native";

import { useFocusEffect, useRouter } from "expo-router";
import { Paths, File, Directory } from "expo-file-system";

import Animated, { FadeInDown, FadeOutDown } from "react-native-reanimated";

import {
  screenStyles,
  useStyles,
  plateStyles,
  textStyles,
  buttonStyles,
} from "@/hooks/styles";
import { BackIcon, IDLabel } from "@/components/TopBar";
import { useModal } from "@/providers/ModalContext";
import { ColoredButton, MyButton, PlateTypeSwitch } from "@/components/Buttons";
import { NumPad } from "@/components/NumPad";
import { CheckAllData, ExistInFS, GetAmount } from "@/utils/jsonFS";

export default function ChooseType() {
  const S_screen = useStyles(screenStyles);

  const [selected, setSelection] = useState<boolean>(false);
  const [isX1, setIsX1] = useState<boolean>(true);
  const [chosenID, setChosen] = useState<string>("");
  const [checkData, setChecked] = useState(false);

  useEffect(() => {
    setSelection(false);
    async function check() {
      const state = await CheckAllData();
      setChecked(state);
    }
    check();
  }, []);

  return (
    <View style={S_screen.screen_container}>
      <BackIcon />
      <IDLabel />
      {selected ? (
        <PlateSelected
          val={isX1}
          setVal={setIsX1}
          stringState={chosenID}
          setString={setChosen}
          check={checkData}
        />
      ) : (
        <PlateNotSelected setVal={setIsX1} setSelect={setSelection} />
      )}
    </View>
  );
}

type NotSelectedProps = {
  setVal: React.Dispatch<SetStateAction<boolean>>;
  setSelect: React.Dispatch<SetStateAction<boolean>>;
};

function PlateNotSelected({ setVal, setSelect }: NotSelectedProps) {
  const S_plate = useStyles(plateStyles);
  const S_text = useStyles(textStyles);
  const S_button = useStyles(buttonStyles);
  return (
    <Animated.View exiting={FadeOutDown.duration(200)}>
      <Text style={S_text.label}>Plate Type</Text>

      <View style={{ paddingVertical: 16 }} />
      <MyButton
        scale={0.85}
        onPress={() => {
          setVal(true);
          setSelect(true);
        }}
      >
        <View style={[S_plate.unselect_button, S_button.pink]}>
          <Text style={S_text.plate_unselected}>1 : 1</Text>
        </View>
      </MyButton>
      <MyButton
        scale={0.85}
        onPress={() => {
          setVal(false);
          setSelect(true);
        }}
      >
        <View style={[S_plate.unselect_button, S_button.blue]}>
          <Text style={S_text.plate_unselected}>1 : 20</Text>
        </View>
      </MyButton>
    </Animated.View>
  );
}

type SelectedProps = {
  val: boolean;
  setVal: React.Dispatch<SetStateAction<boolean>>;
  stringState: string;
  setString: React.Dispatch<SetStateAction<string>>;
  check: boolean;
};

function PlateSelected({ val, setVal, stringState, setString, check }: SelectedProps) {
  const { ShowAlert } = useModal();
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      setString("");
    }, [])
  );

  async function confirmPlate() {
    const id_int = Number(stringState);
    const type = val ? "x1" : "x20";
    if (!Number.isInteger(id_int) || id_int <= 0 || stringState === "" || !check) {
      setString("");
      ShowAlert({ title: "Error", msg: "Invalid image.", theme: "Error" });
      return;
    }
    const am = await GetAmount();
    const max = type === "x1" ? am.x1 : am.x20;
    if (!max || id_int > max) {
      setString("");
      ShowAlert({ title: "Error", msg: "Invalid image.", theme: "Error" });
      return;
    }
    const dir = new Directory(Paths.cache, type);
    const file = new File(dir, `img${id_int}.json`);
    const exists = ExistInFS(file);
    if (!exists) {
      ShowAlert({ title: "Error", msg: "Data unavailable.", theme: "Error" });
      return;
    }

    router.navigate({
      pathname: "/Display",
      params: { id: String(id_int), type: type, _ts: String(Date.now()) },
    });
  }
  const S_text = useStyles(textStyles);
  const S_button = useStyles(buttonStyles);
  return (
    <Animated.View
      entering={FadeInDown.duration(300)}
      style={{
        alignItems: "center",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <Text style={S_text.label}>Image ID</Text>
      <Text style={[S_text.label, { paddingVertical: 4 }]}>
        {stringState === "" ? "_ _" : stringState}
      </Text>
      <NumPad setVal={setString} />
      <ColoredButton
        styles={[S_button.go, { marginVertical: 24 }]}
        textStyles={S_text.plate_go}
        text="Confirm"
        value={val}
        onPress={confirmPlate}
      />
      <PlateTypeSwitch
        value={val}
        onChange={setVal}
        firstText="1 : 1"
        secondText="1 : 20"
      />
    </Animated.View>
  );
}
