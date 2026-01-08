import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "expo-router";

import { Text } from "@/components/ui/text";

export default function TermsOfServiceScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <Stack.Screen options={{ title: "Terms of Service" }} />

      <ScrollView className="flex-1 px-4" contentContainerClassName="pb-8 pt-4">
        <Text className="mb-6 text-muted-foreground">
          Last updated: January 1, 2025
        </Text>

        <View className="gap-6">
          <Section title="1. Acceptance of Terms">
            <Text className="leading-6 text-foreground">
              By accessing or using KINTRA, you agree to be bound by these Terms
              of Service. If you do not agree to these terms, please do not use
              our application.
            </Text>
          </Section>

          <Section title="2. Description of Service">
            <Text className="leading-6 text-foreground">
              KINTRA is a mobile application that helps users find and connect
              with others for local activities such as bowling, tennis,
              pickleball, billiards, chess, hiking, and other recreational
              activities. We provide a platform for users to create, discover,
              and join hangouts in their area.
            </Text>
          </Section>

          <Section title="3. User Accounts">
            <Text className="leading-6 text-foreground">
              To use certain features of KINTRA, you must create an account. You
              are responsible for maintaining the confidentiality of your
              account credentials and for all activities that occur under your
              account. You agree to provide accurate, current, and complete
              information during registration and to update such information to
              keep it accurate.
            </Text>
          </Section>

          <Section title="4. User Conduct">
            <Text className="leading-6 text-foreground">
              You agree to use KINTRA only for lawful purposes and in accordance
              with these Terms. You agree not to:{"\n\n"}
              {"\u2022"} Use the service to harass, abuse, or harm others{"\n"}
              {"\u2022"} Post false, misleading, or fraudulent content{"\n"}
              {"\u2022"} Impersonate any person or entity{"\n"}
              {"\u2022"} Violate any applicable laws or regulations{"\n"}
              {"\u2022"} Interfere with the proper functioning of the service
              {"\n"}
              {"\u2022"} Collect user information without consent
            </Text>
          </Section>

          <Section title="5. Content">
            <Text className="leading-6 text-foreground">
              You retain ownership of content you submit to KINTRA. By posting
              content, you grant us a non-exclusive, royalty-free license to
              use, display, and distribute your content in connection with the
              service. You are solely responsible for the content you post and
              must ensure it does not violate any third-party rights.
            </Text>
          </Section>

          <Section title="6. Safety and Meetings">
            <Text className="leading-6 text-foreground">
              KINTRA facilitates connections between users but is not
              responsible for the conduct of any user. When meeting others
              through our platform, exercise caution and meet in public places.
              We encourage users to verify the identity of others before meeting
              and to inform someone of their plans.
            </Text>
          </Section>

          <Section title="7. Limitation of Liability">
            <Text className="leading-6 text-foreground">
              KINTRA is provided &quot;as is&quot; without warranties of any
              kind. We are not liable for any damages arising from your use of
              the service, including but not limited to direct, indirect,
              incidental, consequential, or punitive damages. We do not
              guarantee the accuracy, completeness, or usefulness of any content
              on the platform.
            </Text>
          </Section>

          <Section title="8. Termination">
            <Text className="leading-6 text-foreground">
              We reserve the right to suspend or terminate your account at any
              time for violations of these Terms or for any other reason at our
              discretion. You may also delete your account at any time through
              the app settings.
            </Text>
          </Section>

          <Section title="9. Changes to Terms">
            <Text className="leading-6 text-foreground">
              We may update these Terms from time to time. We will notify you of
              any material changes by posting the new Terms in the app. Your
              continued use of KINTRA after changes are posted constitutes
              acceptance of the updated Terms.
            </Text>
          </Section>

          <Section title="10. Contact Us">
            <Text className="leading-6 text-foreground">
              If you have any questions about these Terms of Service, please
              contact us at support@kintra.app.
            </Text>
          </Section>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View>
      <Text className="mb-2 text-lg font-semibold text-foreground">
        {title}
      </Text>
      {children}
    </View>
  );
}
