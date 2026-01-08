import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "expo-router";

import { Text } from "@/components/ui/text";

export default function PrivacyPolicyScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background" edges={["bottom"]}>
      <Stack.Screen options={{ title: "Privacy Policy" }} />

      <ScrollView className="flex-1 px-4" contentContainerClassName="pb-8 pt-4">
        <Text className="mb-6 text-muted-foreground">
          Last updated: January 1, 2025
        </Text>

        <View className="gap-6">
          <Section title="1. Introduction">
            <Text className="leading-6 text-foreground">
              KINTRA (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is
              committed to protecting your privacy. This Privacy Policy explains
              how we collect, use, disclose, and safeguard your information when
              you use our mobile application.
            </Text>
          </Section>

          <Section title="2. Information We Collect">
            <Text className="leading-6 text-foreground">
              We collect information you provide directly:{"\n\n"}
              {"\u2022"} Account information (name, email, profile photo){"\n"}
              {"\u2022"} Profile details (bio, skill levels, interests){"\n"}
              {"\u2022"} Location data (to show nearby activities){"\n"}
              {"\u2022"} Content you create (hangouts, messages){"\n\n"}
              We automatically collect:{"\n\n"}
              {"\u2022"} Device information (model, operating system){"\n"}
              {"\u2022"} Usage data (features used, interactions){"\n"}
              {"\u2022"} Log data (access times, app crashes)
            </Text>
          </Section>

          <Section title="3. How We Use Your Information">
            <Text className="leading-6 text-foreground">
              We use your information to:{"\n\n"}
              {"\u2022"} Provide and maintain our services{"\n"}
              {"\u2022"} Connect you with other users for activities{"\n"}
              {"\u2022"} Show relevant hangouts in your area{"\n"}
              {"\u2022"} Send notifications about your hangouts{"\n"}
              {"\u2022"} Improve and personalize your experience{"\n"}
              {"\u2022"} Ensure safety and prevent fraud{"\n"}
              {"\u2022"} Comply with legal obligations
            </Text>
          </Section>

          <Section title="4. Information Sharing">
            <Text className="leading-6 text-foreground">
              We share your information with:{"\n\n"}
              {"\u2022"} Other users (profile info, hangout details){"\n"}
              {"\u2022"} Service providers who assist our operations{"\n"}
              {"\u2022"} Law enforcement when required by law{"\n\n"}
              We do not sell your personal information to third parties.
            </Text>
          </Section>

          <Section title="5. Data Security">
            <Text className="leading-6 text-foreground">
              We implement appropriate technical and organizational measures to
              protect your personal information. However, no method of
              transmission over the internet is 100% secure, and we cannot
              guarantee absolute security.
            </Text>
          </Section>

          <Section title="6. Your Rights and Choices">
            <Text className="leading-6 text-foreground">
              You have the right to:{"\n\n"}
              {"\u2022"} Access your personal information{"\n"}
              {"\u2022"} Update or correct your information{"\n"}
              {"\u2022"} Delete your account and associated data{"\n"}
              {"\u2022"} Opt out of marketing communications{"\n"}
              {"\u2022"} Disable location services{"\n\n"}
              You can manage these preferences in your account settings.
            </Text>
          </Section>

          <Section title="7. Data Retention">
            <Text className="leading-6 text-foreground">
              We retain your information for as long as your account is active
              or as needed to provide services. When you delete your account, we
              will delete your personal information within 30 days, except where
              retention is required by law.
            </Text>
          </Section>

          <Section title="8. Children's Privacy">
            <Text className="leading-6 text-foreground">
              KINTRA is not intended for users under 18 years of age. We do not
              knowingly collect information from children. If we learn we have
              collected information from a child, we will delete it promptly.
            </Text>
          </Section>

          <Section title="9. Changes to This Policy">
            <Text className="leading-6 text-foreground">
              We may update this Privacy Policy from time to time. We will
              notify you of any material changes by posting the new policy in
              the app. Your continued use of KINTRA after changes are posted
              constitutes acceptance of the updated policy.
            </Text>
          </Section>

          <Section title="10. Contact Us">
            <Text className="leading-6 text-foreground">
              If you have questions about this Privacy Policy or our data
              practices, please contact us at privacy@kintra.app.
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
