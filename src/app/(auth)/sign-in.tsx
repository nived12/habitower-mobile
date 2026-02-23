import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function SignInScreen() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsSubmitting(true);
      await login(data.email, data.password);
      // Navigation will be handled by root layout based on auth state
      router.replace('/(tabs)/tower');
    } catch (error: any) {
      setIsSubmitting(false);
      const errorMessage =
        error?.response?.data?.error ||
        error?.message ||
        'Login failed. Please check your credentials and try again.';
      Alert.alert('Login Error', errorMessage);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <View className="flex-1 justify-center px-6">
        <View className="mb-8">
          <Text className="text-4xl font-bold text-white mb-2">Welcome Back</Text>
          <Text className="text-slate-400 text-base">
            Sign in to continue to Habitower
          </Text>
        </View>

        <View>
          <View className="mb-4">
            <Text className="text-slate-300 text-sm mb-2">Email</Text>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  className="bg-slate-800 text-white rounded-lg px-4 py-3 text-base"
                  placeholder="Enter your email"
                  placeholderTextColor="#94a3b8"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                />
              )}
            />
            {errors.email && (
              <Text className="text-red-400 text-sm mt-1">{errors.email.message}</Text>
            )}
          </View>

          <View className="mb-4">
            <Text className="text-slate-300 text-sm mb-2">Password</Text>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  className="bg-slate-800 text-white rounded-lg px-4 py-3 text-base"
                  placeholder="Enter your password"
                  placeholderTextColor="#94a3b8"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="password"
                />
              )}
            />
            {errors.password && (
              <Text className="text-red-400 text-sm mt-1">{errors.password.message}</Text>
            )}
          </View>

          <TouchableOpacity
            className="bg-indigo-600 rounded-lg py-4 mt-6"
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white text-center font-semibold text-base">
                Sign In
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
