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
import {
  MyActivityCard,
  ReceivedRequestCard,
  SentRequestCard,
} from "@/components/hangout";
import {
  useMyCreatedGames,
  useReceivedRequests,
  useSentRequests,
  useCancelGame,
  useCloseGame,
  useReopenGame,
  useCompleteGame,
  useAcceptRequest,
  useRejectRequest,
  useCancelJoinRequest,
} from "@/hooks/queries";
import { MyCreatedGame, JoinedGame } from "@/lib/queries/api/games";
import { ReceivedRequest } from "@/lib/queries/api/participants";

const SEGMENTS = [
  { label: "My Activities", value: "activities" },
  { label: "Sent", value: "sent" },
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

  const {
    data: sentRequests,
    isLoading: isLoadingSent,
    refetch: refetchSent,
    isRefetching: isRefetchingSent,
  } = useSentRequests();

  // Track which game is being cancelled
  const [cancellingGameId, setCancellingGameId] = useState<string | null>(null);
  const [closingGameId, setClosingGameId] = useState<string | null>(null);
  const [reopeningGameId, setReopeningGameId] = useState<string | null>(null);
  const [completingGameId, setCompletingGameId] = useState<string | null>(null);

  // Track which request is being processed
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(
    null,
  );
  const [processingAction, setProcessingAction] = useState<
    "accept" | "reject" | null
  >(null);

  // Track which sent request is being cancelled
  const [cancellingSentId, setCancellingSentId] = useState<string | null>(null);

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

  // Close game handler
  const handleCloseGame = useCallback((game: MyCreatedGame) => {
    Alert.alert(
      "Close to New Players",
      "This will stop accepting new join requests. Existing participants will remain.",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Close",
          onPress: () => {
            setClosingGameId(game.id);
          },
        },
      ],
    );
  }, []);

  // Reopen game handler
  const handleReopenGame = useCallback((game: MyCreatedGame) => {
    setReopeningGameId(game.id);
  }, []);

  // Mark complete handler
  const handleMarkComplete = useCallback((game: MyCreatedGame) => {
    Alert.alert("Mark as Complete", "Mark this hangout as completed?", [
      { text: "No", style: "cancel" },
      {
        text: "Yes, Complete",
        onPress: () => {
          setCompletingGameId(game.id);
        },
      },
    ]);
  }, []);

  // Cancel sent request handler
  const handleCancelSentRequest = useCallback((request: JoinedGame) => {
    Alert.alert(
      "Cancel Request",
      "Are you sure you want to cancel this join request?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => {
            setCancellingSentId(request.id);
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
            onClose={() => handleCloseGame(item)}
            onReopen={() => handleReopenGame(item)}
            onMarkComplete={() => handleMarkComplete(item)}
            cancellingGameId={cancellingGameId}
            setCancellingGameId={setCancellingGameId}
            closingGameId={closingGameId}
            setClosingGameId={setClosingGameId}
            reopeningGameId={reopeningGameId}
            setReopeningGameId={setReopeningGameId}
            completingGameId={completingGameId}
            setCompletingGameId={setCompletingGameId}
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

  // Render Sent Requests tab
  const renderSentTab = () => {
    if (isLoadingSent) {
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      );
    }

    if (!sentRequests || sentRequests.length === 0) {
      return (
        <View className="flex-1 items-center justify-center px-8">
          <Text variant="h3" className="text-center text-muted-foreground">
            No sent requests
          </Text>
          <Text variant="muted" className="mt-2 text-center">
            When you request to join games, they&apos;ll appear here.
          </Text>
          <Button className="mt-6" onPress={() => router.push("/(tabs)")}>
            <ButtonText>Discover Games</ButtonText>
          </Button>
        </View>
      );
    }

    return (
      <FlatList
        data={sentRequests}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SentRequestCardWrapper
            request={item}
            onCancel={() => handleCancelSentRequest(item)}
            cancellingSentId={cancellingSentId}
            setCancellingSentId={setCancellingSentId}
            refetch={refetchSent}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={isRefetchingSent}
            onRefresh={refetchSent}
          />
        }
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      />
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

// Wrapper component for MyActivityCard to handle all mutations
function MyActivityCardWrapper({
  game,
  onCancel,
  onClose,
  onReopen,
  onMarkComplete,
  cancellingGameId,
  setCancellingGameId,
  closingGameId,
  setClosingGameId,
  reopeningGameId,
  setReopeningGameId,
  completingGameId,
  setCompletingGameId,
  refetchGames,
}: {
  game: MyCreatedGame;
  onCancel: () => void;
  onClose: () => void;
  onReopen: () => void;
  onMarkComplete: () => void;
  cancellingGameId: string | null;
  setCancellingGameId: (id: string | null) => void;
  closingGameId: string | null;
  setClosingGameId: (id: string | null) => void;
  reopeningGameId: string | null;
  setReopeningGameId: (id: string | null) => void;
  completingGameId: string | null;
  setCompletingGameId: (id: string | null) => void;
  refetchGames: () => void;
}) {
  const { mutate: cancelGame, isPending: isCancelPending } = useCancelGame(
    game.id,
  );
  const { mutate: closeGame, isPending: isClosePending } = useCloseGame(
    game.id,
  );
  const { mutate: reopenGame, isPending: isReopenPending } = useReopenGame(
    game.id,
  );
  const { mutate: completeGame, isPending: isCompletePending } =
    useCompleteGame(game.id);

  const hasCancelTriggered = useRef(false);
  const hasCloseTriggered = useRef(false);
  const hasReopenTriggered = useRef(false);
  const hasCompleteTriggered = useRef(false);

  // Execute cancel when this game is selected
  useEffect(() => {
    if (
      cancellingGameId === game.id &&
      !isCancelPending &&
      !hasCancelTriggered.current
    ) {
      hasCancelTriggered.current = true;
      cancelGame(undefined, {
        onSuccess: () => {
          setCancellingGameId(null);
          refetchGames();
          hasCancelTriggered.current = false;
        },
        onError: () => {
          setCancellingGameId(null);
          Alert.alert("Error", "Failed to cancel hangout. Please try again.");
          hasCancelTriggered.current = false;
        },
      });
    }
  }, [
    cancellingGameId,
    game.id,
    isCancelPending,
    cancelGame,
    setCancellingGameId,
    refetchGames,
  ]);

  // Execute close
  useEffect(() => {
    if (
      closingGameId === game.id &&
      !isClosePending &&
      !hasCloseTriggered.current
    ) {
      hasCloseTriggered.current = true;
      closeGame(undefined, {
        onSuccess: () => {
          setClosingGameId(null);
          refetchGames();
          hasCloseTriggered.current = false;
        },
        onError: () => {
          setClosingGameId(null);
          Alert.alert("Error", "Failed to close hangout. Please try again.");
          hasCloseTriggered.current = false;
        },
      });
    }
  }, [
    closingGameId,
    game.id,
    isClosePending,
    closeGame,
    setClosingGameId,
    refetchGames,
  ]);

  // Execute reopen
  useEffect(() => {
    if (
      reopeningGameId === game.id &&
      !isReopenPending &&
      !hasReopenTriggered.current
    ) {
      hasReopenTriggered.current = true;
      reopenGame(undefined, {
        onSuccess: () => {
          setReopeningGameId(null);
          refetchGames();
          hasReopenTriggered.current = false;
        },
        onError: () => {
          setReopeningGameId(null);
          Alert.alert("Error", "Failed to reopen hangout. Please try again.");
          hasReopenTriggered.current = false;
        },
      });
    }
  }, [
    reopeningGameId,
    game.id,
    isReopenPending,
    reopenGame,
    setReopeningGameId,
    refetchGames,
  ]);

  // Execute complete
  useEffect(() => {
    if (
      completingGameId === game.id &&
      !isCompletePending &&
      !hasCompleteTriggered.current
    ) {
      hasCompleteTriggered.current = true;
      completeGame(undefined, {
        onSuccess: () => {
          setCompletingGameId(null);
          refetchGames();
          hasCompleteTriggered.current = false;
        },
        onError: () => {
          setCompletingGameId(null);
          Alert.alert(
            "Error",
            "Failed to mark hangout as complete. Please try again.",
          );
          hasCompleteTriggered.current = false;
        },
      });
    }
  }, [
    completingGameId,
    game.id,
    isCompletePending,
    completeGame,
    setCompletingGameId,
    refetchGames,
  ]);

  return (
    <MyActivityCard
      game={game}
      onCancel={onCancel}
      onClose={onClose}
      onReopen={onReopen}
      onMarkComplete={onMarkComplete}
      isCancelling={cancellingGameId === game.id}
      isClosing={closingGameId === game.id}
      isReopening={reopeningGameId === game.id}
      isCompleting={completingGameId === game.id}
    />
  );
}

// Wrapper component for SentRequestCard to handle cancel mutation
function SentRequestCardWrapper({
  request,
  onCancel,
  cancellingSentId,
  setCancellingSentId,
  refetch,
}: {
  request: JoinedGame;
  onCancel: () => void;
  cancellingSentId: string | null;
  setCancellingSentId: (id: string | null) => void;
  refetch: () => void;
}) {
  const { mutate: cancelJoinRequest, isPending } = useCancelJoinRequest();
  const hasCancelTriggered = useRef(false);

  useEffect(() => {
    if (
      cancellingSentId === request.id &&
      !isPending &&
      !hasCancelTriggered.current
    ) {
      hasCancelTriggered.current = true;
      cancelJoinRequest(request.id, {
        onSuccess: () => {
          setCancellingSentId(null);
          refetch();
          hasCancelTriggered.current = false;
        },
        onError: () => {
          setCancellingSentId(null);
          Alert.alert("Error", "Failed to cancel request. Please try again.");
          hasCancelTriggered.current = false;
        },
      });
    }
  }, [
    cancellingSentId,
    request.id,
    isPending,
    cancelJoinRequest,
    setCancellingSentId,
    refetch,
  ]);

  return (
    <SentRequestCard
      request={request}
      onCancel={onCancel}
      isCancelling={cancellingSentId === request.id}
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
