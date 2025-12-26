import { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { FAB } from "@/components/ui/fab";
import { MyActivityCard, ReceivedRequestCard } from "@/components/hangout";
import {
  useMyCreatedGames,
  useReceivedRequests,
  useCancelGame,
  useAcceptRequest,
  useRejectRequest,
} from "@/hooks/queries";
import { MyCreatedGame } from "@/lib/queries/api/games";
import { ReceivedRequest } from "@/lib/queries/api/participants";

const SEGMENTS = [
  { label: "My Activities", value: "activities" },
  { label: "Sent", value: "sent", disabled: true },
  { label: "Received", value: "received" },
];

export default function MyHangoutsScreen() {
  const router = useRouter();
  const [activeSegment, setActiveSegment] = useState("activities");

  // Queries
  const {
    data: myGames,
    isLoading: isLoadingGames,
    refetch: refetchGames,
    isRefetching: isRefetchingGames,
  } = useMyCreatedGames();

  const {
    data: receivedRequests,
    isLoading: isLoadingRequests,
    refetch: refetchRequests,
    isRefetching: isRefetchingRequests,
  } = useReceivedRequests();

  // Track which game is being cancelled
  const [cancellingGameId, setCancellingGameId] = useState<string | null>(null);

  // Track which request is being processed
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(
    null,
  );
  const [processingAction, setProcessingAction] = useState<
    "accept" | "reject" | null
  >(null);

  const handleCreateHangout = () => {
    router.push("/hangout/create");
  };

  // Cancel game handler
  const handleCancelGame = useCallback((game: MyCreatedGame) => {
    Alert.alert(
      "Cancel Hangout",
      "Are you sure? All participants will be notified.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            setCancellingGameId(game.id);
          },
        },
      ],
    );
  }, []);

  // Render My Activities tab
  const renderMyActivitiesTab = () => {
    if (isLoadingGames) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      );
    }

    if (!myGames || myGames.length === 0) {
      return (
        <View className="flex-1 items-center justify-center px-8">
          <Text variant="h3" className="text-center text-muted-foreground">
            No hangouts yet
          </Text>
          <Text variant="muted" className="mt-2 text-center">
            You haven&apos;t created any hangouts yet. Create your first one!
          </Text>
          <Button className="mt-6" onPress={handleCreateHangout}>
            <ButtonText>Create Your First Hangout</ButtonText>
          </Button>
        </View>
      );
    }

    return (
      <FlatList
        data={myGames}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MyActivityCardWrapper
            game={item}
            onCancel={() => handleCancelGame(item)}
            cancellingGameId={cancellingGameId}
            setCancellingGameId={setCancellingGameId}
            refetchGames={refetchGames}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingGames}
            onRefresh={refetchGames}
          />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // Render Sent Requests tab (placeholder)
  const renderSentTab = () => {
    return (
      <View className="flex-1 items-center justify-center px-8">
        <Text variant="h3" className="text-center text-muted-foreground">
          No sent requests yet
        </Text>
        <Text variant="muted" className="mt-2 text-center">
          Once Game Discovery is live, you&apos;ll see your join requests here.
        </Text>
      </View>
    );
  };

  // Render Received Requests tab
  const renderReceivedTab = () => {
    if (isLoadingRequests) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      );
    }

    if (!receivedRequests || receivedRequests.length === 0) {
      return (
        <View className="flex-1 items-center justify-center px-8">
          <Text variant="h3" className="text-center text-muted-foreground">
            No pending requests
          </Text>
          <Text variant="muted" className="mt-2 text-center">
            When someone wants to join your hangouts, you&apos;ll see them here.
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={receivedRequests}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ReceivedRequestCardWrapper
            request={item}
            processingRequestId={processingRequestId}
            processingAction={processingAction}
            setProcessingRequestId={setProcessingRequestId}
            setProcessingAction={setProcessingAction}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingRequests}
            onRefresh={refetchRequests}
          />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-4">
        <Text variant="h2">My Hangouts</Text>

        <SegmentedControl
          segments={SEGMENTS}
          value={activeSegment}
          onChange={setActiveSegment}
          className="mt-4"
        />

        <View className="mt-6 flex-1">
          {activeSegment === "activities" && renderMyActivitiesTab()}
          {activeSegment === "sent" && renderSentTab()}
          {activeSegment === "received" && renderReceivedTab()}
        </View>
      </View>
      <FAB onPress={handleCreateHangout} />
    </SafeAreaView>
  );
}

// Wrapper component for MyActivityCard to handle cancel mutation
function MyActivityCardWrapper({
  game,
  onCancel,
  cancellingGameId,
  setCancellingGameId,
  refetchGames,
}: {
  game: MyCreatedGame;
  onCancel: () => void;
  cancellingGameId: string | null;
  setCancellingGameId: (id: string | null) => void;
  refetchGames: () => void;
}) {
  const { mutate: cancelGame, isPending } = useCancelGame(game.id);
  const hasTriggeredCancel = useRef(false);

  // Execute cancel when this game is selected
  useEffect(() => {
    if (
      cancellingGameId === game.id &&
      !isPending &&
      !hasTriggeredCancel.current
    ) {
      hasTriggeredCancel.current = true;
      cancelGame(undefined, {
        onSuccess: () => {
          setCancellingGameId(null);
          refetchGames();
          hasTriggeredCancel.current = false;
        },
        onError: () => {
          setCancellingGameId(null);
          Alert.alert("Error", "Failed to cancel hangout. Please try again.");
          hasTriggeredCancel.current = false;
        },
      });
    }
  }, [
    cancellingGameId,
    game.id,
    isPending,
    cancelGame,
    setCancellingGameId,
    refetchGames,
  ]);

  return (
    <MyActivityCard
      game={game}
      onCancel={onCancel}
      isCancelling={cancellingGameId === game.id}
    />
  );
}

// Wrapper component for ReceivedRequestCard to handle accept/reject mutations
function ReceivedRequestCardWrapper({
  request,
  processingRequestId,
  processingAction,
  setProcessingRequestId,
  setProcessingAction,
}: {
  request: ReceivedRequest;
  processingRequestId: string | null;
  processingAction: "accept" | "reject" | null;
  setProcessingRequestId: (id: string | null) => void;
  setProcessingAction: (action: "accept" | "reject" | null) => void;
}) {
  const { mutate: acceptRequest } = useAcceptRequest(request.game_id);
  const { mutate: rejectRequest } = useRejectRequest(request.game_id);

  const handleAccept = () => {
    setProcessingRequestId(request.id);
    setProcessingAction("accept");
    acceptRequest(
      { participantId: request.id },
      {
        onSettled: () => {
          setProcessingRequestId(null);
          setProcessingAction(null);
        },
        onError: () => {
          Alert.alert("Error", "Failed to accept request. Please try again.");
        },
      },
    );
  };

  const handleReject = () => {
    setProcessingRequestId(request.id);
    setProcessingAction("reject");
    rejectRequest(
      { participantId: request.id },
      {
        onSettled: () => {
          setProcessingRequestId(null);
          setProcessingAction(null);
        },
        onError: () => {
          Alert.alert("Error", "Failed to reject request. Please try again.");
        },
      },
    );
  };

  const isCurrentlyProcessing = processingRequestId === request.id;

  return (
    <ReceivedRequestCard
      request={request}
      onAccept={handleAccept}
      onReject={handleReject}
      isAccepting={isCurrentlyProcessing && processingAction === "accept"}
      isRejecting={isCurrentlyProcessing && processingAction === "reject"}
    />
  );
}
