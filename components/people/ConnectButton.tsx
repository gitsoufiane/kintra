import { View, ActivityIndicator } from "react-native";
import { UserPlus, UserCheck, Clock, X, Check } from "lucide-react-native";
import { Button, ButtonText } from "@/components/ui/button";
import { Connection } from "@/types";
import {
  useConnectionStatus,
  useSendConnection,
  useRespondToConnection,
  useCancelConnection,
} from "@/hooks/queries/useConnections";
import { useAuthStore } from "@/stores/authStore";

interface ConnectButtonProps {
  userId: string;
  /** Optional: Pre-fetched connection data to avoid extra query */
  initialConnection?: Connection | null;
  /** Compact mode shows smaller buttons */
  compact?: boolean;
}

export function ConnectButton({
  userId,
  initialConnection,
  compact = false,
}: ConnectButtonProps) {
  const currentUser = useAuthStore((state) => state.user);

  // Only fetch connection status if not provided
  const { data: connectionData, isLoading: isLoadingStatus } =
    useConnectionStatus({
      userId,
      enabled: initialConnection === undefined,
    });

  const connection = initialConnection ?? connectionData;

  const sendConnection = useSendConnection();
  const respondToConnection = useRespondToConnection();
  const cancelConnection = useCancelConnection();

  const isLoading =
    isLoadingStatus ||
    sendConnection.isPending ||
    respondToConnection.isPending ||
    cancelConnection.isPending;

  // Don't show button for own profile
  if (currentUser?.id === userId) {
    return null;
  }

  // Determine the current state
  const status = connection?.status;
  const isRequester = connection?.requester_id === currentUser?.id;
  const isReceiver = connection?.receiver_id === currentUser?.id;

  const handleConnect = () => {
    sendConnection.mutate(userId);
  };

  const handleAccept = () => {
    if (connection?.id) {
      respondToConnection.mutate({
        connectionId: connection.id,
        status: "accepted",
        requesterId: connection.requester_id,
      });
    }
  };

  const handleReject = () => {
    if (connection?.id) {
      respondToConnection.mutate({
        connectionId: connection.id,
        status: "rejected",
        requesterId: connection.requester_id,
      });
    }
  };

  const handleCancel = () => {
    if (connection?.id) {
      cancelConnection.mutate({
        connectionId: connection.id,
        receiverId: connection.receiver_id,
      });
    }
  };

  // Loading state
  if (isLoading && !connection) {
    return (
      <View className="h-9 items-center justify-center">
        <ActivityIndicator size="small" />
      </View>
    );
  }

  // No connection - show Connect button
  if (!status || status === "rejected") {
    return (
      <Button
        variant="default"
        size={compact ? "sm" : "default"}
        onPress={handleConnect}
        disabled={sendConnection.isPending}
      >
        {sendConnection.isPending ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <>
            <UserPlus size={compact ? 14 : 16} color="white" />
            <ButtonText className="ml-1.5">Connect</ButtonText>
          </>
        )}
      </Button>
    );
  }

  // Blocked - don't show button
  if (status === "blocked") {
    return null;
  }

  // Pending - current user is the requester (sent request)
  if (status === "pending" && isRequester) {
    return (
      <Button
        variant="outline"
        size={compact ? "sm" : "default"}
        onPress={handleCancel}
        disabled={cancelConnection.isPending}
      >
        {cancelConnection.isPending ? (
          <ActivityIndicator size="small" />
        ) : (
          <>
            <Clock size={compact ? 14 : 16} className="text-muted-foreground" />
            <ButtonText variant="outline" className="ml-1.5">
              Pending
            </ButtonText>
          </>
        )}
      </Button>
    );
  }

  // Pending - current user is the receiver (received request)
  if (status === "pending" && isReceiver) {
    return (
      <View className="flex-row gap-2">
        <Button
          variant="default"
          size={compact ? "sm" : "default"}
          onPress={handleAccept}
          disabled={respondToConnection.isPending}
        >
          {respondToConnection.isPending ? (
            <ActivityIndicator size="small" color="white" />
          ) : (
            <>
              <Check size={compact ? 14 : 16} color="white" />
              <ButtonText className="ml-1">Accept</ButtonText>
            </>
          )}
        </Button>
        <Button
          variant="outline"
          size={compact ? "sm" : "default"}
          onPress={handleReject}
          disabled={respondToConnection.isPending}
        >
          <X size={compact ? 14 : 16} className="text-muted-foreground" />
        </Button>
      </View>
    );
  }

  // Connected
  if (status === "accepted") {
    return (
      <Button variant="secondary" size={compact ? "sm" : "default"} disabled>
        <UserCheck size={compact ? 14 : 16} className="text-foreground" />
        <ButtonText variant="secondary" className="ml-1.5">
          Connected
        </ButtonText>
      </Button>
    );
  }

  return null;
}
