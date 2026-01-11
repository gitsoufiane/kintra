import * as React from "react";
import { View, ScrollView, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import {
  MapPin,
  Users,
  Calendar,
  MessageSquare,
  Flag,
} from "lucide-react-native";

import { Text } from "@/components/ui/text";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonText } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ReportModal } from "@/components/moderation";

import {
  useGameDetails,
  useParticipantStatus,
  useMyParticipation,
  useJoinGame,
  useLeaveGame,
  useEnsureGameConversation,
} from "@/hooks/queries";
import { useAuthStore } from "@/stores/authStore";
import { ACTIVITIES, SKILL_LEVELS } from "@/lib/constants";
import { formatGameDate } from "@/lib/date";
import {
  getDisplayStatus,
  getStatusBadgeVariant,
  getStatusLabel,
} from "@/lib/gameStatus";
import { ActivityType, ParticipantStatus } from "@/types";

function getActivityEmoji(type: ActivityType): string {
  return ACTIVITIES.find((a) => a.type === type)?.emoji || "";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getParticipantStatusBadgeVariant(
  status: ParticipantStatus,
): "success" | "warning" {
  return status === "accepted" ? "success" : "warning";
}

function getParticipantStatusLabel(status: ParticipantStatus): string {
  return status === "accepted" ? "Accepted" : "Pending";
}

export default function GameDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();

  // Data fetching
  const { data: game, isLoading, error } = useGameDetails(id);
  const { data: participantStatus } = useParticipantStatus(id);
  const { data: myParticipation } = useMyParticipation(id);

  // Mutations
  const { mutate: joinGame, isPending: isJoining } = useJoinGame(id!);
  const { mutate: leaveGame, isPending: isLeaving } = useLeaveGame(
    id!,
    myParticipation?.id || "",
  );
  const ensureGameConversation = useEnsureGameConversation();

  // Role determination
  const isHost = game?.creator_id === user?.id;
  const isParticipant = participantStatus === "accepted";
  const isPending = participantStatus === "pending";
  const canJoin = !isHost && !participantStatus && game?.status === "open";

  // Handlers
  const handleJoin = () => {
    joinGame(undefined, {
      onSuccess: () => {
        Alert.alert(
          "Request Sent",
          "Your join request has been sent to the host.",
        );
      },
      onError: (err) => {
        Alert.alert("Error", err.message || "Failed to send join request.");
      },
    });
  };

  const handleLeave = () => {
    Alert.alert(
      "Leave Hangout",
      "Are you sure you want to leave this hangout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: () => {
            leaveGame(undefined, {
              onSuccess: () => router.back(),
              onError: (err) => {
                Alert.alert("Error", err.message || "Failed to leave hangout.");
              },
            });
          },
        },
      ],
    );
  };

  const handleEdit = () => {
    router.push(`/hangout/${id}/edit`);
  };

  const handleGameChat = async () => {
    if (!id) return;
    try {
      const conversation = await ensureGameConversation.mutateAsync(id);
      router.push(`/messages/${conversation.id}`);
    } catch (error) {
      console.error("Failed to open game chat:", error);
      Alert.alert("Error", "Failed to open game chat.");
    }
  };

  // Show game chat button for host or accepted participants
  const canAccessGameChat = isHost || isParticipant;

  // Report modal state
  const [showReportModal, setShowReportModal] = React.useState(false);

  // Loading state
  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  // Error/Not found state
  if (!game || error) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <Text variant="muted">Hangout not found</Text>
      </SafeAreaView>
    );
  }

  const displayStatus = getDisplayStatus(game);
  const hostSkillLevel = game.creator?.skill_levels?.find(
    (s) => s.activity_type === game.activity_type,
  );
  const skillInfo = hostSkillLevel
    ? SKILL_LEVELS.find((s) => s.value === hostSkillLevel.skill_level)
    : null;

  // Filter participants (only show pending and accepted)
  const visibleParticipants =
    game.participants?.filter(
      (p) => p.status === "pending" || p.status === "accepted",
    ) || [];

  // Render action button based on role
  const renderActionButton = () => {
    if (isHost) {
      return (
        <Button onPress={handleEdit} className="w-full">
          <ButtonText>Edit Hangout</ButtonText>
        </Button>
      );
    }

    if (isPending) {
      return (
        <Button variant="secondary" disabled className="w-full">
          <ButtonText variant="secondary">Request Pending</ButtonText>
        </Button>
      );
    }

    if (isParticipant) {
      return (
        <Button
          variant="destructive"
          onPress={handleLeave}
          disabled={isLeaving}
          className="w-full"
        >
          <ButtonText variant="destructive">
            {isLeaving ? "Leaving..." : "Leave Hangout"}
          </ButtonText>
        </Button>
      );
    }

    if (canJoin) {
      return (
        <Button onPress={handleJoin} disabled={isJoining} className="w-full">
          <ButtonText>
            {isJoining ? "Sending Request..." : "Join Hangout"}
          </ButtonText>
        </Button>
      );
    }

    return (
      <Button variant="secondary" disabled className="w-full">
        <ButtonText variant="secondary">Not Available</ButtonText>
      </Button>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <ScrollView
        className="flex-1"
        contentContainerClassName="pb-24"
        showsVerticalScrollIndicator={false}
      >
        {/* Game Header */}
        <View className="px-4 pt-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center gap-3">
              <Text className="text-4xl">
                {getActivityEmoji(game.activity_type)}
              </Text>
              <Text className="flex-1 text-xl font-semibold" numberOfLines={2}>
                {game.title}
              </Text>
            </View>
            <Badge variant={getStatusBadgeVariant(displayStatus)}>
              <Text className="text-xs">{getStatusLabel(displayStatus)}</Text>
            </Badge>
          </View>

          {game.description && (
            <Text className="mt-3 text-muted-foreground">
              {game.description}
            </Text>
          )}

          {/* Game Chat Button */}
          {canAccessGameChat && (
            <Button
              variant="secondary"
              onPress={handleGameChat}
              disabled={ensureGameConversation.isPending}
              className="mt-4"
            >
              <MessageSquare
                size={18}
                className="mr-2 text-secondary-foreground"
              />
              <ButtonText variant="secondary">
                {ensureGameConversation.isPending ? "Opening..." : "Game Chat"}
              </ButtonText>
            </Button>
          )}

          {/* Report Button - Only show for non-hosts */}
          {!isHost && (
            <Button
              variant="ghost"
              onPress={() => setShowReportModal(true)}
              className="mt-2"
            >
              <Flag size={16} className="mr-2 text-muted-foreground" />
              <ButtonText variant="ghost" className="text-muted-foreground">
                Report this hangout
              </ButtonText>
            </Button>
          )}
        </View>

        {/* Game Info Card */}
        <Card className="mx-4 mt-6">
          <CardContent className="p-4">
            {/* Date & Time */}
            <View className="flex-row items-center gap-3">
              <Calendar size={18} className="text-muted-foreground" />
              <Text>{formatGameDate(game.scheduled_at)}</Text>
            </View>

            <Separator className="my-3" />

            {/* Location */}
            <View className="flex-row items-center gap-3">
              <MapPin size={18} className="text-muted-foreground" />
              <Text className="flex-1" numberOfLines={2}>
                {game.location_name}
              </Text>
            </View>

            <Separator className="my-3" />

            {/* Player Count */}
            <View className="flex-row items-center gap-3">
              <Users size={18} className="text-muted-foreground" />
              <Text>
                {game.current_players} / {game.max_players} players
              </Text>
            </View>

            <Separator className="my-3" />

            {/* Skill Level */}
            <View className="flex-row items-center justify-between">
              <Text className="text-muted-foreground">Skill Level</Text>
              <Badge variant="secondary">
                <Text className="text-xs">
                  {SKILL_LEVELS.find((s) => s.value === game.skill_level)
                    ?.label || game.skill_level}
                </Text>
              </Badge>
            </View>
          </CardContent>
        </Card>

        {/* Host Section */}
        <Section title="Hosted by" className="mt-6 px-4">
          <Card>
            <CardContent className="p-4">
              <View className="flex-row items-center gap-4">
                {/* Avatar */}
                <Avatar className="size-16">
                  {game.creator?.avatar_url ? (
                    <AvatarImage source={{ uri: game.creator.avatar_url }} />
                  ) : null}
                  <AvatarFallback>
                    <Text className="text-lg font-semibold">
                      {getInitials(game.creator?.display_name || "?")}
                    </Text>
                  </AvatarFallback>
                </Avatar>

                {/* Name, Bio, Skill */}
                <View className="flex-1">
                  <Text className="text-lg font-medium">
                    {game.creator?.display_name}
                  </Text>
                  {game.creator?.bio && (
                    <Text
                      className="mt-1 text-muted-foreground"
                      numberOfLines={2}
                    >
                      {game.creator.bio}
                    </Text>
                  )}
                  {skillInfo && (
                    <Badge variant="secondary" className="mt-2 self-start">
                      <Text className="text-xs">{skillInfo.label}</Text>
                    </Badge>
                  )}
                </View>
              </View>
            </CardContent>
          </Card>
        </Section>

        {/* Participants Section */}
        {visibleParticipants.length > 0 && (
          <Section title="Participants" className="mt-6 px-4">
            <Card>
              <CardContent className="p-0">
                {visibleParticipants.map((participant, index) => (
                  <React.Fragment key={participant.id}>
                    {index > 0 && <Separator />}
                    <View className="flex-row items-center justify-between p-4">
                      <View className="flex-row items-center gap-3">
                        <Avatar className="size-10">
                          {participant.participant?.avatar_url ? (
                            <AvatarImage
                              source={{
                                uri: participant.participant.avatar_url,
                              }}
                            />
                          ) : null}
                          <AvatarFallback>
                            <Text className="text-sm">
                              {getInitials(
                                participant.participant?.display_name || "?",
                              )}
                            </Text>
                          </AvatarFallback>
                        </Avatar>
                        <Text className="font-medium">
                          {participant.participant?.display_name}
                        </Text>
                      </View>
                      <Badge
                        variant={getParticipantStatusBadgeVariant(
                          participant.status,
                        )}
                      >
                        <Text className="text-xs">
                          {getParticipantStatusLabel(participant.status)}
                        </Text>
                      </Badge>
                    </View>
                  </React.Fragment>
                ))}
              </CardContent>
            </Card>
          </Section>
        )}

        {/* Empty participants state */}
        {visibleParticipants.length === 0 && !isHost && (
          <Section title="Participants" className="mt-6 px-4">
            <Card>
              <CardContent className="items-center p-6">
                <Text className="text-muted-foreground">
                  No one has joined yet
                </Text>
                <Text className="mt-1 text-center text-sm text-muted-foreground">
                  Be the first to join this hangout!
                </Text>
              </CardContent>
            </Card>
          </Section>
        )}
      </ScrollView>

      {/* Fixed Action Button */}
      <View className="absolute bottom-0 left-0 right-0 border-t border-border bg-background p-4 pb-8">
        {renderActionButton()}
      </View>

      {/* Report Modal */}
      <ReportModal
        visible={showReportModal}
        onClose={() => setShowReportModal(false)}
        reportType="game"
        targetId={id!}
        targetName={game.title}
      />
    </SafeAreaView>
  );
}
