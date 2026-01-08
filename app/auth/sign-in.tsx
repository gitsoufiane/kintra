import React, { useState } from "react";
import {
  View,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { Link } from "expo-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "../../stores/authStore";
import { Button, ButtonText } from "../../components/ui/button";
import { Text } from "../../components/ui/text";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "../../components/ui/card";

const signInSchema = z.object({
  email: z.email({ error: "Invalid email address" }),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type SignInFormData = z.infer<typeof signInSchema>;

export default function SignIn() {
  const signIn = useAuthStore((state) => state.signIn);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: SignInFormData) => {
    setLoading(true);
    const { error } = await signIn(data.email, data.password);
    setLoading(false);

    if (error) {
      Alert.alert("Error", error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <View className="flex-1 justify-center px-6">
        <Image
          source={require("@/assets/icon.jpg")}
          className="mb-8 h-24 w-24 self-center"
          resizeMode="contain"
        />
        <Card>
          <CardHeader>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription>Sign in to your account</CardDescription>
          </CardHeader>
          <CardContent className="gap-4">
            <View className="gap-2">
              <Text variant="small">Email</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`h-10 rounded-md border bg-background px-3 text-foreground ${
                      errors.email ? "border-destructive" : "border-input"
                    }`}
                    placeholder="email@example.com"
                    placeholderTextColor="#888"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                )}
              />
              {errors.email && (
                <Text className="text-sm text-destructive">
                  {errors.email.message}
                </Text>
              )}
            </View>
            <View className="gap-2">
              <Text variant="small">Password</Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`h-10 rounded-md border bg-background px-3 text-foreground ${
                      errors.password ? "border-destructive" : "border-input"
                    }`}
                    placeholder="Enter your password"
                    placeholderTextColor="#888"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry
                  />
                )}
              />
              {errors.password && (
                <Text className="text-sm text-destructive">
                  {errors.password.message}
                </Text>
              )}
            </View>
            <Button onPress={handleSubmit(onSubmit)} disabled={loading}>
              <ButtonText>{loading ? "Signing in..." : "Sign In"}</ButtonText>
            </Button>
            <View className="flex-row items-center justify-center gap-1">
              <Text variant="muted">Don&apos;t have an account?</Text>
              <Link href="/auth/sign-up" asChild>
                <Text className="text-primary">Sign up</Text>
              </Link>
            </View>
          </CardContent>
        </Card>
      </View>
    </KeyboardAvoidingView>
  );
}
