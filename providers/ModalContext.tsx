import {
  createContext,
  ReactNode,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import { Modal, Pressable, Text, TouchableWithoutFeedback, View } from "react-native";

import Animated, {
  FadeIn,
  FadeOut,
  Easing,
  FadeInDown,
  FadeOutDown,
} from "react-native-reanimated";

import { modalStyles, useStyles } from "@/hooks/styles";
import { MyButton } from "@/components/Buttons";

export type T_toast = {
  title: string;
  msg: string;
  theme?: "Auto" | "Error" | "Successs";
  duration?: number;
};

export type T_alert = {
  title: string;
  msg: string;
  theme?: "Auto" | "Error" | "Success";
  height?: number;
  then?: {
    confirm: boolean;
    func?: () => void;
  };
};

type T_multiAlert = {
  first: T_alert;
  delay?: number;
  second: T_alert;
};

const anim = {
  alertEnter: 400,
  alertExit: 250,
  toastEnter: 500,
  toastExit: 700,
};

const ModalContext = createContext<any>(null);

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const useModal = () => useContext(ModalContext);
export const ModalProvider = ({ children }: { children: ReactNode }) => {
  const [alertVisible, setAlertVisible] = useState<boolean>(false);
  const [ChildVisible, setChildVisible] = useState<boolean>(false);
  const [alertKey, setAlertKey] = useState(0);

  const alertRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [alert, setAlert] = useState<T_alert>({
    title: "",
    msg: "",
    theme: "Auto",
    height: undefined,
    then: undefined,
  });

  const HideAlert = useCallback(() => {
    setChildVisible(false);
    if (alertRef.current) {
      clearTimeout(alertRef.current);
      alertRef.current = null;
    }
    setTimeout(() => {
      setAlertVisible(false);
      setAlert({
        title: "",
        msg: "",
        theme: "Auto",
        height: undefined,
        then: undefined,
      });
    }, anim.alertExit);
  }, []);

  const ShowAlert = useCallback((args: T_alert) => {
    if (alertRef.current) clearTimeout(alertRef.current);
    setChildVisible(false);
    setAlertVisible(true);

    setAlert({
      title: args.title,
      msg: args.msg,
      theme: args.theme ?? "Auto",
      height: args.height ?? 220,
      then: {
        confirm: args.then?.confirm ?? false,
        func: args.then?.func,
      },
    });

    setAlertVisible(true);
    setAlertKey((k) => k + 1);
    alertRef.current = setTimeout(() => setChildVisible(true), 16);
  }, []);

  const alertCurrentRef = useRef<T_alert | null>(null);
  useEffect(() => {
    alertCurrentRef.current = alert;
  }, [alert]);

  const Confirm = useCallback(() => {
    const fn = alertCurrentRef.current?.then?.func;
    HideAlert();
    if (fn) fn();
  }, [HideAlert]);

  const MultiAlert = useCallback(
    ({ first, second, delay = 150 }: T_multiAlert) => {
      const secondAlert: T_alert = {
        title: second.title,
        msg: second.msg,
        theme: second.theme ?? "Auto",
        height: second.height ?? 220,
        then: {
          confirm: second.then?.confirm ?? true,
          func: second.then?.func ?? (second as any).func,
        },
      };

      ShowAlert({
        title: first.title,
        msg: first.msg,
        theme: first.theme ?? "Auto",
        height: first.height ?? 220,
        then: {
          confirm: true,
          func: () => {
            HideAlert();
            const totalDelay = anim.alertExit + delay;
            requestAnimationFrame(() => {
              setTimeout(() => {
                ShowAlert(secondAlert);
              }, totalDelay);
            });
          },
        },
      });
    },
    [ShowAlert, HideAlert]
  );

  //------- Toast

  const [toastVisible, setToastVisible] = useState<boolean>(false);
  const [toastKey, setToastKey] = useState(0);

  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [toast, setToast] = useState<T_toast>({
    title: "",
    msg: "",
    theme: "Auto",
    duration: 3000,
  });

  const HideToast = useCallback(() => {
    if (toastRef.current) {
      clearTimeout(toastRef.current);
      toastRef.current = null;
    }
    setToastVisible(false);
  }, []);

  const ShowToast = useCallback(
    (args: T_toast) => {
      if (toastRef.current) {
        clearTimeout(toastRef.current);
        toastRef.current = null;
      }
      const duration = args.duration ?? 3000;
      setToast({
        title: args.title,
        msg: args.msg,
        theme: args.theme,
        duration,
      });
      setToastKey((k) => k + 1);
      setToastVisible(true);
      toastRef.current = setTimeout(HideToast, duration);
    },
    [HideToast]
  );

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current);
      if (alertRef.current) clearTimeout(alertRef.current);
    };
  }, []);

  function getClrs(theme: "Auto" | "Error" | "Success" | undefined) {
    if (theme === "Auto" || theme == undefined) return "";
    return theme === "Error" ? "#F84F31" : "#278923";
  }
  const S_modal = useStyles(modalStyles);

  return (
    <ModalContext.Provider
      value={{
        ShowAlert,
        HideAlert,
        MultiAlert,
        ShowToast,
        HideToast,
      }}
    >
      <Modal
        visible={alertVisible}
        animationType="none"
        transparent
        onRequestClose={HideAlert}
        statusBarTranslucent
        navigationBarTranslucent
        presentationStyle="overFullScreen"
        onShow={() => setChildVisible(true)}
      >
        <TouchableWithoutFeedback onPress={HideAlert}>
          <View style={{ flex: 1 }}>
            {ChildVisible && (
              <Animated.View
                style={S_modal.alert_screen}
                key={alertKey}
                entering={FadeIn.duration(anim.alertEnter)}
                exiting={FadeOut.duration(anim.alertExit)}
              >
                <Pressable onPress={(e) => e.stopPropagation()}>
                  <View style={[S_modal.alert_container, { height: alert.height }]}>
                    <Text
                      style={[
                        S_modal.text_alert_title,
                        { color: getClrs(alert.theme) },
                      ]}
                    >
                      {alert.title}
                    </Text>
                    <Text style={S_modal.text_alert_msg}>{alert.msg}</Text>
                    {alert.then?.confirm ? (
                      <View
                        style={{
                          flexDirection: "row",
                        }}
                      >
                        <MyButton styles={S_modal.alert_confirm} onPress={HideAlert}>
                          <Text style={S_modal.text_alert_msg}>Close</Text>
                        </MyButton>
                        <View style={{ width: 8 }} />
                        <MyButton styles={S_modal.alert_confirm} onPress={Confirm}>
                          <Text style={S_modal.text_alert_msg}>Confirm</Text>
                        </MyButton>
                      </View>
                    ) : (
                      <MyButton onPress={HideAlert} styles={S_modal.alert_ok}>
                        <Text style={S_modal.text_alert_msg}>Close</Text>
                      </MyButton>
                    )}
                  </View>
                </Pressable>
              </Animated.View>
            )}
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {toastVisible && (
        <AnimatedPressable
          style={S_modal.toast_container}
          key={toastKey}
          onPressOut={HideToast}
          entering={FadeInDown.duration(anim.toastEnter).easing(Easing.elastic(0.5))}
          exiting={FadeOutDown.duration(anim.toastExit)}
        >
          <Text style={S_modal.text_toast_title}>{toast.title}</Text>
          <Text style={S_modal.text_toast_msg}>{toast.msg}</Text>
        </AnimatedPressable>
      )}
      {children}
    </ModalContext.Provider>
  );
};
