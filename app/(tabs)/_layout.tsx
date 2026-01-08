import { Tabs } from "expo-router";
import { Home, Calendar, User, MessageSquare } from "lucide-react-native";
import { View } from "react-native";
import { Text } from "@/components/ui";
import { useUnreadCount } from "@/hooks/queries";

function MessagesTabIcon({ color, size }: { color: string; size: number }) {
  const { data: unreadCount } = useUnreadCount();

  return (
    <View>
      <MessageSquare color={color} size={size} />
      {unreadCount && unreadCount > 0 ? (
        <View className="absolute -right-1.5 -top-1.5 h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1">
          <Text className="text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#000",
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: "#e5e5e5",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Discover",
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "Messages",
          tabBarIcon: ({ color, size }) => (
            <MessagesTabIcon color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="my-hangouts"
        options={{
          title: "My Hangouts",
          tabBarIcon: ({ color, size }) => (
            <Calendar color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
