import React, { useState } from "react";
import {
  View,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import { Link, useRouter } from "expo-router";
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

const signUpSchema = z
  .object({
    email: z.email({ error: "Invalid email address" }),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignUpFormData = z.infer<typeof signUpSchema>;

export default function SignUp() {
  const router = useRouter();
  const signUp = useAuthStore((state) => state.signUp);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: SignUpFormData) => {
    setLoading(true);
    const { error } = await signUp(data.email, data.password);
    setLoading(false);

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert("Success", "Please check your email for verification link", [
        { text: "OK", onPress: () => router.replace("/auth/sign-in") },
      ]);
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
          className="h-24 w-24 self-center mb-8"
          resizeMode="contain"
        />
        <Card>
          <CardHeader>
            <CardTitle>Create account</CardTitle>
            <CardDescription>Sign up to get started</CardDescription>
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
                    placeholder="Create a password"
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
            <View className="gap-2">
              <Text variant="small">Confirm Password</Text>
              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    className={`h-10 rounded-md border bg-background px-3 text-foreground ${
                      errors.confirmPassword
                        ? "border-destructive"
                        : "border-input"
                    }`}
                    placeholder="Confirm your password"
                    placeholderTextColor="#888"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry
                  />
                )}
              />
              {errors.confirmPassword && (
                <Text className="text-sm text-destructive">
                  {errors.confirmPassword.message}
                </Text>
              )}
            </View>
            <Button onPress={handleSubmit(onSubmit)} disabled={loading}>
              <ButtonText>
                {loading ? "Creating account..." : "Sign Up"}
              </ButtonText>
            </Button>
            <View className="flex-row items-center justify-center gap-1">
              <Text variant="muted">Already have an account?</Text>
              <Link href="/auth/sign-in" asChild>
                <Text className="text-primary">Sign in</Text>
              </Link>
            </View>
          </CardContent>
        </Card>
      </View>
    </KeyboardAvoidingView>
  );
}
