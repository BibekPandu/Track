import { Center } from "@astryxdesign/core/Center";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Center axis="both" padding={6} minHeight="100dvh">
      <VStack gap={4} hAlign="center" width="100%" maxWidth={400}>
        <Text weight="bold" size="lg">
          Track
        </Text>
        {children}
      </VStack>
    </Center>
  );
}
