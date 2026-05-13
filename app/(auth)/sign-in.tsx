import { useSignIn } from "@clerk/expo";
import { Link, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const signIn = () => {
  const { signIn, errors, fetchStatus } = useSignIn();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isResendingPhoneCode, setIsResendingPhoneCode] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const isLoading = fetchStatus === "fetching";

  const onSignInPress = async () => {
    const { error } = await signIn.password({
      emailAddress: email,
      password,
    });
    if (error) {
      Alert.alert(error.message);
      return;
    }

    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }

          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    } else if (signIn.status === "needs_second_factor") {
      await signIn.mfa.sendPhoneCode();
    } else if (signIn.status === "needs_client_trust") {
      const emailCodeFactor = signIn.supportedSecondFactors.find(
        (factor) => factor.strategy === "email_code",
      );

      if (emailCodeFactor) {
        await signIn.mfa.sendEmailCode();
      }
    } else {
      console.error("Sign-in attempt not complete:", signIn);
    }
  };

  ////// verfication Part //////////

  const onVerifyPress = async () => {
    try {
      setVerifyError(null);

      const { error } = await signIn.mfa.verifyEmailCode({ code });
      if (error) {
        setVerifyError(error.message);
        Alert.alert(error.message);
        console.error("Email code verification failed", error);
        return;
      }

      if (signIn.status !== "complete") {
        const statusMessage = "Verification did not complete the sign-in flow.";
        setVerifyError(statusMessage);
        Alert.alert(statusMessage);
        console.error(statusMessage, signIn.status);
        return;
      }

      const { error: finalizeError } = await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }

          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });

      if (finalizeError) {
        setVerifyError(finalizeError.message);
        Alert.alert(finalizeError.message);
        console.error("Sign-in finalize failed", finalizeError);
        return;
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unexpected verification error";
      setVerifyError(message);
      Alert.alert(message);
      console.error("onVerifyPress error", err);
      return;
    }
  };

  const onVerifyPhonePress = async () => {
    await signIn.mfa.verifyPhoneCode({ code });

    if (signIn.status === "complete") {
      await signIn.finalize({
        navigate: ({ session, decorateUrl }) => {
          if (session?.currentTask) {
            console.log(session?.currentTask);
            return;
          }

          const url = decorateUrl("/");
          router.replace(url as any);
        },
      });
    }
  };

  const onResendPhoneCodePress = async () => {
    try {
      setResendStatus(null);
      setIsResendingPhoneCode(true);

      const { error } = await signIn.mfa.sendPhoneCode();
      if (error) {
        setResendStatus(error.message);
        Alert.alert(error.message);
        console.error("Failed to resend phone code", error);
        return;
      }

      const successMessage = "A new verification code has been sent.";
      setResendStatus(successMessage);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to resend verification code.";
      setResendStatus(message);
      Alert.alert(message);
      console.error("Resend phone code error", err);
    } finally {
      setIsResendingPhoneCode(false);
    }
  };
  if (signIn.status === "needs_second_factor") {
    return (
      <View className="flex-1 justify-center px-6 py-12">
        <Image
          source={require("../../assets/images/kribb.png")}
          className="h-16 w-32 mb-6"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Verify your Account
        </Text>
        <Text className="text-gray-500 mb-8">we sent a code to your phone</Text>

        <TextInput
          className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
          placeholder="Enter Verification Code"
          placeholderTextColor="#9CA3AF"
          keyboardType="number-pad"
          value={code}
          onChangeText={setCode}
        />

        {errors.fields.code && (
          <Text className="text-red-600 mb-4">
            {errors.fields.code.message}
          </Text>
        )}

        <TouchableOpacity
          onPress={onVerifyPhonePress}
          disabled={isLoading}
          className="w-full bg-blue-600 py-4 rounded-xl items-center mb-4"
          activeOpacity={0.7}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base">Verify</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onResendPhoneCodePress}
          disabled={isLoading || isResendingPhoneCode}
          className="py-2"
          activeOpacity={0.7}
        >
          <Text className="text-blue-700 font-semibold">I need a new Code</Text>
        </TouchableOpacity>
        {resendStatus && (
          <Text className="text-gray-600 mt-2">{resendStatus}</Text>
        )}
      </View>
    );
  }
  if (signIn.status === "needs_client_trust") {
    return (
      <View className="flex-1 justify-center px-6 py-12">
        <Image
          source={require("../../assets/images/kribb.png")}
          className="h-16 w-32 mb-6"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Verify your Account
        </Text>
        <Text className="text-gray-500 mb-8">we sent a code to {email}</Text>

        <TextInput
          className="w-full border border-gray-300 rounded-xl px-4 py-3 mb-4"
          placeholder="Enter Verification Code"
          placeholderTextColor="#9CA3AF"
          keyboardType="number-pad"
          value={code}
          onChangeText={setCode}
        />

        {errors.fields.code && (
          <Text className="text-red-600 mb-4">
            {errors.fields.code.message}
          </Text>
        )}
        {verifyError && (
          <Text className="text-red-600 mb-4">{verifyError}</Text>
        )}

        <TouchableOpacity
          onPress={onVerifyPress}
          disabled={isLoading}
          className="w-full bg-blue-600 py-4 rounded-xl items-center mb-4"
          activeOpacity={0.7}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base">Verify</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => signIn.mfa.sendEmailCode()}
          className="py-2"
        >
          <Text className="text-blue-700 font-semibold">I need a new Code</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      className="bg-white"
      keyboardShouldPersistTaps="handled"
    >
      <View className="flex-1 justify-center px-6 py-12">
        <Image
          source={require("../../assets/images/kribb.png")}
          className="h-16 w-32 mb-6"
          resizeMode="contain"
        />
        <Text className="text-3xl font-bold text-gray-800 mb-2">
          Welcome back
        </Text>
        <Text className="text-gray-500 mb-8">sign in to your account</Text>
        <TextInput
          className="border border-gray-300 rounded-xl px-4 py-3 mb-4"
          placeholder="Email Address"
          placeholderTextColor="#9CA3AF"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.fields.identifier && (
          <Text className="text-red-500 mb-4">
            {errors.fields.identifier.message}
          </Text>
        )}

        <TextInput
          className="border border-gray-300 rounded-xl px-4 py-3 mb-4"
          placeholder="Password"
          placeholderTextColor="#9CA3AF"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        {errors.fields.password && (
          <Text className="text-red-500 mb-4">
            {errors.fields.password.message}
          </Text>
        )}

        <TouchableOpacity
          onPress={onSignInPress}
          disabled={isLoading}
          className="w-full bg-blue-600 py-4 rounded-xl items-center mb-4"
          activeOpacity={0.7}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-base">Sign in</Text>
          )}
        </TouchableOpacity>
        <View className="flex-row justify-center">
          <Text className="text-gray-500">Don't have an account? </Text>
          <Link href="/sign-up">
            <Text className="text-blue-600 font-semibold">Sign Up</Text>
          </Link>
        </View>
        <View nativeID="clerk-captcha" />
      </View>
    </ScrollView>
  );
};

export default signIn;
